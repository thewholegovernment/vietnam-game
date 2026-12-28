import assert from 'node:assert/strict'
import * as T from 'three'
import { locals } from './routines.mjs'
import { localModel } from './local-model.js'
import { footLift, footTravel, skeleton } from './anatomy.js'

// Each support foot stays down, even across the phase wrap. The
// swinging ankle must settle without a velocity jump at contact.
for (let i = 0; i <= 120; i++) {
  const phase = (i * Math.PI) / 60
  const step = Math.cos(phase)
  assert.equal(footLift(step) * footLift(-step), 0)
  assert(Math.abs(footTravel(Math.sin(phase)) + footTravel(Math.sin(phase + Math.PI))) < 1e-12)
}
assert.equal(footLift(1), 1)
assert.equal(footTravel(1), 1)
assert(footLift(0.001) < 0.00001)

// Exercise every reachable costume/prop combination, including both LODs.
// A corrupt accessory can otherwise invalidate the complete actor's bounds.
const shade = new T.MeshBasicMaterial()
const seen = new Set()
const rig = skeleton()
let activities = 0
for (const [i, p] of locals.entries()) {
  const a = { i, p, x: 0, z: 0, yaw: 0, phase: 0 }
  const model = localModel(a, shade)
  const actions = new Set(['travel', ...p.events.map((e) => e.action)])
  if (i === 7) actions.add('cover')
  for (const action of actions) {
    Object.assign(a, { action, moving: action === 'travel', wet: action === 'travel', phase: activities++ })
    for (const d of [2, 14]) {
      model.display(activities, 0.2, d, { x: 1, z: 2 })
      model.actor.traverseVisible((m) => {
        if (!m.isMesh) return
        assert(m.matrixWorld.elements.every(Number.isFinite))
        const g = m.geometry
        if (seen.has(g)) return
        seen.add(g)
        for (const attr of Object.values(g.attributes)) {
          assert.equal(attr.count, g.attributes.position.count)
          assert(attr.array.every(Number.isFinite), p.name + ' ' + action)
        }
        if (!g.userData.bind) return
        assert.equal(g.userData.bind.length, 2)
        for (const sit of [0, 0.5, 1]) {
          rig.pose(
            g.userData.bind,
            new T.Vector3(-0.12, 1, 0.25),
            new T.Vector3(0.12, 0.72, 0.35),
            0.3,
            1 - sit,
            sit,
            0,
            0.04,
            0,
          )
          for (const transform of rig.palette) assert(transform.elements.every(Number.isFinite))
        }
      })
    }
  }
}
console.log('Verified', activities, 'scheduled poses and', seen.size, 'unique meshes')

// Verify both tips and the mouthful follow the same blended wrist.
const diner = { i: 6, p: locals[6], x: 0, z: 0, yaw: 0, phase: 0, action: 'eat' }
const meal = localModel(diner, shade)
let open = 0,
  closed = 1,
  high = 0,
  low = 1
for (let i = 0; i < 300; i++) {
  meal.display(i / 60, 1 / 60, 2)
  const { sticks, upperStick, mouthful } = meal.parts
  const tip = new T.Vector3(0, 0.157, 0).applyQuaternion(sticks.quaternion).add(sticks.position)
  const other = new T.Vector3(0, 0.157, 0).applyQuaternion(upperStick.quaternion).add(upperStick.position)
  open = Math.max(open, tip.distanceTo(other))
  closed = Math.min(closed, tip.distanceTo(other))
  if (mouthful?.visible) assert(mouthful.position.distanceTo(tip) < 1e-5)
  high = Math.max(high, tip.y)
  low = Math.min(low, tip.y)
}
assert(open > 0.02 && closed < 0.005 && high - low > 0.25)
Object.assign(diner, { action: 'work', place: 'eastCafe' })
meal.display(6, 1, 2)
assert.equal(meal.parts.teaTray.rotation.z, 0)
assert(meal.parts.teaTray.visible && !meal.parts.sticks.visible)
