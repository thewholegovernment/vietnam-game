import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 320, height: 240 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(180000)
  page.on('pageerror', console.error)
  page.on('console', (m) => {
    if (m.text().startsWith('QA')) console.log(m.text())
  })
  await page.addInitScript(() => {
    const request = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (fn) => (fn.name === 'frameLoop' ? ((window.frame = fn), 0) : request(fn))
  })
  await page.goto('http://localhost:5173/?quality=Mobile&dev&time=9')
  const result = await page.evaluate(async () => {
    const { game, ride, life, camera, stream, renderer } = await import(
      document.querySelector('script[src*=main]').src
    )
    const d = ride.drive,
      p = game.player,
      dt = 0.05
    let time = performance.now()
    const key = (code, down) => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
    const frame = () => window.frame((time += dt * 1000))
    // Run fixed input steps without issuing thousands of software raster passes.
    renderer.render = () => {}
    function walk(x, z) {
      key('KeyW', true)
      for (let k = 0; k < 400; k++) {
        if (Math.hypot(p.x - x, p.z - z) < 0.22) break
        camera.rotation.y = Math.atan2(p.x - x, p.z - z)
        frame()
      }
      key('KeyW', false)
      for (let i = 0; i < 10; i++) frame()
      if (Math.hypot(p.x - x, p.z - z) > 0.5) throw Error('Walking blocked ' + JSON.stringify(p))
    }
    console.log('QA start', JSON.stringify(p))
    game.act('phone')
    game.act('east')
    game.act('close')
    game.act('phone')
    game.act('map')
    if (!document.querySelector('dialog .atlas')?.textContent.includes('Hẻm 182'))
      throw Error('Missing eastern GPS')
    game.act('close')
    game.act('use')
    walk(0.1, 7.37)
    ride.toggle()
    for (let i = 0; i < 24; i++) frame()
    if (!ride.mounted || ride.current.id !== 2) throw Error('Dream not mounted')
    for (const cmd of ['start', 'start', 'up']) ride.control(cmd)
    for (let n = 0; n < 12; n++) ride.tick(0.05, 0, 0)
    let blocked = 0,
      peak = 0
    function follow(points) {
      let k = 0
      for (let tick = 0; tick < 4000; tick++) {
        const [x, z] = points[k],
          dx = x - d.x,
          dz = z - d.z,
          dist = Math.hypot(dx, dz)
        const last = k === points.length - 1
        if (!last && dist < 1.8) {
          console.log('QA junction', d.x.toFixed(1), d.z.toFixed(1))
          k++
          continue
        }
        const angle = Math.atan2(dx, dz) - d.yaw
        const turn = Math.atan2(Math.sin(angle), Math.cos(angle))
        const goal =
          last && dist < 0.6
            ? 0
            : Math.min(7, Math.sqrt(Math.max(0, dist - 2.6) * 7 + 2), Math.abs(turn) > 0.18 ? 1.75 : 7)
        const gas = d.speed < goal ? 1 : d.speed > goal + 0.2 || !goal ? -1 : 0
        life.update(dt)
        const prev = d.travel
        ride.tick(dt, -Math.max(-1, Math.min(1, turn * 2.6)), -gas)
        game.tick(dt, false)
        if (d.travel - prev > 0.55) throw Error('invalid distance')
        if (tick % 6 === 0) stream.update(camera.position)
        peak = Math.max(peak, d.x)
        if (last && dist < 1 && d.speed === 0) return
        blocked = d.blocked ? blocked + 1 : 0
        if (blocked > 110) break
      }
      throw Error(
        'Ride blocked ' +
          JSON.stringify([
            k,
            points[k],
            d.x,
            d.z,
            d.yaw,
            d.travel,
            d.blocked,
            d.lane.fits(d.x, d.z, d.yaw),
            life.clear(d.x, d.z, 0.5),
            life.pool.filter((b) => b.p.distanceTo(camera.position) < 4).map((b) => b.p),
          ]),
      )
    }
    follow([
      [0, -41],
      [216, -41],
      [216, -78],
      [252, -78],
      [252, -114],
    ])
    console.log('QA reached back lane', d.x, d.z, d.travel, stream.stats.built)
    game.act('turn')
    for (let i = 0; i < 20; i++) frame()
    follow([
      [252, -41],
      [0, -41],
      [0, -33],
      [0, -21],
      [0, 7.37],
    ])
    const travelled = d.travel
    ride.toggle()
    for (let i = 0; i < 18; i++) frame()
    if (ride.mounted) throw Error('Cannot park')
    if (p.x < 0.45) walk(0.69, p.z)
    walk(0.7, 7.37)
    walk(10.9, 7.37)
    return {
      peak,
      travelled,
      home: p,
      inside: game.state.inside,
      blocks: stream.stats.built,
      released: stream.stats.released,
    }
  })
  console.log(result)
  assert(result.inside && result.peak > 251 && result.travelled > 690 && result.blocks && result.released)
} finally {
  await browser.close()
}
