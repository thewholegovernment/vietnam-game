import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 700 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(240000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 500))
  })
  await page.addInitScript(() => {
    const raf = requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (f) => (f.name === 'frameLoop' ? 0 : raf(f))
  })
  await page.goto((process.env.BASE_URL || 'http://localhost:5173') + '/?quality=Mobile')
  mkdirSync('captures', { recursive: true })
  for (const [name, day, hour, expected] of [
    ['original', 1, 818, 'original'],
    ['courses', 2, 675, 'courses'],
    ['jambs', 2, 818, 'jambs'],
    ['lintel', 3, 675, 'lintel'],
    ['render', 3, 818, 'render'],
    ['vacant', 5, 818, 'finished'],
    ['rented', 7, 818, 'finished'],
    ['occupied', 21, 818, 'finished'],
    ['reload', null, null, 'finished'],
  ]) {
    if (!day) await page.reload()
    const result = await page.evaluate(
      async ([day, hour]) => {
        const { game, scene, locals, life, renderer, camera, render } = await import(
          document.querySelector('script[src*=main]').src
        )
        if (day) {
          Object.assign(game.player, { x: -0.85, z: -20.12 })
          Object.assign(game.state, { day, time: hour, inside: false })
        }
        game.tick(0, false)
        const weather = document.querySelector('#weather')
        weather.value = 'clear'
        weather.onchange()
        camera.position.set(game.player.x, 1.54, game.player.z)
        camera.lookAt(2.08, 1.55, -19.99)
        camera.fov = 64
        camera.updateProjectionMatrix()
        for (let i = 0; i < 12; i++) {
          locals.update(0.05, game.player)
          life.update(0.05, null, game.state.time, locals.roster)
        }
        renderer.setPixelRatio(1)
        renderer.setSize(960, 700, false)
        render()
        const active = scene.children.filter((o) => o.name.startsWith('47/37 · ') && o.visible)
        if (day === 21) game.persist()
        const data = active[0].userData
        return {
          day: game.state.day,
          names: active.map((a) => a.name),
          sign: data.vacancy?.visible ? 'vacant' : data.taken?.visible ? 'rented' : 'none',
          image: renderer.domElement.toDataURL('image/jpeg', 0.96),
        }
      },
      [day, hour],
    )
    assert.deepEqual(result.names, ['47/37 · ' + expected])
    assert.equal(result.day, day || 21)
    assert.equal(result.sign, ['vacant', 'rented'].includes(name) ? name : 'none')
    writeFileSync('captures/renovation-' + name + '.jpg', Buffer.from(result.image.split(',')[1], 'base64'))
    console.log(name, result.names, result.sign)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
