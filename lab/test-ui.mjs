import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const errors = []
  const p = await b.newPage({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 400))
  })
  await p.goto((process.env.LAB_URL || 'http://localhost:5173/lab.html') + '?time=8')
  await p.waitForSelector('#people [aria-pressed=true]', { state: 'attached' })
  await p.selectOption('#person', '3')
  await p.waitForSelector('#people button:nth-child(4)[aria-pressed=true]', { state: 'attached' })
  await p.getByText('Shoes', { exact: true }).tap()
  await p.getByText('Portrait', { exact: true }).tap()
  const frame = () => p.locator('canvas').evaluate((el) => el.toDataURL())
  await p.getByText('Neutral', { exact: true }).tap()
  const neutral = await frame()
  await p.getByText('Smile', { exact: true }).tap()
  assert.notEqual(await frame(), neutral, 'smile should change the face')
  await p.locator('#hour').evaluate((el) => {
    el.value = 1035
    el.dispatchEvent(new Event('input'))
  })
  assert.equal(await p.locator('#clock').textContent(), '17:15')
  await p.screenshot({ path: '/tmp/small47.jpg' })
  await p.setViewportSize({ width: 1100, height: 760 })
  await p.locator('#people button').nth(2).click()
  await p.getByText('Seated', { exact: true }).click()
  await p.locator('#play').click()
  await p.getByText('Pause').click()
  await p.selectOption('#motion', 'sweep')
  await p.getByText('Pause').click()
  await p.selectOption('#motion', '')
  await p.screenshot({ path: '/tmp/wide47.jpg' })
  assert.deepEqual(errors, [])
  console.log('Mobile and desktop lab controls passed')
} finally {
  await b.close()
}
