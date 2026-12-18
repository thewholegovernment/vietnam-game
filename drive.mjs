import { eastBound } from './network.mjs'
import { district } from './lanes.mjs'
// Metres, seconds and radians. Position is midway between the Dream's axles.
const clamp = (x, lo, hi) => Math.max(lo, Math.min(x, hi))
export const streetZ = -41
export function onStreet(x, z, r = 0) {
  return eastBound(x, z, r) || (Math.abs(x) + r < 34.8 && Math.abs(z - streetZ) + r < 5.11)
}
export class Lane {
  solids = []
  add(x, z, w, d) {
    if (Math.min(Math.abs(x) - w, Math.abs(z) - d) < 2 || Math.abs(z - streetZ) - d < 5.3)
      this.solids.push({ x, z, w, d })
  }
  clear(x, z, r) {
    if (!(
      (x > 0 &&
        x + r < 5.65 &&
        Math.abs(z - 7.37) + r < 1.57 &&
        (x + r < 3.53 || Math.abs(z - 7.37) - r > 0.62)) ||
      (Math.abs(x) + r < 1.68 && z + r < 29.64 && z - r > streetZ) ||
      onStreet(x, z, r) ||
      district(x, z, r) ||
      (Math.abs(z) + r < 1.38 && Math.abs(x) + r < 19.8)
    ))
      return false
    for (const o of this.solids) {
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
  }
  advance(seconds, input) {
    const steps = Math.ceil(seconds * 120)
    for (let i = 0; i < steps; i++) this.step(seconds / steps, input)
  }
  step(dt, { turn, gas, brake, back }) {
    const v = this.speed
    const m = this.spec,
      grip = this.grip ?? 1
    const ratio = this.manual ? this.gear : 1
    const limit = m ? Math.min(m.max, this.manual ? this.gear * 3.3 : m.max) : 9
    const force = m
      ? (m.accel * m.condition * (100 / m.mass) * (1 + m.power * 0.018) * grip * (this.energy ?? 1)) /
        (1 + 0.12 * (ratio - 1))
      : 3.55
    const steering = (clamp(turn, -1, 1) * (m?.turn ?? 0.66) * grip) / (1 + 0.045 * v * v)
    this.steer += (steering - this.steer) * (1 - Math.exp(-10 * dt))
    const drag = 0.38 + 0.034 * v * v
    if (brake || (back && v > 0) || (gas && v < 0))
      this.speed = Math.sign(v) * Math.max(0, Math.abs(v) - (m?.brakes ?? 6.1) * grip * dt)
    else if (back) this.speed = Math.max(-1.25, v - 1.7 * dt)
    else if (this.push && gas) this.speed = Math.min(1.4, v + gas * dt)
    else if (gas)
      this.speed =
        v > limit
          ? Math.max(limit, v - 2 * dt)
          : Math.min(limit, v + force * (1 - (0.65 * v) / limit) * gas * dt)
    else this.speed = Math.sign(v) * Math.max(0, Math.abs(v) - drag * dt)
    // Rear contact follows the bike heading, front contact follows the fork.
    const ds = this.speed * dt,
      dy = (ds * Math.tan(this.steer)) / 1.21
    const mid = this.yaw + dy / 2
    const x = this.x + ds * Math.sin(mid) + 0.605 * dy * Math.cos(mid)
    const z = this.z + ds * Math.cos(mid) - 0.605 * dy * Math.sin(mid)
    this.blocked =
      !!ds &&
      (!this.lane.fits(x, z, this.yaw + dy) ||
        (this.dynamicClear &&
          (!this.dynamicClear(x, z, 0.33) ||
            !this.dynamicClear(x + 0.66 * Math.sin(mid), z + 0.66 * Math.cos(mid), 0.28) ||
            !this.dynamicClear(x - 0.66 * Math.sin(mid), z - 0.66 * Math.cos(mid), 0.28))))
    if (this.blocked) this.speed = 0
    else {
      this.x = x
      this.z = z
      this.yaw += dy
      this.travel += ds
    }
    const lateral = (this.speed * this.speed * Math.tan(this.steer)) / 1.21
    this.lean += (clamp(Math.atan(lateral / 9.81), -0.39, 0.39) - this.lean) * (1 - Math.exp(-6 * dt))
    this.pitch += (clamp((this.speed - v) / dt, -6, 4) * 0.008 - this.pitch) * (1 - Math.exp(-7 * dt))
    const road = 0.004 * Math.sin(this.travel * 3.8) + 0.002 * Math.sin(this.travel * 11)
    this.spring += ((road - this.heave) * 225 - 21 * this.spring) * dt
    this.heave += this.spring * dt
    if (!this.manual && this.gear < 4 && this.speed > this.gear * 2.55 + 0.6) this.gear++
    if (!this.manual && this.gear > 1 && this.speed < (this.gear - 1) * 2.55 - 0.35) this.gear--
    const rpm =
      1450 +
      Math.max(0, this.speed) * (m?.type === 'auto' ? 490 : [0, 1160, 705, 510, 398, 340, 300][this.gear]) +
      gas * 680
    this.rpm += (rpm - this.rpm) * (1 - Math.exp(-8 * dt))
  }
}
