import assert from 'node:assert/strict'
import { course, courses } from './course.mjs'
import { analog } from './handling.mjs'
const rates = [20, 30, 60, 90, 120, 144]
function run(name, hz) {
  const { bike: b, points, update } = course(name)
  let i = 1,
    t = 0
  const dist = () => Math.hypot(points[i][0] - b.x, points[i][1] - b.z)
  for (; t < 45; t += 1 / hz) {
    update(t)
    if (dist() < 1.65 && i < points.length - 1) i++
    if (i === points.length - 1 && dist() < 0.45) return t
    const a = Math.atan2(points[i][0] - b.x, points[i][1] - b.z) - b.yaw
    const turn = Math.atan2(Math.sin(a), Math.cos(a)) * 2.55
    const gas = { straight: 1, traffic: 0.37, slalom: 0.33, parking: 0.2 }[name] || 0.25
    b.advance(1 / hz, { turn, gas })
    assert(!b.blocked, name + ' contact ' + [hz, b.x, b.z])
  }
  throw Error(name + ' missed gate ' + [i, b.x, b.z])
}
for (const name of Object.keys(courses)) {
  const times = rates.map((h) => run(name, h))
  console.log(name, ...times.map((t) => t.toFixed(2)))
}
function profile(hz, brake) {
  const { bike: b } = course('straight')
  for (let i = 0; i < 4 * hz; i++) b.advance(1 / hz, { gas: 1, turn: i < hz ? 0.2 : i < 2 * hz ? -0.2 : 0 })
  for (let i = 0; i < hz; i++) b.advance(1 / hz, { brake })
  return b
}
const ref = profile(120, 1)
for (const hz of rates) {
  const b = profile(hz, 1)
  for (const key of ['speed', 'yaw', 'x', 'z', 'lean', 'pitch']) assert(Math.abs(b[key] - ref[key]) < 1e-7)
}
assert(profile(60, 0.3).speed > ref.speed)
assert.equal(analog(0.04), 0)
const { bike } = course('alley')
bike.yaw = 0.14
bike.advance(4, { gas: 0.25 })
assert(bike.z > 5 && !bike.blocked && bike.x < 1)
bike.advance(1, { gas: 0.25, turn: -1 })
assert(bike.x < 0.7 && !bike.blocked)
console.log('Fixed step, progressive braking and glancing wall recovery passed')
const crawl = course('straight').bike
crawl.advance(4, { gas: 1, slow: true })
assert(Math.abs(crawl.speed - 1.32) < 0.01)
crawl.advance(2, { brake: true })
assert.equal(crawl.speed, 0)
assert(crawl.support > 0.99)
crawl.advance(1, { back: true })
assert(crawl.steps > 0 && crawl.speed < 0)
const light = course('straight').bike
light.advance(10, { gas: 0.17 })
assert(light.speed > 0.8 && light.speed < 1.3)
console.log('Crawl, foot support, reverse steps and light throttle passed')
