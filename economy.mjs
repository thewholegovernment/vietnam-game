export const balance = {
  start: 420,
  cash: 150000,
  fuel: 0.42,
  needs: [84, 80, 96],
  water: 6000,
  coffee: 18000,
  bread: 18000,
  meal: 35000,
  petrol: 23000,
  small: 10000,
  rent: 1200000,
  period: 14,
  target: 200000,
  short: 14000,
  long: 24000,
  peak: 3000,
  upstairs: 4000,
  tip: 3000,
  loyalTip: 5000,
  bonus: 2000,
  regular: 2000,
  minutesPerSecond: 0.6,
}
export const ledger = () => ({ gross: 0, food: 0, fuel: 0, other: 0, done: [] })
export function pay(s, kind, price) {
  if (price > s.cash || price <= 0) return false
  s.cash -= price
  s.book[kind] += price
  return true
}
