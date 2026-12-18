import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/flow-test.html', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<input type="checkbox" id="ambient">' }),
  )
  await page.goto('http://localhost:5173/flow-test.html')
  const report = await page.evaluate(async (wet) => {
    const T = await import('/node_modules/three/build/three.module.js')
    const { traffic } = await import('/traffic.js')
    const camera = new T.PerspectiveCamera()
    camera.position.set(6, 1.6, -34)
    const scene = new T.Scene()
    const sim = traffic(
      scene,
      camera,
      { mounted: false, drive: { x: 0, z: 7 } },
      new T.MeshBasicMaterial(),
      [],
      true,
      true,
    )
    const { shifts } = await import('/population.mjs')
    const state = { time: 420 }
    const pop = shifts(state, [], [], sim.pool, sim.crossing)
    const local = sim.pool.filter((b) => b.errand)
    const stats = local.map((b) => ({ slot: b.i, parks: 0, exits: 0, stuck: 0, dist: 0 }))
    const passes = new Set()
    let passed = 0,
      nearest = 99,
      touch = 0,
      saved = false,
      pair = 99,
      slot = []
    if (wet) (await import('/rain.js')).rainfall.value = 0.85
    const dt = wet ? 0.05 : 0.1
    for (let n = 0; n < 140 / dt; n++) {
      sim.update(dt, null, state.time)
      if (!saved && local.some((b) => b.park > 2)) {
        pop.save()
        const clone = JSON.parse(JSON.stringify(state))
        const walkers = sim.crossing.map((a) => ({ x: a.x }))
        const pool = sim.pool.map((b) => ({ ...b, p: b.p.clone(), park: 0 }))
        shifts(clone, [], [], pool, walkers)
        if (
          walkers.some((a, j) => a.z !== sim.crossing[j].z) ||
          pool.some((b, j) => b.park !== (sim.pool[j].park || 0))
        )
          throw Error('restore')
        saved = true
      }
      for (const b of sim.pool) {
        if (b.offDuty || b.band === 2) continue
        for (const a of sim.crossing) {
          const dx = a.x - b.p.x,
            dz = a.z - b.p.z
          if (Math.abs(dx) > 2) continue
          const proj = Math.min(0.68, Math.max(-0.68, dx * b.dir.x + dz * b.dir.z))
          const d = Math.hypot(dx - proj * b.dir.x, dz - proj * b.dir.z)
          nearest = Math.min(nearest, d)
          if (d < 0.49) touch++
        }
        if (b.pass)
          for (const o of sim.pool)
            if (o !== b && !o.offDuty && o.band !== 2) {
              const d = b.p.distanceTo(o.p)
              if (d < pair) {
                pair = d
                slot = [b.i, o.i, n]
              }
            }
      }
      if (n % 60 === 0) sim.display()
      for (const b of sim.pool)
        if (b.pass) {
          if ((b.p.x - b.pass.p.x) * b.dir.x > 1.8 && !passes.has(b)) {
            passed++
            passes.add(b)
          }
        } else passes.delete(b)
      local.forEach((b, i) => {
        const o = stats[i]
        if (b.park && !o.was) o.parks++
        o.was = !!b.park
        if (o.alley && Math.abs(b.p.z + 41) < b.errand.curb && Math.abs(b.p.x - b.errand.mouth) < 3) o.exits++
        o.alley = Math.abs(b.p.z + 41) >= b.errand.curb
        if (!b.park && b.speed < 0.1) o.stuck += dt
        o.dist += b.speed * dt
        o.pos = [b.p.x, b.p.z, b.speed].map((x) => +x.toFixed(2))
      })
      state.time += dt * 0.6
    }
    return {
      stats,
      passed,
      nearest,
      touch,
      pair,
      slot,
      saved,
      walks: sim.crossing.map((a) => [a.legs, a.z, a.wait]),
    }
  }, process.argv.includes('--rain'))
  assert.deepEqual(errors, [])
  console.log(JSON.stringify(report))
  assert(report.passed > 0 && report.saved)
  assert(report.touch === 0 && report.pair > 0.85)
  assert(report.stats.every((b) => b.parks && b.exits))
  assert(report.walks.every((a) => a[0] >= 2 && a[2] < 10))
} finally {
  await browser.close()
}
