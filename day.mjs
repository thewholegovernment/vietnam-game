import { balance, ledger } from './economy.mjs'
import { restore } from './needs.mjs'
import { unpack, equipment } from './inventory.mjs'
export { balance, pay } from './economy.mjs'
export { advance, weather } from './world-time.mjs'
export { restore } from './needs.mjs'
export function fresh() {
  return {
    hp: 100,
    day: 1,
    time: balance.start,
    inside: true,
    light: true,
    cash: balance.cash,
    needs: [...balance.needs],
    inventory: [...equipment],
    paid: 0,
    serial: 0,
    book: ledger(),
    history: [],
    vi: false,
    real: false,
  }
}
export function sleep(s) {
  s.history.push({ day: s.day, ...s.book })
  restore(s, -12, -16, 100)
  Object.assign(s, {
    day: s.day + 1 + Math.max(0, Math.floor((s.time - balance.start) / 1440)),
    time: balance.start,
    book: ledger(),
    job: null,
    inbox: [],
    nextDispatch: 0,
    light: false,
    serial: s.serial + 1,
  })
  unpack(s)
}
