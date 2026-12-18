import assert from 'node:assert/strict'
import { fresh, sleep, balance } from './day.mjs'
import { locations, dispatch, customers, accept, deliver } from './missions.mjs'

const shops = locations(
  [216, 252].map((x) => ({
    name: 'Quán ' + x,
    reachable: true,
    matrix: { elements: [...Array(12), x, 0, -71] },
  })),
)
const s = fresh()
const west = { x: 0, z: 0 }
assert(dispatch(s, shops, west))
assert.equal(s.inbox.length, 3)
assert.equal(s.inbox[0].price, 14000)
const cross = s.inbox[1]
assert(cross.d > 250 && customers[cross.c].x > 200)
assert(!dispatch(s, shops, west))
accept(s, cross)
assert(!dispatch(s, shops, west))
s.time += cross.delay
assert.equal(deliver(s, shops, shops[cross.p]), 'pickup')
const east = customers[cross.c]
assert.equal(deliver(s, shops, east), 'paid')
assert.equal(s.cash, balance.cash + cross.price)
assert(s.nextDispatch >= s.time + 12 * balance.minutesPerSecond)
assert(s.nextDispatch <= s.time + 20 * balance.minutesPerSecond)
const saved = JSON.parse(JSON.stringify(s))
assert(!dispatch(saved, shops, east))
saved.time = saved.nextDispatch
assert(dispatch(saved, shops, east))
assert(shops[saved.inbox[0].p].x > 200)
saved.time = saved.expires
assert(!dispatch(saved, shops, east))
assert.equal(saved.inbox.length, 0)
saved.time = 900
assert(dispatch(saved, shops, east))
assert.equal(saved.inbox.length, 2)
assert(saved.inbox.some((o) => customers[o.c].x < 135))
saved.time = 1420
assert(!dispatch(saved, shops, east))
assert.equal(saved.inbox.length, 0)
sleep(saved)
assert(dispatch(saved, shops, west))
console.log(
  'Dispatch timing, persistence, rush hours, east delivery, return offers and overnight rollover passed',
)
