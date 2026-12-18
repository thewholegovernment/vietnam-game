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
    if (m.type() === 'error') errors.push(m.text().slice(0, 1200))
  })
  const mode = process.argv[2] || 'Laptop'
  await p.goto('http://localhost:5173/?quality=' + mode + '&time=19')
  await p.evaluate(async () => {
    window.game = await import(document.querySelector('script[src*="main.js"]').src)
  })
  for (const [name, hour, weather, yaw, pitch] of [
    ['noon', 12, 'clear', 0, 0.8],
    ['alley', 12, 'clear', 0, 0.31],
    ['morning', 7, 'clear', -1.4, 0.26],
    ['sunset', 17.85, 'clear', 1.52, 0.21],
    ['twilight', 18.54, 'clear', 1.46, 0.38],
    ['night', 0, 'clear', Math.PI, 0.87],
    ['stars', 21, 'clear', 0.29, 1.19],
    ['overcast', 12, 'overcast', 0, 0.8],
    ['storm', 12, 'downpour', 0, 0.8],
    ['shower', 16, 'shower', 1.21, 0.59],
    ['after', 16, 'after', 1.21, 0.55],
  ]) {
    const [url, err, calls, triangles] = await p.evaluate(
      ([name, hour, weather, yaw, pitch]) => {
        const { renderer, camera, render } = game
        const input = document.querySelector('#hour'),
          menu = document.querySelector('#weather')
        menu.value = weather
        if (!menu.value) throw Error('missing weather')
        menu.dispatchEvent(new Event('change'))
        input.value = Math.round(hour * 60)
        input.dispatchEvent(new Event('input'))
        camera.position.set(0, 1.52, name === 'alley' ? 11 : -41)
        camera.rotation.set(pitch, yaw, 0)
        render()
        if (
          game.scene.children.find((m) => m.isLineSegments && m.renderOrder === 10).visible !==
          (weather === 'shower' || weather === 'downpour')
        )
          throw Error('rain mismatch: ' + weather)
        return [
          renderer.domElement.toDataURL('image/jpeg', 0.95),
          renderer.getContext().getError(),
          renderer.info.render.calls,
          renderer.info.render.triangles,
        ]
      },
      [name, hour, weather, yaw, pitch],
    )
    assert.equal(err, 0)
    console.log(name, calls, triangles)
    writeFileSync('captures/' + mode + '-sky-' + name + '.jpg', Buffer.from(url.split(',')[1], 'base64'))
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
