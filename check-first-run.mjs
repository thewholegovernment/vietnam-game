// Fresh profile. Use only input events, without setting a pose, job, time or cash.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
const mobile = process.argv.includes('--touch')
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 740 } : { width: 880, height: 540 },
    isMobile: mobile,
    hasTouch: mobile,
  })
  page.setDefaultTimeout(120000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    const request = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (fn) => (fn.name === 'frameLoop' ? ((window.step = fn), 0) : request(fn))
  })
  await page.goto('http://localhost:5173/?quality=Mobile')
  await page.evaluate(async () => {
    window.g = await import(document.querySelector('script[src*=main]').src)
    window.t = performance.now()
    // Keep rendering for checkpoints and skip only intermediate rasterization.
    const draw = g.renderer.render
    window.framesFor = (n) => {
      g.renderer.render = () => {}
      try {
        for (let i = 0; i < n; i++) step((t += 50))
      } finally {
        g.renderer.render = draw
      }
    }
    framesFor(2)
  })
  mkdirSync('captures', { recursive: true })
  const snap = async (name) => {
    if (!process.argv.includes('--shots')) return
    await page.evaluate(() => g.render())
    await page.screenshot({ path: 'captures/first-' + (mobile ? 'touch-' : 'desktop-') + name + '.jpg' })
  }
  const step = (n) => page.evaluate((n) => framesFor(n), n)
  const button = (selector) => (mobile ? page.tap(selector) : page.click(selector))
  const action = (key, id) => (mobile ? button('#' + id) : page.keyboard.press(key))
  const use = () => action('f', 'use'),
    phone = () => action('p', 'phone')
  const modal = () => page.locator('dialog').isVisible()
  const touch = await page.context().newCDPSession(page)
  const finger = (type, x, y) =>
    touch.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{ x, y }] : [] })
  async function walk(key, n) {
    if (mobile) {
      await finger('touchStart', 55, 470)
      await finger('touchMove', key === 'w' ? 62 : 120, key === 'w' ? 397 : 470)
    } else await page.keyboard.down(key)
    await step(n)
    if (mobile) await finger('touchEnd')
    else await page.keyboard.up(key)
    await step(10)
  }
  await snap('room')
  await phone()
  assert.match(await page.innerText('dialog .trip'), /Cà phê.*Thảo/s)
  for (const label of await page.locator('.trip span').all()) assert(await label.isVisible())
  await snap('phone')
  if (!mobile) {
    await phone()
    assert(!(await modal()))
    await phone()
  }
  await button('[data-do=accept]')
  assert(!(await modal()))
  await step(2)
  await use()
  await walk('w', 113)
  await snap('outside')
  await walk('d', 34)
  assert.match(await page.innerText('#use'), /Collect food/)
  await use()
  await step(17)
  assert(!(await modal()))
  assert(await page.evaluate(() => g.game.state.job.picked))
  assert.match(await page.innerText('#target'), /Thảo/)
  await snap('pickup')
  await walk('d', 84)
  assert.match(await page.innerText('#use'), /Thảo/)
  await use()
  await step(4)
  assert(!(await modal()))
  assert.match(await page.textContent('#receipt'), /14\.000.*164\.000/)
  await snap('paid')
  assert.equal(await page.evaluate(() => g.game.state.book.done.length), 1)
  await phone()
  await button('[data-do=accept]')
  await walkBack()
  async function walkBack() {
    if (mobile) {
      await finger('touchStart', 116, 470)
      await finger('touchMove', 45, 470)
    } else await page.keyboard.down('a')
    await step(120)
    if (mobile) await finger('touchEnd')
    else await page.keyboard.up('a')
    await step(10)
  }
  await action('e', 'mount')
  await step(23)
  assert(await page.evaluate(() => g.ride.mounted))
  await action('t', 'controls [data-do=turn]')
  await step(20)
  async function pedal(key, id, n) {
    if (mobile) {
      const b = await page.locator('[data-key=' + id + ']').boundingBox()
      await finger('touchStart', b.x + b.width / 2, b.y + b.height / 2)
    } else await page.keyboard.down(key)
    await step(n)
    if (mobile) await finger('touchEnd')
    else await page.keyboard.up(key)
  }
  await pedal('w', 'gas', 27)
  await pedal('s', 'brake', 24)
  await snap('park')
  await action('e', 'mount')
  await step(19)
  assert.match(await page.innerText('#use'), /Collect food/)
  await use()
  await step(22)
  assert(await page.evaluate(() => g.game.state.job.picked))
  assert.match(await page.innerText('#target'), /Thư/)
  console.log(
    await page.evaluate(() => [
      g.game.player,
      g.game.state.cash,
      g.game.state.time,
      document.querySelector('#target').innerText,
    ]),
  )
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
