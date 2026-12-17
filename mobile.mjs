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
  await page.goto('http://localhost:5173/')
  await page.waitForSelector('canvas')
  await page.screenshot({ path: 'captures/mobile.jpg' })
  const report = await page.evaluate(async () => {
    const { camera, renderer } = await import(document.querySelector('script[src*="main.js"]').src)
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
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyR' }))
    await frame()
    return {
      walked,
      turned,
      stats,
      reset: camera.position.equals(start),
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
