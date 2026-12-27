// Fresh profile. Use only input events, without setting a pose, job, time or cash.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
const mobile = process.argv.includes('--touch')
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 740 } : { width: 880, height: 540 },
    isMobile: mobile,
    hasTouch: mobile,
  })
  page.setDefaultTimeout(120000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    const request = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (fn) => (fn.name === 'frameLoop' ? ((window.step = fn), 0) : request(fn))
  })
  await page.goto('http://localhost:5173/?quality=Mobile')
  await page.evaluate(async () => {
    window.g = await import(document.querySelector('script[src*=main]').src)
    window.t = performance.now()
    // Keep rendering for checkpoints and skip only intermediate rasterization.
    const draw = g.renderer.render
    window.framesFor = (n) => {
      g.renderer.render = () => {}
      try {
        for (let i = 0; i < n; i++) step((t += 50))
      } finally {
        g.renderer.render = draw
      }
    }
    framesFor(2)
  })
  mkdirSync('captures', { recursive: true })
  const snap = async (name) => {
    if (process.argv.includes('--tickets') && ['phone', 'counter', 'active'].includes(name)) {
      await page.waitForTimeout(300)
      await page.screenshot({ path: 'captures/ticket-' + name + '.jpg' })
      return
    }
    if (!process.argv.includes('--shots') && !(process.argv.includes('--ride') && name === 'ride')) return
    await page.evaluate(() => g.render())
    await page.waitForTimeout(340)
    await page.screenshot({ path: 'captures/first-' + (mobile ? 'touch-' : 'desktop-') + name + '.jpg' })
  }
  const step = (n) => page.evaluate((n) => framesFor(n), n)
  const button = (selector) => (mobile ? page.tap(selector) : page.click(selector))
  const action = (key, id) => (mobile ? button('#' + id) : page.keyboard.press(key))
  const use = () => action('e', 'use'),
    phone = () => action('p', 'phone')
  const modal = () => page.locator('dialog').isVisible()
  const touch = await page.context().newCDPSession(page)
  const finger = (type, x, y) =>
    touch.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{ x, y }] : [] })
  async function walk(key, n) {
    if (mobile) {
      await finger('touchStart', 55, 470)
      await finger('touchMove', key === 'w' ? 62 : 120, key === 'w' ? 397 : 470)
    } else await page.keyboard.down(key)
    await step(n)
    if (mobile) await finger('touchEnd')
    else await page.keyboard.up(key)
    await step(10)
  }
  if (process.argv.includes('--bike-pad')) {
    await page.evaluate(() => {
      const { ride, camera } = g
      const pad = {
        axes: [0, 0, 0, 0],
        buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })),
      }
      const idle = structuredClone(pad)
      Object.defineProperty(navigator, 'getGamepads', { value: () => [idle, pad] })
      function hold(i, value, n = 1) {
        pad.buttons[i] = { value, pressed: value > 0.5 }
        framesFor(n)
      }
      function press(i) {
        hold(i, 1)
        hold(i, 0)
      }
      function check(ok, name) {
        if (!ok) throw Error(name)
      }
      press(3)
      const code = document.querySelector('.offers .ticket strong').textContent
      document.querySelector('[data-do=accept]').click()
      press(0)
      pad.axes[1] = -1
      framesFor(113)
      pad.axes[1] = 0
      framesFor(10)
      press(3)
      check(document.querySelector('dialog').open, 'tap opens phone')
      press(3)
      check(!document.querySelector('dialog').open, 'tap closes phone')
      hold(3, 1, 10)
      hold(3, 0)
      framesFor(23)
      check(ride.mounted, 'triangle mount')
      press(10)
      framesFor(12)
      press(10)
      framesFor(12)
      press(12)
      check(ride.drive.engine && !ride.drive.neutral, 'L3 ignition and D-pad first gear')
      const pitch = camera.rotation.x
      pad.axes[3] = 0.6
      framesFor(4)
      pad.axes[3] = 0
      check(camera.rotation.x < pitch - 0.05, 'normal Y')
      press(9)
      document.querySelector('[data-do=gameplay]').click()
      document.querySelector('[data-tune=invertY]').click()
      press(1)
      pad.axes[3] = 0.6
      framesFor(4)
      pad.axes[3] = 0
      check(Math.abs(camera.rotation.x - pitch) < 0.015, 'inverted Y')
      const yaw = camera.rotation.y
      pad.axes[2] = 0.5
      framesFor(5)
      pad.axes[2] = 0
      check(Math.abs(camera.rotation.y - yaw) > 0.1, 'independent look')
      hold(5, 1, 10)
      check(Math.abs(camera.rotation.y - yaw) > 3, 'rear view')
      hold(5, 0, 12)
      hold(2, 1)
      check(ride.pad.horn, 'square')
      hold(2, 0)
      pad.axes[0] = 0.45
      framesFor(8)
      check(ride.drive.steer < -0.05 && ride.drive.steer > -0.45, 'steering curve')
      pad.axes[0] = 0
      framesFor(10)
      hold(7, 0.33, 10)
      check(ride.input.gas > 0 && ride.input.gas < 0.33, 'partial trigger')
      hold(7, 0)
      hold(6, 0.4)
      check(ride.input.brake > 0 && ride.input.brake < 0.4, 'partial brake')
      hold(6, 1, 5)
      check(ride.drive.speed === 0, 'L2 brake before reverse')
      hold(6, 1, 11)
      check(ride.drive.speed < 0, 'L2 held through stop')
      hold(6, 0, 8)
      check(ride.drive.speed === 0, 'L2 release')
      hold(6, 0.3, 5)
      check(ride.drive.speed < 0 && ride.drive.speed > -0.3, 'L2 light reverse from rest')
      hold(6, 0, 6)
      hold(1, 1, 5)
      check(ride.drive.speed < 0, 'walk back')
      hold(1, 0, 10)
      hold(7, 0.42)
      for (let i = 0; i < 150 && ride.drive.z > 4.55; i++) framesFor(1)
      hold(7, 0)
      check(document.querySelector('#use').hidden && !g.game.state.job.picked, 'no moving pickup')
      hold(6, 1)
      for (let i = 0; i < 20 && ride.drive.speed > 0; i++) framesFor(1)
      hold(6, 0, 3)
      check(document.querySelector('#use').innerText.includes('Collect food'), 'pickup prompt')
      press(0)
      for (let i = 0; i < 4 && !document.activeElement.textContent.includes(code); i++) press(13)
      check(document.activeElement.textContent.includes(code), 'counter selection')
      press(0)
      framesFor(15)
      check(ride.mounted && g.game.state.job.picked, 'mounted collection')
      hold(7, 0.42)
      for (let i = 0; i < 260 && ride.drive.z > -3.35; i++) framesFor(1)
      hold(7, 0)
      check(g.game.state.cash === 150000 && document.querySelector('#use').hidden, 'no moving handoff')
      hold(6, 1)
      for (let i = 0; i < 20 && ride.drive.speed > 0; i++) framesFor(1)
      hold(6, 0, 3)
      check(
        !document.querySelector('#use').hidden,
        'handoff prompt ' + JSON.stringify([ride.drive.x, ride.drive.z]),
      )
      press(0)
      framesFor(12)
      check(ride.mounted && !g.game.state.job && g.game.state.cash === 164000, 'mounted payment')

      hold(3, 1, 10)
      hold(3, 0)
      framesFor(21)
      check(!ride.mounted, 'triangle park')
    })
    console.log('Simulated standard gamepad bike controls passed')
  } else if (process.argv.includes('--pad')) {
    await page.evaluate(() => {
      const pad = {
        axes: [0, 0, 0, 0],
        buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })),
      }
      Object.defineProperty(navigator, 'getGamepads', { value: () => [pad] })
      const press = (i) => {
        pad.buttons[i].pressed = true
        framesFor(1)
        pad.buttons[i].pressed = false
        framesFor(1)
      }
      const choose = (action) => {
        for (let i = 0; i < 24; i++) {
          if (document.activeElement.dataset.do === action) {
            press(0)
            return
          }
          press(13)
        }
        throw Error('Cannot select ' + action)
      }
      press(9)
      choose('graphics')
      if (!document.querySelector('dialog #quality')) throw Error('No graphics settings')
      press(1)
      press(9)
      choose('save')
      if (!localStorage.getItem('hem47.courier.1.manual')) throw Error('No manual save')
      press(12)
      if (!document.querySelector('dialog .offers')) throw Error('D-pad phone')
      press(1)
      press(17)
      if (!document.querySelector('dialog .offers')) throw Error('Touchpad phone')
      press(1)
      press(8)
      choose('map')
      choose('phone')
      const code = document.querySelector('.offers .ticket strong').textContent.slice(1)
      choose('accept')
      press(0)
      const walk = (axis, value, n) => {
        pad.axes[axis] = value
        framesFor(n)
        pad.axes[axis] = 0
        framesFor(10)
      }
      walk(1, -1, 113)
      walk(0, 1, 34)
      press(0)
      choose('collect:' + code)
      framesFor(16)
      walk(0, 1, 84)
      press(0)
      if (g.game.state.book.done.length !== 1)
        throw Error(JSON.stringify([g.game.player, g.game.state.job, document.body.innerText]))
      press(9)
      choose('load')
    })
    await Promise.all([page.waitForEvent('load'), button('[data-do=restore]')])
    assert.equal(
      await page.evaluate(
        async () => (await import(document.querySelector('script[src*=main]').src)).game.state.cash,
      ),
      150000,
    )
    console.log('Controller delivery and manual save/load passed')
  } else {
    await snap('room')
    await action('Escape', 'pause')
    await snap('pause')
    await button('[data-do=resume]')
    await phone()
    assert.match(await page.innerText('dialog .offers'), /Cà phê.*Thảo/s)
    for (const label of await page.locator('.offers span').all()) assert(await label.isVisible())
    await button('[data-do=choose1]')
    assert.match(await page.innerText('.offers [aria-pressed=true]'), /Thư/)
    await snap('phone')
    await button('[data-do=map]')
    await snap('map')
    await button('[data-do=phone]')
    if (!mobile) {
      await phone()
      assert(!(await modal()))
      await phone()
    }
    await button('[data-do=choose2]')
    await button('[data-do=decline]')
    assert.equal(await page.locator('.offers button').count(), 2)
    await button('[data-do=choose0]')
    const number = () => page.innerText('.offers [aria-pressed=true] .ticket strong')
    const first = await number()
    const collect = async (code) => {
      const rows = page.locator('.counter button')
      assert.equal(await rows.count(), 3)
      const numbers = await rows.locator('strong').allTextContents()
      assert.equal(new Set(numbers).size, 3)
      assert(numbers.includes(code))
      await button('[data-do="collect:' + code.slice(1) + '"]')
    }
    await button('[data-do=accept]')
    assert(!(await modal()))
    await step(2)
    await phone()
    assert.equal(await page.innerText('article .ticket strong'), first)
    await snap('active')
    await button('[data-do=close]')
    await use()
    await walk('w', 113)
    await snap('outside')
    if (process.argv.includes('--shots')) {
      // Night lighting inspection only
      await page.evaluate(() => {
        g.game.state.time = 1240
        framesFor(25)
      })
      await snap('night')
      await page.evaluate(() => {
        g.game.state.time = 425
        framesFor(25)
      })
    }
    await walk('d', 34)
    assert.match(await page.innerText('#use'), /Collect food/)
    await snap('interact')
    await use()
    await snap('counter')
    const wrong = page.locator('.counter button').filter({ hasNotText: first }).first()
    if (mobile) await wrong.tap()
    else await wrong.click()
    assert(await modal())
    assert(await page.evaluate(() => !g.game.state.job.picked))
    await collect(first)
    await step(17)
    assert(!(await modal()))
    assert(await page.evaluate(() => g.game.state.job.picked))
    assert.match(await page.innerText('#target'), /Thảo/)
    await snap('pickup')
    await walk('d', 84)
    assert.match(await page.innerText('#use'), /Thảo/)
    await use()
    await step(4)
    assert(!(await modal()))
    assert.match(await page.textContent('#receipt'), /14\.000.*164\.000/)
    await snap('paid')
    assert.equal(await page.evaluate(() => g.game.state.book.done.length), 1)
    assert.equal(await page.locator('#phone sup').count(), 0)
    await step(700)
    assert.match(await page.textContent('#receipt'), /new orders/)
    await snap('ping')
    await phone()
    const second = await number()
    await button('[data-do=accept]')
    await walkBack()
    async function walkBack() {
      if (mobile) {
        await finger('touchStart', 116, 470)
        await finger('touchMove', 45, 470)
      } else await page.keyboard.down('a')
      await step(120)
      if (mobile) await finger('touchEnd')
      else await page.keyboard.up('a')
      await step(10)
    }
    await action('e', 'mount')
    await step(23)
    assert(await page.evaluate(() => g.ride.mounted))
    for (const cmd of ['start', 'start', 'up']) {
      await action(cmd === 'up' ? 'x' : 'i', 'controls [data-do=' + cmd + ']')
      await step(12)
    }
    await action('t', 'controls [data-do=turn]')
    await step(20)
    async function pedal(key, id, n) {
      if (mobile) {
        const b = await page.locator('[data-key=' + id + ']').boundingBox()
        await finger('touchStart', b.x + b.width / 2, b.y + b.height / 2)
      } else await page.keyboard.down(key)
      await step(n)
      if (mobile) await finger('touchEnd')
      else await page.keyboard.up(key)
    }
    await pedal('w', 'gas', 27)
    await snap('ride')
    if (mobile) await pedal('s', 'brake', 24)
    else {
      await page.keyboard.down('s')
      for (let n = 0; n < 36 && (await page.evaluate(() => g.ride.drive.speed > 0)); n++) await step(1)
      await step(3)
      assert(await page.evaluate(() => g.ride.drive.speed === 0))
      await step(10)
      assert(await page.evaluate(() => g.ride.drive.speed < 0))
      assert.equal(await page.innerText('#gear'), 'Reverse')
      await page.keyboard.up('s')
      await pedal('Space', 'brake', 18)
      assert(await page.evaluate(() => g.ride.drive.speed === 0))
      await pedal('s', 'brake', 3)
      assert(await page.evaluate(() => g.ride.drive.speed < 0))
      await step(5)
      assert(await page.evaluate(() => g.ride.drive.speed === 0))
    }
    await snap('park')
    assert.match(await page.innerText('#use'), /Collect food/)
    await use()
    await collect(second)
    await step(22)
    assert(await page.evaluate(() => g.ride.mounted && g.game.state.job.picked))
    assert.match(await page.innerText('#target'), /Thư/)
    console.log(
      await page.evaluate(() => [
        g.game.player,
        g.game.state.cash,
        g.game.state.time,
        document.querySelector('#target').innerText,
      ]),
    )
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
