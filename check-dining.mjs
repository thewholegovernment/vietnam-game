import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 740, height: 480 }, hasTouch: true })
  page.setDefaultTimeout(180000)
  const errors = []
  page.on('pageerror', (e) => {
    console.error(e)
    errors.push(e.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text().slice(0, 400))
  })
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (fn) => (fn.name === 'frameLoop' ? ((window.step = fn), 0) : raf(fn))
  })
  await page.goto('http://localhost:5173/?quality=Mobile')
  await page.evaluate(async () => {
    window.g = await import(document.querySelector('script[src*=main]').src)
    const { game, camera, renderer } = g
    window.s = game.state
    window.now = performance.now()
    window.run = (n) => {
      const render = renderer.render
      renderer.render = () => {}
      try {
        for (let i = 0; i < n; i++) step((now += 50))
      } finally {
        renderer.render = render
      }
    }
    window.visit = (idx, time) => {
      const shop = game.shops[idx]
      Object.assign(game.player, { x: shop.x, z: shop.z })
      camera.position.set(shop.x, 1.5, shop.z)
      s.time = time
      s.needs = [20, 20, 20]
      run(2)
      game.act('use')
    }
    visit(0, 420)
  })
  const run = (n) => page.evaluate((n) => run(n), n)
  const shot = async (name) => {
    console.log(
      name,
      await page.evaluate(() => {
        g.render()
        return [g.camera.position.toArray(), s.activity, s.needs]
      }),
    )
    await page.screenshot({ path: '/tmp/dine-' + name + '.jpg' })
  }
  const click = (k) =>
    page
      .locator('[data-do="' + k + '"]')
      .first()
      .tap({ timeout: 60000 })
  await click('sit:coffee')
  await run(64)
  await shot('morning')
  assert(await page.evaluate(() => s.cash === 132000 && s.needs[1] > 20 && s.needs[1] < 38))
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('v')
    await run(19)
    await shot('angle' + i)
  }
  await click('speed')
  await run(40)
  assert(await page.evaluate(() => s.activity.speed === 4 && s.activity.elapsed > 7))
  await click('finish')
  await run(22)
  assert(await page.evaluate(() => !s.activity && s.needs[1] > 35 && s.time > 440 && s.time < 441))
  await page.evaluate(() => visit(0, 901))
  await click('sit:water')
  await run(65)
  await shot('rain')
  await page.keyboard.press('Escape')
  await run(20)
  assert(await page.evaluate(() => !s.activity && s.cash === 126000 && s.needs[1] < 48))
  await page.evaluate(() => {
    s.firstPerson = false
    visit(2, 1100)
  })
  console.log(await page.locator('dialog').innerText())
  await click('sit:meal')
  await run(64)
  await shot('evening')
  await page.evaluate(() => {
    const pad = {
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })),
    }
    Object.defineProperty(navigator, 'getGamepads', { value: () => [pad] })
    function press(i) {
      pad.buttons[i] = { pressed: true, value: 1 }
      run(1)
      pad.buttons[i] = { pressed: false, value: 0 }
      run(1)
    }
    press(0)
    if (s.activity.speed !== 4) throw Error('Pad speed')
    press(3)
    run(14)
    press(2)
  })
  await run(21)
  assert(
    await page.evaluate(() => !s.activity && s.cash === 91000 && s.book.food === 59000 && s.needs[0] > 84),
  )
  await page.evaluate(() => visit(0, 650))
  await click('coffee')
  await run(40)
  assert(await page.evaluate(() => !s.activity && s.cash === 73000 && s.needs[1] > 36))
  assert.deepEqual(errors, [])
  console.log('Dining sequence passed')
} finally {
  await browser.close()
}
