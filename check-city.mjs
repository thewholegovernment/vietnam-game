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
import { Scene } from 'three'
import { roadFleet } from './road-fleet.js'
const rider = { mounted: true, drive: { x: 0, z: 0, speed: 0 }, garage: [{ x: 5, z: 0, yaw: 0 }] }
const testLife = { clear: () => true, crossing: [], pool: [] }
const trafficGame = { state: { ...fresh(), inside: false }, street: { roster: [], alert: () => {} } }
const fleet = roadFleet(new Scene(), rider, trafficGame, testLife)
assert.equal(new Set(fleet.vehicles.map((v) => v.kind)).size, 4)
assert(fleet.collision(5, 0, 0, 5))
assert.equal(trafficGame.state.hp, 50)
advanceLights(20)
for (let i = 0; i < 500; i++) fleet.update(0.04)
const stopped = fleet.vehicles.filter((v) => v.speed === 0)
assert(stopped.length > 0)
advanceLights(20)
fleet.update(0.04)
assert(stopped.some((v) => v.speed > 0))
const car = fleet.vehicles[0]
fleet.collision(car.x, car.z, 0, 4)
assert.equal(trafficGame.state.hp, 0)

// Exercise the real stop and ticket handlers with a headless canvas.
import { signals } from './road-signals.js'
const noop = () => {}
globalThis.document = {
  querySelector: () => ({ append: noop }),
  createElement: () => ({
    style: {},
    getContext: () => ({ fillRect: noop, beginPath: noop, arc: noop, fill: noop, fillText: noop }),
  }),
}
const patrolState = { ...fresh(), unwatched: 216, patrolDay: 1, cash: 400000 }
const intersections = new Scene()
const patrol = signals(intersections, { state: patrolState, street: { alert: noop }, persist: noop }, rider)
Object.assign(rider.drive, { x: 78.05, z: -38, yaw: Math.PI / 2, horn: false })
patrol.tick(17)
assert(patrol.stop(78.09, -38))
patrol.tick(3)
assert(patrol.stop(78.09, -38))
assert.equal(patrolState.cash, 400000)
rider.drive.horn = true
assert(patrol.stop(78.09, -38))
assert(patrol.stop(78.09, -38))
assert.equal(patrolState.cash, 350000)
rider.drive.x = 210.05
assert.equal(patrol.stop(210.09, -38), false)
rider.drive.x = 78.05
patrol.tick(20)
assert.equal(patrol.stop(78.09, -38), false)
patrolState.job = { shady: true, picked: true }
patrol.tick(20)
assert(patrol.stop(78.09, -38))
assert.equal(patrolState.cash, 50000)
assert.equal(patrolState.job, null)
delete globalThis.document

const onDuty = (j) => intersections.getObjectByName('CSGT ' + j).visible
assert.deepEqual([84, 135, 216].map(onDuty), [true, true, false])
patrolState.unwatched = 84
patrol.tick(0)
assert.deepEqual([84, 135, 216].map(onDuty), [false, true, true])

// Three minutes through multiple red phases, including recycling both ways.
rider.drive.x = 0
rider.drive.z = 0
const distances = fleet.vehicles.map(() => 0)
for (let frame = 0; frame < 4500; frame++) {
  advanceLights(0.04)
  fleet.update(0.04)
  for (const [i, v] of fleet.vehicles.entries()) {
    distances[i] += v.speed * 0.04
    assert(v.direction * v.fx > 0.99 && (v.z + 41) * v.direction > 2.7)
    const lead = fleet.vehicles[v.leader]
    assert(lead.direction === v.direction)
    assert(Math.abs(lead.x - v.x) > (v.length + lead.length) / 2)
  }
}
assert(
  distances.every((d) => d > 500),
  JSON.stringify(distances),
)

// A stopped scooter in the lane must start a queue, then release it.
const road = roadFleet(new Scene(), rider, trafficGame, testLife)
const lead = road.vehicles.find((v) => v.x > 12 && v.x < 55 && v.direction === 1)
testLife.pool.push({ p: { x: lead.x + 9, z: lead.z }, band: 0 })
for (let i = 0; i < 100; i++) road.update(0.04)
assert(lead.waitTime > 1 && lead.speed === 0)
const halt = lead.x
testLife.pool.length = 0
for (let i = 0; i < 50; i++) road.update(0.04)
assert(lead.x > halt + 2)
const X = lead.x + lead.length / 2
assert(!road.clear(X, lead.z, 0.15))
assert(road.clear(X + 0.03, lead.z, 0.15, X, lead.z))
assert(!road.clear(X - 0.03, lead.z, 0.15, X, lead.z))
