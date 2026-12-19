import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 840, height: 680 }, hasTouch: true })
  page.setDefaultTimeout(100000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 500))
  })
  await page.goto('http://localhost:5275/')
  await page.waitForSelector('#moves button')
  await page.evaluate(() => {
    document.querySelector('#moves button:last-child').click()
    document.querySelector('#toggle').click()
    const slider = document.querySelector('input')
    slider.value = 320
    slider.dispatchEvent(new Event('input'))
  })
  assert.equal(await page.inputValue('#timeline'), '320')
  await page.screenshot({ path: '/tmp/riding.jpg' })
  await page.setViewportSize({ width: 390, height: 780 })
  await page.getByText('Face', { exact: true }).tap()
  await page.screenshot({ path: '/tmp/helmet.jpg' })
  await page.getByText('Head turn', { exact: true }).tap()
  await page.evaluate(() => {
    if (document.querySelector('#toggle').textContent === 'Pause') document.querySelector('#toggle').click()
  })
  await page.screenshot({ path: '/tmp/portrait.jpg' })
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  assert.deepEqual(errors, [])
  console.log('Desktop and touch smoke test passed')
} finally {
  await browser.close()
}
