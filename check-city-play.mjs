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
    await page.evaluate(() => g.render())
    await page.waitForTimeout(220)
    await page.screenshot({ path: 'captures/city-' + name + '.jpg' })
  }
  assert.deepEqual(
    await page.evaluate(() => {
      const { game, camera } = g,
        s = game.state
      window.go = (x, z, yaw = 0) => {
        Object.assign(game.player, { x, z, yaw })
        camera.position.set(x, 1.5, z)
        camera.rotation.set(-0.14, yaw, 0)
        framesFor(1)
      }
      s.vi = true
      s.xp = 200
      s.needs[2] = 5
      go(11.6, 8, Math.PI)
      game.act('use')
      game.act('rest')
      framesFor(16)
      return [game.street.pharmacies.length, s.hp, g.fleetTraffic.vehicles.length, game.seated]
    }),
    [2, 100, 12, true],
  )
  await snap('bed1')
  await page.evaluate(() => framesFor(21))
  await snap('bed2')
  assert.deepEqual(
    await page.evaluate(() => {
      framesFor(45)
      const { game } = g,
        s = game.state
      go(0.5, 4)
      const before = s.cash
      game.act('use')
      game.act('rest')
      framesFor(36)
      return [game.seated, before - s.cash, Math.round(s.needs[2])]
    }),
    [true, 10000, 95],
  )
  await snap('hammock')
  await page.evaluate(() => {
    framesFor(45)
    const { game } = g
    go(68, -36, -Math.PI / 2)
    for (let i = 0; i < 36; i++) g.stream.update(g.camera.position)
  })
  await snap('street')
  await page.evaluate(() => {
    g.game.act('phone')
    g.game.act('work:goods')
  })
  await snap('phone')
  assert.equal(await page.evaluate(() => g.game.state.work), 'goods')
  await page.evaluate(() => {
    const { game, ride } = g
    game.act('close')
    const bike = ride.garage.find((b) => b.owner === 'player')
    Object.assign(bike, { x: 8, z: -47, y: 0.122, yaw: Math.PI / 2, fresh: false })
    ride.park(bike)
    go(8, -46)
    game.act('phone')
    game.act('rest')
    framesFor(36)
    if (!game.seated) throw Error('Sidewalk rest')
  })
  await snap('bike')
  await page.evaluate(() => framesFor(44))
  for (const [item, name] of [
    ['meal', 'PHỞ'],
    ['meal', 'CƠM TẤM'],
    ['bread', 'Bánh mì 47/3'],
    ['water', 'Cà phê • Hẻm 47'],
  ]) {
    await page.evaluate(
      ([item, name]) => {
        const { game } = g
        const shop = game.shops.find((b) => b.name === name)
        if (!shop) throw Error(game.shops.map((o) => o.name).join(','))
        game.state.time = 660
        go(shop.x, shop.z)
        game.act('use')
        game.act(item)
        framesFor(17)
      },
      [item, name],
    )
    await snap(name.split(' ')[0])
    if (item === 'water') {
      await page.evaluate(() => framesFor(5))
      await snap('sip')
    }
    await page.evaluate(() => framesFor(24))
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
