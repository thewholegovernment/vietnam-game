import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
mkdirSync('captures', { recursive: true })
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({ viewport: { width: 930, height: 560 }, reducedMotion: 'reduce' })
  p.setDefaultTimeout(220000)
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.stack?.slice(0, 550))
  })
  p.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 160))
  })
  const op = (k) => p.locator('[data-op="' + k + '"]').click()
  await p.goto((process.env.BASE_URL || 'http://localhost:5173/') + '?quality=Mobile', {
    waitUntil: 'domcontentloaded',
  })
  await p.waitForSelector('#launch nav')
  assert.equal(await p.locator('#launch nav button').count(), 4)
  assert(await p.locator('[data-op=load]').isDisabled())
  await p.waitForFunction(() => !document.body.classList.contains('boot47'))
  await p.screenshot({ path: 'captures/title47.jpg' })
  console.log('title')
  if (process.env.PWA) {
    await p.evaluate(async () => navigator.serviceWorker.ready.then(() => true))
    await p.context().setOffline(true)
    console.log('offline')
  }
  await op('settings')
  await op('tab:2')
  await op('bind:ControlLeft')
  await p.keyboard.press('ControlLeft')
  await op('apply')
  await op('new')
  await p.locator('#launch input').fill('Sài Gòn · WEP')
  await p.keyboard.press('Enter')
  await p.waitForSelector('body:not(.boot47) #launch[hidden]', { state: 'attached' })
  console.log('playing')
  for (let i = 0; i < 3; i++) await p.keyboard.press('e')
  assert(await p.evaluate(() => document.hasFocus()))
  if (await p.locator('#shift dialog[open]').count()) await p.keyboard.press('Escape')
  await p.keyboard.down('ControlLeft')
  await p.keyboard.press('w')
  await p.keyboard.up('ControlLeft')
  await p.keyboard.press('Escape')
  await p.waitForSelector('[data-op=resume]')
  await p.screenshot({ path: 'captures/pause47.jpg' })
  await op('settings')
  await op('advanced')
  await p.waitForSelector('#shift dialog[open]')
  await p.keyboard.press('Escape')
  await p.waitForSelector('#shift dialog[open]', { state: 'detached' })
  await p.keyboard.press('Escape')
  await op('save')
  await p.waitForFunction(() => document.querySelector('#launch-note')?.textContent.includes('Đã lưu'))
  await op('leave')
  await op('discard')
  await p.waitForSelector('[data-op=load]:enabled')
  await op('load')
  assert.match(await p.locator('#launch article').innerText(), /Sài Gòn · WEP/)
  assert.deepEqual(errors, [])
  console.log('pause, save and load list OK')
} finally {
  await browser.close()
}
