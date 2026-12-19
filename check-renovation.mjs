import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 700 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(240000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 500))
  })
  await page.addInitScript(() => {
    const raf = requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (f) => (f.name === 'frameLoop' ? 0 : raf(f))
  })
  await page.goto((process.env.BASE_URL || 'http://localhost:5173') + '/?quality=Mobile')
  mkdirSync('captures', { recursive: true })
  let firstPosition
  const sewing = process.argv.includes('--sewing')
  for (const [name, day, hour, expected] of sewing
    ? [
        ['drop', 8, 716, 'finished'],
        ['stitch', 8, 835, 'finished'],
        ['close', 8, 836, 'finished'],
        ['pickup', 8, 1077, 'finished'],
        ['collected', 8, 1082, 'finished'],
      ]
    : [
        ['original', 1, 818, 'original'],
        ['courses', 2, 675, 'courses'],
        ['jambs', 2, 818, 'jambs'],
        ['lintel', 3, 675, 'lintel'],
        ['render', 3, 818, 'render'],
        ['vacant', 5, 818, 'finished'],
        ['arrival', 7, 500, 'finished'],
        ['welcome', 7, 553, 'finished'],
        ['rented', 7, 818, 'finished'],
        ['sweep', 8, 378, 'finished'],
        ['familiar', 8, 553, 'finished'],
        ['occupied', 21, 818, 'finished'],
        ['reload', null, null, 'finished'],
      ]) {
    if (process.argv.includes('--tenant') && expected !== 'finished') continue
    if (!day) await page.reload()
    const result = await page.evaluate(
      async ([day, hour, name]) => {
        const { game, scene, locals, life, renderer, camera, render } = await import(
          document.querySelector('script[src*=main]').src
        )
        if (day) {
          Object.assign(game.player, { x: -0.85, z: -20.12 })
          Object.assign(game.state, { day, time: hour, inside: false })
        }
        game.tick(0, false)
        const weather = document.querySelector('#weather')
        weather.value = 'clear'
        weather.onchange()
        camera.position.set(game.player.x, 1.54, game.player.z)
        camera.lookAt(2.08, 1.55, -19.99)
        camera.fov = 64
        if (name === 'close') {
          camera.position.set(0.94, 1.55, -19.62)
          camera.lookAt(2.68, 1.33, -19.68)
          camera.fov = 51
        }
        camera.updateProjectionMatrix()
        for (let i = 0; i < 12; i++) {
          locals.update(0.05, game.player)
          life.update(0.05, null, game.state.time, locals.roster)
        }
        if (name === 'drop' || name === 'pickup') {
          game.state.time += 2.9
          for (let j = 0; j < 12; j++) locals.update(0.05, game.player)
        }
        renderer.setPixelRatio(1)
        renderer.setSize(960, 700, false)
        render()
        const active = scene.children.filter((o) => o.name.startsWith('47/37 · ') && o.visible)
        if (day === 21) game.persist()
        const data = active[0].userData
        const a = locals.roster.find((r) => r.p.address === '47/37')
        if (day === 7 && hour === 553) {
          Object.assign(game.player, { x: a.x - 1.03, z: a.z, yaw: -Math.PI / 2 })
          game.act('use')
        }
        const peer = locals.roster[a.partner]?.p.name
        return {
          day: game.state.day,
          sewing: [
            a.bundle,
            locals.roster.find((o) => o.p.name === 'Bác Sáu').bundle,
            game.state.alteration?.stage,
            data.workpiece?.fabric.visible,
            a.feed,
            data.workpiece?.fabric.matrixWorld.elements[12],
          ],
          talks: game.state.contacts?.['local:Trúc']?.talks,
          status: [a.action, peer, data.household, game.state.friendships?.['Cô Vân|Trúc']?.count || 0],
          layers: active[0].children
            .filter((o) => o.name.startsWith('tenant-') && o.visible)
            .map((o) => o.name),
          names: active.map((a) => a.name),
          sign: data.vacancy?.visible ? 'vacant' : data.taken?.visible ? 'rented' : 'none',
          image: renderer.domElement.toDataURL('image/jpeg', 0.96),
        }
      },
      [day, hour, name],
    )
    assert.deepEqual(result.names, ['47/37 · ' + expected])
    assert.equal(result.day, day || 21)
    assert.equal(result.sign, day === 7 ? 'rented' : name === 'vacant' ? name : 'none')
    writeFileSync('captures/renovation-' + name + '.jpg', Buffer.from(result.image.split(',')[1], 'base64'))
    console.log(name, result.names, result.sign, result.status)
    if (sewing) {
      if (name === 'stitch') firstPosition = result.sewing[5]
      if (name === 'close')
        assert(Math.abs(firstPosition - result.sewing[5]) > 0.005, 'Fabric must advance in world space')
      if (name === 'drop') assert.deepEqual(result.sewing.slice(0, 3), [null, 'indigo', 'pending'])
      if (name === 'pickup') assert.deepEqual(result.sewing.slice(0, 3), ['indigo', null, 'received'])
      if (name === 'collected') assert.deepEqual(result.sewing.slice(0, 3), [null, 'indigo', 'returned'])
      if (name === 'close' || name === 'stitch')
        assert.deepEqual(result.sewing.slice(0, 4), ['indigo', null, 'received', true])
    }
    const phase = name === 'arrival' || name === 'welcome' ? 'moving' : day && day < 7 ? 'empty' : 'settled'
    assert.deepEqual(result.layers, phase === 'empty' ? [] : ['tenant-' + phase])
    if (name === 'welcome' || name === 'familiar') assert.equal(result.status[1], 'Cô Vân')
    if (name === 'welcome' || name === 'reload') assert.equal(result.talks, 1)
    if (name === 'reload') assert.equal(result.status[3], 2)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
