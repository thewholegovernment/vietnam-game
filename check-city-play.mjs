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
  await page.evaluate(async () => {
    const { game, ride, fleetTraffic } = g,
      s = game.state
    const pharmacy = game.street.pharmacies[0]
    go(pharmacy.x, pharmacy.z)
    const car = fleetTraffic.vehicles[0]
    fleetTraffic.collision(car.x, car.z, 0, 5)
    fleetTraffic.collision(car.x, car.z, 0, 5)
    if (s.hp !== 25) throw Error('Impact ' + s.hp)
    const before = s.cash
    game.act('use')
    game.act('medkit')
    if (before - s.cash !== 25000 || s.hp !== 100) throw Error('Medkit')
    const bike = ride.garage.find((b) => b.owner === 'player')
    go(bike.x, bike.z)
    ride.toggle(true)
    if (!ride.mounted) throw Error('Bike required')
    const { customers } = await import('/missions.mjs')
    for (const work of ['taxi', 'goods']) {
      game.act('phone')
      game.act('work:' + work)
      game.act('accept')
      if (s.job?.work !== work) throw Error('Select ' + work)
      const { p, c } = s.job
      const stop = (place) => Object.assign(ride.drive, { x: place.x, z: place.z, speed: 0 })
      stop(game.shops[p])
      game.act('use')
      if (!s.job.picked) throw Error('Pickup ' + work)
      game.render()
      stop(customers[c])
      game.act('use')
      if (s.job) throw Error('Handoff ' + work)
    }
    if (s.xp !== 250) throw Error('XP')
    s.cash = 500000
    s.job = { work: 'goods', p: 0, c: 0, serial: 9, picked: true, shady: true, inspectAt: 0 }
    framesFor(1)
    if (s.cash !== 200000 || s.job) throw Error('Inspection')
  })
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
