import { foodModel, serving } from './held-food.js'
import { handMesh } from './anatomy.js'
import * as T from 'three'
import { tailor } from './tailoring.js'
import { pack } from './fleet.js'
import { characterMaterial } from './portrait.js'
import { litMaterial } from './evening.js'
import { ease } from './motion.js'

const V = T.Vector3,
  up = new V(0, 1, 0)
const green = 0x176052
// Bake the portrait, clothing and tableware separately. Only the arm needs IK.
export function diner() {
  const root = new T.Group(),
    rig = { both: true },
    model = new T.Group()
  const material = litMaterial(characterMaterial())
  function bake(group) {
    group.userData.age = 0
    const m = new T.Mesh(pack(group)[0], material)
    m.castShadow = m.receiveShadow = true
    return m
  }
  tailor(model, 4, 'seated', 0.345, green, false, rig)
  const { head, shoulder, skin, sleeve: tools } = rig
  model.remove(head)
  const face = bake(head),
    body = bake(model)
  face.geometry.translate(...head.position.clone().negate().toArray())
  face.position.copy(head.position)
  root.add(face, body)
  const bones = new T.Group()
  const tube = (color, profile) => tools(bones).sleeve(color, new V(), new V(0, 0.3, 0), profile, 12)
  const upper = tube(green, [
    [-0.18, 0.01],
    [-0.07, 0.061],
    [0.15, 0.071],
    [0.62, 0.055],
    [0.91, 0.06],
    [1.13, 0.039],
    [1.15, 0.001],
  ])
  const lower = tube(green, [
    [-0.12, 0.015],
    [0, 0.052],
    [0.4, 0.05],
    [0.82, 0.037],
    [0.89, 0.041],
    [0.98, 0.033],
    [1, 0.01],
  ])
  for (const m of bones.children) litMaterial(m.material)
  root.add(bones)
  const hand = new T.Group(),
    f = tools(hand)
  const grip = new T.Group()
  handMesh(tools(grip), skin, -1, false, true)
  grip.position.set(-0.045, 0, 0.01)
  grip.rotation.z = -1.38
  hand.add(grip)
  const palm = bake(hand)
  root.add(palm)
  function prop(kind) {
    const g = new T.Group(),
      { rings, oval, cord } = tools(g)
    const white = 0xede7d3
    if (kind === 'spoon') {
      oval(0xbbbdb8, 0, 0, -0.092, 0.023, 0.005, 0.035, 0.2)
      cord(0xbdbebb, 0.005, [0, 0, -0.083], [0, 0.01, -0.036], [0, 0.028, 0.083])
      oval(0xe3bf84, 0, 0.007, -0.09, 0.018, 0.007, 0.022)
    } else {
      const coffee = kind === 'coffee'
      rings(
        coffee ? 0xb48253 : 0x84bbcc,
        [
          [0, 0.033],
          [0.006, 0.035],
          [0.123, 0.044],
          [0.131, 0.044],
          [0.132, 0.041],
          [0.122, 0.041],
        ],
        24,
      )
      oval(coffee ? 0x542814 : 0xbcdae0, 0, 0.122, 0, 0.041, 0.003, 0.041)
      for (let j = 0; j < 5; j++)
        oval(
          coffee ? 0xc59868 : 0xd5ebed,
          0.022 * Math.cos(4 * j),
          0.124,
          0.022 * Math.sin(4 * j),
          0.014,
          0.009,
          0.012,
          0.18,
        )
      cord(coffee ? 0x568955 : 0x498196, 0.0035, [0, 0.121, 0], [0, 0.189, -0.018], [0, 0.215, -0.044])
      for (let j = 0; j < 13; j++)
        oval(0xfde8cf, -0.023, 0.02 + j * 0.008, 0.028 + j * 0.0006, 0.0015, 0.003, 0.002, 0.14)
    }
    const obj = bake(g)
    root.add(obj)
    return obj
  }
  const items = { coffee: prop('coffee'), spoon: prop('spoon') }
  for (const k of ['rice', 'noodles', 'water']) {
    items[k] = foodModel(k)
    root.add(items[k])
  }
  const support = palm.clone(),
    arm = upper.clone(),
    forearm = lower.clone()
  support.scale.x = -1
  root.add(support, arm, forearm)
  const wrist = new V(),
    elbow = new V(),
    dir = new V(),
    lip = new V(),
    rest = new V()
  function bone(m, a, b) {
    dir.subVectors(b, a)
    m.scale.y = dir.length() / 0.3
    m.position.copy(a)
    m.quaternion.setFromUnitVectors(up, dir.normalize())
  }
  function pose(item, height, t, first, settled, shop) {
    const food = item === 'meal',
      prop = items[food ? 'spoon' : item]
    for (const k in items) items[k].visible = k === serving(item, shop) || items[k] === prop
    const cycle = (t + 0.21 * Math.sin(t * 0.58)) % (food ? 4.3 : 6.8)
    const lift = ease(cycle, 0.46, 1.69) * (1 - ease(cycle, 2.65, 3.97)) * settled
    const nod = 0.09 + 0.16 * lift + 0.048 * Math.cos(t * 1.5)
    face.rotation.set(nod, (1 - lift) * (0.28 * Math.sin(t * 0.83) - 0.19), 0.025 * Math.sin(t))
    body.rotation.x = 0.021 * lift + 0.007 * Math.sin(t * 1.7)
    face.position.z = head.position.z + body.rotation.x
    face.visible = !first
    lip.set(0, -0.056, 0.106).applyQuaternion(face.quaternion).add(face.position)
    const water = item === 'water'
    support.position.set(0.15, 0.475, 0.195)
    if (food) {
      const dish = items[serving(item, shop)]
      dish.position.set(0.012, height + 0.092 * lift, 0.421 - 0.096 * lift)
      support.position.copy(dish.position)
      support.position.x += 0.11
      support.position.y += 0.018
      support.position.z -= 0.039
    }
    wrist.copy(support.position).add(new V(0.061, 0, -0.03))
    dir.subVectors(wrist, rig.support)
    const reach = dir.length()
    dir.normalize()
    elbow.set(0.52, -1, -0.22)
    elbow.addScaledVector(dir, -dir.dot(elbow)).setLength(Math.sqrt(Math.max(0, 0.09 - reach * reach * 0.25)))
    elbow.add(rig.support).addScaledVector(dir, reach * 0.5)
    bone(arm, rig.support, elbow)
    bone(forearm, elbow, wrist)
    rest.set(-0.066, height, 0.385)
    if (food) {
      rest.set(-0.049, height + 0.105, 0.455)
      lip.add(new V(-0.036, -0.007, 0.081))
    } else if (water) lip.add(new V(0, -0.11, 0.171))
    else lip.add(new V(0, -0.215, 0.044))
    prop.position.lerpVectors(rest, lip, lift)
    // Clear the table in a shallow arc while preserving both contacts.
    const arc = 4 * lift * (1 - lift)
    prop.position.y += 0.038 * arc
    prop.position.x -= 0.024 * arc
    prop.rotation.x = water ? -lift : 0
    prop.rotation.y = food ? 0.43 : 0
    palm.position.copy(prop.position)
    palm.position.add(new V(0, food ? 0.016 : water ? 0.095 : 0.068, 0).applyQuaternion(prop.quaternion))
    palm.rotation.y = food ? 0.43 : 0
    palm.rotation.x = food ? -0.52 : prop.rotation.x
    wrist.set(-0.065, 0, -0.026).applyQuaternion(palm.quaternion).add(palm.position)
    // Pole vector points outward and down, with both segments close to 30 cm.
    dir.subVectors(wrist, shoulder)
    const span = dir.length()
    dir.normalize()
    elbow.set(-0.45, -1, -0.12)
    elbow.addScaledVector(dir, -dir.dot(elbow)).setLength(Math.sqrt(Math.max(0, 0.09 - span * span * 0.25)))
    elbow.add(shoulder).addScaledVector(dir, span * 0.5)
    bone(upper, shoulder, elbow)
    bone(lower, elbow, wrist)
    return cycle
  }
  return { root, pose, head: face }
}
