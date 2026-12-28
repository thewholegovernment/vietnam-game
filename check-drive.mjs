import assert from 'node:assert/strict'
import { clearOf } from './bike-body.mjs'
import { Drive, Lane } from './drive.mjs'

const road = new Lane()
function run(rate) {
  const bike = new Drive(road, { x: 0, z: 9, yaw: Math.PI })
  for (let i = 0; i < rate * 2; i++) bike.advance(1 / rate, { gas: 1, turn: 0 })
  assert(bike.speed > 5 && bike.gear > 1)
  const z = bike.z
  for (let i = 0; i < rate; i++) bike.advance(1 / rate, { gas: 0, turn: 0, brake: true })
  assert.equal(bike.speed, 0)
  return z
}
assert(Math.abs(run(30) - run(120)) < 0.001)
for (const obstacle of [false, true]) {
  const lane = new Lane()
  if (obstacle) lane.add(0, 1, 0.3, 0.4)
  const d = new Drive(lane, { x: 0, z: 9, yaw: Math.PI })
  for (let i = 0; i < 160; i++) d.advance(0.1, { gas: 1, turn: 0 })
  assert(d.blocked && d.speed === 0)
  assert(obstacle ? d.z > 2 : d.z < -44)
  const z = d.z
  d.advance(0.5, { gas: 0, turn: 0, back: true })
  assert(d.z > z && !d.blocked)
}
const d = new Drive(road, { x: 0, z: 3, yaw: Math.PI })
d.advance(0.8, { gas: 1, turn: 1 })
assert(d.x < 0 && d.lean > 0 && d.steer > 0 && d.rpm > 2000)
console.log('Drive integration, steering, lean, braking, collision and recovery passed')

for (const fps of [10, 30, 60, 144]) {
  for (const round of [true, false]) {
    const lane = new Lane()
    lane.add(0, 11, 0.08, 0.08, 0, 0, 2, round)
    const bike = new Drive(lane, { x: 0, z: 10.09, yaw: 0 })
    bike.advance(0.2, { gas: 1 })
    assert(bike.z <= 10.09)
    for (let i = 0; i < fps; i++) bike.advance(1 / fps, { back: true })
    assert(bike.z < 9.5 && !bike.blocked)
    bike.speed = 28
    bike.advance(0.2, { gas: 1 })
    assert(bike.z < 10.04 && bike.blocked)
  }
}

const parked = { name: 'Dream', x: 0, z: 12, yaw: 0 }
const embedded = new Drive(new Lane(), { x: 0, z: 10.15, yaw: 0 })
embedded.dynamicClear = (...args) => clearOf(parked, ...args)
assert(!embedded.fits(embedded.x, embedded.z, 0))
embedded.advance(0.25, { gas: 1 })
assert(embedded.z <= 10.15)
embedded.advance(1, { back: true })
assert(embedded.z < 9.65 && embedded.fits(embedded.x, embedded.z, 0))

// Parallel wall: neither straight reverse nor a forward nudge can release
// all overlapping circles. A second wall must rule out the escape corridor.
const sideLane = new Lane()
sideLane.add(0.3, 10, 0.035, 3)
const pinned = new Drive(sideLane, { x: 0, z: 10, yaw: 0 })
assert(!pinned.fits(0, 10, 0))
for (let f = 0; f < 180; f++) {
  const { x, z } = pinned
  pinned.advance(1 / 120, { back: true })
  assert(Math.hypot(pinned.x - x, pinned.z - z) < 0.012)
}
assert(pinned.fits(pinned.x, pinned.z, 0))
sideLane.add(-0.3, 10, 0.035, 3)
const trapped = new Drive(sideLane, { x: 0, z: 10, yaw: 0 })
assert.equal(trapped.reliefPath(), null)
