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
  if (!far) return tailor(root, id, pose, seat, jackets[id % jackets.length])
  const { oval, limb } = sculpt(root, far)
  const passenger = pose === 'passenger',
    rides = pose === 'ride' || passenger,
    standing = pose === 'vendor'
  const skin = [0xb57852, 0xdca47b, 0xc78962][id % 3],
    pants = id % 2 ? 0x303039 : 0x344051
  const jacket = jackets[id % jackets.length],
    helmet = [0x159457, 0xf0e6dd, 0x243354, 0xb82726, 0x373538][id % 5]
  const z = passenger ? -0.486 : rides ? -0.112 : 0,
    y = seat + 0.088,
    forward = pose === 'ride' ? 0.085 : 0.033
  const p = (x, h, d) => new T.Vector3(x, y + h, z + d)
  oval(pants, 0, y, z, 0.164, 0.105, 0.14)
  oval(jacket, 0, y + 0.263, z + forward * 0.5, 0.191, 0.302, 0.132).rotation.x = forward * 1.85
  oval(jacket, 0, y + 0.433, z + forward, 0.214, 0.113, 0.123)
  oval(skin, 0, y + 0.55, z + forward, 0.072, 0.113, 0.073)
  const Y = y + (id % 2 ? 0.595 : 0.638),
    Z = z + forward + 0.027
  oval(skin, 0, Y, Z, 0.092, 0.125, 0.104)
  oval(dark, 0, Y + 0.038, Z - 0.037, 0.102, 0.112, 0.102)
  if (rides) {
    oval(helmet, 0, Y + 0.065, Z - 0.012, 0.125, 0.109, 0.143, 0.3)
    oval(helmet, 0, Y + 0.047, Z + 0.102, 0.117, 0.014, 0.082, 0.3)
    if (id % 3 !== 2) oval(id % 2 ? 0xdde7ed : 0x9cc5c9, 0, Y - 0.046, Z + 0.075, 0.092, 0.065, 0.063)
    if (id % 2) oval(dark, 0, Y - 0.101, Z - 0.123, 0.047, 0.114, 0.05).rotation.x = 0.4
  } else if (id % 2) oval(dark, 0, Y, Z - 0.12, 0.068, 0.071, 0.071)
  for (const s of [-1, 1]) {
    const hip = p(s * 0.099, 0, 0),
      knee = p(
        s * (rides ? 0.204 : 0.145),
        standing ? -0.39 : rides ? -0.159 : 0.025,
        standing ? 0.025 : passenger ? 0.216 : 0.34,
      )
    const footY = rides ? (passenger ? 0.34 : 0.227) : 0.055
    const ankle = new T.Vector3(
      s * (rides ? 0.197 : 0.166),
      footY,
      z + (standing ? 0.05 * s : passenger ? 0.079 : rides ? 0.213 : 0.31 + 0.043 * s),
    )
    limb(pants, hip, knee, 0.094)
    limb(pants, knee, ankle, 0.066)
    oval(dark, ankle.x, footY, ankle.z + 0.05, 0.065, 0.05, 0.132)
    const shoulder = p(s * 0.169, 0.432, forward)
    const elbow = p(s * 0.249, 0.21, passenger ? 0.046 : rides ? 0.18 : 0.084)
    const hand =
      pose === 'ride'
        ? new T.Vector3(s * 0.276, seat + 0.246, 0.361)
        : p(s * 0.16, standing ? 0.176 : passenger ? 0.135 : 0.105, standing ? 0.278 : 0.31)
    limb(jacket, shoulder, elbow, 0.071)
    limb(jacket, elbow, hand, 0.053)
    oval(skin, hand.x, hand.y, hand.z, 0.049, 0.044, 0.065)
  }
}
function packed(root, material) {
  root.userData.age = 0
  const mesh = new T.Mesh(pack(root)[0], material)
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
    if (d < 2.8 && mesh.geometry === medium) mesh.geometry = geometry(false)
    else if (d > 3.35) mesh.geometry = medium
  }
  return mesh
}
export function vehicle(id, far, material) {
  const root = new T.Group(),
    name = Object.keys(fleet)[id % 6]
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
    bike.getObjectByName('Stands').removeFromParent()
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
  person(root, id, 'ride', far, h / 1000)
  if (id === 1 || id === 4) person(root, id + 3, 'passenger', far, h / 1000 + 0.048)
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
