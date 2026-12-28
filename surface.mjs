// Match the sloped sections and breaks in boulevard.js and avenue.js.
import { mouths } from './network.mjs'
export function pavement(x, z) {
  if (Math.abs(x) < 3 && z <= -48.5 && z >= -59.8) return 0.122
  const edge = Math.abs(z + 41)
  if (edge < 5.15 || edge > 10.8) return 0
  let rise
  if (x >= 55) {
    if (x > 279 || (x >= 119 && x <= 151)) return 0
    rise = edge - 7.54
    if (z < -41) for (const m of mouths) rise = Math.min(rise, Math.abs(x - m) - 3)
  } else {
    rise = Math.min(edge - 5.15, 53 - x, 7.94 - edge + 0.35)
    if (z > -41) rise = Math.min(rise, Math.abs(x) - 3, Math.abs(Math.abs(x) - 26) - 3)
  }
  const u = Math.max(0, Math.min(1, rise / 0.35))
  return 0.122 * u * u * (3 - 2 * u)
}
export function groundPose(b) {
  const half = b.base / 2,
    dx = half * Math.sin(b.yaw),
    dz = half * Math.cos(b.yaw)
  const front = pavement(b.x + dx, b.z + dz),
    rear = pavement(b.x - dx, b.z - dz)
  b.ground = (front + rear) * 0.5
  b.grade = Math.atan2(front - rear, b.base)
}
