// Shared centre line for the two doglegs. Dimensions are in metres.
export const laneX = (z) => 24 + Math.max(0, Math.min(2, (-z - 12) / 4))
export function district(x, z, r = 0) {
  const a = Math.abs(x)
  return (
    (a > 17 + r && x < 40 - r && x > -25.64 + r && Math.abs(z) + r < 1.37) ||
    (Math.abs(a - laneX(z)) + r < 1.56 && z > -41 + r && z < (x < 0 ? 11.9 : 1.43) - r) ||
    (x > 24.7 + r && x < 37.42 - r && Math.abs(z + 18) + r < 1.48) ||
    (Math.abs(x - 36) + r < 1.47 && z > -19.45 + r && z < 1.38 - r)
  )
}
