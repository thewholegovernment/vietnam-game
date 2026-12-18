import assert from 'node:assert/strict'
import { community, locals } from './routines.mjs'
import { weather } from './world-time.mjs'
const state = { time: 300, day: 1 }
const sim = community(state)
const player = { x: 1.56, z: 3.36 }
const observed = new Set(),
  pairs = new Set(),
  coffee = new Set()
let far = false,
  back = false,
  visits = 0
for (let i = 0; i < 19000; i++) {
  sim.step(0.1, player, ['shower', 'downpour'].includes(weather(state)))
  const { roster } = sim
  for (const a of roster) {
    assert(Number.isFinite(a.x + a.z + a.phase))
    observed.add(a.action)
    if (a.i === 3 && a.x > 215 && a.z < -60) far = true
    if (far && a.i === 3 && a.x < 1 && a.z > -25) back = true
    if (a.action === 'coffee') coffee.add(a.i)
    if (
      a.action === 'chat' &&
      roster.some((b) => b !== a && b.action === 'chat' && Math.hypot(a.x - b.x, a.z - b.z) < 1.6)
    )
      pairs.add(a.i)
    if (state.time >= 420 && state.time < 600 && a.moving && Math.abs(a.x) < 1 && Math.abs(a.z - 4) < 0.1)
      visits++
  }
  if (i % 10 === 0) {
    const settled = roster.filter((a) => !['travel', 'inside', 'shelter'].includes(a.action))
    for (const a of settled)
      for (const b of settled) {
        if (a.i < b.i)
          assert(
            Math.hypot(a.x - b.x, a.z - b.z) > 0.38,
            a.p.name + ' and ' + b.p.name + ' overlap at ' + state.time,
          )
      }
  }
  if (i === 2300) {
    sim.save()
    const copy = community(JSON.parse(JSON.stringify(state)))
    copy.step(0.05, player, false)
    for (const a of copy.roster) {
      const prior = roster[a.i]
      assert.equal(a.place, prior.place)
      assert(Math.hypot(a.x - prior.x, a.z - prior.z) < 0.37)
    }
  }
  state.time += 0.06
}
console.log([...observed], pairs, coffee, visits, far, back)
assert(far && back && pairs.size >= 2 && coffee.size >= 2 && visits > 4)
assert.equal(new Set(locals.map((a) => a.name)).size, locals.length)
const s = { day: 3, time: 421 }
const b = community(s)
b.step(0.05, player, false)
const target = b.roster.find((a) => a.action === 'travel' && a.p.bike === null)
b.step(0.1, { x: target.x, z: target.z + 1, rider: true, horn: true }, true)
assert(target.shelter && target.reaction)
for (let n = 0; n < 100; n++) b.step(0.1, player, false)
assert(!target.shelter && !target.reaction)
console.log('Schedules, social encounters, cross-town return, save state and weather responses passed')
