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
  const mode = process.argv[2] || 'Laptop'
  await p.goto('http://localhost:5173/?quality=' + mode)
  const result = await p.evaluate(async () => {
    window.game = await import(document.querySelector('script[src*="main.js"]').src)
    const { life, camera } = game
    const a = life.pool
    let closest = 99,
      maxZ = -99
    for (let j = 0; j < 1800; j++) {
      life.update(0.05)
      maxZ = Math.max(maxZ, a[0].p.z)
      for (const b of a) for (const o of a) if (b !== o) closest = Math.min(closest, b.p.distanceTo(o.p))
    }
    const travel = a.map((b) => b.spin * 0.289)
    for (let j = 0; j < 500 && a.some((b) => Math.hypot(b.p.x, b.p.z + 38.8) < 4); j++) life.update(0.05)
    camera.position.set(0, 1.5, -38.8)
    let gap = 99,
      slow = 0
    for (let j = 0; j < 600; j++) {
      life.update(0.05)
      for (const b of a) {
        gap = Math.min(gap, Math.hypot(b.p.x, b.p.z + 38.8))
        if (b.speed < 2 && Math.abs(b.p.x) < 4) slow++
      }
    }
    const blocker = a[2]
    camera.position.set(blocker.p.x + blocker.dir.x * 1.95, 1.5, blocker.p.z + blocker.dir.z * 1.95)
    let emergency = 10
    for (let i = 0; i < 40; i++) {
      life.update(0.025)
      emergency = Math.min(
        emergency,
        Math.hypot(camera.position.x - blocker.p.x, camera.position.z - blocker.p.z),
      )
    }
    return { travel, closest, maxZ, gap, slow, emergency }
  })
  console.log(result)
  await p.keyboard.press('KeyX')
  for (const name of ['rider', 'cafe', 'turn', 'street', 'portrait']) {
    const [url, stats, state] = await p.evaluate((name) => {
      const { life, camera, renderer, render } = game
      const a = life.pool
      let bike = a[1]
      if (name === 'turn') bike = a[0]
      camera.position.set(0, 1.5, 8)
      if (name === 'portrait') {
        camera.position.set(0.95, 1.17, 4.01)
        camera.lookAt(1.49, 0.98, 3.43)
      } else if (name !== 'cafe') {
        for (let j = 0; j < 1100; j++) {
          life.update(0.05)
          if (name === 'turn' ? bike.p.z > -35 : Math.abs(bike.p.x) < 0.3 && bike.p.z > -40) break
        }
        camera.position.set(bike.p.x + 2.5, 1.42, bike.p.z + 2.4)
        camera.lookAt(bike.p.x, 0.93, bike.p.z)
        if (name === 'street') {
          camera.position.set(-9, 1.55, -41)
          camera.lookAt(0, 1.82, -41)
        }
      } else {
        camera.position.set(-0.7, 1.52, 5)
        camera.lookAt(1.57, 0.98, 4)
      }
      render()
      return [renderer.domElement.toDataURL('image/jpeg', 0.94), renderer.info.render, life.audio.state]
    }, name)
    console.log(name, stats.calls, stats.triangles, state)
    assert.equal(state, 'running')
    writeFileSync('captures/' + mode + name + '.jpg', Buffer.from(url.split(',')[1], 'base64'))
  }
  // A passing scooter occupies the first dismount candidate. The player
  // should step to the other side of the Dream instead.
  assert(
    await p.evaluate(() => {
      const { camera, ride, life } = game
      const toggle = () => {
        dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' }))
        dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE' }))
      }
      camera.position.set(0, 1.5, ride.drive.z)
      toggle()
      if (!ride.mounted) return false
      ride.drive.reset({ x: 0, z: -41, yaw: 0 })
      life.pool[0].p.set(1.02, 0, -41)
      toggle()
      return !ride.mounted && camera.position.x < 0 && life.clear(camera.position.x, camera.position.z, 0.18)
    }),
  )
  assert.deepEqual(errors, [])
  assert.ok(
    result.travel.every((x) => x > 130) &&
      result.maxZ > -34 &&
      result.gap > 0.76 &&
      result.slow > 0 &&
      result.emergency > 0.72,
  )
} finally {
  await b.close()
}
