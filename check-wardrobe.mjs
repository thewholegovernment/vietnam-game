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
    [2, 'laundry', 0.4],
    [1, 'walk', 2.9],
    [20, 'walk', 0.4],
    [21, 'walk', 0.6],
    [25, 'walk', 0.57],
    [7, 'ride', 0.4],
    [0, 'fan', 0.31],
    [0, 'sweep', 0.3],
    [14, 'chess', 0.48],
    [1, 'laundry', 0.33],
    [7, 'walk', 0.35],
    [8, 'walk', 0.41],
    [2, 'walk', 0.48],
    [5, 'walk', 0.37],
    [3, 'travel', 0.68],
    [1, 'ride', 0.56],
    [2, 'ride', 0.53],
    [6, 'repair', 0.73],
    [4, 'walk', 0.38],
    [10, 'phone', 0.38],
    [11, 'standing', 0.25],
    [17, 'standing', 0.24],
    [13, 'coffee', 0.43],
    [12, 'sweep', 0.31],
  ]) {
    const data = await p.evaluate(
      (args) =>
        window.inspectResident(
          args[0],
          ['front', 'side', 'rear'].includes(args[1]) ? 'standing' : args[1],
          args[2],
          4.2,
        ),
      [id, view, yaw],
    )
    writeFileSync('captures/fit' + id + view + '.jpg', Buffer.from(data.split(',')[1], 'base64'))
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
