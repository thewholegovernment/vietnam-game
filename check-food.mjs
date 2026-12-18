import { chromium } from 'playwright-core'
import { writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('captures', { recursive: true })
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage({ viewport: { width: 710, height: 440 }, reducedMotion: 'reduce' })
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
  const views = await p.evaluate(async () => {
    window.game = await import(document.querySelector('script[src*="main.js"]').src)
    return game.restaurants.map(({ name, w, matrix, reachable }, index) => {
      const room = game.entries.find((e) => e.id === (name === 'BÚN BÒ' ? 13 : 100 + index))
      if (reachable) {
        const point = game.camera.position.clone()
        for (let i = -room.depth + 0.01; i < room.reach + 0.12; i += 0.04) {
          point.set(0, 0, i).applyMatrix4(matrix)
          if (!game.ok(point.x, point.z)) throw Error('Blocked ' + name + ' ' + i)
        }
        point.set(0, 0, -room.depth - 0.2).applyMatrix4(matrix)
        if (game.ok(point.x, point.z)) throw Error('Missing backstop ' + name)
      }
      return { name, w, m: matrix.elements }
    })
  })
  console.log(views.map(({ name, w, m }) => [name, w, m[12], m[14]]))
  for (const [i, { m }] of views.entries()) {
    if (![0, 1, 2, 4, 5, 6, 7, 8].includes(i)) continue
    for (const close of [false, true]) {
      const d = close ? (i === 0 ? 0.05 : -0.47) : i === 0 ? 3.24 : 2.69
      const url = await p.evaluate(
        ([m, d, close]) => {
          const { camera, renderer, render } = game
          camera.position.set(m[12] + m[8] * d, m[13] + 1.57, m[14] + m[10] * d)
          camera.rotation.set(close ? -0.19 : -0.095, Math.atan2(m[8], m[10]), 0)
          render()
          return renderer.domElement.toDataURL('image/jpeg', 0.94)
        },
        [m, d, close],
      )
      writeFileSync(
        'captures/' + (mobile ? 'rain' : 'day') + '-meal-' + i + (close ? '-near' : '') + '.jpg',
        Buffer.from(url.split(',')[1], 'base64'),
      )
    }
  }
  assert.equal(views.length, 9)
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
