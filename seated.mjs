import { heal } from './health.mjs'
import { balance, pay } from './economy.mjs'
import { restore } from './needs.mjs'
import { advance } from './world-time.mjs'

export const portions = { meal: [68, 8, 6], bread: [36, 0, 0], coffee: [0, 18, 19], water: [0, 50, 0] }
export function duration(item, time) {
  return { water: 4, coffee: 20, meal: time % 1440 < 600 ? 15 : 30, bread: 12 }[item]
}
export function order(s, item, venue, cost = balance[item]) {
  if (s.activity || !portions[item] || !pay(s, 'food', cost)) return false
  s.activity = { item, venue, total: duration(item, s.time), elapsed: 0, speed: 1 }
  return true
}
// Advance only the world clock and the share of the serving actually consumed.
// Elapsed minutes are saved alongside cash so a reload cannot repeat payment.
export function spendTime(s, seconds, hot) {
  const a = s.activity
  const minutes = Math.min(a.total - a.elapsed, seconds * balance.minutesPerSecond * a.speed)
  advance(s, minutes, false, hot)
  restore(s, ...portions[a.item].map((n) => (n * minutes) / a.total))
  if (a.item === 'meal' || a.item === 'bread') heal(s, (25 * minutes) / a.total)
  a.elapsed += minutes
  return a.elapsed >= a.total
}
