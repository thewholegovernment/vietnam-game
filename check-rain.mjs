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
  await p.goto('http://localhost:5173/?dev=1&quality=' + mode + '&time=19&weather=downpour')
  await p.evaluate(async () => {
    window.game = await import(document.querySelector('script[src*="main.js"]').src)
  })
  for (const [name, t, x, z, yaw, pitch] of [
    ['wet', 19, 0.09, 11.72, 0.014, -0.13],
    ['asphalt', 19, -9, -41, -1.5, -0.15],
    ['cross', 19, 3, -44, 2.9, -0.13],
    ['rain', 12, 0, 11, 0, -0.12],
  ]) {
    const [url, stats, err, time] = await p.evaluate(
      ([t, x, z, yaw, pitch]) => {
        const { camera, renderer, render } = game
        const input = document.querySelector('#hour')
        input.value = t * 60
        input.dispatchEvent(new Event('input'))
        game.life.update(0.02)
        camera.position.set(x, 1.53, z)
        camera.rotation.set(pitch, yaw, 0)
        render()
        return [
          renderer.domElement.toDataURL('image/jpeg', 0.93),
          renderer.info.render,
          renderer.getContext().getError(),
          document.querySelector('#clock').value,
        ]
      },
      [t, x, z, yaw, pitch],
    )
    console.log(name, stats.calls, stats.triangles, err, time)
    assert.equal(err, 0)
    assert.equal(time, String(t).padStart(2, '0') + ':00')
    writeFileSync('captures/' + mode + name + '.jpg', Buffer.from(url.split(',')[1], 'base64'))
  }
  const doors = await p.evaluate(async () => {
    const { entries, camera, ok } = game
    const shops = entries
      .filter((room) => room.id < 100)
      .map(({ matrix, depth, id }) => {
        const v = camera.position.clone()
        for (let i = -depth + 0.01; i < 3; i += 0.04) {
          v.set(0, 0, i).applyMatrix4(matrix)
          if (Math.abs(v.x) < 0.93) break
          if (!ok(v.x, v.z)) throw Error('Door blocked ' + id + ' ' + i)
        }
        v.set(0, 0, -depth - 0.15).applyMatrix4(matrix)
        if (ok(v.x, v.z)) throw Error('Back stop missing ' + id)
        return id
      })
    // 47/24 has a walkable stair and an animated leaf instead of a shop backstop.
    const { centre, height, passage, floor } = await import('/building.mjs')
    const lane = game.ride.drive.lane
    for (let x = 0.9; x < 9.2; x += 0.04) {
      if (!passage(x, centre, true) || !lane.clearAt(x, centre, 0.205, height(x, centre)))
        throw Error('Stairs blocked at ' + x)
    }
    if (lane.clearAt(9.474, centre, 0.205, floor)) throw Error('Missing closed door 201')
    return [...shops, 24]
  })
  console.log('entries', doors)
  assert.deepEqual(
    doors.sort((a, b) => a - b),
    [3, 4, 11, 13, 24, 33],
  )
  for (const [id, out] of [
    [3, false],
    [4, false],
    [13, true],
    [24, true],
    [33, false],
    [11, false],
  ]) {
    const url = await p.evaluate(
      async ([id, out]) => {
        const { camera, entries, render, renderer } = game
        if (id === 24) {
          const { centre } = await import('/building.mjs')
          camera.position.set(3.3, 1.65, centre)
          camera.lookAt(0, 1.4, centre)
        } else {
          const { matrix } = entries.find((d) => d.id === id)
          const target = camera.position.clone()
          camera.position.set(0, 1.65, out ? -1.11 : -0.39).applyMatrix4(matrix)
          camera.lookAt(target.set(0, 1.4, out ? 2 : -2.61).applyMatrix4(matrix))
        }
        render()
        return renderer.domElement.toDataURL('image/jpeg', 0.92)
      },
      [id, out],
    )
    writeFileSync('captures/' + mode + 'door' + id + '.jpg', Buffer.from(url.split(',')[1], 'base64'))
  }
  await p.keyboard.press('Escape')
  await p.locator('[data-do=developer]').click()
  for (const weather of ['shower', 'after', 'clear', 'downpour']) {
    await p.selectOption('#weather', weather)
    assert.equal(new URL(p.url()).searchParams.get('weather'), weather)
    assert.equal(
      await p.evaluate(
        () => game.scene.children.find((m) => m.isLineSegments && m.renderOrder === 10).visible,
      ),
      ['shower', 'downpour'].includes(weather),
    )
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
