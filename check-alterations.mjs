import assert from 'node:assert/strict'
import { fresh } from './day.mjs'
import { community } from './routines.mjs'
import { client, tenant } from './tenant.mjs'
import { canChat, conversation } from './ties.mjs'

for (const day of [7, 9, 14]) assert.equal(client(day), null)
for (const [day, name, color] of [
  [8, 'Bác Sáu', 'indigo'],
  [10, 'Bác Hai', 'ochre'],
]) {
  let s = fresh()
  s.day = day
  let sim = community(s)
  const player = { x: -0.84, z: -20.12 }
  const step = () =>
    sim.step(0.1, player, s.time >= 850 && s.time < 940, (x, z) => Math.abs(x) > 0.946 && Math.abs(z) > 1)
  const stages = new Set()
  let last,
    transfers = 0,
    visits = 0,
    carriedHome = false
  for (s.time = 650; s.time < 1140; s.time += 0.06) {
    step()
    const worker = sim.roster.find((a) => a.p.name === tenant)
    const visitor = sim.roster.find((a) => a.p.name === name)
    const job = s.alteration
    assert.equal(job.name, name)
    stages.add(job.stage)
    assert(!worker.bundle || !visitor.bundle)
    if (visitor.bundle) assert.equal(visitor.bundle, color)
    if (job.stage === 'returned' && visitor.action === 'travel' && visitor.place === 'h') {
      assert.equal(visitor.bundle, color)
      carriedHome = true
    }
    if (last && job.stage !== last) {
      transfers++
      assert.equal(worker.partner, visitor.i)
      assert.equal(visitor.partner, worker.i)
      assert(worker.exchange > 0.95)
      assert.equal(job.stage === 'received' ? worker.bundle : visitor.bundle, color)
      assert.match(conversation(s, visitor).text, transfers === 1 ? /trousers/ : /cuffs/)
    }
    last = job.stage
    if (worker.action === 'stitch' && job.stage === 'received') {
      assert.equal(worker.bundle, color)
      assert(!canChat({ ...worker, visible: true }))
      visits++
    }
    // Restart mid-exchange, mid-seam and on the way home.
    if (
      (job.started != null && s.time - job.started >= 1 && s.time - job.started < 1.06) ||
      (s.time >= 830 && s.time < 830.06) ||
      (s.time >= 1090 && s.time < 1090.06)
    ) {
      sim.save()
      s = JSON.parse(JSON.stringify(s))
      sim = community(s)
    }
  }
  assert.deepEqual([...stages], ['pending', 'received', 'returned'])
  assert.equal(transfers, 2)
  assert(visits > 300 && carriedHome)
  assert.equal(s.friendships[name + '|Trúc'].count, 1)
}
console.log('Both clients delivered, retrieved and carried home the right garment through reloads.')
