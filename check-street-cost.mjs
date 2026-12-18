import { chromium } from 'playwright-core'
import { writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('captures', { recursive: true })
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 360, height: 240 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(240000)
  const errors = []
  page.on('pageerror', (e) => {
    console.log(e)
    errors.push(e.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') {
      console.log(m.text().slice(0, 600))
      errors.push(m.text())
    }
  })
  await page.addInitScript(() => {
    const raf = requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (f) => (f.name === 'frameLoop' ? 0 : raf(f))
  })
  await page.goto(
    (process.env.BASE_URL || 'http://localhost:5173') + '/?quality=' + (process.argv[2] || 'Mobile'),
  )
  await page.evaluate(async () => {
    window.g = await import(document.querySelector('script[src*=main]').src)
    g.renderer.setSize(360, 240, false)
    g.game.state.inside = false
  })
  page.on('console', (m) => {
    if (m.text().startsWith('COST')) console.log(m.text())
  })
  const shots = await page.evaluate(async () => {
    const images = []
    const { game, renderer, camera, life, locals, render } = g
    const gl = renderer.getContext(),
      pixel = new Uint8Array(4)
    for (const [x, z, yaw] of [
      [10.93, 7.37, Math.PI / 2],
      [0, 8, 0],
      [126, -46, 0],
    ]) {
      Object.assign(game.player, { x, z })
      game.state.inside = x === 10.93
      game.state.time = 421
      game.tick(0, false)
      camera.position.set(x, game.state.inside ? 4.74 : 1.5, z)
      camera.rotation.set(-0.1, yaw, 0)
      let local = 0,
        traffic = 0
      for (let i = 0; i < 150; i++) {
        const start = performance.now()
        locals.update(1 / 30, game.player)
        const t = performance.now()
        if (!game.state.inside) life.update(1 / 30, null, 421, locals.roster)
        if (i >= 30) {
          local += t - start
          traffic += performance.now() - t
        }
      }
      console.log('COST', z, 'locals', local / 120, 'traffic', traffic / 120)
      for (let i = 0; i < 4; i++) {
        if (i === 1) {
          // Let the worker finish so steady-state results include the close bikes.
          const timeout = performance.now() + 20000
          while (
            life.pool.some(
              (b) => b.group.visible && camera.position.distanceTo(b.p) < (b.errand ? 24 : 9) && !b.near,
            )
          ) {
            if (performance.now() > timeout) throw new Error('No detailed vehicle')
            await new Promise((resolve) => setTimeout(resolve, 50))
            life.display()
          }
        }
        const start = performance.now()
        render()
        const submit = performance.now() - start
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
        console.log(
          'COST',
          z,
          i,
          renderer.info.render.calls,
          renderer.info.render.triangles,
          submit,
          performance.now() - start,
        )
      }
      images.push(renderer.domElement.toDataURL('image/jpeg', 0.92))
      if (gl.getError()) throw Error('GL error')
    }
    return images
  })
  shots.forEach((data, i) =>
    writeFileSync('captures/cost-' + i + '.jpg', Buffer.from(data.split(',')[1], 'base64')),
  )
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
