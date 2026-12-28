import { bikeHit } from './bike-body.mjs'
import { radius as playerRadius } from './collision.mjs'
import { clearOf } from './garage.mjs'
import { approach, speedLimit } from './signals.mjs'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { crash, complaints } from './health.mjs'

// Local +X faces forward. Bake coloured body panels into one draw per vehicle.
function model(kind) {
  const parts = []
  const bus = kind === 'bus',
    truck = kind === 'truck',
    taxi = kind === 'taxi'
  const length = bus ? 8 : truck ? 6 : 4.25,
    w = bus ? 2.32 : truck ? 2.18 : 1.76
  const paint = bus ? 0x289971 : truck ? 0x3876ba : taxi ? 0xffbc22 : 0x923d32
  const glass = 0x253e4b,
    white = 0xf3ebdb,
    black = 0x202025
  function add(g, c, x, y, z) {
    const a = g.attributes.position,
      colors = new Float32Array(a.count * 3),
      tint = new T.Color(c)
    for (let i = 0; i < a.count; i++) tint.toArray(colors, i * 3)
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    parts.push(g.translate(x, y, z))
  }
  const box = (c, x, y, z, l, h, d) => add(new T.BoxGeometry(l, h, d), c, x, y, z)
  const nose = length / 2
  box(black, 0, 0.43, 0, length - 0.2, 0.25, w - 0.12)
  box(paint, 0, 0.76, 0, length, 0.62, w)
  if (bus) {
    box(white, 0, 1.88, 0, length, 1.78, w)
    box(glass, 0, 1.99, 0, length + 0.02, 1.07, w + 0.012)
    box(paint, 0, 1.19, 0, length + 0.02, 0.23, w + 0.02)
    box(white, 0, 2.81, 0, length - 0.14, 0.1, w - 0.08)
    for (let i = -4; i <= 4; i++) box(black, i * 0.98, 2, 0, 0.067, 1.11, w + 0.025)
    box(glass, 2.94, 1.44, 1.18, 1, 2.1, 0.04)
    box(0xffbd30, nose + 0.02, 2.62, 0, 0.04, 0.12, 1.09)
  } else if (truck) {
    box(0xbbbdba, -0.94, 1.93, 0, 4.1, 2.24, w)
    for (let i = 0; i < 10; i++) box(0x939b9c, -2.88 + i * 0.42, 1.95, 0, 0.038, 2.14, w + 0.02)
    box(paint, 2.15, 1.77, 0, 1.7, 1.46, w - 0.09)
    box(glass, 2.28, 1.92, 0, 1.48, 0.71, w - 0.08)
    box(black, nose + 0.01, 1.08, 0, 0.04, 0.36, 1.19)
  } else {
    box(glass, -0.18, 1.25, 0, 2.39, 0.53, w - 0.16)
    box(paint, -0.18, 1.54, 0, 2.2, 0.095, w - 0.18)
    box(black, -0.18, 1.27, 0, 0.112, 0.55, w - 0.14)
    if (taxi) {
      box(white, 0, 1.69, 0, 0.39, 0.22, 0.65)
      box(0x216752, 0, 0.84, 0, 3.86, 0.15, w + 0.01)
    }
  }
  for (const side of [-1, 1]) {
    box(white, nose + 0.014, 0.78, side * w * 0.36, 0.04, 0.16, 0.34)
    box(0xee2016, -nose - 0.014, 0.77, side * w * 0.37, 0.04, 0.19, 0.29)
    box(
      black,
      bus || truck ? nose - 0.24 : 0.94,
      bus || truck ? 1.77 : 1.18,
      side * (w * 0.5 + 0.064),
      0.16,
      0.14,
      0.24,
    )
    for (const axle of [-1, 1]) {
      const r = bus || truck ? 0.435 : 0.337
      for (const [radius, z, c] of [
        [r, w / 2 - 0.09, black],
        [r * 0.56, w / 2 + 0.025, 0x969892],
      ])
        add(
          new T.CylinderGeometry(radius, radius, 0.21, 14).rotateX(Math.PI / 2),
          c,
          axle * (nose - 0.78),
          r,
          z * side,
        )
    }
  }
  box(white, nose + 0.025, 0.54, 0, 0.04, 0.13, 0.45)
  if (truck) {
    for (const side of [-1, 1]) {
      box(black, -nose - 0.024, 1.7, side * 0.49, 0.03, 1.64, 0.018)
      box(0x97a4a9, -nose - 0.039, 1.55, side * 0.49, 0.04, 0.063, 0.27)
    }
    box(0x83919b, -nose - 0.023, 1.73, 0, 0.035, 1.79, 0.023)
  }
  const mesh = new T.Mesh(mergeGeometries(parts), new T.MeshStandardMaterial({ vertexColors: true }))
  mesh.castShadow = mesh.receiveShadow = true
  return { mesh, length, w }
}

export function roadFleet(scene, ride, game, life) {
  const kinds = ['car', 'taxi', 'bus', 'truck']
  const templates = kinds.map(model)
  // Two independent directed lanes. Recycle behind the dark ends of the
  // approach tunnels, retaining the leader order (also across the seam).
  const west = -81,
    east = 320,
    span = east - west,
    count = 8
  const vehicles = Array.from({ length: count * 2 }, (_, i) => {
    const { mesh, length, w } = templates[i % 4],
      body = mesh.clone()
    scene.add(body)
    const direction = i < count ? 1 : -1
    return {
      body,
      length,
      w,
      kind: kinds[i % 4],
      direction,
      d: (((i % count) + (direction > 0 ? 0.38 : 0.76)) * span) / count,
      speed: 7,
      cruise: [9.5, 10, 7.5, 8][i % 4],
      leader: i % count === count - 1 ? i - count + 1 : i + 1,
    }
  })
  function place(v) {
    const sign = v.direction
    v.x = (sign > 0 ? west : east) + sign * v.d
    const t = T.MathUtils.clamp((v.x - 55) / 28, 0, 1)
    v.z = -41 + sign * (2.73 + 1.02 * t * t * (3 - 2 * t))
    const slope = (6 * 1.02 * t * (1 - t)) / 28
    v.fx = sign / Math.hypot(1, slope)
    v.fz = slope * Math.abs(v.fx)
    v.body.visible = v.x > -72 && v.x < 311
    v.body.position.set(v.x, 0, v.z)
    v.body.rotation.y = Math.atan2(-v.fz, v.fx)
    v.body.updateMatrixWorld(true)
  }
  vehicles.forEach(place)
  function clearance(v, x, z) {
    const dx = x - v.x,
      dz = z - v.z
    const a = Math.abs(dx * v.fx + dz * v.fz) - v.length / 2
    const b = Math.abs(dx * v.fz - dz * v.fx) - v.w / 2
    return a > 0 && b > 0 ? Math.sqrt(a * a + b * b) : Math.max(a, b)
  }
  function touches(v, x, z, r, oldX, oldZ) {
    if (Math.abs(v.x - x) > v.length / 2 + r + 0.25) return false
    const d = clearance(v, x, z)
    return d < r && (oldX === undefined || d <= clearance(v, oldX, oldZ))
  }
  let cooldown = 0
  function impact(heavy) {
    if (cooldown > 0 || game.state.inside || game.seated) return
    cooldown = 3
    const loss = heavy == null ? 0 : crash(game.state, heavy)
    const line = complaints[Math.floor(Math.random() * complaints.length)]
    game.street.alert(line + (loss ? '  −' + loss + ' HP' : ''))
    if (globalThis.speechSynthesis && document.querySelector('#ambient')?.checked) {
      const voice = speechSynthesis.getVoices().find((v) => v.lang.startsWith('vi'))
      if (voice) {
        const words = new SpeechSynthesisUtterance(line)
        words.voice = voice
        speechSynthesis.speak(words)
      }
    }
    if (ride.mounted) ride.drive.speed = 0
  }
  function update(dt) {
    cooldown = Math.max(0, cooldown - dt)
    const p = ride.mounted ? ride.drive : game.player
    for (const v of vehicles) {
      const next = vehicles[v.leader]
      const gap = ((next.d - v.d + span) % span) - (v.length + next.length) / 2
      const signal = approach(v.x, v.z, v.fx, v.fz, v.length / 2)
      // Reserve enough exit space before entering a junction behind a queue.
      const queue =
        signal && next.speed < 1 && gap < signal.gap + v.length + 2 * (signal.j === 135 ? 19.1 : 5) + 2
      const stop = queue ? { ...signal, color: 'red' } : signal
      let clear = gap - 1.7
      function yieldTo(x, z, r) {
        const along = (x - v.x) * v.fx + (z - v.z) * v.fz
        if (along <= 0 || along > 23 || Math.abs((x - v.x) * v.fz - (z - v.z) * v.fx) > v.w / 2 + r) return
        clear = Math.min(clear, along - v.length / 2 - r - 0.65)
      }
      for (const b of life.pool) if (!b.offDuty && b.band !== 2 && b.p) yieldTo(b.p.x, b.p.z, 0.86)
      for (const a of life.crossing) if (a.visible) yieldTo(a.x, a.z, 0.25)
      for (const b of ride.garage) if (b !== ride.current || !ride.mounted) yieldTo(b.x, b.z, 1)
      if (!game.state.inside && !game.seated) yieldTo(p.x, p.z, ride.mounted ? 1 : playerRadius)
      const room = Math.max(0, clear)
      const limit = Math.min(v.cruise, Math.sqrt(6 * room), room / Math.max(dt, 0.001), speedLimit(stop, dt))
      v.speed = limit < 1e-7 ? 0 : Math.min(v.speed + dt * 1.65, limit)
      v.waitTime = v.speed < 0.08 ? (v.waitTime || 0) + dt : 0
      const old = v.d
      v.d = (v.d + dt * v.speed) % span
      place(v)
      if (
        ride.mounted
          ? bikeHit(p.spec?.name, p.x, p.z, p.yaw ?? 0, p.steer, (x, z, r) => touches(v, x, z, r))
          : touches(v, p.x, p.z, playerRadius)
      ) {
        if (!v.waiting && (v.speed > 1.1 || (ride.mounted && Math.abs(p.speed) > 1.1))) impact(true)
        v.waiting = true
        v.speed = 0
        v.d = old
        place(v)
      } else v.waiting = false
    }
  }
  function collision(x, z, yaw, speed) {
    return bikeHit(ride.drive.spec?.name, x, z, yaw, ride.drive.steer, (X, Z, r) => {
      // At push speed the drive solver compares each section with its previous pose.
      if (Math.abs(speed) > 1.1 && vehicles.some((v) => touches(v, X, Z, r))) {
        if (Math.abs(speed) > 1.1) impact(true)
        return true
      }
      if (
        Math.abs(speed) > 1.1 &&
        [life.crossing, game.street.roster].some((list) =>
          list.some((a) => a.visible && Math.hypot(X - a.x, Z - a.z) < r + 0.24),
        )
      ) {
        impact(null)
        return true
      }
      if (Math.abs(speed) > 1.1 && ride.garage.some((b) => b !== ride.current && !clearOf(b, X, Z, r))) {
        impact(false)
        return true
      }
      if (
        Math.abs(speed) > 1.1 &&
        life.pool.some((b) => !b.offDuty && b.band !== 2 && !clearOf(b, X, Z, r))
      ) {
        impact(false)
        return true
      }
      return false
    })
  }
  return {
    vehicles,
    update,
    collision,
    clear: (x, z, r, oldX, oldZ) => !vehicles.some((v) => touches(v, x, z, r, oldX, oldZ)),
  }
}
