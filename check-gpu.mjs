import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage()
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 600))
  })
  await p.route('**/gpu-test', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: '<body><input id="hour" value="720"><select id="weather"><option>clear</option><option>downpour</option></select></body>',
    }),
  )
  await p.goto('http://localhost:5183/gpu-test')
  const data = await p.evaluate(async () => {
    const T = await import('/node_modules/three/build/three.module.js')
    const { profiles, initGPU, settings } = await import('/graphics.js')
    const { showers, wetness, pooling } = await import('/rain.js')
    const { lens } = await import('/light.js')
    const stats = []
    for (const preset of profiles) {
      const renderer = initGPU(preset),
        scene = new T.Scene(),
        camera = new T.PerspectiveCamera(60, 2, 0.045, 150)
      renderer.setSize(160, 80)
      scene.background = new T.Color(0x729bc0)
      const m = preset === 'Cinematic' ? 'High' : preset
      const draw = lens(renderer, scene, camera, m)
      const ride = { mounted: true, drive: { x: 0, z: 0, yaw: 0, speed: 7 } }
      const tick = showers(scene, camera, m, ride)
      const world = {}
      tick.bindWorld(world)
      const change = (v) => {
        const el = document.querySelector('#weather')
        el.value = v
        el.dispatchEvent(new Event('change'))
      }
      change('downpour')
      for (let i = 0; i < 200; i++) tick(0.1)
      change('clear')
      tick(0.1)
      if (!(world.water.film > 0.95 && pooling.value > 0.65)) throw Error('Lost water')
      camera.position.set(0, 1.5, 4)
      camera.lookAt(0, 0, 0)
      draw()
      const gl = renderer.getContext()
      stats.push([preset, gl.getError(), settings.limit])
      renderer.dispose()
    }
    const old = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = () => null
    try {
      initGPU('Mobile')
    } catch {
    } finally {
      HTMLCanvasElement.prototype.getContext = old
    }
    if (!document.querySelector('dialog[open]')) throw Error('No GPU warning')
    return stats
  })
  console.log(data)
  assert(data.every(([, error]) => !error))
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
