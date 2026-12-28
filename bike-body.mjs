import { shape } from './collision.mjs'
// Rear/front limits from the full resolution fleet, steering pivot at front axle.
export const profiles = {
  Vision: [1.011, 0.915, 0.6385],
  Wave: [1.022, 0.892, 0.612],
  AirBlade: [0.994, 0.894, 0.643],
  SHMode: [1.023, 0.929, 0.652],
  Exciter: [1.042, 0.934, 0.645],
  Dream: [1.006, 0.885, 0.605],
}
export const trafficNames = Object.keys(profiles)
const sections = {}
for (const [name, [rear, front, pivot]] of Object.entries(profiles)) {
  const body = name === 'Dream' || name === 'Wave' ? 0.155 : 0.19
  sections[name] = [
    [0, 0.115 - rear, 0.115],
    [0, -0.67, body],
    [0, -0.43, body],
    [0, -0.18, body],
    [0, 0.07, 0.16],
    [0, 0.31, body],
    [0, pivot, 0.1],
    [0, front - 0.09, 0.09],
    [-0.283, pivot - 0.31, 0.062],
    [0.283, pivot - 0.31, 0.062],
  ]
}
// Return true as soon as a section overlaps.
export function bikeHit(name, x, z, yaw, turn, test) {
  const parts = sections[name] || sections.Dream
  const s = Math.sin(yaw),
    c = Math.cos(yaw),
    a = Math.sin(turn),
    b = Math.cos(turn)
  for (let i = 0; i < parts.length; i++) {
    let [u, v, r] = parts[i]
    if (i >= 6 && turn) {
      const pivot = parts[6][1],
        d = v - pivot
      v = pivot + d * b - u * a
      u = u * b + d * a
    }
    if (test(x + u * c + v * s, z + v * c - u * s, r, i)) return true
  }
  return false
}
export function clearOf(b, x, z, r) {
  const p = b.p || b
  if (Math.abs(x - p.x) > 1.1 + r || Math.abs(z - p.z) > 1.1 + r) return true
  const yaw = b.dir ? Math.atan2(b.dir.x, b.dir.z) + (b.steer || 0) : b.yaw
  return !bikeHit(
    b.spec?.name || b.name || trafficNames[b.variant % 6],
    p.x,
    p.z,
    yaw,
    b.dir ? 0 : (b.steer ?? (b.fresh ? -0.19 : 0)),
    (X, Z, R) => (X - x) ** 2 + (Z - z) ** 2 < (R + r) ** 2,
  )
}

// Only materialize nearby parked sections for walking. Invalidate on a
// parking pose change or when a fresh bike straightens its handlebars.
const parked = new WeakMap()
export function parkedSections(garage, p, reach, out) {
  out.length = 0
  for (const b of garage) {
    if (Math.abs(p.x - b.x) > reach + 1.4 || Math.abs(p.z - b.z) > reach + 1.4) continue
    let entry = parked.get(b)
    if (!entry || entry.x !== b.x || entry.z !== b.z || entry.yaw !== b.yaw || entry.fresh !== b.fresh) {
      const parts = []
      bikeHit(b.name, b.x, b.z, b.yaw, b.fresh ? -0.19 : 0, (x, z, r, i) => {
        const part = shape(x, z, r, r, 0, b.y || 0, (b.y || 0) + 1.1, true)
        part.id = b.name + '-' + b.id + '-' + i
        parts.push(part)
      })
      entry = { x: b.x, z: b.z, yaw: b.yaw, fresh: b.fresh, parts }
      parked.set(b, entry)
    }
    out.push(...entry.parts)
  }
  return out
}
