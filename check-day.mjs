import { customers } from './missions.mjs'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 720 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(150000)
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  p.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text().slice(0, 300))
  })
  await p.goto('http://localhost:5173/?quality=Mobile')
  const ready = () =>
    p.evaluate(async () => {
      window.g = await import(document.querySelector('script[src*="main.js"]').src)
      return g.game.state.day
    })
  assert.equal(await ready(), 1)
  const shot = async (name) => p.screenshot({ path: 'captures/day-' + name + '.jpg' })
  await shot('home')
  await p.tap('#phone')
  await shot('phone')
  await p.tap('[data-do=accept]')
  await p.tap('#use')
  assert(await p.evaluate(() => g.game.state.doorOpen))
  const touch = await p.context().newCDPSession(p)
  const move = (type, y) =>
    touch.send('Input.dispatchTouchEvent', { type, touchPoints: y ? [{ x: 64, y }] : [] })
  await move('touchStart', 480)
  await move('touchMove', 360)
  await p.waitForFunction(() => g.game.player.x < 7.9)
  await shot('stairs')
  await p.waitForFunction(() => g.game.player.x < 0.45)
  await move('touchEnd')
  await p.waitForFunction(() => g.ride.nearby()?.id === 2)
  await p.waitForTimeout(500)
  console.log(
    await p.evaluate(() => [
      g.game.state.inside,
      g.game.paused,
      g.camera.position.toArray(),
      g.ride.nearby()?.id,
      document.querySelector('dialog').innerText,
    ]),
  )
  await shot('exit')
  await p.tap('#mount')
  await p.waitForFunction(() => g.ride.mounted && !g.ride.transitioning)
  console.log(
    await p.evaluate(async () => {
      const { ride, game } = g
      const { clearance } = await import('/garage.mjs')
      return [
        ride.mounted,
        ride.current.name,
        ride.garage.map((b) => [b.id, b.x.toFixed(1), b.z.toFixed(1), !!clearance(ride.drive.lane, b)]),
      ]
    }),
  )
  await shot('ride')
  console.log(
    await p.evaluate(async (customers) => {
      const { ticket } = await import('/tickets.mjs')
      const { ride, game, camera, render } = g,
        s = game.state
      const go = (x, z) => {
        Object.assign(game.player, { x, z })
        camera.position.set(x, 1.5, z)
      }
      const click = (k) => game.act(k)
      const visit = (x, z, k) => {
        go(x, z)
        click('use')
        if (k === 'pickup') click('collect:' + ticket(s.job, game.shops[s.job.p]).number)
        if (k === 'pickup' || k === 'handoff') {
          if (k === 'pickup' ? !s.job?.picked : s.job) throw Error('Failed ' + k)
          return
        }
        if (!document.querySelector('dialog[open] [data-do=' + k + ']'))
          throw Error('Missing ' + k + ' ' + document.querySelector('dialog').innerText)
        click(k)
      }
      const start = () => {
        for (const cmd of ['start', 'start', 'up']) ride.control(cmd)
        for (let n = 0; n < 12; n++) ride.tick(0.05, 0, 0)
      }
      start()
      ride.tick(0.5, 0, -1)
      if (!ride.drive.travel) throw Error('no travel')
      ride.drive.speed = 0
      ride.toggle(true)
      const models = []
      for (const b of ride.garage) {
        go(b.x, b.z)
        if (b.owner !== 'player') {
          ride.toggle(true)
          if (ride.mounted) throw Error('unlocked ' + b.id)
          b.hasKey = true
        }
        ride.toggle(true)
        if (!ride.mounted || ride.current.id !== b.id) throw Error('mount ' + b.id)
        start()
        ride.tick(0.06, 0, -1)
        if (!ride.drive.travel) throw Error('blocked ' + b.id)
        models.push([b.id, b.name, ride.drive.travel])
        ride.drive.speed = 0
        ride.toggle(true)
        if (ride.mounted) throw Error('park ' + b.id)
      }
      console.log(JSON.stringify(models))
      visit(0.5, 4, 'coffee')
      visit(0.5, 4, 'rest')
      visit(-0.6, 12, 'bread')
      visit(-0.6, 12, 'water')
      for (let i = 0; i < 3; i++) {
        if (!s.job) {
          s.time += 24
          game.tick(0, false)
          click('phone')
          click('accept')
        }
        s.time += 5
        const r = game.shops[s.job.p]
        visit(r.x, r.z, 'pickup')
        const { x, z } = customers[s.job.c]
        visit(x, z, 'handoff')
      }
      const b = ride.garage.find(b => b.owner === 'player')
      Object.assign(b, { x: 14, z: -45 })
      ride.park(b)
      visit(14, -45, 'fuel')
      if (!document.querySelector('#receipt').innerText.includes('10.000')) throw Error('fuel receipt')
      go(11.9, 7.6)
      s.inside = true
      click('use')
      click('sleep')
      return [s.cash, s.book, models]
    }, customers),
  )
  await shot('summary')
  await p.tap('[data-do=next]')
  await p.reload()
  assert.equal(await ready(), 2)
  assert.equal(await p.evaluate(() => g.game.state.history[0].done.length), 3)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
