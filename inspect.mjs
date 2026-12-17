import { mkdirSync } from 'node:fs'
mkdirSync('captures', { recursive: true })
import { chromium } from 'playwright-core'
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
import { writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const p = await b.newPage()
const errors = [],
  files = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (m) => {
  if (m.type() === 'error' && !m.text().includes('404')) errors.push(m.text())
})
await p.goto('http://localhost:5173/inspection.html')
for (const name of await p.locator('select:first-of-type option').allTextContents()) {
  for (let i = 0; i < 4; i++) {
    const url = await p.evaluate(([n, i]) => window.inspectBike(n, i), [name, i])
    files.push('captures/' + name + i + '.jpg')
    writeFileSync(files.at(-1), Buffer.from(url.split(',')[1], 'base64'))
  }
}
await b.close()
if (errors.length || files.length !== 24) throw Error(errors.join(' ').slice(0, 700) || 'Missing views')
execFileSync('montage', [...files, '-tile', '4x', '-geometry', '500x340+2+2', 'qa/motorbikes.jpg'])
