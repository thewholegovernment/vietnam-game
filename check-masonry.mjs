// Probe the physical wall independent of browser lighting, camera or paint.
import * as T from 'three'
import assert from 'node:assert/strict'
import { renovation } from './renovation.js'

const scene = new T.Scene()
const renderer = { shadowMap: {} }
const materials = Object.fromEntries(
  ['plaster', 'metal', 'glass', 'enamel'].map((k) => [k, new T.MeshStandardMaterial()]),
)
const update = renovation(scene, new T.Matrix4(), 2.88347, 3.66145, {
  cube: new T.BoxGeometry(),
  ...materials,
})
function at(day, time) {
  const active = update({ day, time }, renderer)
  assert.equal(scene.children.filter((c) => c.visible).length, 1)
  return (x, y) =>
    new T.Raycaster(new T.Vector3(x, y, 1), new T.Vector3(0, 0, -1)).intersectObject(active).length > 0
}
assert(!at(1, 600)(0.6, 0.51))
const low = at(2, 600)
assert(low(0.6, 0.51) && !low(-0.03, 2.12))
const high = at(2, 780)
assert(high(-0.03, 2.12) && !high(-0.67, 2.5))
for (const minute of [600, 780]) {
  const rough = at(3, minute)
  assert(rough(-0.67, 2.5) && rough(0.6, 0.51))
  assert(!rough(-0.67, 1.2) && !rough(0.6, 1.4), 'Door and window must still be open')
}
for (const day of [4, 5, 7, 21, 365]) {
  const finished = at(day, 600)
  assert(finished(-0.67, 1.2) && finished(0.6, 1.4))
}
assert.equal(scene.children.length, 6)
console.log('Masonry growth, through-openings, permanent door and glazing, and bounded stage reuse passed')
