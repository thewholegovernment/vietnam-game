import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { writeFileSync, mkdirSync } from 'node:fs'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 560, height: 420 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    const raf = requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (f) => (f.name === 'frameLoop' ? 0 : raf(f))
  })
  await page.goto((process.env.BASE_URL || 'http://localhost:5173') + '/?quality=Mobile')
  const result = await page.evaluate(async () => {
    const { game, camera, renderer, render } = await import(document.querySelector('script[src*=main]').src)
    const { customers, offer, accept } = await import('/missions.mjs')
    const s = game.state,
      p = game.player
    s.time = 690
    const o = Array.from({ length: 60 }, (_, serial) => offer({ ...s, serial }, game.shops)).find(
      (o) => o && customers[o.c].room,
    )
    if (!o) throw Error('Missing apartment offer')
    accept(s, o)
    const place = (x, z) => {
      Object.assign(p, { x, z })
      game.tick(0, false)
    }
    s.time += o.delay
    s.inside = false
    place(game.shops[o.p].x, game.shops[o.p].z)
    game.act('use')
    const { ticket } = await import('/tickets.mjs')
    game.act('collect:' + ticket(s.job, game.shops[s.job.p]).number)
    if (!s.job?.picked) throw Error('Pickup failed')
    s.inside = true
    place(7.8, 7.37)
    if (document.querySelector('#use').textContent.includes('Yến') && !document.querySelector('#use').hidden)
      throw Error('Early handoff')
    place(8.75, 7.37)
    camera.position.set(8.75, 4.8, 7.62)
    camera.lookAt(8.86, 4.51, 6.02)
    renderer.setSize(560, 420, false)
    render()
    const shot = renderer.domElement.toDataURL('image/jpeg', 0.92)
    const prompt = document.querySelector('#use').innerText
    const before = s.cash
    game.act('use')
    return {
      prompt,
      paid: s.cash - before,
      price: o.price,
      shot,
      receipt: document.querySelector('#receipt').textContent,
    }
  })
  mkdirSync('captures', { recursive: true })
  writeFileSync('captures/landing.jpg', Buffer.from(result.shot.split(',')[1], 'base64'))
  delete result.shot
  console.log(result)
  assert.match(result.prompt, /Yến/)
  assert.equal(result.paid, result.price + 3000)
  assert.match(result.receipt, /tip/)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
