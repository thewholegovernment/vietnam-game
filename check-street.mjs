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
    if (m.type() === 'error') errors.push(m.text().slice(0, 300))
  })
  await p.goto('http://localhost:5173/?quality=Laptop')
  const result = await p.evaluate(async () => {
    window.game = await import(document.querySelector('script[src*="main.js"]').src)
    const lane = game.ride.drive.lane,
      blocked = []
    for (let z = 7; z >= -41; z -= 0.25) if (!game.ok(0, z) || !lane.fits(0, z, Math.PI)) blocked.push(z)
    for (let x = -33; x <= 33; x += 0.25)
      if (!game.ok(x, -41) || !lane.fits(x, -41, Math.PI / 2)) blocked.push(x)
    const turns = []
    for (const dir of [-1, 1]) {
      const d = new game.ride.drive.constructor(lane, { x: 0, z: 7, yaw: Math.PI })
      for (let i = 0; i < 2100 && Math.abs(d.x) < 12; i++) {
        d.advance(1 / 60, {
          gas: d.speed < 2.2 ? 1 : 0,
          turn: d.z < -38.7 && Math.abs(d.yaw - Math.PI) < 1.47 ? dir : 0,
        })
        if (d.blocked) break
      }
      turns.push([d.x, d.z])
    }
    return { blocked, turns }
  })
  console.log(result)
  for (const [name, x, z, yaw, pitch] of [
    ['mouth', 0, -31, 0, 0],
    ['shops', -0.2, -37, -0.6, 0.03],
    ['avenue', -9, -42, -1.5, 0.04],
    ['back', 3, -44, 2.9, 0.06],
    ['end', 28, -40, -1.6, 0],
    ['alley', 0.09, 11.72, 0.014, 0.084],
  ]) {
    const [url, stats] = await p.evaluate(
      ([x, z, yaw, pitch]) => {
        const { camera, renderer, render } = game
        camera.position.set(x, 1.53, z)
        camera.rotation.set(pitch, yaw, 0)
        render()
        return [renderer.domElement.toDataURL('image/jpeg', 0.93), renderer.info.render]
      },
      [x, z, yaw, pitch],
    )
    console.log(name, stats.calls, stats.triangles)
    writeFileSync('captures/' + name + '.jpg', Buffer.from(url.split(',')[1], 'base64'))
  }
  assert.deepEqual(errors, [])
  assert.deepEqual(result.blocked, [])
  assert.ok(result.turns[0][0] >= 12 && result.turns[1][0] <= -12)
} finally {
  await b.close()
}
