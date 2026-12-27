import { unpack } from './inventory.mjs'
import { pay } from './economy.mjs'
export const junctions = [84, 135, 216]
let clock = 0
export function advanceLights(dt) {
  clock = (clock + dt) % 40
}
export function phase(cross = false, time = clock) {
  const t = (time + (cross ? 20 : 0)) % 40
  return { color: t < 17 ? 'green' : t < 20 ? 'yellow' : 'red', seconds: 20 - Math.floor(t % 20) }
}
// Signed approach distance measured at the leading edge. Clear the box once inside.
export function approach(x, z, dx, dz, nose = 0) {
  const cross = Math.abs(dz) > Math.abs(dx)
  const dir = Math.sign(cross ? dz : dx)
  if (!dir || (cross ? Math.abs(z + 41) > 32 : Math.abs(z + 41) > 10)) return
  for (const j of junctions) {
    if (cross && (Math.abs(x - j) > (j === 135 ? 10 : 3) || (j !== 135 && dir < 0))) continue
    const offset = cross ? (j === 135 ? 10.67 : 9.5) : j === 135 ? 19.1 : 5
    const gap = (cross ? -41 - z : j - x) * dir - offset - nose
    if (gap >= -1e-7 && gap < 14) return { gap: Math.max(0, gap), j, ...phase(cross) }
  }
}
export function speedLimit(a, dt) {
  if (!a || a.color === 'green' || !dt) return Infinity
  return Math.min(Math.sqrt(6 * a.gap), a.gap / dt)
}
export function crossing(p, x, z, nose = 0) {
  const dx = x - p.x,
    dz = z - p.z
  const a = approach(p.x, p.z, dx, dz, nose)
  if (a && a.color !== 'green' && a.gap < Math.max(Math.abs(dx), Math.abs(dz))) return a
}
export function fine(s) {
  const bust = s.job?.picked && s.job.shady
  if (bust) {
    unpack(s)
    s.job = null
    s.nextDispatch = s.time + 15
  }
  const amount = Math.min(s.cash, bust ? 300000 : 50000)
  if (amount) pay(s, 'other', amount)
  return amount
}
