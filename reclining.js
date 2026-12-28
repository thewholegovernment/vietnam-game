import * as T from 'three'
import { restAnchors } from './building.mjs'
import { tailor } from './tailoring.js'
import { pack } from './fleet.js'
import { ease } from './motion.js'
import { characterMaterial } from './portrait.js'
import { litMaterial } from './evening.js'

function hammock() {
  const stand = new T.Group()
  const canvas = new T.PlaneGeometry(0.85, 2.54, 12, 36)
  const p = canvas.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getY(i),
      u = z / 1.27
    p.setXYZ(i, x * (1 - 0.88 * u ** 4), 0.47 + 0.65 * u * u + 0.85 * x * x, z)
  }
  canvas.computeVertexNormals()
  const fabric = new T.Mesh(canvas, new T.MeshStandardMaterial({ color: 0x277e74, side: T.DoubleSide }))
  stand.add(fabric)
  function rail(x, y, z, w, h, d, angle = 0) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color: 0x83472a }))
    m.position.set(x, y, z)
    m.rotation.x = angle
    stand.add(m)
  }
  rail(0, 0.07, 0, 0.07, 0.07, 2)
  for (const side of [-1, 1]) {
    rail(0, 0.055, side * 0.91, 0.94, 0.09, 0.08)
    rail(0, 0.61, side * 1.11, 0.06, 1.23, 0.06, side * 0.3)
    for (let i = -1; i <= 1; i++) {
      const rope = new T.Mesh(
        new T.CylinderGeometry(0.008, 0.008, 0.3),
        new T.MeshStandardMaterial({ color: 0xf9d18b }),
      )
      rope.position.set(i * 0.077, 1.02, side * 1.14)
      rope.rotation.x = side * 0.85
      rope.rotation.z = i * 0.52
      stand.add(rope)
    }
  }
  return { stand, fabric }
}
export function reclining(scene, camera) {
  const root = new T.Group(),
    start = new T.Vector3(),
    rotation = new T.Quaternion()
  let body, legs, bedroll, time, kind, base
  const target = new T.Vector3(),
    eye = new T.Vector3()
  const bar = document.querySelector('#breakBar')
  function begin(mode, bike, label) {
    if (!body) {
      const model = new T.Group()
      model.userData.age = 0
      model.userData.resting = []
      tailor(model, 4, 'vendor', 0.79, 0x176052)
      const lower = new T.Group()
      lower.userData.age = 0
      lower.add(...model.userData.resting)
      body = new T.Mesh(pack(model)[0], litMaterial(characterMaterial()))
      body.geometry.translate(0, -0.875, 0)
      body.castShadow = true
      legs = new T.Mesh(pack(lower)[0], body.material)
      legs.geometry.translate(0, -0.875, 0)
      root.add(body, legs)
      bedroll = hammock()
      root.add(bedroll.stand)
    }
    kind = mode
    time = 0
    start.copy(camera.position)
    rotation.copy(camera.quaternion)
    bedroll.stand.visible = kind === 'hammock'
    if (kind === 'bike') {
      root.position.set(bike.x, bike.y || 0, bike.z)
      root.rotation.y = bike.yaw
      base = 0.92
    } else {
      const anchor = restAnchors[kind]
      root.position.set(anchor.x, anchor.y, anchor.z)
      root.rotation.y = anchor.yaw
      base = anchor.hip
    }
    root.name = 'Nghỉ · ' + kind
    scene.add(root)
    root.updateMatrixWorld(true)
    target.set(0, base + 0.09, 0).applyMatrix4(root.matrixWorld)
    const side =
      kind === 'bike'
        ? Math.sign(
            start
              .clone()
              .sub(root.position)
              .dot(new T.Vector3(1, 0, 0).applyQuaternion(root.quaternion)),
          ) || 1
        : -1
    eye.set(side * 1.46, base + 1.17, -0.24).applyMatrix4(root.matrixWorld)
    document.body.classList.add('dining')
    bar.textContent = label
    update(0)
  }
  function update(dt) {
    time += dt
    const blend = ease(time, 0, 0.66) * (1 - ease(time, 3.1, 3.83))
    const settle = ease(time, 0.31, 1.53) * (1 - ease(time, 2.85, 3.77))
    body.visible = blend > 0.26
    const sway = kind === 'hammock' ? Math.sin(time * 2.62) * 0.057 * settle : 0
    // Rotate fabric and hips about the same suspension axis at 1.12 m.
    const pivot = 1.12
    const breath = 0.003 * Math.sin(time * 2.14) * settle
    body.position.set(
      (base - pivot) * Math.sin(sway),
      base + (pivot - base) * (1 - Math.cos(sway)) + breath,
      kind === 'bike' ? -0.14 : 0,
    )
    body.rotation.set(-0.64 - settle * (kind === 'hammock' ? 0.61 : 0.84), 0, -sway)
    legs.position.copy(body.position)
    legs.visible = body.visible
    legs.rotation.set(kind === 'hammock' ? -1.87 : kind === 'bike' ? -1.79 : -1.55, 0, -sway)
    bedroll.fabric.position.set(-pivot * Math.sin(sway), pivot * (1 - Math.cos(sway)), 0)
    bedroll.fabric.rotation.z = -sway
    root.updateMatrixWorld(true)
    camera.position.lerpVectors(start, eye, blend)
    camera.lookAt(target)
    camera.quaternion.slerp(rotation, 1 - blend)
    if (time >= 3.83) {
      camera.position.copy(start)
      camera.quaternion.copy(rotation)
      root.removeFromParent()
      kind = null
      document.body.classList.remove('dining')
      bar.replaceChildren()
    }
  }
  return {
    begin,
    update,
    get active() {
      return !!kind
    },
    get position() {
      return root.position
    },
  }
}
