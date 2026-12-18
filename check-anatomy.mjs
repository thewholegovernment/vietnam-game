import assert from 'node:assert/strict'
import * as T from 'three'
import { locals } from './routines.mjs'
import { localModel } from './local-model.js'
import { skeleton } from './anatomy.js'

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
