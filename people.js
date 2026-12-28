import { trafficNames } from './bike-body.mjs'
import { distantMesh } from './street-lod.js'
import { tailor } from './tailoring.js'
import * as T from 'three'
import { fleet, motorcycle, pack } from './fleet.js'

// All figures face local +Z. Model limbs between joints, then bake the
// poses and surface attributes together with the vehicle for submission.
const dark = 0x201d20
function sculpt(root, far) {
  const sphere = new T.SphereGeometry(1, far ? 5 : 12, far ? 4 : 8)
  function oval(color, x, y, z, w, h, d, roughness = 0.81) {
    const mesh = new T.Mesh(sphere.clone(), new T.MeshStandardMaterial({ color, roughness }))
    mesh.position.set(x, y, z)
    mesh.scale.set(w, h, d)
    root.add(mesh)
    return mesh
  }
  function limb(color, a, b, r) {
    const v = new T.Vector3().subVectors(b, a)
    const m = oval(color, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, r, v.length() / 2 + r * 0.57, r)
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())
  }
  return { oval, limb }
}
const jackets = [0x147852, 0x8687aa, 0x385577, 0xeadcc2, 0x973337, 0x365858, 0xce6633, 0xead6cb]
function person(root, id, pose, far, seat) {
  return tailor(root, id, pose, seat, jackets[id % jackets.length], far)
}
const glass = new T.MeshStandardMaterial({
  vertexColors: true,
  transparent: true,
  opacity: 0.34,
  roughness: 0.19,
  depthWrite: false,
  side: T.DoubleSide,
})
glass.forceSinglePass = true
function packed(root, material) {
  root.userData.age = 0
  const [solid, clear] = pack(root)
  const mesh = new T.Mesh(solid, material)
  if (root.userData.visor && clear) {
    const shield = new T.Mesh(clear, glass)
    shield.name = 'visor'
    mesh.add(shield)
  }
  mesh.receiveShadow = true
  Object.assign(mesh.userData, root.userData)
  return mesh
}
// Reuse the same packed pose across repeated shopkeepers. Only allocate
// the portrait when approached. The shader animates each instance by location.
const poses = new Map()
export function resident(id, pose, material) {
  function geometry(low) {
    const key = id + ':' + pose + ':' + low
    if (poses.has(key)) return poses.get(key)
    const root = new T.Group()
    tailor(root, id, pose, pose === 'vendor' ? 0.79 : 0.345, jackets[id % jackets.length], low)
    const g = packed(root, material).geometry
    const hip = new Float32Array(g.attributes.position.count).fill(pose === 'vendor' ? 0.875 : 0.43)
    g.setAttribute('residentHip', new T.BufferAttribute(hip, 1))
    Object.assign(g.userData, root.userData)
    poses.set(key, g)
    return g
  }
  const medium = geometry(true)
  const mesh = new T.Mesh(medium, material)
  mesh.receiveShadow = mesh.castShadow = true
  Object.assign(mesh.userData, medium.userData)
  mesh.userData.select = (d) => {
    if (d > 12) mesh.geometry = distantMesh(medium, 0.035)
    else if (d < 2.8) mesh.geometry = geometry(false)
    else if (d > 3.35) mesh.geometry = medium
  }
  return mesh
}
export function vehicle(id, far, material, empty = false) {
  const root = new T.Group(),
    name = trafficNames[id % 6]
  const [base, h, , , colors] = fleet[name],
    variant = id % 3
  const { oval, limb } = sculpt(root, far)
  const wheels = []
  if (far) {
    for (const s of [-1, 1]) oval(dark, 0, 0.286, (s * base) / 2000, 0.062, 0.287, 0.287)
    oval(colors[variant], 0, 0.545, -0.253, 0.192, 0.214, 0.603, 0.38)
    oval(colors[variant], 0, 0.697, 0.452, 0.194, 0.374, 0.132, 0.38).rotation.x = -0.36
    oval(dark, 0, 0.747, -0.312, 0.167, 0.078, 0.391)
    oval(0xeeeecc, 0, 0.957, 0.433, 0.122, 0.061, 0.077)
  } else {
    const bike = motorcycle(name, { variant, low: true })
    const stand = bike.getObjectByName('Stands')
    if (empty) {
      bike.updateMatrixWorld(true)
      const support = packed(stand, material)
      support.name = 'stand'
      wheels.push(support)
    }
    stand.removeFromParent()
    bike.updateMatrixWorld(true)
    const rolling = new T.Group()
    for (const key of ['Front wheel', 'Rear wheel']) {
      const wheel = bike.getObjectByName(key),
        pivot = wheel.getWorldPosition(new T.Vector3())
      rolling.attach(wheel)
      wheel.position.set(0, 0, 0)
      const mesh = packed(wheel, material)
      mesh.position.copy(pivot)
      wheels.push(mesh)
    }
    root.add(bike)
  }
  if (!empty) person(root, id, 'ride', far, h / 1000)
  if (!empty && (id === 1 || id === 4)) person(root, id + 3, 'passenger', far, h / 1000 + 0.048)
  if (id === 0 || id === 6) {
    const box = new T.Mesh(
      new T.BoxGeometry(0.44, 0.398, 0.39),
      new T.MeshStandardMaterial({ color: jackets[id] }),
    )
    box.position.set(0, 1.05, -0.522)
    root.add(box)
    oval(0xd9dfb7, 0, 1.145, -0.522, 0.29, 0.026, 0.249)
  } else if (id === 2 || id === 5) {
    oval(0xe6dcb0, -0.316, 0.749, 0.333, 0.116, 0.167, 0.112)
    for (const s of [-1, 1])
      limb(0xe6dcb0, new T.Vector3(-0.29, 1, 0.36), new T.Vector3(-0.315, 0.854, 0.337 + s * 0.057), 0.01)
  }
  const model = packed(root, material)
  if (wheels.length) model.add(...wheels)
  return model
}

// Request each variant once. Retain the moving low-detail bike until the
// replacement is ready, then swap the chassis and rider in the same frame.
export function trafficModels(material) {
  const models = new Map(),
    pending = new Set()
  let worker,
    idle,
    fallback = typeof Worker === 'undefined'
  function stop() {
    worker?.terminate()
    worker = null
    pending.clear()
  }
  function fail() {
    stop()
    fallback = true
  }
  function receive({ data: { key, parts } }) {
    const meshes = parts.map((part) => {
      const geometry = new T.BufferGeometry()
      geometry.setIndex(new T.BufferAttribute(part.index, 1))
      for (const [name, data] of Object.entries(part.attributes))
        geometry.setAttribute(name, new T.BufferAttribute(data, 3))
      const mesh = new T.Mesh(geometry, part.name === 'visor' ? glass : material)
      mesh.receiveShadow = part.name !== 'visor'
      mesh.position.fromArray(part.position)
      mesh.name = part.name
      return mesh
    })
    const body = meshes.shift()
    if (meshes.length) body.add(...meshes)
    models.set(key, body)
    pending.delete(key)
    if (!pending.size) idle = setTimeout(stop, 6000)
  }
  return (id, empty) => {
    const key = id + (empty ? 8 : 0)
    if (models.has(key)) return models.get(key).clone()
    if (pending.has(key)) return null
    if (!fallback) {
      try {
        clearTimeout(idle)
        if (!worker) {
          worker = new Worker(new URL('./rider-worker.js', import.meta.url), { type: 'module' })
          worker.onmessage = receive
          worker.onerror = fail
          worker.onmessageerror = fail
        }
        pending.add(key)
        worker.postMessage(key)
        return null
      } catch {
        fail()
      }
    }
    const body = vehicle(id, false, material, empty)
    models.set(key, body)
    return body.clone()
  }
}
