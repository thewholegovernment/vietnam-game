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
    [2, 'front', 0],
    [2, 'side', 1.57],
    [2, 'rear', 3.14],
    [11, 'front', 0],
    [11, 'side', 1.57],
    [11, 'rear', 3.14],
    [2, 'hands', 0.3],
    [2, 'feet', 0.47],
    [2, 'cloth', -0.41],
    [1, 'walk', 0.72],
    [13, 'coffee', 0.82],
    [2, 'phone', -0.54],
    [3, 'travel', 0.65],
    [6, 'repair', 1.1],
    [4, 'player', 0.6],
    [1, 'feed', 0.84],
    [0, 'hammock', 0.8],
    [6, 'smoke', 0.45],
    [13, 'carry', 0.4],
    [0, 'fan', 0.4],
    [9, 'move', 1],
    [7, 'cover', 0.46],
    [10, 'nap', 0.86],
  ]) {
    const data = await p.evaluate(
      (args) =>
        window.inspectResident(
          args[0],
          ['front', 'side', 'rear'].includes(args[1]) ? 'standing' : args[1],
          args[2],
          0.25,
        ),
      [id, view, yaw],
    )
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
