import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { writeFileSync, mkdirSync } from 'node:fs'
mkdirSync('captures', { recursive: true })
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage()
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  p.on('console', (e) => {
    if (e.type() === 'error') {
      errors.push(e.text())
      console.log(e.text().slice(0, 700))
    }
  })
  await p.goto('http://localhost:5173/inspection.html')
  for (const [name, v] of [
    ['Dream', 0],
    ['Dream', 3],
    ['Vision', 3],
    ['Wave', 0],
    ['SHMode', 0],
    ['AirBlade', 0],
    ['Exciter', 0],
    ['Future', 3],
    ['SH160', 3],
    ['SH350', 3],
  ]) {
    const url = await p.evaluate(([n, i]) => window.inspectBike(n, i), [name, v])
    writeFileSync('captures/wear' + name + v + '.jpg', Buffer.from(url.split(',')[1], 'base64'))
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
