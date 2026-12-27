import assert from 'node:assert/strict'
import { pumps, nearestPump } from './services.mjs'
import { pathTo, lengthOf } from './network.mjs'
assert.equal(lengthOf(pathTo(...pumps)), 300)
for (const p of pumps) assert.equal(nearestPump(p), p)
import { crash, heal } from './health.mjs'
const s = { hp: 100, needs: [100, 100, 100] }
crash(s, true)
assert.deepEqual([s.hp, ...s.needs], [25, 100, 100, 25])
heal(s, 75)
crash(s, false)
assert.equal(s.hp, 50)
heal(s, 25)
assert.equal(s.hp, 75)
import { phase, advanceLights, crossing, speedLimit, approach } from './signals.mjs'
assert.deepEqual(phase(false, 0), { color: 'green', seconds: 20 })
assert.equal(phase(false, 17).color, 'yellow')
assert.equal(phase(true, 20).color, 'green')
advanceLights(20)
assert.equal(crossing({ x: 78.99, z: -38 }, 79.1, -38).j, 84)
assert.equal(speedLimit(approach(79, -38, 1, 0), 0.03), 0)
assert.equal(crossing({ x: 80, z: -38 }, 81, -38), undefined)
advanceLights(20)
assert.equal(crossing({ x: 78.99, z: -38 }, 79.1, -38), undefined)
import { fresh } from './day.mjs'
import { level, switchWork, assignTrade } from './career.mjs'
import { accept, deliver, locations, customers } from './missions.mjs'
import { fine } from './signals.mjs'
const driver = fresh(),
  shops = locations([])
assert(!switchWork(driver, 'taxi'))
driver.xp = 100
assert(switchWork(driver, 'taxi'))
assert.equal(level(driver), 2)
driver.xp = 200
assert(switchWork(driver, 'goods'))
const job = assignTrade(driver, { price: 20000, p: 0, c: 0, d: 12, delay: 0, serial: 0 }, () => 0.05)
assert.equal(job.price, 200000)
accept(driver, job)
assert.equal(deliver(driver, shops, shops[0]), 'pickup')
assert.equal(deliver(driver, shops, customers[0]), 'paid')
assert.equal(driver.xp, 225)
accept(driver, job)
deliver(driver, shops, shops[0])
driver.cash = 400000
assert.equal(fine(driver), 300000)
assert.equal(driver.job, null)
import { rest, sidewalkBike } from './rest.mjs'
driver.needs[2] = 0
const start = driver.time
assert(rest(driver, 'hammock'))
assert.equal(driver.needs[2], 50)
assert(rest(driver, 'bike'))
assert.equal(driver.needs[2], 75)
assert.equal(driver.time, start + 60)
assert(!sidewalkBike({ owner: 'player', x: 5, z: -41 }))
assert(sidewalkBike({ owner: 'player', x: 5, z: -47 }))
