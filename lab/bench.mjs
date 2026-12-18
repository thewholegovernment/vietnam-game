import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const errors = []
  const page = await browser.newPage()
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text())
      console.error(m.text().slice(0, 300))
    }
  })
  const [width = '480', samples = '12', quality = 'Laptop', sizes = '6,18'] = process.argv.slice(2)
  for (const count of sizes.split(',')) {
    await page.goto(
      (process.env.LAB_URL || 'http://localhost:5173/lab.html').replace('lab.html', 'crowd.html') +
        '?time=8&test=' +
        width +
        '&quality=' +
        quality +
        '&count=' +
        count,
    )
    await page.waitForFunction(() => !!window.bench)
    for (const type of (process.argv[6] || 'original,full,adaptive').split(',')) {
      const result = await page.evaluate(([type, n]) => window.bench(type, n), [type, +samples])
      const url = result.image
      delete result.image
      console.log(JSON.stringify(result))
      assert(result.triangles > 0 && result.frames === +samples)

      fs.writeFileSync('/tmp/crowd' + count + type + '.png', Buffer.from(url.split(',')[1], 'base64'))
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
