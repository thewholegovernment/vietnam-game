import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({ viewport: { width: 530, height: 400 }, reducedMotion: 'reduce' })
  p.setDefaultTimeout(180000)
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error' || m.text().includes('Using original characters'))
      errors.push(m.text().slice(0, 200))
  })
  const url = (process.env.BASE_URL || 'http://localhost:5173') + '/?quality=Laptop&fps=auto'
  async function inspect(value) {
    await p.waitForSelector('#pause[aria-label]')
    await p.click('#pause')
    await p.click('[data-do=graphics]')
    await p.waitForSelector('dialog #npcStyle')
    assert.equal(await p.inputValue('#npcStyle'), value)
    const bins = await p.evaluate(
      () => performance.getEntriesByType('resource').filter((r) => r.name.endsWith('.bin')).length,
    )
    console.log(value, bins, 'body files')
    assert(value === 'classic' ? bins === 0 : bins >= 6)
    assert.equal(await p.isChecked('#limit'), false)
  }
  await p.goto(url, { waitUntil: 'commit' })
  await inspect('modern')
  for (const value of ['classic', 'modern']) {
    await Promise.all([
      p.waitForURL('**/*characters=' + value + '*', { waitUntil: 'commit' }),
      p.selectOption('#npcStyle', value),
    ])
    await inspect(value)
    assert.equal(await p.evaluate(() => localStorage.getItem('hem47.laptop.characters')), value)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
