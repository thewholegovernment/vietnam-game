import { Drive } from './drive.mjs'
import { dreamModel } from './dream.js'
import { bikeAudio } from './sound.js'

export function riding({ scene, camera, lane, spawn, shade, keys, walkable, invalidate }) {
  const model = dreamModel(scene, spawn.materials, shade)
  const drive = new Drive(lane, spawn.pose),
    audio = bikeAudio()
  const action = document.querySelector('#mount'),
    panel = document.querySelector('#ride')
  const readout = document.querySelector('#speed'),
    status = document.querySelector('#gear')
  const touch = matchMedia('(pointer:coarse)').matches
  let looking = false,
    mounted = false,
    initial = true,
    pan = 0,
    tilt = 0,
    paused = false
  const buttons = new Map()
  const clamp = (v, n) => Math.min(n, Math.max(-n, v))
  function sync() {
    model.sync(drive, mounted, initial)
    if (!mounted) return
    const { x, z, yaw, lean, pitch, heave, speed, gear, blocked } = drive
    const side = Math.sin(lean) * 0.58,
      seat = camera.aspect < 0.75 ? 0.54 : 0.425
    camera.position.set(
      x - seat * Math.sin(yaw) + side * Math.cos(yaw),
      1.395 + heave - 0.08 * lean * lean,
      z - seat * Math.cos(yaw) - side * Math.sin(yaw),
    )
    camera.rotation.set(-0.31 + pitch + tilt, yaw - Math.PI + pan, 0.48 * lean, 'YXZ')
    const number = String(Math.round(Math.abs(speed) * 3.6))
    const info = blocked ? 'Blocked' : speed < 0 ? 'Push' : speed < 0.1 ? 'N' : 'Gear ' + gear
    if (readout.textContent !== number) readout.textContent = number
    if (status.textContent !== info) status.textContent = info
  }
  function nearby() {
    return Math.hypot(camera.position.x - drive.x, camera.position.z - drive.z) < 1.9
  }
  function prompt() {
    const visible = mounted ? Math.abs(drive.speed) < 0.16 : nearby()
    if (action.hidden === visible) action.hidden = !visible
  }
  function show() {
    panel.hidden = !mounted
    document.body.classList.toggle('riding', mounted)
    action.textContent = (touch ? '' : 'E · ') + (mounted ? 'Park' : 'Ride Honda Dream')
    action.blur()
    buttons.clear()
    sync()
    prompt()
    invalidate()
  }
  function toggle() {
    if (!mounted) {
      if (!nearby()) return
      if (initial) {
        // Roll clear of the curb and face down the lane before releasing the stand.
        const x = Math.max(-0.8, drive.x + 0.52)
        drive.reset({ x: lane.fits(x, drive.z, Math.PI) ? x : 0, z: drive.z, yaw: Math.PI })
        initial = false
      }
      pan = tilt = 0
      mounted = true
      paused = false
      audio.start()
    } else {
      if (Math.abs(drive.speed) >= 0.16) return
      const { x, z, yaw } = drive
      let exit
      for (const angle of [Math.PI / 2, -Math.PI / 2, Math.PI, 0]) {
        const distance = angle === 0 || angle === Math.PI ? 1.27 : 1.02
        const px = x + distance * Math.sin(yaw + angle),
          pz = z + distance * Math.cos(yaw + angle)
        if (walkable(px, pz) && lane.clear(px, pz, 0.16)) {
          exit = [px, pz]
          break
        }
      }
      if (!exit) {
        // At a dead end the centreline may be the only safe place to stand.
        for (let i = 0; i < 24 && !exit; i++) {
          const a = (i * Math.PI) / 12,
            px = x + 1.2 * Math.sin(a),
            pz = z + 1.2 * Math.cos(a)
          if (walkable(px, pz) && lane.clear(px, pz, 0.16)) exit = [px, pz]
        }
      }
      if (!exit) return
      mounted = false
      audio.stop()
      drive.reset({ x, z, yaw })
      camera.position.set(exit[0], 1.5, exit[1])
      camera.rotation.set(-0.61, Math.atan2(exit[0] - x, exit[1] - z), 0)
    }
    show()
  }
  action.onclick = toggle
  for (const button of panel.querySelectorAll('button')) {
    button.onpointerdown = (e) => {
      button.setPointerCapture(e.pointerId)
      buttons.set(e.pointerId, button.dataset.key)
      button.classList.add('held')
    }
    button.onlostpointercapture =
      button.onpointerup =
      button.onpointercancel =
        (e) => {
          buttons.delete(e.pointerId)
          button.classList.remove('held')
        }
  }
  const input = { turn: 0, gas: 0, brake: false, back: false }
  function tick(dt, mx, mz) {
    if (!mounted) {
      prompt()
      return false
    }
    if (paused) return false
    let steer = (keys.KeyA || 0) - (keys.KeyD || 0) - mx
    let throttle = Math.max(keys.KeyW || 0, Math.min(1, -mz)),
      brake = keys.KeyS || keys.Space || mz > 0.15
    let back = keys.KeyB,
      honk = keys.KeyH
    for (const value of buttons.values()) {
      if (value === 'left') steer++
      if (value === 'right') steer--
      if (value === 'gas') throttle = 1
      if (value === 'brake') brake = true
      if (value === 'back') back = true
      if (value === 'horn') honk = true
    }
    input.turn = steer
    input.gas = brake || back ? 0 : throttle
    input.brake = brake
    input.back = back
    const active = !!(
      drive.speed ||
      input.gas ||
      brake ||
      back ||
      Math.abs(drive.steer) > 0.001 ||
      steer ||
      Math.abs(drive.pitch) + Math.abs(drive.lean) > 0.001 ||
      Math.abs(drive.spring) > 0.002
    )
    drive.advance(dt, input)
    audio.update(drive.rpm, input.gas, honk)
    if (active || looking) sync()
    prompt()
    looking = false
    return active
  }
  function reset() {
    mounted = false
    initial = true
    drive.reset(spawn.pose)
    audio.stop()
    show()
  }
  function look(dx, dy) {
    looking = true
    pan = clamp(pan - dx * 0.004, 1.45)
    tilt = clamp(tilt - dy * 0.004, 0.68)
  }
  addEventListener('blur', () => {
    paused = true
    buttons.clear()
    audio.stop()
  })
  addEventListener('focus', () => {
    paused = false
  })
  sync()
  action.textContent = (touch ? '' : 'E · ') + 'Ride Honda Dream'
  return {
    tick,
    toggle,
    reset,
    look,
    drive,
    input,
    get mounted() {
      return mounted
    },
  }
}
