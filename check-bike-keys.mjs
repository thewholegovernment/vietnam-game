import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { scatter } from './bike-keys.mjs'

const state = { day: 1 }
const garage = [{ owner: 'neighbor', id: 5, fuel: 1 }]
scatter(state, garage, () => 0.1)
assert.equal(state.lostKey, null)
scatter(state, garage, () => 0)
assert.equal(state.lostKey, null)
state.day++
scatter(state, garage, () => 0)
assert.equal(state.lostKey.id, 5)

const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({ viewport: { width: 480, height: 360 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  await p.goto('http://localhost:5173/?quality=Mobile', { timeout: 120000 })
  const shots = await p.evaluate(async (capture) => {
    const shots = []
    const { game, camera, ride, renderer, render } = await import(
      document.querySelector('script[src*="main.js"]').src
    )
    const { act, state: s, street, player } = game
    const d = ride.drive
    const check = (ok, label) => {
      if (!ok) throw Error(label)
    }
    const go = ({ x, z }) => {
      s.inside = false
      Object.assign(player, { x, z })
      camera.position.set(x, 1.5, z)
      ride.tick(0, 0, 0)
      game.tick(0, false)
    }
    s.lostKey = null
    const guest = street.patrons.find((a) => a.parkedBike?.name === 'Exciter')
    guest.action = 'inside'
    guest.mesh.visible = false
    go(guest)
    check(!document.querySelector('#use').textContent.includes('Pickpocket'), 'no absent patron')
    guest.action = 'eat'
    guest.mesh.visible = true
    go(guest)
    check(document.querySelector('#use').textContent.includes('Pickpocket'), 'patron prompt')
    act('use')
    check(guest.parkedBike.hasKey, 'seated guest')
    const manual = guest.parkedBike
    const cash = s.cash
    const fuel = manual.fuel
    const original = { x: manual.x, z: manual.z }
    Object.assign(manual, { x: 14, z: -45 })
    go(manual)
    act('fill')
    check(s.cash === cash && manual.fuel === fuel, 'no refill at pump')
    Object.assign(manual, original)
    game.persist()
    check(JSON.parse(localStorage.getItem('hem47.courier.1')).bikes[manual.id].hasKey, 'saved key')
    go(guest.parkedBike)
    ride.toggle(true)
    check(ride.mounted && ride.current === guest.parkedBike, 'matching manual bike')
    d.real = true
    act('start')
    act('start')
    check(!d.engine, 'clutch required')
    act('clutch')
    act('start')
    act('up')
    act('clutch')
    check(d.engine && !d.neutral && !d.clutch, 'manual launch')
    ride.toggle(true)
    d.real = false
    const dream = ride.garage.find((b) => b.id === 2)
    go(dream)
    ride.toggle(true)
    check(ride.mounted && !d.engine && !d.key, 'cold mount')
    const gas = () => {
      ride.pad.gas = 1
      for (let i = 0; i < 18; i++) ride.tick(0.05, 0, 0)
      ride.pad.gas = 0
    }
    gas()
    check(!d.speed, 'locked throttle')
    act('start')
    check(d.key && !d.engine, 'insert')
    if (capture) {
      ride.look(0, 150)
      for (let i = 0; i < 5; i++) {
        ride.tick(i ? 0.12 : 0, 0, 0)
        render()
        shots.push(renderer.domElement.toDataURL('image/jpeg', 0.92))
      }
    }
    act('start')
    gas()
    check(d.engine && !d.speed && d.neutral, 'neutral')
    act('up')
    gas()
    check(d.speed > 0, 'first gear')
    d.speed = 0
    ride.toggle(true)
    check(!ride.mounted, 'park')
    const b = ride.garage.find((b) => b.name === 'Vision')
    go(b)
    ride.toggle(true)
    check(!ride.mounted, 'locked')
    s.lostKey = { x: 0, z: -9, id: b.id }
    go(s.lostKey)
    act('use')
    check(b.hasKey && !s.lostKey, 'pickup')
    go(b)
    ride.toggle(true)
    check(ride.current === b && ride.mounted, 'key matches')
    act('start')
    act('start')
    gas()
    check(d.speed > 0, 'scooter')
    b.fuel = 0.0000001
    ride.tick(0.05, 0, 0)
    check(!d.engine && !b.hasKey && !b.fuel, 'spent key')
    d.speed = 0
    ride.toggle(true)
    check(!ride.mounted && manual.hasKey, 'parked until sleep')
    act('next')
    check(!manual.hasKey && manual.x === manual.home.x, 'unused fuel does not extend ownership')
    check(s.day === 2 && b.x === b.home.x && b.fuel === b.home.fuel && !b.hasKey, 'sleep')
    return shots
  }, process.argv.includes('--shots'))
  if (shots.length) mkdirSync('captures', { recursive: true })
  shots.forEach((url, i) =>
    writeFileSync('captures/key-' + i + '.jpg', Buffer.from(url.split(',')[1], 'base64')),
  )
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
