import assert from 'node:assert/strict'
import { Drive, Lane } from './drive.mjs'
import { specs } from './garage.mjs'

// Measure runway speeds in both assisted and realistic modes, then do a
// braking approach from the commercial road into the Hẻm 182 entrance.
for (const m of Object.values(specs)) {
  for (const realistic of [false, true]) {
    const b = new Drive({ fits: () => true }, { x: 0, z: 0, yaw: 0 })
    b.spec = m
    b.manual = realistic && m.type !== 'auto'
    const gears = m.type === 'manual' ? 6 : 4
    for (let i = 0; i < 1800; i++) {
      if (b.manual && b.gear < gears && b.speed >= (0.88 * m.max * b.gear) / gears) b.gear++
      b.advance(1 / 60, { gas: 1 })
    }
    assert(Math.abs(b.speed - m.max) < 0.01, m.name)
    assert(b.rpm < 11000)
    const start = b.travel
    b.advance(6, { brake: true })
    assert.equal(b.speed, 0)
    const braking = b.travel - start
    if (realistic) continue
    // Start at full speed far enough before the turn for this model.
    const a = new Drive(new Lane(), { x: 216 - braking - 2.5, z: -41, yaw: Math.PI / 2 })
    a.spec = m
    a.speed = m.max
    for (let i = 0; i < 360 && a.speed > 1.6; i++) a.advance(1 / 60, { brake: true })
    assert(!a.blocked)
    for (let i = 0; i < 720 && a.z > -56; i++) {
      const angle = Math.atan2(216 - a.x, Math.min(-42, a.z - 2) - a.z) - a.yaw
      a.advance(1 / 60, { gas: 1, slow: true, turn: Math.atan2(Math.sin(angle), Math.cos(angle)) * 2.6 })
      assert(!a.blocked, m.name + ' alley turn')
    }
    assert(a.z <= -56 && Math.abs(a.x - 216) < 0.5)
    console.log(m.name, Math.round(m.max * 3.6), 'km/h, stopping distance', braking.toFixed(1), 'm')
  }
}
