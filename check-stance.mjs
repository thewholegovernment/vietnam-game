// Exercise keyboard controls in room 201, then stage a mount at the Dream.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const mobile = process.argv.includes('--touch')
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 740 } : { width: 880, height: 540 },
    isMobile: mobile,
    hasTouch: mobile,
  })
  page.setDefaultTimeout(120000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    const request = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (fn) => (fn.name === 'frameLoop' ? ((window.step = fn), 0) : request(fn))
  })
  await page.goto('http://localhost:5173/?quality=Mobile')
  await page.evaluate(async () => {
    window.g = await import(document.querySelector('script[src*=main]').src)
    window.t = performance.now()
    // Keep rendering for checkpoints and skip only intermediate rasterization.
    const draw = g.renderer.render
    window.framesFor = (n) => {
      g.renderer.render = () => {}
      try {
        for (let i = 0; i < n; i++) step((t += 50))
      } finally {
        g.renderer.render = draw
      }
    }
    framesFor(2)
  })
  const height = (n) =>
    page.evaluate((n) => {
      framesFor(n)
      return g.camera.position.y
    }, n)
  const stand = await height(1)
  await page.keyboard.down('Space')
  assert((await height(6)) > stand + 0.45)
  assert(Math.abs((await height(15)) - stand) < 0.01)
  await page.keyboard.up('Space')
  await page.keyboard.down('ControlLeft')
  assert((await height(5)) < stand - 0.45)
  await page.keyboard.up('ControlLeft')
  assert(Math.abs((await height(5)) - stand) < 0.01)
  await page.evaluate(() => {
    const { game, camera, ride } = g
    game.state.inside = false
    Object.assign(game.player, { x: 0.1, z: 7.37 })
    camera.position.set(0.1, 1.5, 7.37)
    ride.toggle(true)
    if (!ride.mounted) throw Error('mount')
  })
  await page.keyboard.down('Space')
  assert(
    await page.evaluate(() => {
      framesFor(2)
      return !!g.ride.input.brake
    }),
  )
  assert.deepEqual(errors, [])
  console.log('Space jump, landing, Left Ctrl crouch, release and mounted brake passed')
} finally {
  await browser.close()
}
