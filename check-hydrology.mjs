import assert from 'node:assert/strict'
import { advanceWater, dimensions, stamp } from './hydrology.mjs'
import { Matrix4 } from 'three'
const map = new Uint8Array(dimensions[0] * dimensions[1])
const at = (x, z) => map[Math.floor((z + 144) * 4) * dimensions[0] + Math.floor((x + 64) * 4)] / 8
const roof = new Matrix4()
  .makeRotationY(Math.PI / 4)
  .scale({ x: 6, y: 0.12, z: 1 })
  .setPosition(1, 3, 1)
stamp(map, roof.elements)
assert.equal(at(1, 1), 3.125)
assert.equal(at(2.5, 2.5), 0)
assert.equal(at(2.5, -0.5), 3.125)
const s = { film: 0, pool: 0 }
const run = (state, rain, hour, seconds) => {
  for (let i = 0; i < seconds * 60; i++) advanceWater(state, rain, rain, hour, 1 / 60)
}
run(s, 1, 12, 2)
assert(s.pool > 0 && s.pool < s.film && s.film < 0.5)
run(s, 1, 12, 30)
assert.deepEqual(s, { film: 1, pool: 1 })
const night = { ...s }
run(s, 0, 12, 10)
run(night, 0, 22, 10)
assert(s.pool > 0 && s.pool < s.film && s.film < night.film)
run(s, 0, 12, 120)
assert.deepEqual(s, { film: 0, pool: 0 })
console.log('Rotated roof, wetting, retained water, evaporation OK')
