// Smoke test the real launcher in isolation, without compiling a second 3D scene.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/shell-test', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: `<body class="boot47"><div id="launch"></div>
 <script type=module>
 import {launcher} from '/launcher.js'
 await launcher.boot()
 launcher.ready({canvas:document.createElement('canvas'),apply(){}})
 </script>`,
    }),
  )
  await page.goto(new URL('shell-test', process.env.BASE_URL || 'http://localhost:5173/').href)
  const op = (k) => page.locator('[data-op="' + k + '"]').click()
  await page.waitForSelector('#launch nav')
  assert(await page.evaluate(() => document.querySelector('#launch').scrollWidth <= innerWidth))
  await op('full')
  await page.locator('.display47 button').last().click()
  await page.waitForFunction(() => !document.fullscreenElement)
  await op('settings')
  await op('tab:3')
  await page.locator('input[data-field=vi]').uncheck()
  await op('apply')
  await page.reload()
  await page.waitForSelector('#launch nav')
  assert.equal(await page.locator('[data-op=new]').textContent(), 'Start Game')
  await page.evaluate(async () => {
    const w = await import('/worlds.mjs')
    await w.store(w.makeWorld('Test'))
  })
  await page.reload()
  await op('load')
  await op('rename:0')
  await page.locator('#launch input').fill('Đêm Sài Gòn')
  await page.keyboard.press('Enter')
  await page.waitForSelector('article')
  assert.equal(await page.locator('article h3').textContent(), 'Đêm Sài Gòn')
  const download = page.waitForEvent('download')
  await op('export:0')
  const file = await (await download).path()
  const chooser = page.waitForEvent('filechooser')
  await op('import')
  await (await chooser).setFiles(file)
  await page.waitForFunction(() => document.querySelectorAll('article').length === 2)
  page.once('dialog', (d) => d.accept())
  await op('delete:1')
  await page.waitForFunction(() => document.querySelectorAll('article').length === 1)
  assert.deepEqual(errors, [])
  console.log('390px @2x, fullscreen revert, language, rename, file round trip, delete OK')
} finally {
  await browser.close()
}
