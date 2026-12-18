// Top speeds in km/h, converted to m/s for Drive, mass in kg, consumption in L/100 km.
export const specs = Object.fromEntries(
  [
    ['Dream', 'semi', 6, 3.4, 72, 98, 0.69, 6, 3.8, 1.9, 0.78, 0.91],
    ['Wave', 'semi', 6.1, 3.65, 82, 97, 0.72, 6.2, 3.7, 1.75, 0.88, 0.95],
    ['Vision', 'auto', 6.6, 3.5, 78, 99, 0.74, 6.4, 4.9, 1.85, 0.92, 0.98],
    ['AirBlade', 'auto', 9, 4.1, 96, 113, 0.64, 7, 4.4, 2.2, 0.94, 0.97],
    ['SHMode', 'auto', 8.2, 3.8, 90, 116, 0.66, 6.8, 5.6, 2.15, 0.96, 0.99],
    ['Exciter', 'manual', 13, 5, 115, 121, 0.59, 7.6, 5.4, 2.35, 0.92, 0.96],
  ].map(([name, type, power, accel, max, mass, turn, brakes, tank, usage, condition, reliability]) => [
    name,
    { name, type, power, accel, max: max / 3.6, mass, turn, brakes, tank, usage, condition, reliability },
  ]),
)
export function permission(id) {
  return { owner: id === 2 ? 'player' : 'neighbor', loan: true }
}
export function consume(b, distance, dt, gas) {
  b.fuel = Math.max(
    0,
    b.fuel - ((specs[b.name].usage * Math.abs(distance)) / 100000) * (1 + gas * 0.42) - dt * 0.000075,
  )
}
export function clearance(lane, b, others = []) {
  if (b.x > 200 && b.z < -54)
    return { x: b.x < 234 ? 216 : 252, z: b.z, yaw: Math.cos(b.yaw) < 0 ? Math.PI : 0 }
  const road = Math.abs(b.z + 41) < 8,
    side = !road && Math.abs(b.x) > 2 && Math.abs(b.z) < 2
  const x =
    b.id === 75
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
      yaw: road || side ? (Math.sign(-x || 1) * Math.PI) / 2 : Math.PI,
    }
    if (
      lane.fits(pose.x, pose.z, pose.yaw) &&
      others.every(
        (o) =>
          o === b ||
          [-0.66, 0, 0.66].every((t) =>
            clearOf(o, pose.x + t * Math.sin(pose.yaw), pose.z + t * Math.cos(pose.yaw), 0.36),
          ),
      )
    )
      return pose
  }
}

export function clearOf(b, x, z, r) {
  const dx = x - b.x,
    dz = z - b.z
  if (Math.abs(dx) > 1.45 || Math.abs(dz) > 1.45) return true
  const u = Math.sin(b.yaw),
    v = Math.cos(b.yaw),
    t = Math.max(-0.64, Math.min(0.64, dx * u + dz * v))
  return (dx - t * u) ** 2 + (dz - t * v) ** 2 > (r + 0.21) ** 2
}
