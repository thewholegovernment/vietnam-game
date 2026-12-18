import { chromium } from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const errors = []
  const page = await b.newPage({ viewport: { width: 384, height: 468 } })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 500))
  })
  await page.goto((process.env.LAB_URL || 'http://localhost:5173/lab.html') + '?test&time=8')
  await page.waitForFunction(() => !!window.motionFrame)
  fs.mkdirSync('captures/poses', { recursive: true })
  for (const [i, key, t, angle] of [
    [0, 'ride', 1, 1.26],
    [1, 'coffee', 3.1, 0.88],
    [3, 'walk', 0.24, 0.67],
    [4, 'sweep', 2, 0.43],
    [5, 'rally', 0.03, 0.4],
    [2, 'eat', 2, 0.67],
    [4, 'repair', 0.8, 1],
    [3, 'phone', 0.6, 0.55],
    [2, 'chess', 0.8, 0.81],
    [1, 'crate', 1, 0.52],
    [0, 'wave', 1, 0.21],
    [5, 'stretch', 1, 0.33],
  ]) {
    const url = await page.evaluate((args) => window.motionFrame(...args), [i, key, t, angle])
    fs.writeFileSync('captures/poses/' + key + '.jpg', Buffer.from(url.split(',')[1], 'base64'))
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
