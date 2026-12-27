import { pay, advance } from './day.mjs'
import { unlocked } from './bike-keys.mjs'
import { pavement } from './surface.mjs'
export const hammockPrice = 10000
export function sidewalkBike(b) {
  return b && unlocked(b) && pavement(b.x, b.z) > 0.03 ? b : null
}
export function rest(s, kind) {
  if (kind === 'hammock' && !pay(s, 'other', hammockPrice)) return false
  const energy = s.needs[2]
  advance(s, 30)
  s.needs[2] = Math.min(100, energy + { hammock: 50, bike: 25, bed: 40 }[kind])
  return true
}
