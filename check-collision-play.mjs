// Deterministic frame stepping and staged city interactions in a fresh profile.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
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
  await page.goto('http://localhost:5173/?quality=Mobile&dev=1')
  const result = await page.evaluate(async () => {
    const g = await import(document.querySelector('script[src*=main]').src),
      lane = g.ride.drive.lane
    const times = []
    for (let k = 0; k < 8; k++) {
      const start = performance.now()
      let hits = 0
      for (let i = 0; i < 20000; i++)
        if (!lane.clear(((i % 31) - 15) / 11, 29 - (i % 700) / 10, 0.205)) hits++
      times.push([performance.now() - start, hits])
    }
    const { eastStreets } = await import('/network.mjs')
    const { height, centre } = await import('/building.mjs')
    const bad = new Set()
    let points = 0
    function probe(x, z, y = 0) {
      for (const o of lane.nearby(x, z, 0.205)) if (!lane.free([o], x, z, 0.205, y)) bad.add(o)
    }
    for (const [[x, z], [u, v]] of [
      [
        [34, -41],
        [272, -41],
      ],
      ...eastStreets,
      [
        [0, 29],
        [0, -41],
      ],
      [
        [-19, 0],
        [19, 0],
      ],
    ]) {
      const n = Math.ceil(Math.hypot(u - x, v - z) * 5)
      for (let i = 0; i <= n; i++) {
        const a = x + ((u - x) * i) / n,
          b = z + ((v - z) * i) / n
        probe(a, b)
        points++
      }
    }
    for (let x = 0; x < 11; x += 0.02) probe(x, centre, height(x, centre))
    for (const room of g.entries) {
      const e = room.matrix.elements
      for (let d = -0.67; d < room.reach; d += 0.04) probe(e[12] + e[8] * d, e[14] + e[10] * d)
    }
    const dream = g.ride.garage.find((b) => b.id === 2)
    const { clearOf } = await import('/bike-body.mjs')
    if (clearOf(dream, dream.x, dream.z, 0.205)) throw Error('Dream')
    const door = lane.dynamic[0]
    if (lane.clearAt(door.x, centre, 0.205, 3.24)) throw Error('Cửa đóng')
    g.game.state.doorOpen = true
    g.game.render()
    if (!lane.clearAt(door.x, centre, 0.205, 3.24)) throw Error('Cửa mở')
    // Query rendered triangles separately: an upper storey can intersect
    // the view even when the walking grid reports a clear doorway.
    const { doorwayHit } = await import('/collision-view.js')
    const pos = g.camera.position.clone(),
      rot = g.camera.quaternion.clone()
    for (const x of [8.55, 9.23, 10.25]) {
      g.camera.position.set(x, 4.77, centre)
      const direction = x > 9.6 ? -1 : 1
      g.camera.rotation.set(0, (-direction * Math.PI) / 2, 0)
      g.render()
      const hit = doorwayHit(g.scene, g.camera.position, direction)
      if (hit) throw Error('Che cửa 201 tại ' + hit.point.toArray())
    }
    g.camera.position.copy(pos)
    g.camera.quaternion.copy(rot)
    window.g = g
    const data = {
      points,
      entries: g.entries.length,
      count: lane.solids.length,
      times,
      bad: [...bad].map((o) =>
        [o.id, o.x, o.z, o.w, o.d, o.bottom, o.top, o.yaw].map((v) => +v.toFixed(3)).join(','),
      ),
    }
    console.log(JSON.stringify(data))
    return data
  })
  console.log(result)
  await page.keyboard.press('F8')
  await page.keyboard.press('F7')
  await page.evaluate(() => g.render())
  assert.match(await page.locator('pre').last().innerText(), /X-ray/)
  mkdirSync('captures', { recursive: true })
  await page.screenshot({ path: 'captures/collision.jpg' })
  await page.keyboard.press('F8')
  assert(result.points >= 2128 && result.entries >= 14)
  assert.deepEqual(result.bad, [])
  await page.evaluate(async () => {
    const { ride, game, camera } = g
    const { shape } = await import('/collision.mjs')
    const { clearOf } = await import('/bike-body.mjs')
    game.state.inside = false
    Object.assign(game.player, { x: 0.1, z: 7.37 })
    camera.position.set(0.1, 1.5, 7.37)
    ride.toggle(true)
    const b = ride.current,
      d = ride.drive
    if (!ride.mounted || b.id !== 2 || b.root.visible) throw Error('Dream mount')
    const panel = shape(d.x, d.z, 1.5, 1.5)
    d.lane.dynamic.push(panel)
    ride.toggle(true)
    if (!ride.mounted) throw Error('Unsafe exit')
    d.lane.dynamic.pop()
    const fence = shape(d.x + 0.32, d.z, 0.01, 2)
    d.lane.dynamic.push(fence)
    ride.toggle(true)
    const { x, z } = camera.position
    if (
      ride.mounted ||
      !b.root.visible ||
      x > fence.x ||
      !clearOf(b, x, z, 0.205) ||
      !d.lane.clearAt(x, z, 0.205)
    )
      throw Error('Dream exit')
  })
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
