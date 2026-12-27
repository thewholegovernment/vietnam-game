import { phase, junctions } from './signals.mjs'
import * as T from 'three'
import { pavement } from './surface.mjs'
import { streetZ as Z } from './drive.mjs'

// Local loops use the same distance parameter as the long through routes.
// Rotate the template 180 degrees for the north side of Nguyễn Kiệm.
const errands = {
  0: [0, 1, 11.5, 0],
  2: [0, 1, -12.6, 0.49],
  3: [216, -1, 205, 0.16],
  5: [252, -1, 240, 0.65],
}
export function errand(i) {
  const config = errands[i]
  if (!config) return
  const [mouth, side, bay, phase] = config
  const curb = side === 1 ? 5.15 : 7.54
  const pts = []
  function add(x, z) {
    pts.push(new T.Vector3(mouth + side * x, 0, Z + side * z))
  }
  const lane = curb - 1.48
  const stop = (bay - mouth) * side
  function park() {
    if (stop < 0 || stop > 12) add(stop - 7, lane)
    add(stop - 4, lane + 0.32)
    add(stop - 1.4, curb + 0.29)
    add(stop, curb + 0.52)
    add(stop + 1.4, curb + 0.29)
    add(stop + 4, lane + 0.32)
    add(stop + 7, lane)
  }
  add(-0.85, 10.6)
  add(-0.62, 11.21)
  add(0, 11.45)
  add(0.62, 11.21)
  add(0.85, 10.6)
  add(0.85, curb + 1.16)
  add(1.42, lane + 0.82)
  add(3, lane)
  if (stop > 0) park()
  const right = side > 0 ? 36 : 19,
    left = side > 0 ? -24 : -15
  // Keep the return leg close to the centre line.
  for (let k = 0; k <= 10; k++) {
    const t = (Math.PI * k) / 10,
      r = (lane + 1.17) / 2
    add(right + r * Math.sin(t), lane - r * (1 - Math.cos(t)))
  }
  for (let k = 1; k < 6; k++) add(right + ((left - right) * k) / 6, -1.17)
  for (let k = 0; k <= 10; k++) {
    const t = (Math.PI * k) / 10,
      r = (lane + 1.17) / 2
    add(left - r * Math.sin(t), lane - r * (1 + Math.cos(t)))
  }
  if (stop < 0) park()
  add(-3, lane)
  add(-1.42, lane + 0.82)
  add(-0.85, curb + 1.16)
  const path = new T.CatmullRomCurve3(pts, true)
  path.arcLengthDivisions = 1200
  path.updateArcLengths()
  const length = path.getLength()
  let best = Infinity,
    at = 0
  const v = new T.Vector3()
  for (let j = 0; j < length * 10; j++) {
    path.getPointAt(j / (length * 10), v)
    const d = Math.hypot(v.x - bay, v.z - Z - side * (curb + 0.52))
    if (d < best) {
      at = j / 10
      best = d
    }
  }
  return { mouth, side, curb, bay, at, path, phase, duration: 10 + i * 1.25 }
}
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
export function errandSpeed(b, dt, pool, minute) {
  const { side, curb, mouth, at, duration } = b.errand
  const remaining = (at - b.d + b.length) % b.length
  const x = (b.p.x - mouth) * side,
    z = (b.p.z - Z) * side
  b.turn = 0
  if (b.park > 0) {
    b.park = Math.max(0, b.park - dt)
    if (!b.park) b.depart = true
    if (b.park < 1.6) b.turn = -1
    return 0
  }
  if (b.depart) {
    if (remaining < 0.1 || remaining > b.length - 5) {
      b.turn = -1
      // Shoulder check before moving out into a stream of scooters.
      if (
        (remaining < 0.1 || remaining > b.length - 1.6) &&
        pool.some(
          (o) =>
            o !== b &&
            !o.offDuty &&
            side * o.dir.x > 0.7 &&
            Math.abs(o.p.z - Z - side * (curb - 1.4)) < 1.45 &&
            (b.p.x - o.p.x) * side > 0 &&
            (b.p.x - o.p.x) * side < 1.8 + o.speed * 1.35,
        )
      )
        return 0
      return 1.85
    }
    b.depart = false
  }
  if (remaining < 8 && minute >= 360 && minute < 1290) {
    b.turn = 1
    if (remaining < 0.05) {
      b.park = duration
      b.speed = 0
      return 0
    }
    return Math.max(0.24, Math.min(3.3, remaining * 1.3))
  }
  if (z > curb - 2 && Math.abs(x) < 5) {
    b.turn = z < curb + 1.5 ? 1 : 0
    if (x > 0 && x < 1.15 && z < curb + 1.6 && z > curb + 0.14) {
      for (const o of pool) {
        if (o === b || o.offDuty || o.dir.x * side < 0.65) continue
        const gap = (mouth - o.p.x) * side
        if (gap > -2 && gap < o.speed * 1.6 + 2 && Math.abs(o.p.z - Z - side * (curb - 1.5)) < 1.6)
          return Math.max(0, (z - curb - 0.65) * 1.5)
      }
    }
    return z > curb + 2 ? 1.33 : 2.1
  }
  return Math.abs(b.dir.x) < 0.97 ? 2.55 : 5.6
}

// A passing rider reserves a parallel line until the rear wheel is clear.
// Test projected gaps both ahead and behind before moving laterally.
export function passLine(b, pool, dt) {
  const { p, dir } = b
  b.checkIn = (b.checkIn || 0) - dt
  const side = Math.sign(dir.x)
  const limit = p.x < 55 ? 4.62 : 6.98
  const base = (p.z - Z) * side + b.offset
  if (b.errand || b.band > 1 || Math.abs(dir.x) < 0.97 || p.x < -21 || p.x > 253 || base < 0.5) {
    b.pass = null
    return 0
  }
  if (b.pass) {
    const lead = b.pass
    if (
      lead.offDuty ||
      (p.x - lead.p.x) * side > 2.65 ||
      Math.abs(lead.p.x - p.x) > 11 ||
      b.passTime <= 0 ||
      base - b.line > limit ||
      base - b.line < 0.55
    ) {
      b.pass = null
      b.checkIn = 0.42
    } else {
      b.passTime -= dt
      return b.line
    }
  }
  if (b.checkIn > 0 || Math.abs(b.offset) > 0.2) return 0
  b.checkIn = 0.18 + 0.024 * (b.i % 5)
  let leader,
    nearest = 8.6
  for (const o of pool) {
    if (o === b || o.offDuty || o.band > 1 || o.dir.x * side < 0.7 || Math.abs(o.p.z - p.z) > 0.95) continue
    const gap = (o.p.x - p.x) * side
    if (gap > 1.65 && gap < nearest) {
      leader = o
      nearest = gap
    }
  }
  if (!leader || leader.speed > Math.max(3.4, b.speed - 1.05)) return 0
  for (const sign of b.i % 2 ? [1, -1] : [-1, 1]) {
    const line = (leader.p.z - Z) * side + sign * 1.22
    if (line < 0.59 || line > limit || Math.abs(line - base) > 1.85) continue
    const blocked = pool.some((o) => {
      if (o === b || o === leader || o.offDuty || o.band === 2) return false
      const gap = (o.p.x - p.x) * side
      if (gap < -10 || gap > nearest + 4) return false
      const lateral = (o.p.z - Z) * side
      const future = o.pass ? lateral + o.offset - o.line : lateral + o.dir.z * o.speed * 0.62 * side
      return (
        Math.min(lateral, future) < line + 1 &&
        Math.max(lateral, future) > line - 1 &&
        gap > -2.3 - Math.max(0, o.speed - b.speed) * 1.45
      )
    })
    if (!blocked) {
      b.pass = leader
      b.passTime = 5.8
      b.line = base - line
      return b.line
    }
  }
  return 0
}

export function walkers() {
  return [6, -19.5, 75, 166, 226, 258].map((x, j) => {
    const curb = x < 55 ? 5.15 : 7.54
    const side = j % 2 ? -1 : 1
    return {
      x,
      z: Z + side * (curb + 0.6),
      curb,
      side,
      i: 20 + j,
      p: {
        age: 26 + 6 * j,
        bike: null,
        shirt: [0x83628b, 0x55827a, 0x95565a, 0xc2ae94, 0x5673a1, 0x945535][j],
      },
      phase: 0,
      yaw: side > 0 ? Math.PI : 0,
      action: 'phone',
      pause: 1 + j * 1.8,
      wait: 0,
      legs: 0,
      visible: true,
    }
  })
}
export function cross(a, pool, player, mounted, dt, minute, rain) {
  const { side, curb } = a
  const progress = (Z - a.z) * side
  const speed = (1.12 + 0.1 * (a.i % 4)) * (1 + rain * 0.15)
  const atEdge = progress < -curb + 0.06,
    centre = Math.abs(progress) < 0.08
  a.floor = 0.018 + pavement(a.x, a.z)
  a.moving = false
  a.request = 0
  a.visible = (minute >= 320 && minute < 1330) || progress > -curb + 0.06 || !!a.committed
  if (atEdge && junctions.some((x) => Math.abs(a.x - x) <= 10) && phase(true).color !== 'green') {
    a.action = 'phone'
    return
  }
  if (a.pause > 0 || !a.visible) {
    a.pause = Math.max(0, a.pause - dt)
    a.action = 'phone'
    return
  }
  a.action = 'travel'
  const check = !a.committed && (atEdge || centre)
  let blocked = false
  const inspect = (x, z, vx, vz, human) => {
    const gap = a.x - x,
      dz = (a.z - z) * side
    if (Math.abs(gap) > 22 || dz < 0 || dz > curb + 1.2) return
    if (Math.abs(gap) < (human && !mounted ? 0.65 : 1.35) && dz < 1.15) blocked = true
    if (!check || Math.abs(vx) < 0.15 || gap * vx <= 0) return
    const t = gap / vx
    if (t < 3.1 && Math.abs(dz - (speed + side * vz) * t) < (human ? 2.25 : 1.65)) blocked = true
  }
  for (const o of pool) {
    if (o.offDuty || o.band === 2 || Math.abs(o.p.x - a.x) > 22) continue
    inspect(o.p.x, o.p.z, o.dir.x * o.speed, o.dir.z * o.speed, false)
  }
  inspect(
    player.x,
    player.z,
    mounted ? player.speed * Math.sin(player.yaw) : 0,
    mounted ? player.speed * Math.cos(player.yaw) : 0,
    true,
  )
  const looking = check && (a.wait < 0.62 || blocked)
  a.yaw = (side > 0 ? Math.PI : 0) + (looking ? (centre ? -1 : 1) * 0.93 : 0)
  if (looking || blocked) {
    a.wait += dt
    if (a.wait > 1.75) a.request = 1
    return
  }
  a.wait = 0
  a.committed = true
  a.moving = true
  a.z -= side * dt * speed
  a.phase += dt * speed * 5.6
  if (progress < 0 && (Z - a.z) * side >= 0) {
    a.z = Z
    a.committed = false
  }
  if ((Z - a.z) * side >= curb + 0.61) {
    a.side = -side
    a.committed = false
    a.legs++
    a.pause = 13 + ((a.i * 13 + a.legs * 7) % 31)
    a.action = 'phone'
  }
}

// Interpolate the rider independently of the upright parked chassis.
export function shopper(b) {
  const { side, duration } = b.errand
  const a = (b.customer ??= {
    i: 30 + b.i,
    p: { age: 26 + b.i * 3, bike: b.variant, shirt: [0x568772, 0, 0x657392, 0x9e6048, 0, 0x827087][b.i] },
    phase: 0,
    ownChassis: true,
  })
  const t = b.park ? Math.min(duration - b.park, b.park) : 0
  const swing = clamp(t / 0.72, 0, 1)
  const walk = clamp((t - 0.72) / 0.86, 0, 1)
  a.seat = 1 - swing * swing * (3 - 2 * swing)
  a.x = b.p.x + side * walk * 0.48
  a.z = b.p.z + side * ((1 - a.seat) * 0.54 + walk * 0.54)
  a.floor = b.p.y
  a.wet = b.wet
  a.phase = walk * 5.3
  a.moving = walk > 0 && walk < 1
  a.action = t < 0.72 ? 'travel' : walk < 1 ? 'walk' : 'buy'
  a.yaw =
    t < 0.72 ? b.group.rotation.y : (side > 0 ? 0 : Math.PI) + (a.moving ? (b.park < 2 ? -2.42 : 0.72) : 0)
  return a
}
