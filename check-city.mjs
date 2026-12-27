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
