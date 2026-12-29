import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { cm, convert } from './data.mjs'
import { makeWorld } from '../worlds.mjs'
import { catalog } from '../catalog.mjs'
import { fresh } from '../day.mjs'
import { offer, locations } from '../missions.mjs'
const json = (path) => JSON.parse(readFileSync(path))
const source = json('Migration/legacy.json'),
  scene = json('Migration/scene.json')
assert.equal(source.registration, '59-G3 96669')
assert.deepEqual(source.catalog, JSON.parse(JSON.stringify(catalog)))
assert.deepEqual(source.first, JSON.parse(JSON.stringify(offer(fresh(), locations([])))))
assert.equal(source.customers[source.first.c].person, 'Thảo')
assert.equal(source.first.price, 14000)
assert.equal(source.first.window, 11)
assert.match(source.dialogue.mystery.vi, /47\/0/)
const w = makeWorld('Khải')
w.state.inside = true
w.state.player = { x: 10.93, z: 7.37, yaw: Math.PI / 2 }
const copy = structuredClone(w)
const result = convert(w)
assert.deepEqual(result.player, { X: -737, Y: 1093, Z: 324, Yaw: -90 })
assert.deepEqual(result.legacy, copy)
assert.equal(result.bike.registration, source.registration)
assert.equal(result.bike.modelId, 'Dream')
assert.throws(() => convert({ ...w, version: 7 }))
assert.throws(() => convert({ ...w, state: { ...w.state, cash: NaN } }))
assert.throws(() => convert({ ...w, state: { ...w.state, vehicle: { modelId: 'X' } } }))
const pose = cm(scene.garage.find((b) => b.id === 2).pose, true)
assert.ok(Math.abs(pose.X + 753.872) < 0.1 && Math.abs(pose.Y + 172.589) < 0.1)
const parts = [
  'Room',
  'Street',
  'Door',
  'Cafe',
  'Thao',
  ...Object.keys(catalog).flatMap((k) => [k + 'Front', k + 'Body']),
]
// Segment along +Y through the centre of each entrance, intersect triangles in XZ projection.
function hits(a, x, z, min, max) {
  for (let i = 0; i < a.length; i += 27) {
    const dx = x - a[i],
      dz = z - a[i + 2],
      ux = a[i + 9] - a[i],
      uz = a[i + 11] - a[i + 2],
      vx = a[i + 18] - a[i],
      vz = a[i + 20] - a[i + 2]
    const d = ux * vz - uz * vx
    if (Math.abs(d) < 1e-8) continue
    const u = (dx * vz - dz * vx) / d,
      v = (ux * dz - uz * dx) / d
    if (u < 0 || v < 0 || u + v > 1) continue
    const y = a[i + 1] * (1 - u - v) + a[i + 10] * u + a[i + 19] * v
    if (y >= min && y <= max) return true
  }
  return false
}
for (const part of parts) {
  const f = readFileSync('Unreal/Hem47/Content/Migration/' + part + '.h47')
  assert.equal(f.length, scene.stats[part] * 108)
  const a = new Float32Array(f.buffer, f.byteOffset, f.byteLength / 4)
  assert.ok(a.every(Number.isFinite))
  if (part.endsWith('Body'))
    assert.ok(
      a.some((n, i) => i % 9 === 6 && n < 0),
      part,
    )
  if (part === 'Door') {
    assert.ok(hits(a, -737, 460, 860, 1093))
    assert.ok(!hits(a, -737 + 110, 460, 860, 1093))
  }
  if (part === 'Room' || part === 'Street') {
    for (let x = -757; x <= -717; x += 10) {
      assert.ok(!hits(a, x, 460, 860, 1093))
      assert.ok(!hits(a, x, 150, 0, 336))
    }
  }
}
console.log('Migration data + doorway rays OK', parts.length, pose)
