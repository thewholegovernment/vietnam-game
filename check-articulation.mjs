// Exercise the same packed meshes, wheel transforms and hand targets as riding.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage()
  await page.goto('http://localhost:5173/inspection.html')
  const rows = await page.evaluate(async () => {
    const { vehicleModel } = await import('/dream.js')
    const { catalog } = await import('/catalog.mjs')
    const { bikeLights, dusk } = await import('/evening.js')
    const { motorcycle } = await import('/fleet.js')
    const rows = []
    for (const name of Object.keys(catalog)) {
      const scene = motorcycle(name, { low: true })
      scene.clear()
      const rig = vehicleModel(scene, [undefined, undefined], undefined, name, {
        id: 2,
        age: 0.12,
        variant: 0,
      })
      const light = bikeLights(scene, { rig, drive: { key: true, lights: true }, input: {} }, [])
      const bulbs = scene.children.find((o) => o.isInstancedMesh && o.geometry.type === 'SphereGeometry')
      for (const speed of [0, 9]) {
        dusk.value = speed ? 1 : 0
        const poses = []
        for (const sign of [-1, 1]) {
          const steer = sign * (speed ? 0.09 : 0.41)
          rig.sync(
            {
              x: 8,
              z: -2,
              yaw: 0.52,
              lean: speed ? 0.17 : 0,
              heave: 0.005,
              pitch: 0.01,
              travel: speed * 0.38,
              steer,
              speed,
              fraction: 0.5,
              seating: 1,
              reach: 1,
            },
            true,
            false,
          )
          const coords = (o) => o.matrixWorld.elements.slice(12, 15)
          if (
            rig.front.parent !== rig.steering ||
            rig.steering.rotation.y !== steer ||
            !!rig.front.rotation.x !== !!speed ||
            !!rig.rear.rotation.x !== !!speed
          )
            throw Error('fork ' + name)
          light(0)
          if (bulbs.count !== rig.anchors.head.length + 1) throw Error('lamp count ' + name)
          for (const [i, anchor] of [...rig.anchors.head, rig.anchors.tail].entries()) {
            const transform = bulbs.instanceMatrix.array
            if (Math.max(...coords(anchor).map((x, j) => Math.abs(x - transform[i * 16 + 12 + j]))) > 1e-5)
              throw Error('lamp position ' + name)
            if (bulbs.instanceColor.array[3 * i] < 0.9) throw Error('dark lens ' + name)
          }
          poses.push([...rig.anchors.head, rig.anchors.tail, ...rig.wrists].map(coords))
        }
        const move = poses[0].map((v, i) => Math.hypot(...v.map((x, j) => x - poses[1][i][j])))
        const n = rig.anchors.head.length
        if (
          !move.slice(0, n).every((d) => (catalog[name].headlight === 'Body' ? d < 1e-6 : d > 0.01)) ||
          move[n] > 1e-6 ||
          !move.slice(-2).every((d) => d > 0.02)
        )
          throw Error(name + ' ' + move)
        rows.push([name, speed, ...move])
      }
      rig.dispose()
    }
    return rows
  })
  assert.equal(rows.length, 18)
  console.log(rows)
} finally {
  await browser.close()
}
