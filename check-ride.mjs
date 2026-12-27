import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
mkdirSync('captures', { recursive: true })
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
const touch = process.argv.includes('--touch')
try {
  const p = await b.newPage({
    viewport: touch ? { width: 390, height: 844 } : { width: 840, height: 550 },
    hasTouch: touch,
    isMobile: touch,
    reducedMotion: 'reduce',
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 500))
  })
  p.setDefaultTimeout(90000)
  await p.goto('http://localhost:5173/?quality=Mobile')
  await p.evaluate(async () => {
    const m = await import(document.querySelector('script[src*="main.js"]').src)
    m.scene.traverse((o) => {
      if (!o.geometry?.attributes.finish) return
      if (o.geometry.attributes.color.array.some((c) => !(c >= 0 && c <= 1))) {
        throw Error('Invalid motorcycle surface colour')
      }
    })
    window.sim = m
    window.key = (code) => {
      dispatchEvent(new KeyboardEvent('keydown', { code }))
      dispatchEvent(new KeyboardEvent('keyup', { code }))
    }
    m.camera.position.set(0, 1.5, m.ride.drive.z)
    m.ride.tick(0, 0, 0)
  })
  if (touch) await p.tap('#mount')
  else await p.keyboard.press('e')
  assert(await p.evaluate(() => sim.ride.mounted))
  await p.screenshot({ path: 'captures/' + (touch ? 'portrait' : 'mounted') + '.jpg' })
  await p.waitForFunction(() => !sim.ride.transitioning)
  for (const cmd of ['start', 'start', 'up']) {
    if (touch) await p.tap('#controls [data-do=' + cmd + ']')
    else await p.keyboard.press(cmd === 'up' ? 'x' : 'i')
  }
  await p.waitForFunction(() => sim.ride.drive.ignition === 0)
  if (touch) {
    const gas = await p.locator('[data-key=gas]').boundingBox()
    const client = await p.context().newCDPSession(p)
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: gas.x + 10, y: gas.y + 10 }],
    })
    await p.waitForFunction(() => sim.ride.drive.speed > 0)
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  }
  const result = await p.evaluate(() => {
    const { ride: r } = sim
    const from = r.drive.z
    for (let i = 0; i < 24; i++) r.tick(0.05, 0, -1)
    const vals = [from - r.drive.z, r.drive.speed, r.drive.rpm]
    key('KeyE')
    vals.push(r.mounted)
    for (let i = 0; i < 20; i++) r.tick(0.05, 0, 1)
    key('KeyE')
    vals.push(r.mounted, sim.renderer.getContext().getError())
    return vals
  })
  console.log(result, errors)
  assert(result[0] > 1 && result[1] > 2 && result[2] > 1600 && result[3] && !result[4] && !result[5])
  assert.deepEqual(errors, [])
  await p.screenshot({ path: 'captures/parked.jpg' })
  assert(
    await p.evaluate(() => {
      key('KeyE')
      const remount = sim.ride.mounted
      key('KeyR')
      return remount && !sim.ride.mounted
    }),
  )
} finally {
  await b.close()
}
