import { mkdirSync } from 'node:fs'
mkdirSync('captures', { recursive: true })
import { chromium } from 'playwright-core'
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
const p = await b.newPage({ reducedMotion: 'reduce', viewport: { width: 1000, height: 670 } })
const errors = []
p.on('pageerror', (e) => errors.push(String(e)))
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
await p.setDefaultTimeout(120000)
await p.goto('http://localhost:5173')
await p.waitForTimeout(1400)
await p.screenshot({ path: 'captures/view.jpg' })
import { writeFileSync } from 'node:fs'
for (let [name, x, z, y, pitch] of [
  ['wall', 4.1, 0.62, -2.72, 0.025],
  ['plaster', -5, 0.23, 0.35, -0.22],
  ['front', 0.54, 6.54, 2.214, -0.4],
  ['canopy', 6.3, -0.19, -1.42, 0.93],
  ['side', 0, 0, -1.57, 0.05],
  ['lane', -0.35, 6.8, -0.12, 0.13],
  ['north', 0.15, -7, 3.09, 0.12],
  ['west', 0, 0, 1.57, 0.14],
  ['bike', 0.54, 10.48, 1.07, -0.41],
  ['cafe', -0.58, 4.2, -1.47, -0.08],
  ['roofs', 0.71, 7, 0.99, 0.89],
]) {
  const data = await p.evaluate(
    async ([x, z, y, pitch]) => {
      const { camera, renderer, render } = await import(document.querySelector('script[src*="main.js"]').src)
      camera.position.set(x, 1.59, z)
      camera.rotation.set(pitch, y, 0)
      render()

      return renderer.domElement.toDataURL('image/jpeg', 0.92)
    },
    [x, z, y, pitch],
  )
  writeFileSync('captures/' + name + '.jpg', Buffer.from(data.split(',')[1], 'base64'))
}
await b.close()
if (errors.length) throw Error(errors.join('\n'))
