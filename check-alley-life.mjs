import * as T from 'three'
import assert from 'node:assert/strict'
import { alleyLife } from './alley-life.js'
import { curb, diary, dismissal, schoolTrip } from './daily.mjs'
import { blackout } from './evening.js'
const scene = new T.Scene(),
  ride = { garage: [], mounted: false },
  state = { day: 1 },
  lines = []
let hits = 0,
  time = 0
const life = {
  temporary: [],
  audio: {
    speak(text) {
      lines.push(text)
    },
    street: {
      tap() {
        hits++
      },
    },
  },
}
const sim = alleyLife(scene, new T.MeshBasicMaterial(), ride, life, state, new T.PerspectiveCamera())
function at(minute, z, x = 0, rain = false) {
  state.time = minute
  let result
  for (let i = 0; i < 60; i++) result = sim.update((time += 0.05), 0.05, { x, z }, rain, [], [])
  scene.traverseVisible((m) => assert(m.matrixWorld.elements.every(Number.isFinite), m.name || m.type))
  return result
}
assert(at(1025, 13).playing)
assert(hits >= 3)
ride.mounted = true
assert(!at(1025, 15).playing)
assert(sim.visitors.filter((a) => a.visible && a.p.action === 'rally').every((a) => Math.abs(a.x) > 0.8))
ride.mounted = false
assert(!at(1025, 13, 0, true).playing)
time += 23
const crowd = at(1074, 7)
assert(crowd.pets[0].escape > 0.9)
assert.deepEqual(
  scene.children.filter((m) => m.isInstancedMesh && m.visible).map((m) => m.count),
  [6, 6, 12],
)
assert(lines.includes('Ừ, ghé qua đây uống miếng nước.'))
at(1074, 7, 0, true)
assert(sim.visitors.some((a) => a.visible && a.action === 'shelter'))
assert(at(680, -18).events.wedding && sim.props.wedding.visible)
assert.equal(life.temporary.length, 2)
assert(at(420, -35, 32).events.fruit && sim.props.fruit.visible)
assert.equal(life.temporary.length, 2)
assert(sim.props.stock.visible)
at(580, -24)
assert(sim.visitors.some((a) => a.visible && a.action === 'repair'))
at(530, -5)
assert(sim.visitors.some((a) => a.visible && a.action === 'tickets'))
at(1164, -4)
assert(sim.props.supper.visible)
state.day = 2
assert(at(600, -18).events.works && !sim.props.wedding.visible)
at(1180, 6)
assert.equal(blackout.value, 1)
at(1191, 6)
assert.equal(blackout.value, 0)
for (let day = 1; day <= 14; day++) {
  state.day = day
  for (const p of [...sim.visitors].map((a) => a.p)) at(p.start + 4, p.z, p.x + 0.9)
  if (day === 7) state.size = scene.children.length
}
assert.equal(scene.children.length, state.size)
console.log('Alley routines, gestures, weather, audio cues, events and scene reuse passed')

state.day = 1
at(345, -6, 24)
assert(sim.props.market.visible && !sim.props.stock.visible)
at(610, -6, 24)
assert(!sim.props.market.visible && !sim.props.stock.visible)
at(696, -10)
const serving = sim.visitors.filter((a) => a.visible && a.p.queue)
assert(serving.length >= 2 && serving.filter((a) => a.action === 'buy').length === 1)
const waiting = serving[1],
  z = waiting.z
at(serving[0].p.end + 1, -10)
assert(waiting.z < z && waiting.action === 'buy')
at(996, 0, -7)
assert(sim.visitors.some((a) => a.visible && a.p.speed && a.action === 'travel'))
state.day = 7
at(996, 0, -7)
assert(!sim.visitors.some((a) => a.visible && a.p.speed))
at(1057, 4)
assert(sim.props.grill.visible && !sim.props.hot.visible)
at(1100, 4)
assert(sim.props.hot.visible)
at(1290, 4)
assert(!sim.props.grill.visible && !sim.props.hot.visible)
assert(!life.temporary.some((b) => b === curb.grill))
console.log('Stall turnover, lunch queue, school runs and closing passed')

// Sample routes before reactive avoidance can conceal a crossing or a sideways snap.
const trips = diary(1).filter((p) => p.speed)
const end = Math.max(...trips.map((p) => p.end))
for (let m = dismissal; m < end; m += 0.02) {
  const positions = []
  for (const p of trips) {
    if (m < p.start || m >= p.end) continue
    const age = m - p.start
    const [x, z] = schoolTrip(p, age)
    const [u, v] = schoolTrip(p, age + 0.02)
    assert(Math.hypot(x - u, z - v) <= p.speed * 0.02001, 'Jump at the school turn')
    for (const other of positions)
      assert(Math.hypot(x - other.x, z - other.z) > 0.75, p.name + ' cuts across ' + other.name)
    positions.push({ x, z, name: p.name })
  }
}
console.log('School routes keep their separation through the corner')
state.day = 2
assert(!at(600, -64, 84).events.closure)
ride.garage.push({ x: 84, z: -65, yaw: 0 })
assert(!at(600, -57, 84).events.closure)
ride.garage.pop()
assert(at(600, -57, 84).events.closure && sim.props.closure.visible)
assert(life.temporary.some((b) => b.x === 84))
assert(!at(710, -57, 84).events.closure && !life.temporary.some((b) => b.x === 84))
state.day = 3
assert(at(1164, -4).events.birthday && sim.props.birthday.visible)
state.day = 5
assert(at(1164, 4).events.successor && sim.visitors.some((a) => a.visible && a.p.name === 'Cô Hường'))
assert(at(570, -17).events.vacancy && !sim.props.works.visible)
