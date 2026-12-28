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
  const a = Math.abs(centre - z)
  if (x < 0.86 || x > 14.1 || a > 1.83) return false
  // Keep the player on the flight between the two landings.
  if (x > 3.42 && x < 8.29) return a < 0.615
  if (Math.abs(x - door) < 0.21) return open && a < 0.32
  return open || Math.abs(x - door) > 0.21
}

// Local bed axis is +Z towards the pillow, rotated into the world by 47/24.
export const mattress = { x: -1.32, z: 0.48, width: 1.26, length: 2.06, top: 0.485 }
export const restAnchors = {
  bed: {
    x: origin + mattress.z,
    y: floor,
    z: centre - mattress.x,
    yaw: -Math.PI / 2,
    hip: mattress.top + 0.125,
  },
  hammock: { x: 0.89, y: 0, z: 1.48, yaw: 0, hip: 0.59 },
}
