import assert from 'node:assert/strict'
import * as T from 'three'
import { catalog } from './catalog.mjs'
import { purchase, vehicleProfile, available } from './ownership.mjs'
import { assignOwners, unlocked } from './bike-keys.mjs'
import { save, load } from './save.mjs'
import { fresh } from './day.mjs'
import { plateText } from './plate.js'
import { lampAnchors } from './dream.js'
import { motorcycle } from './fleet.js'
import { companion } from './companion.js'
import { Assets } from './assets.js'

const expected = {
  Dream: 0,
  Wave: 5,
  Future: 7,
  Exciter: 10,
  AirBlade: 13,
  SHMode: 14,
  SH160: 20,
  SH350: 30,
  Vision: 0,
}
const pose = { x: 1, z: -47, y: 0.12, yaw: 1.57 }
const player = { ...pose, z: -56 }
const b = { id: 2, name: 'Dream', ...pose, ...vehicleProfile() }
const display = { isDealershipDisplay: true, hasKey: true, fuel: 2 }
const ride = {
  garage: [b],
  park() {},
  prepareVehicle(next) {
    const commit = () => Object.assign(b, next)
    commit.cancel = () => {}
    return commit
  },
}
assert.deepEqual(assignOwners([b, display], [], []), [])
assert.equal(available(b), false)
assert.equal(unlocked(display), false)
assert.equal(plateText(2), '59-G3 96669')
for (let i = 0; i < 120; i++) if (i !== 2) assert.notEqual(plateText(i), plateText(2))
let data = JSON.stringify({ ...fresh(), cash: 42 })
globalThis.localStorage = { getItem: () => data, setItem: (k, v) => (data = v) }
const s = load(ride)
assert.equal(s.cash, 42)
assert.deepEqual(s.vehicle, vehicleProfile())
for (const [id, millions] of Object.entries(expected)) {
  const m = catalog[id]
  assert.equal(m.price, 1e6 * millions)
  const root = motorcycle(id)
  const steering = root.getObjectByName('Steering')
  const { head, tail } = lampAnchors(id, steering, root, root.userData)
  const fixed = ['AirBlade', 'SH160', 'SH350'].includes(id)
  assert.equal(head.length, fixed ? 2 : 1)
  for (const angle of [-0.43, 0.43, -0.07, 0.07]) {
    root.rotation.y = 0.83
    steering.rotation.y = angle
    root.updateMatrixWorld(true)
    for (const anchor of [...head, tail]) {
      const dir = new T.Vector3(0, 0, 1).transformDirection(anchor.matrixWorld)
      assert(Math.abs(Math.atan2(dir.x, dir.z) - 0.83 - (anchor === tail || fixed ? 0 : angle)) < 1e-6, id)
    }
  }
  if (!millions) continue
  const buy = (persist = save) => purchase(s, ride, player, id, 1, pose, persist)
  s.cash = m.price - 1
  assert.equal(buy(), 'funds')
  s.cash = m.price + 1
  const before = JSON.stringify([s, b])
  assert.equal(
    buy(() => false),
    'storage',
  )
  assert.equal(JSON.stringify([s, b]), before)
  assert.equal(buy(), 'ok')
  assert.equal(buy(), 'owned')
  assert.equal(s.cash, 1)
  assert.equal(b.registration, '59-G3 96669')
  assert.equal(load(ride).vehicle.modelId, id)
  assert.equal(b.colorId, 1)
  assert.equal(b.z, pose.z)
}
assert.equal(s.purchases.length, 7)
for (const cat of [true, false]) {
  const animal = companion(cat, 0x443322, new T.MeshBasicMaterial())
  const cache = new Assets()
  let n = 0
  const src = {
    id: 'pet',
    build() {
      n++
      return animal.root
    },
  }
  const [a, c] = await Promise.all([cache.acquire(src), cache.acquire(src)])
  assert.equal(n, 1)
  assert.notEqual(a.root.getObjectByName('Neck'), c.root.getObjectByName('Neck'))
  assert.notEqual(a.mixer, c.mixer)
  for (let i = 0; i < 120; i++) {
    animal.animate(i / 60, 1 / 60, i > 60 ? 1 : 0, i > 60 ? 0 : 1, 0.006)
    animal.root.updateMatrixWorld(true)
    const mesh = animal.body.children[0]
    mesh.computeBoundingBox()
    assert(Number.isFinite(mesh.boundingBox.min.y))
    assert(Math.abs(mesh.boundingBox.min.y + animal.body.position.y) < 0.025)
  }
  a.release()
  c.release()
  assert.equal(cache.cache.size, 0)
}
console.log(
  'Nine lamp assemblies, pricing, ownership, atomic save, migration, skinned pets and instance cache passed',
)
