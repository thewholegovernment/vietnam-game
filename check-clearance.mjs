import { chromium } from 'playwright-core'
import { writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('captures', { recursive: true })
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage({ viewport: { width: 390, height: 660 }, reducedMotion: 'reduce' })
  p.setDefaultTimeout(120000)
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300))
  })
  // Record the actual sign transforms without adding a runtime registry.
  await p.route('**/main.js*', async (route) => {
    const response = await route.fetch()
    const src = await response.text()
    await route.fulfill({
      response,
      body: src.replace(
        'labels.add(map, transform.premultiply(frame))',
        `
      transform.premultiply(frame)
      ;(window.plates??=[]).push({title,w,h,m:transform.elements.slice()})
      labels.add(map,transform)`,
      ),
    })
  })
  await p.goto('http://localhost:5173/?quality=Mobile')
  const views = await p.evaluate(async () => {
    window.game = await import(document.querySelector('script[src*="main.js"]').src)
    const result = []
    for (const [name, title, dist, min] of [
      ['barber', 'HỚT TÓC', 3.24, 0.65],
      ['noodle', 'HỦ TIẾU MÌ', 3.55, 2],
      ['juice', 'SINH TỐ', 3.51, 2],
      ['board', 'SINH TỐ', 1.49, 0.51],
      ['lane', 'HẺM 47', 1.96, 1],
      ['grocer', 'TẠP HÓA', 2.21, 2],
    ]) {
      const options = window.plates.filter(
        (p) =>
          p.title === title &&
          (name !== 'barber' || p.m[14] < -45) &&
          (name !== 'lane' || Math.abs(p.m[14]) < 3) &&
          p.w >= min &&
          (name !== 'board' || p.w < 0.56) &&
          (name !== 'grocer' || Math.abs(p.m[12]) < 4),
      )
      options.sort((a, b) => Math.abs(a.m[12]) - Math.abs(b.m[12]))

      const { m } = options[0]
      if (name === 'barber') result.push(['pole', m[12] - 0.92, m[14] + 6.56, 0, 0.113])
      if (name === 'noodle') {
        const v = options.find((p) => p.m[14] < -46 && p.m[12] < -32).m
        result.push(['noodle87', v[12] + 2.25, v[14] + 5, 0.43, 0.27])
      }
      if (name === 'grocer') {
        const v = options.find((p) => p.m[12] > 0).m
        result.push([
          'grocer33',
          v[12] + 2.64 * v[8],
          v[14] + 2.64 * v[10],
          Math.atan2(v[8], v[10]),
          Math.atan2(v[13] - 1.54, 2.64) - 0.08,
        ])
      }
      result.push([
        name,
        m[12] + dist * m[8],
        m[14] + dist * m[10],
        Math.atan2(m[8], m[10]),
        Math.atan2(m[13] - 1.54, dist) - 0.07,
      ])
    }
    const { centre, height, passage } = await import('/building.mjs')
    for (const x of [0.18, 0.94, 1.63]) {
      if (
        !(game.ok(x, centre) || passage(x, centre, true)) ||
        !game.ride.drive.lane.clearAt(x, centre, 0.205, height(x, centre))
      )
        throw Error('47/24')
      result.push(['room' + (2.3 - x).toFixed(2), x, centre, -Math.PI / 2, -0.05])
    }
    return result
  })
  const boards = await p.evaluate(() => window.plates.filter((p) => p.w === 0.527).map((p) => p.m))
  assert(boards.length >= 8)
  for (const m of boards) {
    assert(Math.abs(m[9] - Math.sin(0.24)) < 0.0001, 'Label must lean with the front panel')
  }
  console.log(views)
  for (const view of views) {
    const url = await p.evaluate(([, x, z, yaw, pitch]) => {
      const { camera, render, renderer } = game
      camera.position.set(x, 1.54, z)
      camera.rotation.set(pitch, yaw, 0)
      render()
      return renderer.domElement.toDataURL('image/jpeg', 0.93)
    }, view)
    writeFileSync('captures/clear-' + view[0] + '.jpg', Buffer.from(url.split(',')[1], 'base64'))
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
