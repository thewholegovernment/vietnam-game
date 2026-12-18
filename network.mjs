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
  if (x + r < 273.5 && lateral + r < (x < 55 ? 5.11 : foot ? 8.86 : 7.46)) {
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
]
const links = [
  [0, 1],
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
  cost[i][j] = cost[j][i] = Math.hypot(x - u, z - v)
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
function attach(p) {
  if (p.x < 34 && p.z > -34) {
    const q = Math.abs(p.x) > 17 ? { x: 0, z: 0 } : { x: 0, z: p.z }
    return { ends: [0], q }
  }
  let best = Infinity,
    result
  for (const ends of links) {
    const [a, b] = ends.map(point)
    const q = { x: Math.max(a.x, Math.min(b.x, p.x)), z: Math.max(b.z, Math.min(a.z, p.z)) }
    const d = dist(p, q)
    if (d < best) {
      best = d
      result = { ends, q }
    }
  }
  return result
}
export function pathTo(start, end) {
  if (start.x < 34 && end.x < 34) {
    if (start.z > -34 && end.z > -34) return [start, end]
    if (start.z <= -34 && end.z <= -34) return [start, end]
    return [start, point(0), end]
  }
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
