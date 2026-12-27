import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
try {
  const page = await browser.newPage()
  await page.route('**/audio-test.html', (r) =>
    r.fulfill({ contentType: 'text/html', body: '<body></body>' }),
  )
  await page.goto((process.env.BASE_URL || 'http://localhost:5173') + '/audio-test.html')
  const levels = await page.evaluate(async () => {
    const { soundscape } = await import('/street-audio.js')
    const rate = 24000
    async function render(day, start) {
      const ctx = new OfflineAudioContext(2, rate * 2, rate)
      const audio = soundscape(ctx, ctx.destination, ctx.createBuffer(1, rate * 4, rate))
      await audio.ready
      audio.activity(day, [], {}, [])
      // Only the school is in range. Turn around between two bell strikes.
      const camera = { position: { x: -15, z: 0.58 }, rotation: { y: 0 } }
      audio.update(camera, start, 0, false)
      audio.update(camera, 990, 0, false)
      const pause = ctx.suspend(0.27)
      const result = ctx.startRendering()
      await pause
      camera.rotation.y = Math.PI
      audio.update(camera, 990, 0, false)
      await ctx.resume()
      const data = await result
      const rms = (ear, t) => {
        const samples = data.getChannelData(ear).subarray(t * rate, (t + 0.2) * rate)
        return Math.sqrt(samples.reduce((a, v) => a + v * v, 0) / samples.length)
      }
      return [rms(0, 0), rms(1, 0), rms(0, 0.78), rms(1, 0.78)]
    }
    return [await render(1, 989.9), await render(7, 989.9), await render(1, 800)]
  })
  console.log(levels)
  const [left, right, turnedLeft, turnedRight] = levels[0]
  assert(right > 0.001 && turnedLeft > 0.001 && right > left * 5 && turnedLeft > turnedRight * 5)
  assert(
    levels
      .slice(1)
      .flat()
      .every((n) => n === 0),
    'False dismissal after clock jump or on Sunday',
  )
} finally {
  await browser.close()
}
