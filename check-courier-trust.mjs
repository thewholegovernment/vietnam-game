import assert from 'node:assert/strict'
import { fresh, sleep, balance } from './day.mjs'
import { offer, accept, deliver, customers, locations } from './missions.mjs'
import { standing, quote, instructions } from './courier-trust.mjs'
import { exchange, shopId } from './ties.mjs'
import { height, floor, passage } from './building.mjs'
let s = fresh()
const shops = locations([]),
  c = customers.at(-1)
assert.equal(c.room, 202)
assert(passage(c.x, c.z, false) && height(c.x, c.z) === floor)
assert.match(instructions(s, c), /202/)
let gross = 0
for (let i = 0; i < 4; i++) {
  s.serial = 2
  const o = offer(s, shops)
  assert.equal(customers[o.c], c)
  assert(o.surge > 0 && o.delay === (i < 2 ? 3 : 1))
  assert.equal(o.regular, i > 0)
  const shop = shops[o.p]
  accept(s, o)
  assert(!deliver(s, shops, shop))
  s.time += o.delay
  assert.equal(deliver(s, shops, shop), 'pickup')
  exchange(s, shop, true, shop)
  s = JSON.parse(JSON.stringify(s))
  assert(!deliver(s, shops, { x: 0, z: 7.37 }))
  assert(!deliver(s, shops, { x: 9.65, z: 6.45 }))
  s.time = s.job.by + (i === 3 ? 1 : -2)
  assert.equal(deliver(s, shops, c), 'paid')
  exchange(s, c, false, shop)
  assert(!deliver(s, shops, c))
  const tip = [3000, 3000, 5000, 0][i]
  assert.equal(s.book.done.at(-1).tip, tip)
  gross += o.price + tip
  assert.equal(s.cash, balance.cash + gross)
}
assert.equal(s.book.gross, gross)
assert.equal(s.book.tips, 11000)
assert.equal(s.reputation.late, 1)
sleep(s)
assert(standing(s))
assert.equal(s.contacts[shopId(shops[0])].fulfilled, 4)
assert(quote(s, shops[0], c, 2, 18, false).familiar)
console.log('Room 202, paid-once tips, late orders, kitchen priority, save and sleep passed')
