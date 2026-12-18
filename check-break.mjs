import assert from 'node:assert/strict'
import { order, spendTime } from './seated.mjs'
import { fresh, weather } from './day.mjs'
for (const speed of [1, 4]) {
  for (const [item, minutes, price] of [
    ['water', 4, 6000],
    ['coffee', 20, 18000],
    ['meal', 30, 35000],
  ]) {
    let s = fresh()
    s.time = 849
    s.needs = [20, 20, 20]
    assert.equal(weather(s), 'overcast')
    assert(order(s, item, 0))
    s.activity.speed = speed
    assert(!order(s, item, 0))
    for (let i = 0; i < 2000; i++) {
      if (i === 18) s = JSON.parse(JSON.stringify(s))
      if (spendTime(s, 1 / 30, false)) break
    }
    assert.equal(weather(s), 'shower')
    assert.equal(s.book.food, price)
    assert.equal(s.cash, 150000 - price)
    assert(Math.abs(s.time - 849 - minutes) < 1e-7)
    assert(s.needs[item === 'meal' ? 0 : 1] > 30)
  }
}
const s = fresh()
s.cash = 0
assert(!order(s, 'meal', 0))
assert(!s.activity)
console.log('Break clock, scheduled rain, serving, reload and payment checks passed')
