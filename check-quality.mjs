import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await b.newPage({
    viewport: { width: 540, height: 360 },
    reducedMotion: 'reduce',
    hasTouch: true,
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.setDefaultTimeout(120000)
  await page.goto(process.argv[2] || 'http://localhost:5173')
  for (const mode of ['Mobile', 'Laptop', 'Balanced', 'High']) {
    if (mode !== 'Mobile') {
      await Promise.all([page.waitForURL('**/*quality=' + mode + '*'), page.selectOption('#quality', mode)])
    }
    await page.waitForSelector('canvas')
    assert.equal(await page.inputValue('#quality'), mode)
    await page.click('summary')
    assert.equal(await page.isChecked('#limit'), mode === 'Laptop')
    if (mode === 'Laptop') {
      await page.uncheck('#limit')
      assert.equal(new URL(page.url()).searchParams.get('fps'), 'auto')
      await page.check('#limit')
    }
    if (mode === 'Mobile') {
      assert.equal(await page.isVisible('#metrics'), false)
      await page.check('#stats')
    }
    await page.waitForFunction(() => document.querySelector('#metrics').textContent.includes('tris'))
    assert(await page.isVisible('#metrics'))
    console.log(mode, await page.textContent('#metrics'))
    await page.screenshot({ path: '/tmp/preset-' + mode + '.png' })
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
