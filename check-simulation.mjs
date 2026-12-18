import assert from 'node:assert/strict'
import { Drive, Lane } from './drive.mjs'
import { advance, restore, sleep, fresh, pay, balance, weather } from './day.mjs'
import { specs, consume } from './garage.mjs'
import { locations, offer, accept, customers, deliver } from './missions.mjs'
const s = fresh(),
  shops = locations([])
assert.equal(s.time, 420)
const weatherSeen = new Set()
for (let second = 0; second < 2400; second++) {
  weatherSeen.add(weather(s))
  advance(s, 0.6, second % 3 === 0, weather(s) === 'clear')
  if (second % 200 === 0 && offer(s, shops)) {
    const o = offer(s, shops)
    accept(s, o)
    assert(!deliver(s, shops, { x: 80, z: 80 }))
    if (o.delay) {
      assert(!deliver(s, shops, shops[o.p]))
      s.job.ready = s.time
    }
    assert.equal(deliver(s, shops, shops[o.p]), 'pickup')
    assert.equal(deliver(s, shops, customers[o.c]), 'paid')
    assert(!deliver(s, shops, customers[o.c]))
  }
  if (s.needs[1] < 25 && pay(s, 'food', balance.water)) restore(s, 0, 50)
  if (s.needs[0] < 25 && pay(s, 'food', balance.meal)) restore(s, 68)
}
assert.equal(weatherSeen.size, 5)
assert.equal(s.cash, balance.cash + s.book.gross - s.book.food)
assert(!pay(s, 'food', s.cash + 1))
const earned = s.book.gross
sleep(s)
assert.equal(s.history[0].gross, earned)
assert(s.day >= 2)
for (const spec of Object.values(specs)) {
  const bike = new Drive(new Lane(), { x: 0, z: 12, yaw: Math.PI })
  bike.spec = spec
  bike.name = spec.name
  bike.fuel = 0.001
  bike.advance(1, { gas: 1, turn: 0 })
  assert(bike.travel > 1)
  consume(bike, bike.travel, 1, 1)
  assert(bike.fuel < 0.001)
  consume(bike, 500, 1, 1)
  assert.equal(bike.fuel, 0)
  bike.speed = 0
  bike.push = true
  bike.advance(3, { gas: 1, turn: 0 })
  assert.equal(bike.speed, 1.4)
}
console.log('Simulated day, orders, economy and six drivetrains passed')
