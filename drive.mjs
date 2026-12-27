import { groundPose } from './surface.mjs'
import { tune } from './handling.mjs'
import { eastBound } from './network.mjs'
import { district } from './lanes.mjs'
// Metres, seconds and radians. Position is midway between the Dream's axles.
const clamp = (x, lo, hi) => Math.max(lo, Math.min(x, hi))
export const streetZ = -41
export function onStreet(x, z, r = 0) {
  return eastBound(x, z, r, true) || (x - r > -34.8 && x + r < 53 && Math.abs(z - streetZ) + r < 7.15)
}
export class Lane {
  solids = []
  sidewalk = new Map()
  add(x, z, w, d) {
    if (Math.min(Math.abs(x) - w, Math.abs(z) - d) < 2 || Math.abs(z - streetZ) - d < 5.3)
      this.solids.push({ x, z, w, d })
    else if (Math.abs(z - streetZ) - d < 9.8) {
      const o = { x, z, w, d }
      for (let k = Math.floor((x - w - 1) / 5); k <= Math.floor((x + w + 1) / 5); k++) {
        if (!this.sidewalk.has(k)) this.sidewalk.set(k, [])
        this.sidewalk.get(k).push(o)
      }
    }
  }
  clear(x, z, r) {
    if (
      !(
        (x > 0 &&
          x + r < 5.65 &&
          Math.abs(z - 7.37) + r < 1.57 &&
          (x + r < 3.53 || Math.abs(z - 7.37) - r > 0.62)) ||
        (Math.abs(x) + r < 1.68 && z + r < 29.64 && z - r > streetZ) ||
        onStreet(x, z, r) ||
        district(x, z, r) ||
        (Math.abs(z) + r < 1.38 && Math.abs(x) + r < 19.8)
      )
    )
      return false
    if (Math.abs(z - streetZ) + r > 5.3 && Math.abs(z - streetZ) < 10) {
      const near = this.sidewalk.get(Math.floor(x / 5))
      if (near && !this.free(near, x, z, r)) return false
    }
    return this.free(this.solids, x, z, r)
  }
  free(list, x, z, r) {
    for (const o of list) {
      const dx = Math.max(0, Math.abs(x - o.x) - o.w)
      if (dx >= r) continue
      const dz = Math.max(0, Math.abs(z - o.z) - o.d)
      if (dx * dx + dz * dz < r * r) return false
    }
    return true
  }
  fits(x, z, yaw) {
    const sx = Math.sin(yaw),
      sz = Math.cos(yaw)
    for (let j = -2; j <= 2; j++) {
      const t = j * 0.34
      if (!this.clear(x + t * sx, z + t * sz, j === 1 ? 0.36 : 0.245)) return false
    }
    return true
  }
}
export class Drive {
  constructor(lane, pose) {
    this.lane = lane
    this.reset(pose)
  }
  reset(pose) {
    Object.assign(this, pose, {
      base: 1.21,
      remainder: 0,
      pressure: 0,
      throttle: 0,
      yawRate: 0,
      support: 1,
      steps: 0,
      speed: 0,
      steer: 0,
      lean: 0,
      heave: 0,
      spring: 0,
      pitch: 0,
      travel: 0,
      rpm: 1450,
      gear: 1,
      blocked: false,
    })
    groundPose(this)
  }
  advance(seconds, input) {
    // Retain fractional time, including 144 Hz and uneven display frames.
    this.remainder += seconds
    while (this.remainder + 1e-10 >= 1 / 120) {
      this.step(1 / 120, input)
      this.remainder -= 1 / 120
    }
  }
  fits(x, z, yaw) {
    if (!this.lane.fits(x, z, yaw)) return false
    if (!this.dynamicClear) return true
    const dx = 0.66 * Math.sin(yaw),
      dz = 0.66 * Math.cos(yaw)
    return (
      this.dynamicClear(x, z, 0.33) &&
      this.dynamicClear(x + dx, z + dz, 0.28) &&
      this.dynamicClear(x - dx, z - dz, 0.28)
    )
  }
  move(ds, dy, dt) {
    this.blocked = false
    if (!ds) return
    const mid = this.yaw + dy / 2,
      sn = Math.sin(mid),
      cs = Math.cos(mid),
      side = (this.base * dy) / 2
    const x = this.x + ds * sn + side * cs,
      z = this.z + ds * cs - side * sn
    if (this.contact?.(x, z, this.yaw + dy, this.speed)) {
      this.speed = 0
      this.blocked = true
      return
    }
    if (this.fits(x, z, this.yaw + dy)) {
      this.x = x
      this.z = z
      this.yaw += dy
      this.travel += ds
      return
    }
    // At grazing angles seek the nearest clear tangent. Never turn the
    // rider to fit a gap or advance through a head-on obstruction.
    for (const offset of [0.12, -0.12, 0.29, -0.29, 0.47, -0.47]) {
      const along = ds / (1 + offset * offset)
      const X = this.x + along * (sn + offset * cs),
        Z = this.z + along * (cs - offset * sn)
      if (!this.fits(X, Z, this.yaw)) continue
      this.x = X
      this.z = Z
      this.travel += along
      this.speed *= Math.exp(-dt * (1 + Math.abs(offset) * 5))
      return
    }
    this.speed = 0
    this.blocked = true
  }
  step(dt, { turn = 0, gas = 0, brake = 0, back = false, slow = false }) {
    const v = this.speed,
      speed = Math.abs(v),
      m = this.spec,
      grip = this.grip ?? 1
    const follow = (a, b, k) => a + (b - a) * (1 - Math.exp(-k * dt))
    const lock = Math.min(0.82, (m?.turn ?? 0.69) * tune.lock)
    // Blend mechanical fork lock with the lateral grip envelope.
    const curvature = Math.tan(lock) / this.base
    const limit = curvature / Math.sqrt(1 + ((curvature * v * v * tune.stability) / (6.1 * grip)) ** 2)
    const desired = Math.atan(this.base * limit * clamp(turn * tune.sensitivity, -1, 1))
    const returning = this.steer * desired <= 0 || Math.abs(desired) < Math.abs(this.steer)
    this.steer = follow(this.steer, desired, (returning ? 19 : 10 + Math.min(speed, 6)) * tune.response)
    const pedal = clamp(Number(brake) || 0, 0, 1)
    this.pressure = follow(this.pressure, pedal, pedal ? 16 : 32)
    this.throttle = follow(this.throttle, back || pedal ? 0 : clamp(gas, 0, 1), gas ? 13 : 24)
    const ratio = this.manual ? this.gear : 1
    const top = m?.max ?? 9
    const gears = m?.type === 'manual' ? 6 : 4
    const max = this.manual ? (top * ratio) / gears : top
    const force = m
      ? (m.accel *
          m.condition *
          m.reliability *
          (100 / m.mass) *
          (1 + m.power * 0.018) *
          grip *
          (this.energy ?? 1)) /
        (1 + 0.12 * (ratio - 1))
      : 3.55
    const rolling = 0.32 + 0.004 * v * v
    const drag = rolling + (this.push || this.clutch ? 0 : 0.155 * speed)
    if (pedal || (back && v > 0) || (gas && v < 0)) {
      const power = pedal ? this.pressure : 1
      this.speed =
        Math.sign(v) * Math.max(0, speed - dt * (rolling + (m?.brakes ?? 6.1) * grip * tune.brakes * power))
    } else if (back) {
      const target = -1.18 * clamp(Number(back), 0, 1)
      this.speed = v + clamp(target - v, -1.65 * dt, 4 * dt)
    } else if (v < 0) this.speed = Math.min(0, v + dt * 4)
    else if (gas) {
      // Small trigger openings settle at walking pace. Full throttle still
      // follows each motor's torque curve and the selected transmission.
      // Preserve alley-scale speed control on the lower part of R2.
      const low = Math.min(max, 10)
      const extra = clamp((gas - 0.4) / 0.6, 0, 1)
      const target = this.push ? 1.4 * gas : slow ? 1.32 : low * gas ** 1.22 + (max - low) * extra * extra
      const pull = this.push ? 1 : force * tune.power * (1 - (0.57 * v) / max) * Math.sqrt(this.throttle)
      this.speed =
        this.push && v <= target
          ? Math.min(target, v + dt * gas)
          : v + dt * clamp((target - v) * 3, -drag - (slow ? 1.3 : 0), pull)
    } else this.speed = Math.max(0, v - drag * dt)
    const ds = this.speed * dt,
      dy = (ds * Math.tan(this.steer)) / this.base
    const before = this.yaw
    this.move(ds, dy, dt)
    if (ds) {
      const prev = this.ground
      groundPose(this)
      // Compress the suspension as each contact patch climbs the slope.
      this.heave -= 0.34 * (this.ground - prev)
      if (this.ground > prev) this.speed *= Math.exp(-0.48 * (this.ground - prev))
    }
    this.yawRate = follow(this.yawRate, (this.yaw - before) / dt, 12)
    this.lean = follow(this.lean, clamp(Math.atan((this.speed * this.yawRate) / 9.81), -0.46, 0.46), 9)
    this.pitch = follow(this.pitch, clamp((this.speed - v) / dt, -7, 5) * 0.009, 9)
    this.support = follow(this.support, clamp((1.45 - this.speed) / 1.15, 0, 1), 10)
    if (this.speed < 0) this.steps -= ds * 7.2
    const road = 0.006 * Math.sin(this.z * 3.1 + this.x * 2.3) + 0.003 * Math.sin(this.x * 9 - this.z * 7.1)
    this.spring += ((road - this.heave) * 235 - 23 * tune.damping * this.spring) * dt
    this.heave += this.spring * dt
    const band = top / gears
    if (!this.manual && this.gear < gears && this.speed > this.gear * band * 0.89) this.gear++
    if (!this.manual && this.gear > 1 && this.speed < (this.gear - 1) * band * 0.74) this.gear--
    const load = Math.max(0, this.speed) / (m?.type === 'auto' ? top : band * this.gear)
    const rpm = 1450 + Math.min(1, load) * (gears === 6 ? 8200 : 6400) + gas * 680
    this.rpm += (rpm - this.rpm) * (1 - Math.exp(-8 * dt))
  }
}
