import { specs } from './catalog.mjs'
export { specs }
import { clearOf } from './bike-body.mjs'
export { clearOf }
export function permission(id) {
  return { owner: id === 2 ? 'player' : 'neighbor' }
}
export function consume(b, distance, dt, gas) {
  b.fuel = Math.max(
    0,
    b.fuel - ((specs[b.name].usage * Math.abs(distance)) / 100000) * (1 + gas * 0.42) - dt * 0.000075,
  )
}
export function clearance(lane, b, others = []) {
  const east = b.x > 200 && b.z < -54
  const road = Math.abs(b.z + 41) < 8,
    side = !road && Math.abs(b.x) > 2 && Math.abs(b.z) < 2
  const x = east
    ? b.x < 234
      ? 216
      : 252
    : b.id === 75
      ? 36
      : side || road
        ? b.x
        : Math.abs(b.x) > 20
          ? Math.sign(b.x) * (24 + Math.min(2, Math.max(0, (-b.z - 12) / 4)))
          : 0
  const z = road ? -41 + Math.sign(b.z + 41) * 3.7 : side ? 0 : b.z
  for (const shift of [0, 0.45, -0.45, 1, -1, 1.6, -1.6, 2, -2, 2.5, -2.5, 3, -3, 4, -4, 5, -5]) {
    const pose = {
      x: x + (side || road ? shift : 0),
      z: z + (side || road ? 0 : shift),
      yaw: east
        ? Math.cos(b.yaw) < 0
          ? Math.PI
          : 0
        : road || side
          ? (Math.sign(-x || 1) * Math.PI) / 2
          : Math.PI,
    }
    if (
      lane.fits(pose.x, pose.z, pose.yaw, b.name, 0, (x, z, r) =>
        others.every((o) => o === b || clearOf(o, x, z, r)),
      )
    )
      return pose
  }
}
