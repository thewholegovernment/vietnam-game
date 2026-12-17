import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 360, height: 240 },
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  page.setDefaultTimeout(120000)
  page.on('pageerror', console.error)
  // Force a resolution change on consecutive movement frames without depending on GPU speed.
  await page.route('**/quality.js*', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: 'export function graphics(){let i=0;return (_,moving)=>moving ? [0.8,1][i++]??1 : 1}',
    }),
  )
  await page.goto('http://localhost:5173/')
  const samples = await page.evaluate(async () => {
    const { renderer } = await import(document.querySelector('script[src*="main.js"]').src)
    const gl = renderer.getContext(),
      results = []
    const read = () => {
      const pixels = new Uint8Array(4 * gl.drawingBufferWidth)
      gl.readPixels(
        0,
        Math.floor(gl.drawingBufferHeight / 2),
        gl.drawingBufferWidth,
        1,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        pixels,
      )
      results.push([gl.drawingBufferWidth, new Set(new Uint32Array(pixels.buffer)).size, gl.getError()])
    }
    await new Promise((resolve) =>
      requestAnimationFrame(() => {
        dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }))
        requestAnimationFrame(() => {
          read()
          requestAnimationFrame(() => {
            read()
            dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' }))
            resolve()
          })
        })
      }),
    )
    return results
  })
  console.log(samples)
  assert.deepEqual(
    samples.map((s) => s[0]),
    [288, 360],
  )
  assert(
    samples.every(([, colors, error]) => colors > 20 && !error),
    'Blank frame after adaptive resize',
  )
} finally {
  await browser.close()
}
