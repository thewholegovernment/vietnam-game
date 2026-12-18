// Local QA only. All dimensions are in metres and use the production chassis probes.
import { Drive, Lane } from './drive.mjs'
import { specs } from './garage.mjs'
export const courses = {
  alley: [
    [0, 0],
    [0, 6],
    [0.48, 12],
    [-0.48, 18],
    [0, 24],
  ],
  slalom: [
    [0, 0],
    [1.25, 5],
    [-1.25, 10],
    [1.25, 15],
    [-1.25, 20],
    [0, 25],
  ],
  hairpin: [
    [0, 0],
    [0, 4],
    [0.52, 5.3],
    [1.8, 5.8],
    [3.08, 5.3],
    [3.6, 4],
    [3.6, 0],
  ],
  parking: [
    [0, 0],
    [0, 4],
    [0.7, 7],
    [0, 10],
    [0, 14],
  ],
  straight: [
    [0, 0],
    [0, 140],
  ],
  junctions: [
    [0, 0],
    [0, 10],
    [10, 10],
    [10, 20],
    [0, 20],
    [0, 30],
  ],
  traffic: [
    [0, 0],
    [0, 28],
  ],
}
export function course(name) {
  const points = courses[name],
    walls = [],
    lane = new Lane()
  if (name === 'slalom') for (let z = 5; z <= 20; z += 5) walls.push([0, z, 0.17, 0.17])
  if (name === 'parking')
    for (let i = 0; i < 9; i++)
      for (const sign of [-1, 1]) walls.push([sign * 2.1 + (i === 4 ? 0.55 : 0), 1.5 + i * 1.5, 0.91, 0.34])
  lane.clear = (x, z, r) => {
    if (name === 'alley' && Math.abs(x) + r > 1.24) return false
    if (name === 'hairpin' && (x - r < -0.7 || x + r > 4.35 || z + r > 6.75)) return false
    if (
      name === 'junctions' &&
      Math.min(Math.abs(x), Math.abs(x - 10), Math.abs(z - 10), Math.abs(z - 20)) + r > 1.8
    )
      return false
    return walls.every(([X, Z, w, h]) => Math.abs(X - x) > w + r || Math.abs(Z - z) > h + r)
  }
  const bike = new Drive(lane, { x: 0, z: 0, yaw: 0 })
  bike.spec = specs.Dream
  const traffic =
    name === 'traffic'
      ? [
          [1.1, 24],
          [-1.1, 4],
          [0, 0],
        ]
      : []
  function update(t) {
    if (!traffic.length) return
    traffic[0][1] = 24 - 3 * t
    traffic[1][1] = 4 + 1.7 * t
    traffic[2] = [2 * (t - 3), 14]
  }
  bike.dynamicClear = (x, z, r) => traffic.every(([X, Z]) => Math.hypot(x - X, z - Z) > 0.48 + r)
  return { bike, points, walls, traffic, update }
}
