import assert from 'node:assert/strict'
import { Box3, BoxGeometry, Group, Mesh } from 'three'
import { Grid, walk, shape, radius } from './collision.mjs'
import { register } from './solid-geometry.mjs'
import { bikeHit, profiles, clearOf } from './bike-body.mjs'
import { motorcycle } from './fleet.js'
import { Lane, Drive } from './drive.mjs'
const close = (a, b, tol = 1e-6) => assert(Math.abs(a - b) < tol, a + ' ≠ ' + b)
const grid = new Grid()
const pillar = new Mesh(new BoxGeometry(0.3, 0.9, 0.3))
pillar.position.y = 0.45
pillar.updateMatrixWorld()
const solid = register(grid, pillar.geometry, pillar.matrixWorld)
close(solid.w * 2, 0.3)
for (const [x, z] of [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
]) {
  const p = { x, z }
  walk(grid, p, -2 * x, -2 * z)
  close(Math.hypot(p.x, p.z), 0.355)
}
for (const gap of [0.405, 0.412, 0.55]) {
  const g = new Grid()
  for (const side of [-1, 1]) g.add(side * (gap / 2 + 0.1), 0, 0.1, 1)
  const p = { x: 0, z: -2 }
  walk(g, p, 0, 4)
  assert.equal(p.z > 1, gap > 0.41)
}
for (const yaw of [0, 0.74]) {
  const parent = new Group()
  parent.rotation.y = yaw
  parent.scale.set(2, 1, 1)
  const wall = new Mesh(new BoxGeometry(0.01, 2, 10).translate(0.5, 0, 0))
  parent.add(wall)
  parent.updateMatrixWorld()
  const g = new Grid()
  register(g, wall.geometry, wall.matrixWorld)
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  for (const fps of [10, 30, 60, 144]) {
    const p = { x: 0, z: 0 }
    for (let i = 0; i < fps; i++) walk(g, p, (3 * c + s) / fps, (c - 3 * s) / fps)
    close(p.x * c - p.z * s, 0.785)
    close(p.z * c + p.x * s, 1)
  }
}
const door = shape(0, 0, 0.55, 0.035)
const room = new Grid()
room.dynamic.push(door)
assert(!room.clearAt(0.48, 0, radius))
Object.assign(door, shape(0, 0, 0.55, 0.035, Math.PI / 2))
assert(room.clearAt(0.48, 0, radius))
assert(!room.clearAt(0, 0.48, radius))
door.x = 1.1
assert(room.clearAt(0, 0, radius))
room.add(0, 0, 1, 1, 0, 1.701, 2)
room.add(0, 0, 1, 1, 0, 0, 0.19)
assert(room.clearAt(0, 0, radius))
room.add(0, 0, 1, 1, 0, 1.69, 2)
assert(!room.clearAt(0, 0, radius))
const p = { x: 0.23, z: 0 }
walk(grid, p, -0.3, 0)
close(p.x, 0.23)
walk(grid, p, 0.4, 0)
close(p.x, 0.63)
for (const [name, [rear, front]] of Object.entries(profiles)) {
  const b = new Box3().setFromObject(motorcycle(name), true)
  close(b.min.z, -rear, 0.001)
  close(b.max.z, front, 0.001)
  const parked = { x: 0, z: 0, yaw: Math.PI / 4, name }
  assert(clearOf(parked, 0.58, -0.58, radius))
  assert(!clearOf(parked, 0.32, 0.32, radius))
  let count = 0
  bikeHit(name, 0, 0, 0, 0, (x, z, r) => {
    assert(Math.abs(x) + r < 0.385)
    count++
  })
  assert.equal(count, 10)
  const lane = new Lane()
  lane.add(-0.435, 0, 0.05, 5)
  for (let z = -2; z < 2; z += 0.02)
    assert(lane.fits(0, z, 0, name, 0, (x, z, r) => clearOf({ ...parked, x: 0.73, yaw: 0 }, x, z, r)))
  assert(!lane.fits(-0.1, 0, 0, name))
}
for (const fps of [10, 30, 60, 144]) {
  const lane = new Lane()
  lane.add(0, 4, 1, 0.005)
  const b = new Drive(lane, { x: 0, z: 0, yaw: 0 })
  for (let i = 0; i < fps * 4; i++) b.advance(1 / fps, { gas: 1 })
  assert(b.blocked && b.z > 3 && b.z < 3.12)
}
console.log('Collision geometry, sliding, saved overlaps, door, all bike profiles and four frame rates passed')
