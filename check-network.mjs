import assert from 'node:assert/strict'
import { Lane } from './drive.mjs'
import { eastBound, eastStreets, pathTo, lengthOf } from './network.mjs'
import { fresh } from './day.mjs'
import { locations, offer, customers, accept, deliver } from './missions.mjs'

const lane = new Lane()
for (const [[x, z], [u, v]] of [
  [
    [34, -41],
    [272, -41],
  ],
  ...eastStreets,
]) {
  const count = Math.ceil(Math.hypot(u - x, v - z) * 4)
  for (let i = 0; i <= count; i++) {
    const a = x + ((u - x) * i) / count,
      b = z + ((v - z) * i) / count
    assert(eastBound(a, b, 0.16, true))
    assert(lane.fits(a, b, Math.atan2(u - x, v - z)), 'bike blocked at ' + a + ',' + b)
  }
}
assert(!eastBound(226, -64))
assert(!eastBound(135, -49, 0.16, true))
const s = fresh()
s.time = 600
const shops = locations(
  [
    [216, -63],
    [252, -98],
  ].map(([x, z]) => ({ reachable: true, name: String(x), matrix: { elements: [...Array(12), x, 0, z] } })),
)
const served = new Set(),
  pickups = new Set()
for (let i = 0; i < 44; i++) {
  const o = offer(s, shops)
  const from = shops[o.p],
    to = customers[o.c]
  const route = pathTo(from, to)
  assert.equal(Math.round(lengthOf(route)), o.d)
  if (from.x > 200 !== to.x > 200) assert(route.some((p) => p.z === -41) && o.d > 210)
  accept(s, o)
  s.time += o.delay
  assert.equal(deliver(s, shops, from), 'pickup')
  assert.equal(deliver(s, shops, to), 'paid')
  served.add(to)
  pickups.add(from)
}
assert.equal(served.size, customers.length)
assert.equal(pickups.size, shops.length)
console.log('Eastern walk and bike clearances, routes and deliveries passed')
