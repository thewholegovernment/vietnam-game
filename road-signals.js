import { register } from './solid-geometry.mjs'
import * as T from 'three'
import { approach, junctions, advanceLights, phase, crossing, fine } from './signals.mjs'
import { movingPerson } from './cast.js'
export function signals(scene, game, ride, camera, shade) {
  const root = new T.Group()
  scene.add(root)
  const steel = new T.MeshStandardMaterial({ color: 0x394043 })
  function bar(parent, x, y, z, w, h, d, mat = steel) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat)
    m.position.set(x, y, z)
    parent.add(m)
    return m
  }
  const displays = [false, true].map((cross) => {
    const c = document.createElement('canvas')
    c.width = 384
    c.height = 128
    const texture = new T.CanvasTexture(c)
    texture.colorSpace = T.SRGBColorSpace
    const material = new T.MeshBasicMaterial({ map: texture, side: T.DoubleSide })
    let last
    function update() {
      const { seconds, color } = phase(cross)
      if (last === seconds + color) return
      last = seconds + color
      const ctx = c.getContext('2d')
      ctx.fillStyle = '#131815'
      ctx.fillRect(0, 0, 384, 128)
      for (const [i, key] of ['red', 'yellow', 'green'].entries()) {
        ctx.beginPath()
        ctx.arc(47 + i * 84, 64, 36, 0, 2 * Math.PI)
        ctx.fillStyle = key === color ? '#' + ['ff3324', 'ffcc13', '39ff83'][i] : '#363c38'
        ctx.fill()
        if (key === color) {
          ctx.font = 'bold 98px monospace'
          ctx.fillText(String(seconds).padStart(2, '0'), 257, 98)
        }
      }
      texture.needsUpdate = true
    }
    update()
    return { material, update }
  })
  const officers = []
  const white = new T.MeshBasicMaterial({ color: 0xf8f4db })
  for (const j of junctions) {
    for (const cross of [false, true])
      for (const side of [-1, 1]) {
        if (cross && j !== 135 && side === 1) continue
        const post = new T.Group()
        post.position.set(
          cross ? j : j + side * (j === 135 ? 19.1 : 5),
          0,
          cross ? -41 + side * (j === 135 ? 10.67 : 9.5) : -41,
        )
        post.rotation.y = cross ? (side === 1 ? 0 : Math.PI) : (side * Math.PI) / 2
        root.add(post)
        const width = cross && j !== 135 ? 1.55 : 8.16
        const x = cross && j === 135 ? -7.6 : -width / 2
        const pole = bar(post, -width, 2.9, 0, 0.11, 5.8, 0.11)
        pole.updateWorldMatrix(true, false)
        if (ride.drive.lane) register(ride.drive.lane, pole.geometry, pole.matrixWorld, 'Đèn giao thông')
        bar(post, (x - width) / 2, 5.6, 0, x + width + 0.16, 0.1, 0.1)
        bar(post, x, 0.052, 0, cross ? 2.6 : 6.65, 0.02, 0.21, white)
        for (const [u, y, w] of [
          [x, 5.55, 2.16],
          [-width, 3.22, 1.38],
        ]) {
          bar(post, u, y, 0, w + 0.06, w / 3 + 0.06, 0.18)
          const sign = new T.Mesh(new T.PlaneGeometry(w, w / 3), displays[+cross].material)
          sign.position.set(u, y, 0.1)
          post.add(sign)
        }
      }
    const person = movingPerson(
      {
        i: 10 + 3 * officers.length,
        x: j + (j === 135 ? 17 : 3),
        z: -33,
        floor: 0.12,
        yaw: Math.PI,
        phase: 0,
        action: 'patrol',
        p: { age: 32, woman: false, bike: null, look: 'trafficOfficer' },
      },
      shade,
    )
    person.display(performance.now() / 1000, 1, Infinity)
    person.actor.name = 'CSGT ' + j
    root.add(person.actor)
    officers.push(person)
  }
  root.updateMatrixWorld(true)
  const s = game.state
  const timer = document.createElement('output')
  timer.id = 'lightTimer'
  timer.hidden = true
  document.querySelector('#shift').append(timer)
  let ticketed

  function catchPlayer(reason) {
    const busted = s.job?.picked && s.job.shady
    if (ride.mounted) ride.drive.speed = 0
    const amount = fine(s)
    game.street.alert(
      'CSGT · ' + reason + (busted ? ' · Tịch thu hàng' : '') + ' −' + amount.toLocaleString('vi-VN') + 'đ',
    )
    game.persist()
  }
  function tick(dt) {
    advanceLights(dt)
    const job = s.job
    if (job?.picked && job.shady && job.inspectAt != null) {
      const p = ride.mounted ? ride.drive : game.player
      if (job.lastPos) job.inspectAt -= Math.min(3, Math.hypot(p.x - job.lastPos.x, p.z - job.lastPos.z))
      job.lastPos = { x: p.x, z: p.z }
      if (job.inspectAt <= 0) catchPlayer('Kiểm tra đột xuất')
    }
    const d = ride.drive
    const light = ride.mounted && approach(d.x, d.z, Math.sin(d.yaw), Math.cos(d.yaw), 0.94)
    timer.hidden = !light
    if (light) {
      const label = String(light.seconds).padStart(2, '0')
      if (timer.textContent !== label) timer.textContent = label
      timer.style.color = { yellow: '#ffd045', green: '#57ee90', red: '#ff6656' }[light.color]
    }
    if (!light || light.color !== 'red' || light.j !== ticketed) ticketed = null
    displays.forEach((d) => d.update())
    if (s.patrolDay !== s.day) {
      s.patrolDay = s.day
      s.unwatched = junctions[Math.floor(Math.random() * junctions.length)]
    }
    officers.forEach(({ actor, display }, i) => {
      const distance = camera ? camera.position.distanceTo(actor.position) : Infinity
      actor.visible = junctions[i] !== s.unwatched && (!camera || distance < 70)
      if (actor.visible) display(performance.now() / 1000, dt, distance)
    })
  }
  tick(0)
  function stop(x, z) {
    const light = crossing(ride.drive, x, z, 0.94)
    if (!light) return false
    if (light.color === 'red' && ride.drive.horn) {
      if (light.j === s.unwatched) return false
      if (ticketed !== light.j) {
        ticketed = light.j
        catchPlayer('Vượt đèn đỏ')
      }
    }
    return true
  }
  return { tick, stop }
}
