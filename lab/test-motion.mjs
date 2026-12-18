import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { actor } from './actor.js'
import { actions, retarget } from './motion.js'
globalThis.fetch = async (url) => new Response(readFileSync(url))
let tests = 0
for (const level of ['', 'street', 'far'])
  for (let i = 0; i < 6; i++) {
    const person = await actor(i, level)
    const driver = retarget(person, i)
    const g = person.mesh.geometry
    assert(g.index.array.every((j) => j < g.attributes.position.count))
    for (const action in actions) {
      for (const t of [0, 0.35, 0.83, 1.7]) {
        driver.update(action, t, t ? 0.1 : 1)
        driver.group.updateMatrixWorld(true)
        driver.group.traverseVisible((m) => assert(m.matrixWorld.elements.every(Number.isFinite), action))
      }
      tests++
    }
  }
console.log(tests, 'actor/action/LOD checks passed')
