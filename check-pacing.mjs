import assert from 'node:assert/strict'
import { cadence, controller } from './pacing.mjs'
for (const hz of [40, 50, 59.94, 60, 90, 120, 144]) {
  const due = cadence()
  const ticks = []
  for (let i = 0; i < hz * 10; i++) {
    const t = (i * 1000) / hz
    if (due(t, true)) ticks.push(t)
  }
  assert(Math.abs(ticks.length - 300) <= 1)
  if (hz === 60) assert(ticks.every((t, i) => Math.abs(t - (i * 1000) / 30) < 0.01))
  assert(due(11000, true))
  assert(!due(11016, true))
  assert(due(11017, false))
  console.log(hz, ticks.length)
}
for (const [mode, min] of Object.entries({ Mobile: 0.62, Laptop: 0.64, Balanced: 0.65, High: 0.85 })) {
  const adjust = controller(mode)
  let now = 0,
    scale = 1
  for (let i = 0; i < 200; i++) assert.equal(adjust((now += 80), false, 30), 1)
  for (let i = 0; i < 200; i++) scale = adjust((now += 50), true, 30)
  assert.equal(scale, min)
  for (let i = 0; i < 1100; i++) scale = adjust((now += 1000 / 30), true, 30)
  assert.equal(scale, 1)
}

// A single stall must not trigger a resize. A sustained 12 FPS should
// trigger a reduction within one second, with no idle recovery oscillation.
const overloaded = controller('Balanced')
let t = 1
overloaded(t, true, 60)
for (let i = 0; i < 24; i++) assert.equal(overloaded((t += i === 2 ? 83 : 16.67), true, 60), 1)
for (let i = 0; i < 9; i++) assert.equal(overloaded((t += 83), true, 60), 1)
assert(overloaded((t += 83), true, 60) < 1)
