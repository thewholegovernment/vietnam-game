import { chromium } from 'playwright-core'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 460, height: 310 }, reducedMotion: 'reduce' })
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
  await page.goto((process.env.BASE_URL || 'http://localhost:5173') + '/?quality=Mobile')
  await page.evaluate(async () => {
    window.g = await import(document.querySelector('script[src*=main]').src)
    g.renderer.setSize(460, 310, false)
    g.game.state.inside = false
  })
  let rush
  for (const [name, x, z, yaw, hour] of [
    ['alley', 0, 9, 0, 420],
    ['road', 0, -41, 1.57, 420],
    ['cafe', -0.6, 6, -0.79, 421],
    ['market', 24, -2, 0, 630],
    ['lunch', 24, -2, 0, 700],
    ['shower', -0.6, 6, -0.79, 854],
    ['evening', -0.6, 6, -0.79, 1160],
    ['night', 0, 9, 0, 1390],
    ['guard', 26, -19, 0, 1390],
    ['roadnight', 0, -41, 1.57, 1390],
  ]) {
    const [info, jpg] = await page.evaluate(
      ([name, x, z, yaw, hour]) => {
        const { camera, renderer, game, render, locals, life } = g
        Object.assign(game.player, { x, z })
        camera.position.set(x, 1.5, z)
        camera.rotation.set(-0.085, yaw, 0)
        game.state.time = hour
        game.tick(0, false)
        const gl = renderer.getContext(),
          pixel = new Uint8Array(4),
          times = []
        for (let i = 0; i < 22; i++) {
          locals?.update(0.05, game.player)
          life.update(0.05, null, hour, locals?.roster)
        }
        for (let i = 0; i < (['alley', 'road'].includes(name) ? 8 : 2); i++) {
          const t = performance.now()
          render()
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
          if (i > 2) times.push(performance.now() - t)
        }
        return [
          {
            name,
            visible: locals?.roster
              .filter((a) => a.visible)
              .map((a) => a.i + ' ' + a.action + ' ' + a.x.toFixed(1) + ' ' + a.z.toFixed(1)),
            calls: renderer.info.render.calls,
            active: life.pool.filter((b) => !b.offDuty).length,
            tri: renderer.info.render.triangles,
            ms: times.sort((a, b) => a - b)[2],
            error: gl.getError(),
          },
          renderer.domElement.toDataURL('image/jpeg', 0.93),
        ]
      },
      [name, x, z, yaw, hour],
    )
    console.log(info)
    writeFileSync('/tmp/local-' + name + '.jpg', Buffer.from(jpg.split(',')[1], 'base64'))
    assert.equal(info.error, 0)
    if (name === 'road') rush = info.active
    if (name === 'roadnight') assert(info.active < rush / 2)
    if (process.env.BENCH && name === 'road') break
  }
  if (!process.env.BENCH) {
    const results = await page.evaluate(() => {
      const { locals, game, camera, life } = g,
        s = game.state
      s.time = 420
      const watcher = { x: 1.56, z: 3.36 }
      Object.assign(game.player, watcher)
      camera.position.set(1.56, 1.14, 3.36)
      game.tick(0, false)
      const visits = new Set(),
        actions = new Set()
      let school = false,
        courier = false
      let closest = Infinity
      const started = performance.now()
      for (let n = 0; n < 3000; n++) {
        locals.update(0.1, watcher)
        life.update(0.1, watcher, s.time, locals.roster)
        if (n % 5 === 0) {
          const bodies = [...locals.roster, ...locals.population.staff].filter(
            (a) => a.action !== 'inside' && Math.hypot(a.x - watcher.x, a.z - watcher.z) < 17,
          )
          for (let i = 0; i < bodies.length; i++)
            for (let j = 0; j < i; j++)
              closest = Math.min(closest, Math.hypot(bodies[i].x - bodies[j].x, bodies[i].z - bodies[j].z))
        }
        if (locals.roster.slice(4, 6).every((a) => a.x < -9)) school = true
        if (locals.roster[3].x > 215) courier = true
        for (const a of locals.roster)
          if (a.visible && Math.hypot(a.x - watcher.x, a.z - watcher.z) < 4) {
            visits.add(a.p.name)
            actions.add(a.action)
          }
        s.time += 0.06
      }
      game.persist()
      return {
        school,
        courier,
        visits: [...visits],
        actions: [...actions],
        closest,
        staff: locals.population.staff.length,
        drivers: locals.population.riders.length,
        persisted: Object.keys(JSON.parse(localStorage.getItem('hem47.courier.1')).population).length,
        saved: Object.keys(JSON.parse(localStorage.getItem('hem47.courier.1')).residents).length,
        msPerTick: (performance.now() - started) / 3000,
      }
    })
    console.log(results)
    assert(results.closest > 0.38 && results.persisted >= results.drivers + results.staff)
    assert(
      results.school &&
        results.courier &&
        results.visits.length >= 4 &&
        results.actions.includes('coffee') &&
        results.saved === 16,
    )
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
