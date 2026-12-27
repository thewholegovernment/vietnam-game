import assert from 'node:assert/strict'
import { Drive, Lane } from './drive.mjs'
import { pavement } from './surface.mjs'
for (const x of [12, 67, 155, 240]) {
  const edge = x < 55 ? 5.15 : 7.54
  for (const sign of [-1, 1]) {
    const b = new Drive(new Lane(), { x, z: -41 + sign * (edge - 1), yaw: sign > 0 ? 0 : Math.PI })
    const samples = []
    for (let i = 0; i < 300 && Math.abs(b.z + 41) < edge + 0.99; i++) {
      b.advance(1 / 120, { gas: 0.23 })
      samples.push(b.ground)
      assert(!b.blocked)
    }
    assert(samples.some((h) => h > 0 && h < 0.1))
    assert.equal(b.ground, 0.122)
    b.advance(2.6, { back: true })
    assert.equal(b.ground, 0)
  }
}
for (const x of [0, -26, 26]) assert.equal(pavement(x, -35), 0)
for (const x of [84, 135, 216, 252]) assert.equal(pavement(x, -49), 0)
console.log('Ramps, both directions, alley openings and intersection passed')

if (process.argv.includes('--street')) {
  const { chromium } = await import('playwright-core')
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
  })
  try {
    const page = await browser.newPage({ viewport: { width: 640, height: 400 } })
    await page.addInitScript(() => {
      const request = window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame = (fn) => (fn.name === 'frameLoop' ? 0 : request(fn))
    })
    page.setDefaultTimeout(180000)
    await page.goto('http://localhost:5173/?quality=Mobile')
    const result = await page.evaluate(async () => {
      const { ride, game, camera } = await import(document.querySelector('script[src*=main]').src)
      const d = ride.drive
      Object.assign(game.player, { x: 0.1, z: 7.37 })
      camera.position.set(0.1, 1.5, 7.37)
      ride.toggle(true)
      if (!ride.mounted) throw Error('mount')
      for (const cmd of ['start', 'start', 'up']) ride.control(cmd)
      for (let n = 0; n < 12; n++) ride.tick(0.05, 0, 0)
      const traces = []
      for (const [start, end, edge] of [
        [4, 22, 5.15],
        [59, 79, 7.54],
      ]) {
        let passed = false
        for (let x = start; x < end; x += 0.5) {
          const z = -41 - edge + 1
          if (!d.fits(x, z, Math.PI)) continue
          d.reset({ x, z, yaw: Math.PI })
          for (let n = 0; n < 300 && d.z > -41 - edge - 0.995 && !d.blocked; n++) ride.tick(1 / 120, 0, -0.25)
          if (d.ground < 0.121 || d.blocked) continue
          const eye = camera.position.y
          if (eye < 1.49) throw Error('camera stayed below pavement')
          ride.pad.back = true
          for (let n = 0; n < 360; n++) ride.tick(1 / 120, 0, 0)
          ride.pad.back = false
          if (d.ground || d.blocked) throw Error('reverse off curb')
          traces.push({ x, edge, eye })
          passed = true
          break
        }
        if (!passed) throw Error('No clear crossing at ' + edge)
      }
      return traces
    })
    console.log(result)
  } finally {
    await browser.close()
  }
}
