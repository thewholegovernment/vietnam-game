import { catalog } from './catalog.mjs'
import { radius as bodyRadius } from './collision.mjs'
import { sound } from './feedback.js'
import { unlocked, tag } from './bike-keys.mjs'
import { pavement, groundPose } from './surface.mjs'
import { tune } from './handling.mjs'
import { fleet } from './fleet.js'
import { clip, ease } from './motion.js'
import { specs, permission, consume, clearance, clearOf } from './garage.mjs'
import { rainfall } from './rain.js'
import { Drive } from './drive.mjs'
import { vehicleModel } from './dream.js'
import { bikeAudio } from './sound.js'

export function riding({ scene, camera, lane, spawn, garage, shade, keys, walkable, invalidate }) {
  let model,
    current = spawn
  const models = new Map()
  function park(b) {
    b.root.position.set(b.x, b.y, b.z)
    if (!b.fresh) {
      b.base = fleet[b.name][0] / 1000
      groundPose(b)
      b.root.position.y = b.y = b.ground
    }
    b.root.rotation.set(b.fresh ? 0 : -b.grade, b.yaw, 0, 'YXZ')
    b.root.updateMatrixWorld(true)
  }
  for (const b of garage) {
    Object.assign(b, b.pose, permission(b.id), { fresh: true, fuel: specs[b.name].tank * 0.42 })
    park(b)
  }
  const drive = new Drive(lane, spawn.pose),
    audio = bikeAudio()
  const action = document.querySelector('#mount'),
    panel = document.querySelector('#ride')
  const readout = document.querySelector('#speed'),
    status = document.querySelector('#gear')
  const touch = matchMedia('(pointer:coarse)').matches
  let looking = false,
    mounted = false,
    pan = 0,
    tilt = 0,
    paused = false
  const pad = { gas: 0, brake: 0 },
    buttons = new Map()
  let idle = 0,
    behind = 0,
    reverseDelay = 0
  const neutral = -0.245
  const clamp = (v, n) => Math.min(n, Math.max(-n, v))
  function sync() {
    if (!mounted) return
    drive.fraction = current.fuel / drive.spec.tank
    model.sync(drive, true, false)
    const { x, z, yaw, lean, pitch, heave, speed, gear, blocked } = drive
    const side = Math.sin(lean) * 0.57,
      seat = (camera.aspect < 0.75 ? 0.5 : catalog[current.name].seat.back) + pitch * 1.15
    camera.position.set(
      x - seat * Math.sin(yaw) + side * Math.cos(yaw),
      drive.ground + 1.414 + (fleet[current.name][1] - 750) / 1000 + 0.65 * heave - 0.08 * lean * lean,
      z - seat * Math.cos(yaw) - side * Math.sin(yaw),
    )
    // Pull a leaning eye back toward the seat if the near plane reaches a wall.
    const eye = camera.position
    for (let k = 0; k < 10; k++) {
      if (lane.clearAt(eye.x, eye.z, 0.085, eye.y - 0.28, 0.38)) break
      eye.x += (x - eye.x) * 0.22
      eye.z += (z - eye.z) * 0.22
    }
    const anticipation = clamp(drive.yawRate * tune.lead, 0.14) * Math.min(1, Math.abs(speed) * 0.45)
    camera.rotation.set(
      neutral + 0.54 * pitch + tilt + behind * 0.17,
      yaw - Math.PI + pan * (1 - behind) + behind * Math.PI + anticipation,
      tune.roll * lean,
      'YXZ',
    )
    const number = String(Math.round(Math.abs(speed) * 3.6))
    const info = blocked
      ? drive.vi
        ? 'Vướng'
        : 'Blocked'
      : speed < 0
        ? drive.vi
          ? 'Lùi'
          : 'Reverse'
        : !drive.engine
          ? drive.vi
            ? 'Dắt'
            : 'Push'
          : drive.neutral
            ? 'N · +'
            : drive.spec.type === 'auto'
              ? 'D'
              : (drive.vi ? 'Số ' : 'Gear ') + gear
    if (readout.textContent !== number) readout.textContent = number
    if (status.textContent !== info) status.textContent = info
  }
  function nearby() {
    let best = 2.65,
      found
    for (const b of garage) {
      const d = Math.hypot(camera.position.x - b.x, camera.position.z - b.z)
      if (d < best) {
        best = d
        found = b
      }
    }
    return found
  }
  function prompt() {
    const b = mounted ? current : nearby()
    action.hidden = mounted ? Math.abs(drive.speed) >= 0.16 : !b
    const title = mounted
      ? drive.vi
        ? 'Đỗ xe'
        : 'Park'
      : b && !unlocked(b)
        ? '🔒 ' + tag(b)
        : (drive.vi ? 'Lái ' : 'Ride ') + (b?.name || '')
    if (action.textContent !== title) action.textContent = title
  }
  function show() {
    panel.hidden = !mounted
    document.body.classList.toggle('riding', mounted)
    action.textContent =
      (touch ? '' : 'E · ') +
      (mounted ? 'Park' : 'Ride ' + catalog[spawn.name].manufacturer + ' ' + catalog[spawn.name].label)
    action.blur()
    buttons.clear()
    sync()
    prompt()
    invalidate()
  }
  let transition
  const angleDelta = (to, from) => Math.atan2(Math.sin(to - from), Math.cos(to - from))
  function transfer(foot, leaving, finish) {
    const { x, z, yaw } = drive
    const side = (foot.x - x) * Math.cos(yaw) - (foot.z - z) * Math.sin(yaw) < 0 ? -1 : 1
    drive.swingSide = side
    const parked = current.fresh && !leaving ? current : { x, z, yaw }
    const view = yaw - Math.PI + pan
    const apply = (t) => {
      const u = leaving ? 1 - t : t,
        seat = ease(u, 0.32, 0.91),
        align = ease(u, 0, 0.57)
      const lift = Math.sin(Math.PI * seat)
      const settle = leaving ? 0 : Math.sin(ease(u, 0.69, 1) * Math.PI)
      drive.seating = seat
      drive.reach = ease(u, 0.18, 0.69)
      drive.heave = -0.026 * settle
      sync()
      // Roll a parked bike clear of the curb while stepping up beside it.
      if (align < 1)
        model.sync(
          {
            ...drive,
            x: parked.x + (x - parked.x) * align,
            z: parked.z + (z - parked.z) * align,
            yaw: parked.yaw + angleDelta(yaw, parked.yaw) * align,
          },
          true,
          false,
        )
      const p = camera.position,
        approach = ease(u, 0, 0.48)
      const lateral = side * 0.53 * (1 - seat)
      p.x = foot.x + (p.x + lateral * Math.cos(yaw) - foot.x) * approach
      p.z = foot.z + (p.z - lateral * Math.sin(yaw) - foot.z) * approach
      p.y = foot.y + (p.y - foot.y) * seat + 0.105 * lift - 0.033 * settle
      camera.rotation.set(
        foot.pitch + (neutral + tilt - foot.pitch) * ease(u) - 0.35 * Math.sin(Math.PI * u),
        foot.yaw + angleDelta(view, foot.yaw) * ease(u, 0, 0.87),
        side * 0.082 * lift,
      )
    }
    const sample = clip(
      leaving ? 0.75 : 0.94,
      apply,
      leaving
        ? [
            [0.13, 'click'],
            [0.33, 'cloth'],
            [0.76, 'step'],
          ]
        : [
            [0.1, 'step'],
            [0.36, 'cloth'],
            [0.79, 'click'],
          ],
    )
    transition = (dt) => {
      if (sample(dt)) {
        transition = null
        drive.seating = drive.reach = 1
        drive.heave = 0
        finish()
      }
    }
    action.hidden = true
    apply(0)
  }
  function toggle(instant = false) {
    if (transition) return
    const foot = { ...camera.position, pitch: camera.rotation.x, yaw: camera.rotation.y }
    if (!mounted) {
      const b = nearby()
      if (!b) return
      if (!unlocked(b)) return api.notify?.(b.fuel ? 'lockedBike' : 'emptyBike')
      const pose = b.fresh ? clearance(lane, b, garage) : b
      if (
        !pose ||
        !lane.fits(pose.x, pose.z, pose.yaw, b.name, 0, (x, z, r) =>
          garage.every((o) => o === b || clearOf(o, x, z, r)),
        )
      )
        return api.notify?.('moveBike')
      current = b
      if (models.size > 1 && !models.has(b.id)) {
        const oldest = models.keys().next().value
        models.get(oldest).dispose()
        models.delete(oldest)
      }
      if (!models.has(b.id)) models.set(b.id, vehicleModel(scene, b.materials, shade, b.name, b.options))
      model = models.get(b.id)
      model.show()
      b.root.visible = false
      drive.reset({ x: pose.x, z: pose.z, yaw: pose.yaw })
      Object.assign(drive, {
        spec: specs[b.name],
        base: fleet[b.name][0] / 1000,
        mounted: true,
        key: false,
        engine: false,
        ignition: 0,
        neutral: specs[b.name].type !== 'auto',
        lights: true,
        signal: 0,
        clutch: false,
      })
      groundPose(drive)
      pan = tilt = behind = idle = reverseDelay = 0
      mounted = true
      paused = false
      audio.start()
      drive.seating = drive.reach = 1
      show()
      if (instant !== true)
        transfer(foot, false, () => {
          sync()
          prompt()
        })
      api.onChange?.()
      return
    } else {
      if (Math.abs(drive.speed) >= 0.16) return api.notify?.('slow')
      const { x, z, yaw } = drive
      // Favour the destination side of the bike. Offset side steps fit a
      // narrow alley where a full stride would land outside the walkable strip.
      const target = api.destination?.()
      const near = target && Math.hypot(target.x - x, target.z - z) < 4
      let exit,
        best = Infinity
      function tryStep(angle, radius, penalty) {
        const px = x + radius * Math.sin(yaw + angle),
          pz = z + radius * Math.cos(yaw + angle)
        if (!clearOf({ ...drive, steer: 0 }, px, pz, bodyRadius)) return
        const count = Math.ceil(radius / 0.04)
        for (let k = 1; k <= count; k++) {
          const X = x + ((px - x) * k) / count,
            Z = z + ((pz - z) * k) / count
          if (
            !walkable(X, Z) ||
            !lane.clearAt(X, Z, bodyRadius, pavement(X, Z)) ||
            garage.some((b) => b !== current && !clearOf(b, X, Z, bodyRadius))
          )
            return
        }
        const score = penalty + (near ? Math.hypot(px - target.x, pz - target.z) : 0)
        if (score < best) {
          best = score
          exit = [px, pz]
        }
      }
      for (const side of [1, -1]) {
        tryStep((side * Math.PI) / 2, 0.76, 0)
        tryStep((side * Math.PI) / 2, 1.02, 0.1)
        for (const a of [0.86, Math.PI - 0.86]) tryStep(side * a, 0.93, 0.17)
      }
      if (!exit) for (let i = 0; i < 24; i++) tryStep((i * Math.PI) / 12, 1.23, 0)
      if (!exit) return api.notify?.('moveBike')
      const face = target?.counter || target
      const facing =
        near && Math.hypot(exit[0] - face.x, exit[1] - face.z) > 0.45
          ? Math.atan2(exit[0] - face.x, exit[1] - face.z)
          : Math.atan2(exit[0] - x, exit[1] - z)
      const eye = 1.5 + pavement(...exit)
      const pitch = near ? -0.16 : -0.34
      const finish = () => {
        Object.assign(current, { x, z, y: 0, yaw, fresh: false })
        park(current)
        current.root.visible = true
        model.hide()
        drive.engine = drive.mounted = false
        mounted = false
        audio.stop()
        drive.reset({ x, z, yaw })
        camera.position.set(exit[0], eye, exit[1])
        camera.rotation.set(pitch, facing, 0)
        show()
        api.onChange?.()
      }
      if (instant === true) finish()
      else transfer({ x: exit[0], y: eye, z: exit[1], pitch, yaw: facing }, true, finish)
    }
  }
  function turnAround() {
    if (!mounted || transition || !unlocked(current)) return
    if (Math.abs(drive.speed) >= 0.16) return api.notify?.('slow')
    const { x, z, yaw } = drive
    for (let i = 1; i <= 12; i++) {
      if (!drive.fits(x, z, yaw + (Math.PI * i) / 12)) return api.notify?.('moveBike')
    }
    drive.speed = 0
    action.hidden = true
    const startPan = pan,
      startTilt = tilt
    const sample = clip(
      0.78,
      (t) => {
        const u = ease(t)
        drive.yaw = yaw + Math.PI * u
        groundPose(drive)
        pan = startPan * (1 - u) + 0.15 * Math.sin(t * Math.PI)
        tilt = startTilt * (1 - u) - 0.055 * Math.sin(t * Math.PI)
        sync()
      },
      [
        [0.18, 'step'],
        [0.57, 'step'],
      ],
    )
    transition = (dt) => {
      if (!sample(dt)) return
      transition = null
      prompt()
      api.onChange?.()
    }
    invalidate()
  }
  action.onclick = () => toggle()
  for (const button of panel.querySelectorAll('button')) {
    button.onpointerdown = (e) => {
      button.setPointerCapture(e.pointerId)
      buttons.set(e.pointerId, { key: button.dataset.key, y: e.clientY, value: 1 })
      button.classList.add('held')
    }
    button.onpointermove = (e) => {
      const held = buttons.get(e.pointerId)
      if (held) held.value = Math.max(0.13, Math.min(1, 1 - (e.clientY - held.y) / 38))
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
    if (transition) {
      transition(dt)
      return true
    }
    if (paused) return false
    const turningKey = drive.ignition > 0
    drive.ignition = Math.max(0, drive.ignition - dt)
    let steer = (keys.KeyA || 0) - (keys.KeyD || 0) - mx
    let throttle = Math.max(pad.gas, keys.KeyW || 0, Math.min(1, -mz)),
      brake = keys.Space || Math.max(0, Math.min(1, mz))
    let back = keys.KeyB || pad.back,
      honk = keys.KeyH || pad.horn
    for (const { key: value, value: pressure } of buttons.values()) {
      if (value === 'left') steer++
      if (value === 'right') steer--
      if (value === 'gas') throttle = pressure
      if (value === 'brake') brake = pressure
      if (value === 'back') back = true
      if (value === 'horn') honk = true
    }
    // A fresh S or L2 from rest backs up immediately. Holding through a stop leaves
    // time to release the brake without accidentally rolling backwards.
    const combined = keys.KeyS || pad.brake
    if (!combined) reverseDelay = 0
    else if (drive.speed > 0 || throttle || brake) {
      brake = Math.max(brake, combined)
      reverseDelay = 0.45
    } else if (reverseDelay > 0) {
      reverseDelay -= dt
      brake = true
    } else back = back || combined
    if (drive.speed < 0 && !back) brake = true
    const rear = keys.KeyR || pad.rear ? 1 : 0
    if (Math.abs(behind - rear) > 0.0001) {
      behind += (rear - behind) * (1 - Math.exp(-18 * dt))
      looking = true
    }
    idle += dt
    if (
      tune.center &&
      idle > 0.85 &&
      Math.abs(drive.speed) > 0.45 &&
      !rear &&
      Math.abs(pan) + Math.abs(tilt) > 0.001
    ) {
      pan *= Math.exp(-4 * dt)
      tilt *= Math.exp(-4 * dt)
      looking = true
    }
    input.slow = !!(keys.ShiftLeft || keys.ShiftRight)
    input.turn = steer
    input.gas = brake || back ? 0 : throttle
    input.brake = brake
    input.back = back
    const active = !!(
      turningKey ||
      drive.speed ||
      looking ||
      drive.support < 0.995 ||
      drive.throttle > 0.001 ||
      Math.abs(drive.yawRate) > 0.001 ||
      input.gas ||
      brake ||
      back ||
      Math.abs(drive.steer) > 0.001 ||
      steer ||
      Math.abs(drive.pitch) + Math.abs(drive.lean) > 0.001 ||
      Math.abs(drive.spring) > 0.002
    )
    drive.grip = 1 - 0.29 * rainfall.value
    drive.manual = drive.real && drive.spec.type !== 'auto'
    drive.push = !drive.engine
    if (turningKey || drive.neutral || drive.clutch || !drive.engine) input.gas = 0
    if (!unlocked(current)) input.back = false
    // Walking a switched-off bike is separate from engaging the gearbox.
    if (input.slow && !drive.engine && unlocked(current) && !turningKey && !brake && !back)
      input.gas = throttle
    const old = drive.travel
    drive.horn = !!honk
    drive.braking = !!brake
    drive.brakeAmount = Number(brake)
    drive.fraction = current.fuel / drive.spec.tank
    drive.advance(dt, input)
    if (drive.engine) {
      consume(current, drive.travel - old, dt, input.gas)
      if (!current.fuel) {
        drive.engine = false
        drive.key = current.hasKey = false
        api.notify?.('emptyBike')
        api.onChange?.()
      }
    }
    audio.update(drive.rpm * (0.88 + drive.spec.power * 0.02), drive.throttle, honk, drive.engine)
    if (active || looking || drive.signal) sync()
    prompt()
    looking = false
    return active || !!drive.signal
  }
  function reset() {
    if (mounted) {
      drive.speed = 0
      toggle()
    }
  }
  function control(cmd) {
    if (transition) return
    if (!mounted) return
    if (!unlocked(current)) return api.notify?.('emptyBike')
    if (cmd === 'start') {
      if (!current.fuel) return api.notify?.('emptyBike')
      if (drive.key && !drive.engine && drive.real && drive.spec.type === 'manual' && !drive.clutch) return
      sound('click')
      drive.ignition = 0.48
      if (!drive.key) drive.key = true
      else if (drive.engine) {
        drive.engine = false
        drive.neutral = drive.spec.type !== 'auto'
      } else drive.engine = true
      audio.start()
    }
    if (cmd === 'clutch' && drive.real && drive.spec.type === 'manual') drive.clutch = !drive.clutch
    if (
      (cmd === 'up' || cmd === 'down') &&
      drive.engine &&
      drive.spec.type !== 'auto' &&
      (!drive.real || drive.spec.type !== 'manual' || drive.clutch)
    ) {
      if (drive.neutral) {
        if (cmd === 'up') {
          sound('click')
          drive.neutral = false
          drive.gear = 1
        }
      } else if (drive.real) {
        const limit = drive.spec.type === 'manual' ? 6 : 4
        drive.gear = Math.max(1, Math.min(limit, drive.gear + (cmd === 'up' ? 1 : -1)))
      }
    }
    if (cmd === 'lights') drive.lights = !drive.lights
    if (cmd === 'left' || cmd === 'right') {
      const s = cmd === 'left' ? 1 : -1
      drive.signal = drive.signal === s ? 0 : s
    }
    sync()
    invalidate()
  }
  function display() {
    for (const b of garage) {
      const d = Math.hypot(camera.position.x - b.x, camera.position.z - b.z)
      b.root.visible = !(mounted && current === b) && d < 32
      if (b.root.visible) b.detail(d < 7, d)
    }
  }
  function look(dx, dy) {
    if (transition) return
    looking = true
    idle = 0
    pan = clamp(pan - dx * 0.004 * tune.look, 1.62)
    tilt = clamp(tilt - dy * 0.004 * tune.look, 1.21)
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
  action.textContent =
    (touch ? '' : 'E · ') + 'Ride ' + catalog[spawn.name].manufacturer + ' ' + catalog[spawn.name].label
  const api = {
    pad,
    tick,
    turnAround,
    silence() {
      buttons.clear()
      panel.querySelectorAll('.held').forEach((b) => b.classList.remove('held'))
      audio.stop()
    },
    display,
    garage,
    prepareVehicle(record) {
      const change = spawn.prepare(record)
      const commit = () => {
        const previous = models.get(spawn.id)
        if (previous) {
          previous.dispose()
          models.delete(spawn.id)
        }
        change()
        Object.assign(spawn, record)
        park(spawn)
        spawn.root.visible = true
        current = spawn
        model = null
        drive.reset({ x: spawn.x, z: spawn.z, yaw: spawn.yaw, spec: specs[spawn.name] })
        invalidate()
      }
      commit.cancel = change.cancel
      return commit
    },
    park,
    control,
    nearby,
    get current() {
      return current
    },
    toggle,
    reset,
    look,
    drive,
    input,
    get rig() {
      return mounted ? model : null
    },
    get wrists() {
      return model?.wrists
    },
    get transitioning() {
      return !!transition
    },
    get mounted() {
      return mounted
    },
  }
  return api
}
