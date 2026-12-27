import { balance } from './economy.mjs'
import { shopId, doorId, recall } from './ties.mjs'

// Reputation belongs to an address, not to the current rotation of offers.
export function quote(s, shop, customer, n, d, peak) {
  const regular = (recall(s, doorId(customer))?.deliveries || 0) > 0
  const familiar = (recall(s, shopId(shop))?.fulfilled || 0) >= 2
  const surge = peak && (d > 32 || customer.room) ? balance.peak : 0
  const prep = n % 3 === 2 ? 3 : 0
  const delay = Math.max(0, prep + (peak && n % 2 ? 2 : 0) - (familiar ? 2 : 0))
  return {
    regular,
    familiar,
    surge,
    delay,
    price:
      (d > 32 ? balance.long : balance.short) +
      (n % 3) * balance.bonus +
      surge +
      (customer.room ? balance.upstairs : 0),
    window: Math.ceil(9 + d * 0.18 + (customer.room ? 12 : 0)),
  }
}
export function settle(s, j, shop, customer) {
  const record = (s.reputation ??= { prompt: 0, late: 0, cancelled: 0 })
  j.prompt = j.by == null || s.time <= j.by
  record[j.prompt ? 'prompt' : 'late']++
  const m = recall(s, shopId(shop))
  if (m) m.fulfilled = (m.fulfilled || 0) + 1
  const trusted = record.prompt >= 3 + record.late + record.cancelled
  j.tip =
    j.prompt && (j.regular || customer.room || (trusted && j.serial % 3 === 1))
      ? trusted && j.regular
        ? balance.loyalTip
        : balance.tip
      : 0
  if(j.shady) j.tip*=10
  s.book.tips = (s.book.tips || 0) + j.tip
  return j.price + j.tip
}
export function standing(s) {
  const r = s.reputation
  if (!r) return ''
  const score = r.prompt - r.late - r.cancelled
  return s.vi
    ? score >= 8
      ? 'Tài xế quen'
      : score >= 3
        ? 'Đáng tin cậy'
        : 'Đang làm quen'
    : score >= 8
      ? 'Neighborhood regular'
      : score >= 3
        ? 'Trusted courier'
        : 'Getting established'
}
export function instructions(s, c) {
  if (c.room)
    return s.vi
      ? '47/24 · Lên cầu thang, rẽ trái tới phòng 202.'
      : '47/24 · Park outside. Upstairs, turn left for 202.'
  if (c.x === 234) return s.vi ? 'Hẻm giữa, vào từ đường ngang.' : 'Middle lane off the connecting alley.'
  const side = c.counter.x > c.x
  return s.vi
    ? side
      ? 'Đợi ở cửa phía đông hẻm.'
      : 'Đợi ở cửa phía tây hẻm.'
    : side
      ? 'Meet at the east doorway.'
      : 'Meet at the west doorway.'
}
