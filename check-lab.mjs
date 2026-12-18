import { chromium } from 'playwright-core'
import fs from 'node:fs'
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const errors = []
  const p = await b.newPage({ viewport: { width: 576, height: 732 } })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 700))
  })
  await p.goto((process.env.LAB_URL || 'http://localhost:5173/lab.html') + '?test&time=8')
  await p.waitForFunction(() => window.show !== undefined)
  for (const i of process.argv.slice(2).length ? process.argv.slice(2).map(Number) : [0, 1, 2, 3, 4, 5])
    for (const [j, v] of ['Full body', 'Portrait', 'Seated', 'Shoes'].entries()) {
      const url = await p.evaluate(([i, v, j]) => window.show(i, v, [0.18, 0.21, 0.78, 0.73][j]), [i, v, j])
      fs.mkdirSync('captures/lab', { recursive: true })
      fs.writeFileSync('captures/lab/l' + j + i + '.jpg', Buffer.from(url.split(',')[1], 'base64'))
    }
  if (errors.length) throw Error(errors.join(' '))
} finally {
  await b.close()
}
