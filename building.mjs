// Local room X points north, local Z runs into the lot from the alley.
export const centre = 7.37,
  origin = 11.85,
  floor = 3.24,
  door = 9.6
export const wake = { x: 10.93, z: centre, yaw: Math.PI / 2 }
export const indoors = (p) => p.x > 2.28 && p.x < 14.2 && Math.abs(p.z - centre) < 1.96
export function height(x, z) {
  if (Math.abs(z - centre) > 1.96 || x > 14.2) return 0
  return floor * Math.max(0, Math.min(1, (x - 3.6) / 4.5))
}
export function passage(x, z, open) {
  const u = centre - z,
    a = Math.abs(u),
    v = x - origin
  if (x < 0.86 || a > 1.8) return false
  if (x < 2.65) return a < 1.51
  if (x < 3.42) return true
  if (x < 8.29) return a < 0.48
  if (x < door - 0.21) return a < 1.65
  if (x < door + 0.21) return open && a < 0.35
  return (
    a < 1.82 &&
    v < 2.03 &&
    !(u < -0.52 && v < 1.65) &&
    !(u > 1.17 && v < 0.29) &&
    !(u > 0.59 && v > -0.98 && v < -0.15) &&
    !(Math.abs(u - 0.56) < 0.21 && v > 0.63) &&
    !(u > 1.19 && v > 0.62) &&
    !(u < -0.25 && v > 1.58)
  )
}
