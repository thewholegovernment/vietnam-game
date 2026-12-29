import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('captures', { recursive: true })
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.setDefaultTimeout(120000)
  // Use the same world selection token as the launcher, in the isolated test context.
  await page.route('**/mobile-world', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<body></body>' }),
  )
  await page.goto('http://localhost:5173/mobile-world')
  await page.evaluate(async () => {
    const { makeWorld, openWorlds, store } = await import('/worlds.mjs')
    await openWorlds()
    const world = makeWorld('Mobile')
    await store(world)
    sessionStorage.setItem('hem47.next', world.id)
  })
  await page.goto('http://localhost:5173/?dev=1', { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('body:not(.boot47) > canvas', { timeout: 300000 })
  await page.screenshot({ path: 'captures/mobile.jpg' })
  const report = await page.evaluate(async () => {
    const { game, camera, renderer } = await import(document.querySelector('script[src*="main.js"]').src)
    const frame = () => new Promise(requestAnimationFrame)
    const send = (type, id, x, y) =>
      dispatchEvent(new PointerEvent(type, { pointerType: 'touch', pointerId: id, clientX: x, clientY: y }))
    const start = camera.position.clone(),
      yaw = camera.rotation.y
    send('pointerdown', 1, 60, 650)
    send('pointerdown', 2, 330, 450)
    send('pointermove', 1, 60, 570)
    send('pointermove', 2, 238, 440)
    await frame()
    send('pointerup', 1, 60, 570)
    send('pointerup', 2, 238, 440)
    const walked = camera.position.distanceTo(start),
      turned = Math.abs(yaw - camera.rotation.y)
    const stats = { ...renderer.info.render }
    // R is the developer's outdoor reset. A fresh game starts inside room 201.
    Object.assign(game.player, { x: 0, z: 14 })
    await frame()
    if (game.state.inside) throw Error('Outdoor reset requires the alley')
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyR' }))
    dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyR' }))
    return {
      walked,
      turned,
      stats,
      reset: camera.position.equals(start.clone().set(0.09, 1.5, 11.72)) && game.player.z === 11.72,
      error: renderer.getContext().getError(),
      width: renderer.domElement.width,
      height: renderer.domElement.height,
    }
  })
  console.log(report)
  assert.deepEqual(errors, [])
  assert(report.walked > 0 && report.turned > 0.2 && report.reset && report.error === 0)
} finally {
  await b.close()
}
