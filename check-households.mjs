import { community } from './routines.mjs'
import { rooms } from './domestic.mjs'
import { fresh } from './day.mjs'
import { conversation } from './ties.mjs'
import assert from 'node:assert/strict'

for (const day of [1, 2, 8]) {
  const state = fresh()
  state.day = day
  const sim = community(state)
  const player = { x: 0, z: -21 }
  const events = new Set()
  const previous = new Map()
  let loaded = false
  for (state.time = 600; state.time < 1250; state.time += 0.06) {
    sim.step(0.1, player, state.time > 850 && state.time < 940)
    for (const a of sim.roster) {
      const prev = previous.get(a.i)
      if (prev && (rooms[a.place] || prev.room))
        assert(Math.hypot(prev.x - a.x, prev.z - a.z) < 0.22, a.p.name + ' jumped at ' + state.time)
      previous.set(a.i, { x: a.x, z: a.z, room: rooms[a.place] })
      if (!rooms[a.place] || a.action === 'travel') continue
      const seat = rooms[a.place]
      assert(Math.hypot(a.x - seat.x, a.z - seat.z) < 0.08)
      if (a.action === 'prep') events.add('greens')
      if (a.action === 'write' && a.p.name === 'Huyền') events.add('accounts')
      if (a.partner == null) continue
      const b = sim.roster[a.partner]
      assert.equal(a.i, b.partner)
      assert(Math.hypot(a.x - b.x, a.z - b.z) > 0.9)
      events.add([a.place, b.place].sort().join('/') + ':' + [a.action, b.action].sort().join('/'))
      if (a.action === 'teach' && !loaded) {
        sim.save()
        const restored = JSON.parse(JSON.stringify(state))
        const copy = community(restored)
        copy.step(0.1, player, false)
        assert.equal(copy.roster[a.i].partner, b.i)
        assert.equal(restored.friendships['Bé An|Chị Hà'].count, 1)
        assert.match(conversation(restored, copy.roster[a.i]).text, /six/)
        restored.vi = true
        assert.match(conversation(restored, copy.roster[b.i]).text, /Mẹ/)
        loaded = true
      }
    }
  }
  console.log(day, events)
  assert(loaded)
  for (const event of [
    'greens',
    'accounts',
    '25L/25R:rice/rice',
    '25L/25R:teach/write',
    '25L/25R:read/write',
    day % 2 ? '15L/15R:rice/rice' : '6L/6R:mend/teaVisit',
  ])
    assert(events.has(event), event)
  assert.equal(events.has('15L/15R:rice/rice'), day % 2 === 1)
}
