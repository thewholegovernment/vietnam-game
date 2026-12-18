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
  const mobile = process.argv[2] === 'Mobile'
  await p.goto('http://localhost:5173/?quality=' + (mobile ? 'Mobile&time=19&weather=shower' : 'Laptop'))
  const result = await p.evaluate(async () => {
    window.game = await import(document.querySelector('script[src*="main.js"]').src)
    const { stream, ride, ok } = game,
      lane = ride.drive.lane
    const blocked = []
    const paths = [
      [
        [0, 0],
        [24, 0],
        [24, -12],
        [26, -20],
        [26, -41],
        [-26, -41],
        [-26, -20],
        [-24, -12],
        [-24, 0],
        [0, 0],
      ],
      [
        [16, 0],
        [36, 0],
        [36, -18],
        [25.5, -18],
        [24, -12],
        [24, 0],
        [15, 0],
      ],
    ]
    const trips = []
    for (const path of paths) {
      const points = []
      for (let k = 1; k < path.length; k++) {
        const [a, b] = path[k - 1],
          [x, z] = path[k],
          dx = x - a,
          dz = z - b
        const n = Math.ceil(Math.hypot(dx, dz) * 10)
        for (let j = 0; j < n; j++) {
          const X = a + (dx * j) / n,
            Z = b + (dz * j) / n
          if (!ok(X, Z) || !lane.fits(X, Z, Math.atan2(dx, dz))) blocked.push([X, Z])
          points.push([X, Z])
        }
      }
      const d = new ride.drive.constructor(lane, { x: path[0][0], z: path[0][1], yaw: Math.PI / 2 })
      let idx = 0
      for (let i = 0; i < 10000; i++) {
        const dist = ([x, z]) => Math.hypot(x - d.x, z - d.z)
        while (idx < points.length - 1 && dist(points[idx]) < 2.22) idx++
        const [x, z] = points[idx],
          angle = Math.atan2(x - d.x, z - d.z) - d.yaw
        d.advance(1 / 60, {
          gas: d.speed < 1.85 ? 1 : 0,
          turn: Math.atan2(Math.sin(angle), Math.cos(angle)) * 2.35,
        })
        if (d.blocked || (idx === points.length - 1 && dist(points[idx]) < 0.2)) break
      }
      trips.push({ x: d.x, z: d.z, blocked: d.blocked, travel: d.travel, remaining: points.length - idx })
    }
    return { blocked: blocked.slice(0, 10), trips }
  })
  console.log(result)
  for (const [name, x, z, yaw, pitch] of [
    ['junction', 13, 0, -1.57, 0.05],
    ['gate', 24, 1, 0, 0.16],
    ['market', 24, -4, 0, -0.07],
    ['fruit', 24, -8, -1.41, -0.26],
    ['veg', 23.4, -4.1, 1.66, -0.24],
    ['fish', 23.88, -8.4, 1.46, -0.19],
    ['reverse', 25.16, -14.5, 3.02, -0.115],
    ['curb', 2.39, -37.14, -2.36, -0.56],
    ['shops', -10, -41, 0.24, 0.034],
    ['repair', -20, -43, 0.28, -0.09],
    ['bypass', 36, -14, 3.14, 0.04],
    ['west', -24, 1, 0, 0.06],
    ['mouth', 26, -39, Math.PI, 0.11],
    ['home', 0, 11, 0, 0.08],
  ]) {
    const [url, stats, blocks] = await p.evaluate(
      ([x, z, yaw, pitch]) => {
        const { camera, renderer, render, stream } = game
        camera.position.set(x, 1.53, z)
        camera.rotation.set(pitch, yaw, 0)
        for (let i = 0; i < 24; i++) stream.update(camera.position)
        render()
        return [renderer.domElement.toDataURL('image/jpeg', 0.93), renderer.info.render, stream.stats]
      },
      [x, z, yaw, pitch],
    )
    console.log(name, stats.calls, stats.triangles, blocks)
    writeFileSync(
      (mobile ? 'captures/mobile-loop-' : 'captures/loop-') + name + '.jpg',
      Buffer.from(url.split(',')[1], 'base64'),
    )
  }
  assert.deepEqual(errors, [])
  assert.deepEqual(result.blocked, [])
  assert(result.trips.every((t) => !t.blocked && t.remaining < 3))
  assert(await p.evaluate(() => game.stream.stats.released > 0))
} finally {
  await b.close()
}
