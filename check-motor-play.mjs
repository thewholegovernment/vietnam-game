// Deterministic frame stepping and staged city interactions in a fresh profile.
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
  page.on('pageerror', (e) => console.error(e))
  page.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text().slice(0, 600))
  })
  mkdirSync('captures', { recursive: true })
  await page.goto('http://localhost:5173/?quality=Mobile&dev=1')
  console.log(
    await page.evaluate(async () => {
      window.g = await import(document.querySelector('script[src*=main]').src)
      const { game, camera, ride, render, renderer } = g
      window.go = (x, z, yaw = 0) => {
        Object.assign(game.player, { x, z, yaw })
        game.state.inside = false
        camera.position.set(x, 1.65, z)
        camera.rotation.set(-0.14, yaw, 0)
        game.tick(0, false)
        render()
      }
      const lane = ride.drive.lane
      let bad = new Set()
      for (let z = -41; z >= -57.9; z -= 0.04)
        for (const o of lane.nearby(0, z, 0.205)) if (!lane.free([o], 0, z, 0.205, 0.122)) bad.add(o)
      if (bad.size) throw Error('Blocked aisle ' + [...bad].map((o) => o.name))
      if (game.state.vehicle.modelId !== 'Dream' || game.state.vehicle.registration !== '59-G3 96669')
        throw Error('profile')
      go(0, -43.5)
      return { bad: [...bad], bike: game.state.vehicle, stats: renderer.info.render }
    }),
  )
  const shot = async (name) =>
    page.screenshot({ path: 'captures/motor-' + name + (mobile ? '-touch' : '') + '.jpg' })
  await shot('front')
  console.log(
    await page.evaluate(() => {
      go(0, -49.1)
      const { game, ride, renderer } = g
      const displays = ride.drive.lane.solids.filter((o) => o.display)
      if (displays.length !== 90) throw Error('Display count ' + displays.length)
      return renderer.info.render
    }),
  )
  await shot('aisle')
  const press = (selector) => (mobile ? page.locator(selector).tap() : page.locator(selector).click())
  await page.evaluate(() => {
    go(-0.38, -50.18)
    g.game.act('use')
  })
  assert.equal(await page.locator('[data-model][aria-pressed=true]').getAttribute('data-model'), 'Dream')
  assert.equal(await page.locator('[data-buy]').count(), 0)
  await press('.motor [data-do=close]')
  await page.locator('dialog.motor').waitFor({ state: 'hidden' })

  await page.evaluate(() => {
    go(1, -56.96)
    g.game.act('use')
  })
  assert.equal(await page.locator('[data-model][aria-pressed=true]').getAttribute('data-model'), 'Wave')
  await press('[data-model=SH350]')
  assert(await page.locator('[data-buy]').isDisabled())
  await page.evaluate(() => {
    g.game.state.cash = 32000000
  })
  await press('[data-model=Future]')
  await press('[data-color="2"]')
  await press('[data-turn]')
  await shot('preview')
  await press('[data-buy]')
  assert.equal(await page.evaluate(() => g.game.state.cash), 32000000)
  await press('[data-buy]')
  console.log(
    await page.evaluate(() => {
      const { ride, game, camera, render } = g,
        b = ride.garage.find((b) => b.id === 2)
      if (game.state.cash !== 25000000 || b.name !== 'Future' || b.colorId !== 2)
        throw Error(document.querySelector('dialog').innerText)
      const saved = JSON.parse(localStorage.getItem('hem47.courier.1'))
      if (saved.vehicle.modelId !== 'Future' || saved.cash !== game.state.cash) throw Error('save')
      go(b.x, b.z + 0.72)
      ride.toggle(true)
      if (!ride.mounted || ride.current !== b) throw Error('mount')
      ride.control('start')
      ride.control('start')
      ride.control('up')
      ride.pad.gas = 1
      for (let i = 0; i < 12; i++) ride.tick(0.05, 0, 0)
      if (!(ride.drive.speed > 0)) throw Error('drive')
      render()
      return [b.name, b.registration, ride.drive.speed, game.state.cash]
    }),
  )
  await shot('ride')
  await page.keyboard.press('F6')
  await page.evaluate(() => g.render())
  assert((await page.locator('pre').allTextContents()).some((t) => t.includes('59-G3 96669')))
  await page.keyboard.press('F6')
  await page.reload()
  const restored = await page.evaluate(async () => {
    const { ride, game } = await import(document.querySelector('script[src*=main]').src)
    const owned = ride.garage.filter((b) => b.owner === 'player')
    return [
      owned.length,
      owned[0].name,
      owned[0].options.variant,
      owned[0].registration,
      game.state.cash,
      game.state.purchases.length,
      owned[0].z,
    ]
  })
  assert.deepEqual(restored.slice(0, 6), [1, 'Future', 2, '59-G3 96669', 25000000, 1])
  assert(restored[6] < -46)
  console.log('Reload', restored)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
