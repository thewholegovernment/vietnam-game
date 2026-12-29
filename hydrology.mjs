// World space in metres. A single 8-bit top surface map for the neighborhood.
const W = 1536,
  H = 768,
  scale = 4
export function stamp(data, e) {
  const [a, b, c, d] = [e[0], e[2], e[8], e[10]],
    det = a * d - b * c
  if (
    e[13] < 1.9 ||
    Math.abs(e[5]) > 1 ||
    Math.abs(det) < 0.38 ||
    Math.min(Math.hypot(a, b), Math.hypot(c, d)) < 0.29
  )
    return
  const x = (e[12] + 64) * scale,
    z = (e[14] + 144) * scale
  const dx = ((Math.abs(a) + Math.abs(c)) * scale) / 2,
    dz = ((Math.abs(b) + Math.abs(d)) * scale) / 2
  const height = Math.min(255, Math.ceil(8 * (e[13] + Math.abs(e[5]) / 2)))
  for (let j = Math.max(0, Math.floor(z - dz)); j < Math.min(H, z + dz); j++)
    for (let i = Math.max(0, Math.floor(x - dx)); i < Math.min(W, x + dx); i++) {
      const u = i + 0.5 - x,
        v = j + 0.5 - z
      if (Math.max(Math.abs(d * u - c * v), Math.abs(a * v - b * u)) <= Math.abs(det) * scale * 0.5) {
        const k = j * W + i
        data[k] = Math.max(data[k], height)
      }
    }
}
export const dimensions = [W, H]
export function advanceWater(state, rain, cloud, hour, dt) {
  const sun = Math.max(0, Math.sin(((hour - 6) * Math.PI) / 12)) * (1 - cloud)
  const evaporation = (0.003 + 0.012 * sun) * (1 - 0.5 * cloud)
  state.film = Math.max(0, Math.min(1, state.film + dt * (rain * 0.14 - evaporation)))
  state.pool = Math.min(
    state.film,
    Math.max(0, state.pool + dt * (rain * 0.065 * state.film - evaporation * 1.45)),
  )
}
