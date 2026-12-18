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
  })
  await page.keyboard.press('Shift')
  const report = await page.evaluate(async () => {
    const { game, life, camera, locals } = g
    const audio = life.audio
    if (!(await audio.street?.ready)) throw Error('No speech buffer')

    for (const min of [420, 490, 550]) {
      visit(0, min)
      const dialog = document.querySelector('dialog')
      if (!dialog.open) throw Error('No counter ' + min + ' ' + document.querySelector('#receipt').innerText)
      if (min === 550 && !/Khải/.test(dialog.innerText)) throw Error(dialog.innerText)
      game.act(min === 550 ? 'sit:coffee' : 'coffee')
    }
    if (s.cash !== 98000 || !s.activity) throw Error(JSON.stringify([s.cash, s.contacts]))
    game.act('finish')
    run(30)
    for (const [x, z, min] of [
      [0, -41, 470],
      [0, 6, 910],
      [216, -85, 1120],
      [0, 9, 1380],
    ]) {
      Object.assign(game.player, { x, z })
      camera.position.set(x, 1.55, z)
      s.time = min
      run(3)
      await new Promise((r) => setTimeout(r, 180))
      run(3)
    }
    // Put the listener at the cross street with both traffic levels in earshot.
    camera.position.set(135, 1.6, -41)
    await new Promise((r) => setTimeout(r, 300))
    life.update(0.05, null, 470, locals.roster)
    game.persist()
    return {
      closest: Math.min(...life.pool.filter((b) => !b.offDuty).map((b) => b.p.distanceTo(camera.position))),
      voices: audio.street.spoken,
      engines: audio.engines,
      state: audio.state,
      contacts: JSON.parse(localStorage.getItem('hem47.courier.1')).contacts,
    }
  })
  console.log(report)
  assert(report.engines > 0 && report.engines <= 8 && report.voices > 0)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
