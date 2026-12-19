import { chromium } from 'playwright-core'
import { writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('captures', { recursive: true })
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 510, height: 340 }, reducedMotion: 'reduce' })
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
    g.renderer.setSize(510, 340, false)
    g.game.state.inside = false
  })
  for (const args of [
    ['barrier', 84, 1.53, -59, 84, 0.8, -62.5, 600, 2],
    ['birthday', -0.54, 1.37, -3.37, 0.84, 0.94, -5.74, 1164, 3],
    ['notice', -0.54, 1.55, -19.6, 2.08, 1.5, -19.95, 555, 5],
    ['successor', 0.3, 1.36, 5.2, -0.88, 1.04, 3.12, 1150, 5],
    ['produce', 23.5, 1.46, -4.32, 24.91, 0.71, -6.57, 420],
    ['lunch', 0.18, 1.48, -8, -0.55, 1.15, -11.3, 690],
    ['school', -3, 1.46, 0, -8, 1.08, 0, 996],
    ['grill', 0.37, 1.34, 5.19, -1, 1, 3, 1150],
    ['rally', 0.14, 1.34, 13.32, 0, 1.28, 18, 1025],
    ['tea', 0, 1.45, 7.96, 0, 0.86, 4.71, 1074],
    ['wedding', -0.53, 1.48, -14, 0.42, 1.46, -18.51, 680],
    ['dog', 0.16, 0.85, 8.62, -0.8, 0.38, 6.62, 720],
    ['beer', -0.57, 1.32, -3.45, 0.72, 0.84, -5.73, 1164],
    ['truck', 30, 1.5, -35.86, 35, 1, -34.63, 417],
    ['rain', 0, 1.45, 7.96, 0, 0.86, 4.71, 1074],
  ]) {
    if (process.argv.length > 2 && !process.argv.includes(args[0])) continue
    const [info, url] = await page.evaluate(([name, x, y, z, tx, ty, tz, hour, day = 1]) => {
      const { game, locals, life, render, camera, renderer } = g
      Object.assign(game.player, { x, z })
      game.state.day = day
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
      camera.updateProjectionMatrix()
      render()
      return [
        [
          name,
          locals.extras.visitors
            .filter((a) => a.visible)
            .slice(0, 4)
            .map((a) => [a.p.name, a.action, a.x, a.z, a.yaw]),
          Object.entries({
            ...locals.extras.props,
            vacancy: g.scene.getObjectByName('47/37 · finished')?.userData.vacancy,
          })
            .filter(([, o]) => o?.visible)
            .map(([k]) => k),
          life.pool.filter((b) => b.group.visible).length,
        ],
        renderer.domElement.toDataURL('image/jpeg', 0.95),
      ]
    }, args)
    const prop = { barrier: 'closure', birthday: 'birthday', notice: 'vacancy', successor: 'grill' }[args[0]]
    assert(prop ? info[2].includes(prop) : info[1].length || args[0] === 'dog', 'Empty gathering ' + args[0])
    console.log(JSON.stringify(info))
    writeFileSync('captures/day-' + args[0] + '.jpg', Buffer.from(url.split(',')[1], 'base64'))
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
