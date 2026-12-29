import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await browser.newPage()
  await p.route('**/world-test', (r) => r.fulfill({ contentType: 'text/html', body: '<body></body>' }))
  await p.goto(new URL('world-test', process.env.BASE_URL || 'http://localhost:5173/').href)
  const results = await p.evaluate(async () => {
    const { makeWorld, openWorlds, session, all, store, remove, imported } = await import('/worlds.mjs')
    const state = makeWorld('Test').state
    const raw = JSON.stringify(state)
    localStorage.setItem('hem47.courier.1', raw)
    localStorage.setItem('hem47.courier.1.manual', raw)
    await openWorlds()
    const [a] = await all()
    const b = makeWorld('B')
    b.state.cash += 111
    await store(b)
    session.world = a
    session.active = true
    session.save({ ...a.state, cash: 55 })
    await session.writing
    const copy = imported(JSON.stringify(b))
    copy.name = 'B renamed'
    await store(copy)
    const rows = await all()
    await remove(b)
    localStorage.setItem('hem47.pending.' + copy.id, JSON.stringify({ ...copy, name: 'Recovered' }))
    await openWorlds()
    const final = await all()
    let rejected = 0
    for (const bad of ['{', JSON.stringify({ ...a, version: 2 }), JSON.stringify({ ...b, state: {} })])
      try {
        imported(bad)
      } catch {
        rejected++
      }
    return {
      legacy: localStorage.getItem('hem47.legacy.backup') === raw && a.backup.cash === state.cash,
      distinct: new Set(rows.map((w) => w.id)).size === 3,
      isolated:
        rows.find((w) => w.id === a.id).state.cash === 55 &&
        rows.find((w) => w.id === b.id).state.cash === state.cash + 111,
      backup: rows.find((w) => w.id === a.id).backup.cash === state.cash,
      recovered:
        final.length === 2 && final.some((w) => w.name === 'Recovered') && !final.some((w) => w.id === b.id),
      invalid: rejected === 3,
    }
  })
  for (const [k, v] of Object.entries(results)) assert(v, k)
  console.log(results)
  await p.evaluate(async () => {
    const { procession } = await import('/procession.js')
    let actor
    const tick = procession(
      {
        add(a) {
          actor = a
        },
      },
      { clear: () => true },
      { roster: [] },
    )
    for (let i = 0; i < 90; i++) tick(0.1)
    if (!actor.visible || actor.position.x <= 0) throw Error('Rider did not cross')
    for (let i = 0; i < 50; i++) tick(0.1)
    if (actor.visible) throw Error('Rider did not exit')
  })
  console.log('shipper OK')
} finally {
  await browser.close()
}
