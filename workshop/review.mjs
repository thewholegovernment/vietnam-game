import { chromium } from 'playwright-core'
import { writeFileSync, mkdirSync } from 'node:fs'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({ viewport: { width: 420, height: 693 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 500))
  })
  await p.goto('http://localhost:5275/?capture')
  await p.waitForFunction(() => !!window.capture)
  mkdirSync('captures/minh', { recursive: true })
  for (const [mode, times] of Object.entries({
    stand: [0, 0.27, 0.79],
    walk: [0, 0.25, 0.56, 0.82],
    sit: [0.17, 0.38, 0.71, 0.85],
    reach: [0.19, 0.34, 0.5, 0.81],
    look: [0.1, 0.33, 0.78],
    ride: [0, 0.25, 0.69],
  })) {
    if (process.argv.length > 2 && !process.argv.slice(2).includes(mode)) continue
    const views = mode === 'look' ? [0, 0.8, -1.27] : [0.22, 1.57, -2.54]
    for (const [i, time] of times.entries())
      for (const [j, angle] of views.entries()) {
        const url = await p.evaluate(
          (args) => window.capture(...args),
          [mode, time, angle, mode === 'look'],
        )
        writeFileSync('captures/minh/' + mode + i + j + '.jpg', Buffer.from(url.split(',')[1], 'base64'))
      }
    console.log(mode)
  }
  if (errors.length) throw Error(errors.join(' '))
} finally {
  await browser.close()
}
