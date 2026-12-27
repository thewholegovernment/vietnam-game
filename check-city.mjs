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
