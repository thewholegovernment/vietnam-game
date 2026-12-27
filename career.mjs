export const trades = ['food', 'taxi', 'goods']
export const level = (s) => 1 + Math.floor((s.xp || 0) / 100)
export function switchWork(s, work) {
  if (s.job || !trades.includes(work) || trades.indexOf(work) >= level(s) || work === (s.work || 'food'))
    return false
  s.work = work
  s.inbox = []
  s.nextDispatch = s.time
  return true
}
export function assignTrade(s, o, random = Math.random) {
  if (s.work === 'taxi' || s.work === 'goods') {
    o.work = s.work
    o.delay = 0
    if (o.work === 'goods' && random() < 0.1) {
      o.shady = true
      o.price *= 10
    }
  }
  return o
}
