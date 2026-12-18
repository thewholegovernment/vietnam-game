import assert from 'node:assert/strict'
import * as T from 'three'
import { community } from './routines.mjs'
import { separate, shifts } from './population.mjs'
const state = { time: 420, day: 1 }
const mesh = () => {
  const m = new T.Group()
  m.userData.pose = 'vendor'
  m.position.set(0.9, 0, 3.96)
  return m
}
const rider = () => ({
  band: 0,
  variant: 2,
  length: 100,
  d: 75,
  speed: 3,
  offset: 0.1,
  p: new T.Vector3(),
  path: new T.LineCurve3(new T.Vector3(), new T.Vector3(100, 0, 0)),
})
const shops = [{ person: 'Liên', open: 330, close: 1320, counter: { x: 1.56, z: 4 } }]
const people = [mesh(), mesh()],
  traffic = [rider()]
const population = shifts(state, shops, people, traffic)
const crowd = community(state)
const watcher = { x: -0.59, z: 5.1 }
crowd.step(0.1, watcher, false)
const [a, b] = crowd.roster
for (const actor of [a, b]) Object.assign(actor, { x: 0.9, z: 3.96, action: 'buy' })
population.update(crowd.roster)
const check = () => {
  separate(crowd.roster, population.staff, () => false)
  const active = [...crowd.roster, ...population.staff].filter((a) => a.action !== 'inside')
  for (const [i, a] of active.entries())
    for (const b of active.slice(i + 1)) {
      assert(
        Math.hypot(a.x - b.x, a.z - b.z) > 0.41,
        a.p.name + ' overlaps ' + b.p.name + ' at ' + state.time,
      )
    }
}
check()
assert.equal(population.staff.filter((a) => a.action === 'serve').length, 1)
population.save()
const test = rider()
test.d = 0
const copy = shifts(JSON.parse(JSON.stringify(state)), shops, [mesh(), mesh()], [test])
assert.equal(test.p.x, 75)
assert.equal(copy.riders[0].profile.name, traffic[0].profile.name)
assert.equal(copy.staff[0].served, 1)
for (let n = 0; n < 10900; n++) {
  state.time += 0.09
  crowd.step(0.15, watcher, state.time >= 850 && state.time < 940)
  population.update(crowd.roster)
  check()
}
assert(population.staff.every((a) => a.action === 'inside'))
console.log('Duplicate stalls, moving and seated contacts, transactions, saved trips and closing time passed')
