import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { writeFileSync, mkdirSync } from 'node:fs'
mkdirSync('captures', { recursive: true })
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({ viewport: { width: 480, height: 540 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 650))
  })
  await p.goto((process.env.BASE_URL || 'http://localhost:5173') + '/residents.html')
  await p
    .waitForFunction(() => window.inspectResident, null, { timeout: 30000 })
    .catch(() => {
      throw Error(errors.join('\n'))
    })
  for (const [id, view, yaw] of [
    [2, 'face', -0.46],
    [11, 'face', 0.65],
    [14, 'face', 0.26],
    [5, 'seated', 1],
    [17, 'standing', 0.26],
    [2, 'seated', -0.35],
    [9, 'standing', 0.35],
    [1, 'ride', 0.3],
  ]) {
    const data = await p.evaluate((args) => window.inspectResident(...args), [id, view, yaw])
    writeFileSync('captures/npc' + id + view + '.jpg', Buffer.from(data.split(',')[1], 'base64'))
  }
  for (const distance of [3, 2]) {
    const report = await p.evaluate((d) => window.benchmark(d), distance)
    console.log(report)
    assert.equal(report.calls, 6)
    assert(report.triangles > 0)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
