import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({ viewport: { width: 720, height: 460 }, reducedMotion: 'reduce' })
  p.setDefaultTimeout(120000)
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  p.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text().slice(0, 300))
  })
  await p.goto('http://localhost:5173/?quality=Laptop')
  const ready = () =>
    p.evaluate(async () => {
      window.g = await import(document.querySelector('script[src*="main.js"]').src)
      return g.game.state
    })
  await ready()
  const key = (k) => p.keyboard.press(k),
    click = (k) => p.click('[data-do="' + k + '"]')
  await key('p')
  await click('settings')
  await click('real')
  await click('phone')
  const code = await p.innerText('.offers [aria-pressed=true] .ticket strong')
  await click('accept')
  await key('e')
  assert(await p.evaluate(() => g.game.state.doorOpen))
  await p.keyboard.down('w')
  await p.waitForFunction(() => g.game.player.x < 0.42)
  await p.keyboard.up('w')
  await p.waitForFunction(() => g.ride.nearby()?.id === 2)
  await p.screenshot({ path: 'captures/walk-out.jpg' })
  await key('e')
  assert.equal(await p.evaluate(() => g.ride.mounted), true)
  await p.waitForFunction(() => !g.ride.transitioning)
  await key('i')
  await key('i')
  await key('x')
  assert.equal(await p.evaluate(() => g.ride.drive.engine), true)
  await p.keyboard.down('w')
  await p.waitForFunction(() => g.ride.drive.z < 5.7)
  await p.keyboard.up('w')
  await p.keyboard.down('Space')
  await p.waitForFunction(() => g.ride.drive.speed === 0)
  await p.keyboard.up('Space')
  await key('e')
  await click('collect:' + code.slice(1))
  await p.waitForFunction(() => g.ride.mounted && g.game.state.job.picked)
  await key('f')
  await p.waitForFunction(() => !g.ride.mounted)
  console.log('After braking', await p.evaluate(() => [g.game.player, g.ride.drive.z, g.ride.current.fuel]))
  const saved = await p.evaluate(() => {
    g.game.persist()
    return g.game.state
  })
  assert(saved.job.picked)
  await p.reload()
  const restored = await ready()
  assert.equal(restored.bikes[2].fuel, saved.bikes[2].fuel)
  assert.equal(restored.bikes[2].z, saved.bikes[2].z)
  assert(restored.job.picked)
  console.log(
    'Laptop walk, drive, pickup, save and restore',
    await p.evaluate(() => {
      const { renderer, render } = g
      const gl = renderer.getContext()
      const samples = []
      for (let i = 0; i < 4; i++) {
        const t = performance.now()
        render()
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
        samples.push(performance.now() - t)
      }
      return {
        calls: renderer.info.render.calls,
        tri: renderer.info.render.triangles,
        samples,
        gl: gl.getError(),
      }
    }),
  )
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
