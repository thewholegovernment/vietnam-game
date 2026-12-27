import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { centre, door, height, passage, wake } from './building.mjs'
assert(!passage(door, centre, false))
assert(!passage(door, centre + 0.7, true))
for (let x = 0.9; x < wake.x; x += 0.025) {
  assert(passage(x, centre, true))
  assert(Math.abs(height(x, centre) - height(x + 0.025, centre)) < 0.02)
}
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({ viewport: { width: 530, height: 355 }, reducedMotion: 'reduce' })
  p.setDefaultTimeout(180000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 450))
  })
  await p.goto((process.env.BASE_URL || 'http://localhost:5173') + '/?quality=Mobile')
  const result = await p.evaluate(async () => {
    const { camera, ride, renderer, game, render } = await import(
      document.querySelector('script[src*=main]').src
    )
    const shots = {}
    const snap = (name) => {
      render()
      shots[name] = renderer.domElement.toDataURL('image/jpeg', 0.91).split(',')[1]
    }
    const go = (x, z, yaw = 1.57) => {
      Object.assign(game.player, { x, z, yaw })
      camera.position.set(x, 1.5, z)
      camera.rotation.set(-0.25, yaw, 0)
    }
    const s = game.state
    s.needs = [54, 13, 40]
    game.tick(0, false)
    const advice = document.querySelector('#advice').textContent
    game.act('phone')
    game.act('accept')
    const shop = game.shops[s.job.p]
    s.inside = false
    go(shop.x, shop.z)
    game.act('use')
    const { ticket } = await import('/tickets.mjs')
    game.act('collect:' + ticket(s.job, game.shops[s.job.p]).number)
    const { customers } = await import('/missions.mjs')
    const dest = customers[s.job.c]
    go(dest.x, dest.z)
    game.act('use')
    const receipt = document.querySelector('#receipt').textContent
    go(0.1, 7.37, -Math.PI / 2)
    camera.rotation.x = 0.15
    snap('entrance')
    go(0.1, 7.37)
    ride.toggle()
    if (!ride.transitioning) throw Error('no approach')
    const path = []
    for (let i = 0; i < 60; i++) {
      ride.tick(1 / 60, 0, 0)
      path.push(camera.position.toArray())
      if (i === 26) snap('reach')
      if (i === 38) snap('swing')
    }
    ride.look(0, 300)
    ride.tick(0.02, 0, 0)
    snap('seated')
    ride.look(0, -300)
    ride.tick(0.02, 0, 0)
    ride.toggle()
    for (let i = 0; i < 50; i++) {
      ride.tick(1 / 60, 0, 0)
      path.push(camera.position.toArray())
    }
    camera.rotation.x = -1.28
    snap('standing')
    return { mounted: ride.mounted, path, shots, advice, receipt }
  })
  for (const [name, data] of Object.entries(result.shots))
    writeFileSync('captures/body-' + name + '.jpg', Buffer.from(data, 'base64'))
  console.log(result.advice, result.receipt, errors)
  assert.match(result.advice, /Thirsty/)
  assert.match(result.receipt, /14\.000.*164\.000/)
  assert(!result.mounted)
  for (let i = 1; i < result.path.length; i++)
    assert(Math.hypot(...result.path[i].map((v, j) => v - result.path[i - 1][j])) < 0.16)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
