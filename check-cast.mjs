import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { locals } from './routines.mjs'
import { prepareCast, modern, movingPerson, staffedPerson, trafficCrew, releaseCloseups } from './cast.js'
import { characterStyle } from './quality.js'
const shade = new T.MeshBasicMaterial()
globalThis.fetch = async (url) => new Response(readFileSync(url))
const classic = new URLSearchParams('characters=classic')
for (const mode of ['Laptop', 'Mobile', 'Balanced', 'High'])
  assert.equal(characterStyle(mode, classic), mode === 'Laptop' ? 'classic' : 'modern')
await prepareCast('Laptop', 'classic')
assert(!modern)
await prepareCast('Laptop', 'modern')
assert(modern)
function check(node, count) {
  let bodies = 0
  node.traverseVisible((m) => {
    assert(m.matrixWorld.elements.every(Number.isFinite))
    if (m.isSkinnedMesh) bodies++
  })
  assert.equal(bodies, count)
}
let poses = 0
for (const [i, p] of locals.entries()) {
  const a = { i, p, x: 1, z: -8, yaw: 0.4, phase: 0 }
  const m = movingPerson(a, shade)
  for (const action of new Set(['travel', ...p.events.map((e) => e.action)])) {
    Object.assign(a, { action, moving: action === 'travel', wet: action === 'travel', phase: ++poses })
    for (const [d, tier] of [
      [12, 'far'],
      [4, 'street'],
      [1, 'full'],
      [12, 'far'],
    ]) {
      m.display(poses, 0.2, d, { x: 1, z: 2 })
      if (m.actor.userData.level !== tier) {
        await new Promise((r) => setImmediate(r))
        m.display(poses + 0.01, 0.2, d, { x: 1, z: 2 })
      }
      check(m.actor, 1)
      assert.equal(m.actor.userData.level, tier)
      assert.equal(m.actor.position.z, a.z)
    }
  }
  m.actor.visible = false
  releaseCloseups()
}
for (const pose of ['seated', 'vendor']) {
  const vendor = staffedPerson(null, 3, pose)
  vendor.userData.select(2, 2)
  check(vendor, 1)
}
for (let variant = 0; variant < 8; variant++) {
  const group = new T.Group()
  const update = trafficCrew({ group, variant, i: variant })
  update(1, 2, true)
  check(group, [1, 4].includes(variant) ? 2 : 1)
  update(2, 2, false)
  check(group, 0)
}
console.log(poses, 'world activities across all detail tiers, staff and eight vehicle variants passed')
