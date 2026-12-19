import assert from 'node:assert/strict'
import { fresh, sleep } from './day.mjs'
import { community } from './routines.mjs'
import { conversation, friend } from './ties.mjs'
import { tenant, tailor, household } from './tenant.mjs'

const player = { x: -0.84, z: -20.12 }
const s = fresh()
s.day = 6
let sim = community(s)
const person = (who) => sim.roster.find((a) => a.p.name === who)
const step = () => sim.step(0.1, player, false, (x, z) => Math.abs(x) > 0.946 && Math.abs(z) > 1)
for (const minute of [420, 553, 850, 1190, 1440 + 540]) {
  s.time = minute
  step()
  assert.equal(person(tenant).action, 'inside')
  assert.equal(household(s), 'empty')
}
s.time = 1200
sleep(s)
for (const day of [7, 8, 9]) {
  assert.equal(s.day, day)
  const seen = new Set()
  let previous
  for (; s.time < 1200; s.time += 0.06) {
    step()
    const a = person(tenant)
    seen.add(a.action)
    if (day === 7 && s.time < 480) assert.equal(a.action, 'inside')
    if (previous && a.action === 'travel') assert(Math.hypot(a.x - previous.x, a.z - previous.z) < 0.14)
    previous = { x: a.x, z: a.z }
    if (s.time >= 553 && s.time < 553.06) {
      assert.equal(a.partner, person(tailor).i)
      assert.equal(friend(s, tenant).count, day - 6)
      assert.equal(household(s), day === 7 ? 'moving' : 'settled')
      const intro = conversation(s, a)
      if (day === 7) assert.match(intro.text, /47\/37/)
      if (day === 8) assert.match(intro.text, /Cô Vân/)
      if (day === 9) {
        s.vi = true
        assert.match(conversation(s, person(tailor)).text, /Trúc/)
      }
      sim.save()
      const restored = JSON.parse(JSON.stringify(s))
      const copy = community(restored)
      copy.step(0.1, player, false)
      const resumed = copy.roster[a.i]
      assert.equal(resumed.partner, a.partner)
      assert.equal(friend(restored, tenant).count, day - 6)
      assert.equal(resumed.x, a.x)
      assert(restored.contacts['local:' + tenant].talks)
    }
  }
  for (const action of ['travel', 'phone', 'chat', 'buy', day === 7 ? 'crate' : 'work'])
    assert(seen.has(action), action)
  assert.equal(household(s), 'settled')
  sleep(s)
}
// Staying awake into the next morning must not cancel either schedule.
s.time = 1440 + 553
step()
assert.equal(person(tenant).partner, person(tailor).i)
assert.equal(household(s), 'settled')
s.day = 14
s.time = 995
step()
assert.equal(person(tenant).action, 'fan')
console.log(
  'Tenant arrival, three continuous days, tailor meetings, memory, languages, sleep and reload passed',
)
