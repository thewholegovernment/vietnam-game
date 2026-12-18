import assert from 'node:assert/strict'
import * as T from 'three'
import { locals } from './routines.mjs'
import { walkers, errand } from './road-users.mjs'
import { look, looks, staticLook } from './wardrobe.mjs'
import { localModel } from './local-model.js'
import { vehicle } from './people.js'

const shade = new T.MeshBasicMaterial()
for (const [i, p] of locals.entries()) {
  for (const { action, place } of p.events) {
    const name = look({ i, p, action, place })
    assert(looks[name], p.name + ' ' + place + ' ' + action)
    assert.equal(name, look({ i, p, action, place, wet: true }), 'rain layers must preserve the base look')
  }
}
for (const a of walkers()) assert(looks[look(a)])
for (let i = 0; i < 8; i++) {
  for (const pose of ['ride', 'passenger', 'vendor', 'seated']) assert(looks[staticLook(i, pose)])
  if (errand(i)) {
    const a = { i: 30 + i, p: { bike: i }, ownChassis: true }
    assert.equal(look({ ...a, action: 'travel' }), staticLook(i, 'ride'))
    assert(looks[look({ ...a, action: 'buy' })])
  }
  for (const low of [true, false]) {
    const bike = vehicle(i, low, shade)
    const glass = bike.getObjectByName('visor')
    assert.equal(!!glass, !low && [1, 3, 5].includes(i))
    bike.traverse((m) => {
      if (m.geometry) assert(m.geometry.attributes.position.array.every(Number.isFinite))
    })
  }
}
const a = { i: 0, p: locals[0], place: 'h', action: 'sweep', x: 0, z: 0, yaw: 0, phase: 0 }
const { actor, display } = localModel(a, shade)
function outfit(action) {
  a.action = action
  display(4, 1, 1, { x: 0, z: 3 })
  return actor.children[0].geometry
}
const bare = outfit('sweep'),
  rolled = outfit('fan')
assert(rolled.attributes.joint.array.includes(4))
assert(!bare.attributes.joint.array.includes(4))
assert.notEqual(rolled, outfit('buy'))
assert.equal(bare, outfit('sweep'))
assert.equal(rolled, outfit('chess'))
assert.equal(look({ i: 2, action: 'work' }), 'office')
assert.equal(look({ i: 2, action: 'laundry', place: 'h' }), 'home')
console.log('Wardrobe assignments, changes, rolling garment, visor LODs and cached meshes passed')
