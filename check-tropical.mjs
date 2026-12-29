import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('captures', { recursive: true })
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({ viewport: { width: 512, height: 320 }, reducedMotion: 'reduce' })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text())
      console.error(m.text().slice(0, 1200))
    }
  })
  const [port = '5173', tag = 'after', mode = 'Mobile'] = process.argv.slice(2)
  await p.goto('http://localhost:' + port + '/?dev=1&quality=' + mode + '&weather=downpour', {
    waitUntil: 'domcontentloaded',
    timeout: 300000,
  })
  await p.evaluate(async () => {
    window.g = await import(document.querySelector('script[src*="main.js"]').src)
  })
  console.log(
    browser.version(),
    await p.evaluate(() => {
      const gl = g.renderer.getContext(),
        ext = gl.getExtension('WEBGL_debug_renderer_info')
      return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
    }),
  )
  for (const [name, h, x, z, yaw, weather] of [
    ['rain', 19, 0.09, 11.72, 0.014, 'downpour'],
    ['road', 12, -9, -41, -1.5, 'after'],
    ['cafe', 7, -0.58, 4.2, -1.47, 'clear'],
    ['sunset', 17.5, 0.09, 11.72, 0.014, 'clear'],
  ]) {
    const [data, stats] = await p.evaluate(
      ([h, x, z, yaw, w]) => {
        const { camera, renderer, render } = g
        const fire = (id, value, type) => {
          const el = document.getElementById(id)
          el.value = value
          el.dispatchEvent(new Event(type))
        }
        fire('hour', h * 60, 'input')
        fire('weather', w, 'change')
        camera.position.set(x, 1.53, z)
        camera.rotation.set(-0.16, yaw, 0)
        const start = performance.now()
        render()
        const data = renderer.domElement.toDataURL('image/jpeg', 0.95)
        return [
          data,
          [
            Math.round(performance.now() - start),
            renderer.info.render.calls,
            renderer.info.render.triangles,
            renderer.info.memory.textures,
            renderer.getContext().getError(),
          ],
        ]
      },
      [h, x, z, yaw, weather],
    )
    console.log(name, ...stats)
    assert.equal(stats.at(-1), 0)
    writeFileSync('captures/' + tag + name + '.jpg', Buffer.from(data.split(',')[1], 'base64'))
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
