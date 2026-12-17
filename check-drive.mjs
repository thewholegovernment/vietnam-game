import assert from 'node:assert/strict'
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
