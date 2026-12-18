import * as T from 'three'
import assert from 'node:assert/strict'
import { alleyLife } from './alley-life.js'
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
assert.equal(life.temporary.length, 1)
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
for (let day = 1; day <= 7; day++) {
  state.day = day
  for (const p of [...sim.visitors].map((a) => a.p)) at(p.start + 4, p.z, p.x + 0.9)
  if (day === 4) state.size = scene.children.length
}
assert.equal(scene.children.length, state.size)
console.log('Alley routines, gestures, weather, audio cues, events and scene reuse passed')
