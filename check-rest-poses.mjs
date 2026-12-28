import assert from 'node:assert/strict'
import { Scene, PerspectiveCamera } from 'three'
import { reclining } from './reclining.js'
import { restAnchors, mattress } from './building.mjs'

globalThis.document = {
  querySelector: () => ({ replaceChildren() {} }),
  body: { classList: { add() {}, remove() {} } },
}
const scene = new Scene(),
  camera = new PerspectiveCamera()
camera.position.set(11, 4.77, 7.37)
const position = camera.position.clone(),
  rotation = camera.quaternion.clone()
const rest = reclining(scene, camera)
for (const mode of ['bed', 'hammock', 'bike']) {
  rest.begin(mode, { x: 3, z: -40, yaw: 1 }, mode)
  const root = scene.children[0]
  const [body, legs, stand] = root.children
  for (let i = 0; i < 230; i++) {
    rest.update(1 / 60)
    assert(body.position.distanceTo(legs.position) < 1e-7)
    assert([...camera.position.toArray(), ...camera.quaternion.toArray()].every(Number.isFinite))
    if (i === 120) {
      assert(body.visible && legs.visible)
      assert.equal(stand.visible, mode === 'hammock')
      if (mode === 'bed') assert(Math.abs(body.position.y - mattress.top - 0.125) < 0.005)
      if (mode === 'hammock') {
        const cloth = stand.children[0]
        assert.equal(cloth.rotation.z, body.rotation.z)
        assert(
          Math.abs(body.position.x - cloth.position.x + restAnchors.hammock.hip * Math.sin(body.rotation.z)) <
            1e-6,
        )
      }
    }
  }
  assert(!rest.active && scene.children.length === 0)
  assert(camera.position.equals(position) && camera.quaternion.equals(rotation))
}
delete globalThis.document
