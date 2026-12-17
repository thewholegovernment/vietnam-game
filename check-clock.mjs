import { chromium } from 'playwright-core'
import { writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('captures', { recursive: true })
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage({ viewport: { width: 820, height: 510 }, reducedMotion: 'reduce' })
  p.setDefaultTimeout(120000)
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 1200))
  })
  const mode = process.argv[2] || 'Laptop'
  await p.goto('http://localhost:5173/?quality=' + mode + '&time=19')
  await p.evaluate(async () => {
    window.game = await import(document.querySelector('script[src*="main.js"]').src)
  })
  for (const [name, t, x, z, yaw, pitch] of [
    ['night', 19, 0.09, 11.72, 0.014, 0.084],
    ['road', 19, -9, -41, -1.5, 0.04],
    ['shop', 19, 3, -44, 2.9, 0.06],
    ['traffic', 19, 0, -36, 0, 0],
    ['late', 1, 0, -32, 0, 0],
    ['dusk', 18, 0, 11, 0, 0.08],
    ['gold', 17, 0, 11, 0, 0.08],
    ['morning', 7, 0, 11, 0, 0.08],
    ['noon', 12, 0, 11, 0, 0.08],
  ]) {
    const [url, stats, err, time] = await p.evaluate(
      ([t, x, z, yaw, pitch]) => {
        const { camera, renderer, render } = game
        const input = document.querySelector('#hour')
        input.value = t * 60
        input.dispatchEvent(new Event('input'))
        game.life.update(0.02)
        camera.position.set(x, 1.53, z)
        camera.rotation.set(pitch, yaw, 0)
        render()
        return [
          renderer.domElement.toDataURL('image/jpeg', 0.93),
          renderer.info.render,
          renderer.getContext().getError(),
          document.querySelector('#clock').value,
        ]
      },
      [t, x, z, yaw, pitch],
    )
    console.log(name, stats.calls, stats.triangles, err, time)
    assert.equal(err, 0)
    assert.equal(time, String(t).padStart(2, '0') + ':00')
    writeFileSync('captures/' + mode + name + '.jpg', Buffer.from(url.split(',')[1], 'base64'))
  }
  await p.locator('summary').click()
  await p.locator('#cycle').check()
  await p.waitForFunction(() => document.querySelector('#hour').value !== '720')
  await p.locator('#cycle').uncheck()
  const report = await p.evaluate(() => {
    const { life, ride, camera, renderer, render } = game
    function set(t) {
      const input = document.querySelector('#hour')
      input.value = t * 60
      input.dispatchEvent(new Event('input'))
      life.update(0.05)
      return life.pool.filter((b) => !b.offDuty).length
    }
    const quiet = set(1),
      busy = set(19)
    camera.position.set(0, 1.5, ride.drive.z)
    ride.toggle()
    ride.tick(0.016, 0, 0)
    render()
    return {
      quiet,
      busy,
      mounted: ride.mounted,
      audio: life.audio.state,
      url: renderer.domElement.toDataURL('image/jpeg', 0.94),
    }
  })
  writeFileSync('captures/' + mode + 'headlamp.jpg', Buffer.from(report.url.split(',')[1], 'base64'))
  delete report.url
  console.log(report)
  assert(report.mounted && report.quiet < report.busy && report.audio === 'running')
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
