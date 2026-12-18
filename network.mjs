// Road centrelines are shared by navigation, walkable bounds and the phone.
export const mouths = [84, 216, 252]
export const hem = { x: 216, z: -60, name: 'Hẻm 182 · Nguyễn Kiệm' }
export const lanes = [
  [84, -41, 84, -68, 1.6],
  [216, -41, 216, -114, 1.72],
  [252, -41, 252, -114, 1.6],
  [216, -78, 270, -78, 1.49],
  [216, -114, 252, -114, 1.53],
  [234, -78, 234, -114, 1.34],
]
export function eastBound(x, z, r = 0, foot = false) {
  if (x < 34) return false
  const lateral = Math.abs(z + 41)
  if (x + r < 273.5 && lateral + r < (x < 55 ? 5.11 : foot ? (Math.abs(x - 135) < 16 ? 8.86 : 9.58) : 7.46)) {
    if (foot && x > 55 && lateral + r > 7.5 && Math.abs(x - 135) < 1.3 + r) return false
    return true
  }
  if (x < 80 || z > -40) return false
  return lanes.some(
    ([a, b, c, d, w]) =>
      x > Math.min(a, c) - w + r &&
      x < Math.max(a, c) + w - r &&
      z > Math.min(b, d) - w + r &&
      z < Math.max(b, d) + w - r,
  )
}
export const eastStreets = lanes.map(([x, z, u, v]) => [
  [x, z],
  [u, v],
])
const junctions = [
  [0, -41],
  [84, -41],
  [216, -41],
  [252, -41],
  [216, -78],
  [234, -78],
  [252, -78],
  [216, -114],
  [234, -114],
  [252, -114],
  [84, -68],
  [270, -78],
  // Original hẻm, rental passage, and the two doglegs onto Đường số 8.
  [0, 0],
  [0, 7.37],
  [0, 30],
  [11, 7.37],
  [-26, -41],
  [26, -41],
  [-24, 0],
  [24, 0],
  [-24, -12],
  [-26, -20],
  [24, -12],
  [26, -20],
  [-24, 12],
  [25.5, -18],
  [36, -18],
  [36, 0],
  [40, 0],
  [-35, -41],
  [274, -41],
]
const links = [
  [29, 16],
  [16, 0],
  [0, 17],
  [17, 1],
  [3, 30],
  [0, 12],
  [12, 13],
  [13, 14],
  [13, 15],
  [18, 12],
  [12, 19],
  [18, 24],
  [18, 20],
  [20, 21],
  [21, 16],
  [19, 22],
  [22, 25],
  [25, 23],
  [23, 17],
  [25, 26],
  [26, 27],
  [19, 27],
  [27, 28],
  [1, 2],
  [2, 3],
  [1, 10],
  [2, 4],
  [3, 6],
  [4, 5],
  [5, 6],
  [6, 11],
  [4, 7],
  [5, 8],
  [6, 9],
  [7, 8],
  [8, 9],
]
const cost = junctions.map((_, i) => junctions.map((_, j) => (i === j ? 0 : Infinity)))
const via = cost.map((row) => row.map((_, j) => j))
for (const [i, j] of links) {
  const [x, z] = junctions[i],
    [u, v] = junctions[j]
  // A small routing cost for narrow doglegs favours the direct exit when
  // the shortcut only saves a couple of metres. Displayed distances stay geometric.
  const dogleg = x !== u && z !== v
  cost[i][j] = cost[j][i] = Math.hypot(x - u, z - v) + (dogleg ? 4 : 0)
}
for (let k = 0; k < cost.length; k++)
  for (let i = 0; i < cost.length; i++)
    for (let j = 0; j < cost.length; j++) {
      const through = cost[i][k] + cost[k][j]
      if (through < cost[i][j]) {
        cost[i][j] = through
        via[i][j] = via[i][k]
      }
    }
const point = (i) => ({ x: junctions[i][0], z: junctions[i][1] })
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
// Project onto the actual lane, including diagonal stretches. Being on the
// far side of a block should never send a courier straight through a wall.
const segments = links.map((ends) => {
  const [a, b] = ends.map(point),
    dx = b.x - a.x,
    dz = b.z - a.z
  return { ends, a, dx, dz, len2: dx * dx + dz * dz }
})
function attach(p) {
  let best = Infinity,
    ends,
    x,
    z
  for (const seg of segments) {
    const { a, dx, dz, len2 } = seg
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / len2))
    const u = a.x + t * dx,
      v = a.z + t * dz,
      d = (u - p.x) ** 2 + (v - p.z) ** 2
    if (d < best) {
      best = d
      ends = seg.ends
      x = u
      z = v
    }
  }
  return { ends, q: { x, z } }
}
export function pathTo(start, end) {
  if (dist(start, end) < 2.5) return [start, end]
  const a = attach(start),
    b = attach(end)
  if (a.ends === b.ends) return [start, a.q, b.q, end]
  let best = Infinity,
    i,
    j
  for (const u of a.ends)
    for (const v of b.ends) {
      const d = dist(a.q, point(u)) + cost[u][v] + dist(point(v), b.q)
      if (d < best) {
        best = d
        i = u
        j = v
      }
    }
  const result = [start, a.q, point(i)]
  while (i !== j) {
    i = via[i][j]
    result.push(point(i))
  }
  return [...result, b.q, end]
}
export const lengthOf = (path) => path.reduce((n, p, i) => (i ? n + dist(p, path[i - 1]) : 0), 0)

// Pass intermediate nodes on a straight without steering across the road.
// Only point at the next turn once the player is actually near the corner.
export function waypoint(path, riding) {
  const start = path[0],
    end = path.at(-1)
  if (dist(start, end) < 3) return end
  let aim = end
  for (let i = 1; i < path.length; i++) {
    const p = path[i]
    if (dist(start, p) < (riding ? 2.6 : 1.1)) continue
    if (i === 1 && path.length > 2 && dist(start, p) < 8 && Math.abs(start.z + 41) < 8) continue
    aim = p
    break
  }
  return aim
}
