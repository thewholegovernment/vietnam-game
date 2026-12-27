import assert from 'node:assert/strict'
import { menus, ticket, counterTickets } from './tickets.mjs'

for (const name of Object.keys(menus)) {
  const shop = { name, type: ['bread', 'coffee'].includes(name) ? name : 'meal' }
  const positions = new Set()
  for (let serial = 0; serial < 120; serial++) {
    const job = { serial }
    const selected = ticket(job, shop)
    const choices = counterTickets(job, shop)
    assert.equal(new Set(choices.map((c) => c.number)).size, 3)
    assert.deepEqual(new Set(choices.map((c) => c.dish)), new Set(menus[name]))
    assert.deepEqual(
      choices.find((c) => c.number === selected.number),
      selected,
    )
    assert.deepEqual(counterTickets(JSON.parse(JSON.stringify(job)), shop), choices)
    positions.add(choices.findIndex((c) => c.number === selected.number))
  }
  assert.equal(positions.size, 3)
}
console.log('Verified 3 distinct tickets and a stable match for every menu')
