import { chromium } from 'playwright-core'
import { writeFileSync } from 'node:fs'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 920, height: 536 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(200000)
  page.on('pageerror', console.error)
  page.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text().slice(0, 550))
  })
  await page.goto('http://localhost:5173/?quality=Balanced&dev&time=9')
  await page.evaluate(async () => {
    window.g = await import(document.querySelector('script[src*=main]').src)
    g.game.state.inside = false
  })
  console.log(await page.evaluate(() => g.game.shops.slice(-3)))
  for (const [name, x, z, angle, pitch] of [
    ['avenue', 112, -34.6, -1.32, 0.064],
    ['junction', 119, -47.2, -2.04, 0.055],
    ['shops', 181, -38, -1.16, 0.08],
    ['gate', 215, -39, -0.08, 0.124],
    ['alley', 216, -56, 0, 0.034],
    ['branch', 217, -78, -1.57, 0.02],
    ['noodles', 252, -93, 0.34, 0.012],
  ]) {
    const data = await page.evaluate(
      ([x, z, a, b]) => {
        const { camera, renderer, render, life } = g
        g.game.state.inside = false
        Object.assign(g.game.player, { x, z })
        camera.position.set(x, 1.57, z)
        camera.rotation.set(b, a, 0)
        for (let i = 0; i < 6; i++) life.update(0.08)
        render()
        render()
        return [
          renderer.domElement.toDataURL('image/jpeg', 0.95).split(',')[1],
          renderer.info.render.calls,
          renderer.info.render.triangles,
        ]
      },
      [x, z, angle, pitch],
    )
    writeFileSync('captures/east-' + name + '.jpg', Buffer.from(data[0], 'base64'))
    console.log(name, data.slice(1))
  }
} finally {
  await browser.close()
}
