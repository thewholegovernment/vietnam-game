import { chromium } from 'playwright-core'
import { writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('captures', { recursive: true })
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 720, height: 480 }, reducedMotion: 'reduce' })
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
    g.renderer.setSize(720, 480, false)
    g.game.state.inside = false
  })
  for (const args of [
    ['dawn', 1, 1.35, 6.72, -0.91, 1, 8, 332],
    ['coffee', -0.65, 1.22, 2.9, 1.56, 0.86, 4.52, 421],
    ['market', 24, 1.53, -2, 24, 1, -7, 630],
    ['sun', 0, 1.47, -36.45, -11, 1, -39, 720],
    ['junction', 125.6, 1.52, -46, 127.45, 1.02, -53, 730],
    ['fan', 0.82, 1.05, 7.35, -0.92, 0.76, 8, 795],
    ['rain', 125.6, 1.52, -46, 127.45, 1.02, -53, 913],
    ['evening', 0, 1.53, 12, 0, 1, 3, 1155],
    ['chess', 0.86, 1.14, 9.55, -0.92, 0.71, 8.5, 1160],
  ]) {
    if (process.argv.length > 2 && !process.argv.includes(args[0])) continue
    const [info, url] = await page.evaluate(([name, x, y, z, tx, ty, tz, hour]) => {
      const { game, locals, life, render, camera, renderer } = g
      Object.assign(game.player, { x, z })
      game.state.time = hour
      game.tick(0, false)
      const menu = document.querySelector('#weather')
      menu.value = name === 'rain' ? 'downpour' : 'clear'
      menu.onchange()
      camera.position.set(x, y, z)
      camera.lookAt(tx, ty, tz)
      for (let i = 0; i < 32; i++) {
        locals.update(0.05, game.player)
        life.update(0.05, null, hour, locals.roster)
      }
      camera.fov = 55
      if (name === 'junction' || name === 'rain') {
        // Wait for an actual queue at the crossing. Observe from the approach.
        for (let i = 0; i < 300; i++) life.update(0.05, null, hour, locals.roster)
        const queue = life.pool
          .filter((b) => b.band === 3 && !b.offDuty && b.p.z < -49 && b.p.x < 135)
          .sort((a, b) => b.p.z - a.p.z)
        if (queue.length) {
          const p = queue[0].p
          camera.position.set(p.x - 1.39, 1.52, p.z + 2.68)
          camera.lookAt(p.x + 0.43, 0.84, p.z - 1.8)
        }
        camera.fov = 40
      }
      camera.updateProjectionMatrix()
      render()
      return [
        [
          name,
          locals.roster
            .filter((a) => a.visible)
            .slice(0, 4)
            .map((a) => [a.i, a.action, a.x, a.z, a.yaw]),
          life.pool.filter((b) => b.group.visible).length,
        ],
        renderer.domElement.toDataURL('image/jpeg', 0.95),
      ]
    }, args)
    console.log(JSON.stringify(info))
    writeFileSync('captures/dress-' + args[0] + '.jpg', Buffer.from(url.split(',')[1], 'base64'))
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
