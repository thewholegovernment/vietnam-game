import { chromium } from 'playwright-core'
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage({ viewport: { width: 460, height: 310 }, reducedMotion: 'reduce' })
  await p.goto((process.env.BASE_URL || 'http://localhost:5173') + '/?quality=Mobile&time=7&dev')
  console.log(
    await p.evaluate(async () => {
      const { camera, renderer, game, render } = await import(
        document.querySelector('script[src*="main.js"]').src
      )
      if (game) game.state.inside = false
      renderer.setSize(460, 310, false)
      const gl = renderer.getContext(),
        pixel = new Uint8Array(4)
      return [
        [0, 1.5, 9, 0],
        [0, 1.5, -41, 1.57],
      ].map(([x, y, z, yaw]) => {
        camera.position.set(x, y, z)
        camera.rotation.set(-0.06, yaw, 0)
        const times = []
        for (let i = 0; i < 8; i++) {
          const t = performance.now()
          render()
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
          if (i > 2) times.push(performance.now() - t)
        }
        return {
          z,
          calls: renderer.info.render.calls,
          triangles: renderer.info.render.triangles,
          median: times.sort((a, b) => a - b)[2],
          error: gl.getError(),
        }
      })
    }),
  )
} finally {
  await b.close()
}
