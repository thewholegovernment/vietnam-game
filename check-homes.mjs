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
  for (const [seat, day, time, name, expect] of [
    ['25L', 1, 1108, 'lesson', 'teach write'],
    ['15L', 1, 739, 'lunch', 'rice rice'],
    ['6L', 2, 1127, 'repair', 'mend teaVisit'],
    ['15L', 1, 689, 'greens', 'prep'],
    ['17L', 2, 1098, 'accounts', 'write'],
    ['25L', 2, 1218, 'reading', 'write read'],
  ]) {
    const result = await page.evaluate(
      async ([seat, day, time]) => {
        const { game, renderer, camera, render, locals, life } = await import(
          document.querySelector('script[src*=main]').src
        )
        const { rooms } = await import('/domestic.mjs')
        const a = rooms[seat],
          b = rooms[seat.replace('L', 'R')]
        const z = (a.z + b.z) * 0.5
        Object.assign(game.player, { x: -Math.sign(a.x) * 0.51, z })
        Object.assign(game.state, { inside: false, day, time })
        game.tick(0, false)

        camera.position.set(game.player.x, 1.51, z + (seat === '15L' ? 1.42 : seat === '17L' ? 0.69 : 0))
        camera.lookAt(a.x, 1.24, z)
        camera.fov = seat === '15L' ? 42 : 46
        camera.updateProjectionMatrix()
        for (let i = 0; i < 15; i++) {
          locals.update(0.06, game.player)
          life.update(0.06, null, time, locals.roster)
        }
        renderer.setPixelRatio(1)
        renderer.setSize(960, 700, false)
        render()
        const present = locals.roster
          .filter((p) => p.visible && rooms[p.place]?.room === a.room)
          .sort((a, b) => a.place.localeCompare(b.place))
        return {
          people: present.map((p) => [p.p.name, p.action, p.partner]),
          image: renderer.domElement.toDataURL('image/jpeg', 0.95),
        }
      },
      [seat, day, time],
    )
    console.log(name, result.people)
    writeFileSync('captures/home-' + name + '.jpg', Buffer.from(result.image.split(',')[1], 'base64'))
    if (result.people.length === 2) assert(result.people.every((p) => p[2] != null))
    if (result.people.map((p) => p[1]).join(' ') !== expect) errors.push(name)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
