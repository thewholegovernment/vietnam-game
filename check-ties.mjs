import assert from 'node:assert/strict'
import { fresh, sleep } from './day.mjs'
import { locations, customers } from './missions.mjs'
import { bought, price, welcome, exchange, meeting, conversation, friend } from './ties.mjs'
import { community } from './routines.mjs'
import { order } from './seated.mjs'
let s = fresh()
const [cafe, bread] = locations([])
const buy = () => {
  const cost = price(s, cafe, 'coffee')
  assert(order(s, 'coffee', 0, cost))
  bought(s, cafe, 'coffee', cost)
  delete s.activity
}
buy()
buy()
assert.equal(price(s, cafe, 'coffee'), 18000)
s.time += 31
buy()
assert.equal(price(s, cafe, 'coffee'), 16000)
assert.equal(price(s, cafe, 'water'), 6000)
assert.equal(price(s, bread, 'bread'), 18000)
s = JSON.parse(JSON.stringify(s))
assert.match(
  welcome(s, cafe, (k) => k),
  /Khải/,
)
buy()
assert.equal(price(s, cafe, 'coffee'), 18000)
assert.equal(s.cash, 80000)
sleep(s)
assert.equal(price(s, cafe, 'coffee'), 16000)
assert.equal(exchange(s, customers[0], false, cafe), '')
assert.equal(exchange(s, customers[1], false, cafe), '')
assert.match(exchange(s, customers[0], false, cafe), /usual/)
const [a, b] = community(s).roster
assert(!conversation(s, a, false, true))
assert.match(conversation(s, a).text, /201/)
assert(!conversation(s, a, false, true))
s.time += 50
assert.match(conversation(s, a, false, true).text, /Khải/)
assert(!conversation(s, a, false, true))
meeting(s, a, b)
meeting(s, b, a)
assert.equal(friend(s, a.p.name).count, 1)
sleep(s)
meeting(s, b, a)
assert.match(conversation(s, a).text, /Cô Vân/)
s.vi = true
assert.match(conversation(s, a, true).text, /Mưa/)
console.log('Regular prices, repeat visits, handoffs, introductions, rain and shared memories passed')
