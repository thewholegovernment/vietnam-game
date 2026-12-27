import assert from 'node:assert/strict'
import { pumps, nearestPump } from './services.mjs'
import { pathTo, lengthOf } from './network.mjs'
assert.equal(lengthOf(pathTo(...pumps)),300)
for(const p of pumps) assert.equal(nearestPump(p),p)
