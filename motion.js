import { foodModel, serving } from './held-food.js'
import { pack } from './fleet.js'
import { handMesh, footwear, footLift, footTravel } from './anatomy.js'
import { tools } from './tailoring.js'
import * as T from 'three'
import { sound } from './feedback.js'
export function ease(t, lo = 0, hi = 1) {
  const x = Math.min(1, Math.max(0, (t - lo) / (hi - lo)))
  return x * x * (3 - 2 * x)
}
export function clip(duration, sample, cues = []) {
  let t = 0
  return (dt) => {
    const next = Math.min(1, t + dt / duration)
    for (const [at, key] of cues) if (t < at && next >= at) sound(key)
    sample(next)
    t = next
    return t === 1
  }
}
export const gesture = { kind: '', amount: 0, phase: 0 }
let current
export function interact(kind, shop) {
  if (
    ![
      'door',
      'pickup',
      'handoff',
      'rest',
      'next',
      'drink',
      'coffee',
      'water',
      'rice',
      'meal',
      'bread',
    ].includes(kind)
  )
    return
  document.querySelector('#eyes').style.opacity = 0
  const sleep = kind === 'next'
  gesture.serving = serving(kind, shop)
  gesture.kind = kind
  gesture.phase = gesture.amount = 0
  current = clip(
    sleep
      ? 1.18
      : kind === 'door'
        ? 0.52
        : ['water', 'drink', 'meal', 'rice', 'bread', 'coffee'].includes(kind)
          ? 1.8
          : 0.81,
    (t) => {
      gesture.phase = t
      gesture.amount = ease(t, 0, 0.43) * (1 - ease(t, 0.61, 1))
      document.querySelector('#eyes').style.opacity = sleep ? gesture.amount : 0
    },
    [
      [0.12, 'cloth'],
      [0.48, kind === 'door' ? 'click' : 'cloth'],
    ],
  )
}
export function updateGesture(dt) {
  if (!current) return false
  if (current(dt)) {
    current = null
    gesture.kind = ''
  }
  return true
}

// One instanced mesh for the visible first-person silhouette. Local -Z faces forward.
export function embodiment(scene, camera) {
  // Non-circular cloth sections taper toward cuffs. Preserve a little
  // extra length at the overlap for a flexed knee or elbow.
  const profile = [
    [-1, 0.08],
    [-0.94, 0.61],
    [-0.76, 0.88],
    [-0.42, 1],
    [0.05, 0.96],
    [0.43, 0.86],
    [0.65, 0.79],
    [0.74, 0.84],
    [0.81, 0.75],
    [0.96, 0.63],
    [1, 0.1],
  ]
  const vertices = [],
    triangles = []
  for (const [j, [height, r]] of profile.entries())
    for (let i = 0; i < 12; i++) {
      const t = (i * Math.PI) / 6,
        k = j * 12 + i,
        l = j * 12 + ((i + 1) % 12)
      vertices.push(r * Math.sin(t), height, r * Math.cos(t) + 0.1 * Math.sin(height * 3))
      if (j) triangles.push(k - 12, l - 12, k, k, l - 12, l)
    }
  const section = new T.BufferGeometry()
  section.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  section.setIndex(triangles)
  section.computeVertexNormals()
  const mesh = new T.InstancedMesh(section, new T.MeshStandardMaterial({ roughness: 0.84 }), 36)
  scene.add(mesh)
  mesh.frustumCulled = false
  const obj = new T.Object3D(),
    axis = new T.Vector3(0, 1, 0),
    dir = new T.Vector3(),
    color = new T.Color()
  const denim = 0x293443,
    skin = 0xbd805d,
    jacket = 0x205647
  const wrist = new T.Vector3(),
    shoulder = new T.Vector3(),
    elbow = new T.Vector3(),
    bend = new T.Vector3()
  // Solve a bent sleeve from the fixed shoulder to the actual steering joint.
  function sleeve(side, node) {
    wrist
      .set(0, 0, 0)
      .applyMatrix4(node.matrixWorld)
      .sub(camera.position)
      .applyAxisAngle(axis, -mesh.rotation.y)
    shoulder.set(side * 0.192, -0.252, 0.032)
    dir.subVectors(wrist, shoulder)
    const span = dir.length()
    dir.normalize()
    bend.set(side * 0.54, -1, 0)
    bend.addScaledVector(dir, -bend.dot(dir)).normalize()
    elbow
      .lerpVectors(shoulder, wrist, 0.49)
      .addScaledVector(bend, Math.sqrt(Math.max(0.001, 0.355 ** 2 - span ** 2 * 0.25)))
    limb(jacket, shoulder.x, shoulder.y, shoulder.z, elbow.x, elbow.y, elbow.z, 0.071)
    limb(jacket, elbow.x, elbow.y, elbow.z, wrist.x, wrist.y, wrist.z, 0.059)
    bend.lerpVectors(elbow, wrist, 0.84)
    limb(0x143d36, bend.x, bend.y, bend.z, wrist.x, wrist.y, wrist.z, 0.048)
  }
  // Keep articulated endpoints in the same local frame as the IK chains.
  const tips = [-1, 1].map((side) => {
    function bake(build) {
      const root = new T.Group()
      root.userData.age = 0
      build(tools(root))
      const part = new T.Mesh(
        pack(root)[0],
        new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 }),
      )
      mesh.add(part)
      return part
    }
    const foot = bake((tool) => footwear(tool, skin, -side, 3, false))
    foot.rotation.y = Math.PI - 0.09 * side
    const hand = bake((tool) => handMesh(tool, skin, -side, false))
    return { foot, hand }
  })
  let count
  function limb(c, x, y, z, X, Y, Z, r, w = r) {
    obj.position.set((x + X) / 2, (y + Y) / 2, (z + Z) / 2)
    dir.set(X - x, Y - y, Z - z)
    obj.scale.set(r, dir.length() * 0.5 + r * 0.54, w)
    obj.quaternion.setFromUnitVectors(axis, dir.normalize())
    obj.updateMatrix()
    mesh.setMatrixAt(count, obj.matrix)
    mesh.setColorAt(count++, color.setHex(c))
  }
  const props = new Map()
  function held(key, x, y, z, tilt = 0) {
    if (!props.has(key)) {
      const model = foodModel(key)
      mesh.add(model)
      props.set(key, model)
    }
    const model = props.get(key)
    model.visible = true
    model.position.set(x, y, z)
    model.rotation.set(tilt, 0, key === 'bread' ? -0.31 : 0)
  }
  return (ride, phase, gait, hidden) => {
    for (const m of props.values()) m.visible = false
    if (hidden) {
      mesh.visible = false
      return
    }
    const d = ride.drive,
      seated = ride.mounted,
      p = seated ? (d.seating ?? 1) : 0
    const a = gesture.amount,
      kind = gesture.kind,
      sit = kind === 'rest' || kind === 'next' ? a : 0
    mesh.visible = camera.rotation.x < -0.44 || a > 0 || seated
    if (!mesh.visible) return
    count = 0
    mesh.position.copy(camera.position)
    mesh.rotation.y = seated ? d.yaw - Math.PI : camera.rotation.y
    const drop = 0.39 * sit
    for (const side of [-1, 1]) {
      const stride = footTravel(Math.sin(phase)) * side * gait
      const lift = footLift(Math.cos(phase) * side) * gait
      const swing = side === d.swingSide ? Math.sin(Math.PI * p) : 0
      const down = seated ? p * p * d.support : 0
      const paddle = down * Math.min(1, Math.max(0, -d.speed * 1.6))
      const step = d.steps + (side === 1 ? Math.PI : 0)
      const knee = side * (0.118 + p * 0.078 + 0.06 * down + swing * 0.18)
      const ky =
        -1.04 + 0.21 * p - 0.12 * down + 0.31 * swing + 0.051 * lift + 0.028 * stride ** 2 + 0.07 * sit
      const kz = -0.104 - 0.39 * p - 0.14 * stride - 0.078 * lift - 0.31 * sit + 0.25 * swing
      const fx = knee + (0.012 + 0.06 * down) * side,
        fy =
          -1.42 +
          0.265 * p +
          down * (1.231 + d.ground - camera.position.y) +
          paddle * 0.08 * Math.max(0, Math.cos(step)) +
          0.69 * swing +
          0.095 * lift +
          drop
      const fz =
        0.21 * down +
        0.14 * paddle * Math.sin(step) -
        0.085 -
        0.34 * p -
        0.26 * stride +
        0.43 * swing -
        0.26 * sit
      limb(denim, side * 0.098, -0.61, -0.028, knee, ky, kz, 0.09, 0.1)
      limb(denim, knee, ky, kz, fx, fy, fz, 0.068)
      const { foot, hand } = tips[side === 1 ? 1 : 0]
      foot.rotation.x = -0.19 * lift + 0.075 * stride
      foot.position.set(fx, fy + 0.011, fz)
      hand.visible = false
      if (seated && ride.wrists[side === 1 ? 0 : 1].parent.visible) {
        sleeve(side, ride.wrists[side === 1 ? 0 : 1])
      } else {
        const bowl = kind === 'meal' || kind === 'rice'
        const support = side === -1 && bowl
        const reach = (side === 1 || support) && !sit ? a : 0
        const sip = ['drink', 'coffee', 'water', 'rice', 'meal', 'bread'].includes(kind)
        const arm = side * gait * (1 - reach) * (1 - sit)
        const elbowSwing = arm * Math.sin(phase + 0.12)
        const wristSwing = arm * Math.sin(phase - 0.15)
        const ez = -0.08 + 0.068 * elbowSwing
        const ey = -0.5 + 0.16 * reach + 0.009 * elbowSwing ** 2
        const wx = side * (0.249 - reach * (sip ? 0.18 : 0.11)),
          wy = -0.78 + 0.025 * wristSwing ** 2 + reach * (support ? 0.54 : sip ? 0.675 : 0.56),
          wz = -0.12 + 0.125 * wristSwing - reach * (support ? 0.3 : sip ? 0.19 : 0.47)
        limb(jacket, side * 0.19, -0.22, 0.05, side * 0.262, ey, ez, 0.077)
        limb(jacket, side * 0.262, ey, ez, wx, wy, wz, 0.058)
        hand.visible = true
        hand.position.set(wx, wy - 0.04 + 0.04 * reach, wz - 0.042)
        hand.rotation.set(-0.99 * (1 - reach), Math.PI, side * 0.35)
        if (reach && sip) {
          if (support) held(gesture.serving, wx + 0.026, wy + 0.026, wz - 0.04, 0.11)
          else if (kind === 'bread') held('bread', wx - 0.046, wy - 0.01, wz - 0.082, 0.13)
          else if (bowl) {
            limb(0xb4b8b3, wx, wy - 0.02, wz - 0.07, wx - 0.075, wy + 0.052, wz + 0.04, 0.008)
            limb(
              0xede3b1,
              wx - 0.075,
              wy + 0.055,
              wz + 0.035,
              wx - 0.076,
              wy + 0.055,
              wz + 0.056,
              0.011,
              0.017,
            )
          } else if (kind === 'coffee')
            limb(0x925832, wx - 0.045, wy - 0.12, wz - 0.04, wx - 0.045, wy + 0.02, wz - 0.14, 0.044)
          else {
            const tilt = 0.88 * ease(gesture.phase, 0.42, 0.59) * (1 - ease(gesture.phase, 0.62, 0.74))
            // Pivot at the grip so the neck swings towards the mouth.
            held('water', wx - 0.066, wy - 0.092 * Math.cos(tilt), wz - 0.048 - 0.092 * Math.sin(tilt), tilt)
          }
        }
        if (reach && (kind === 'pickup' || kind === 'handoff'))
          limb(0xded5b9, wx, wy - 0.13, wz - 0.12, wx, wy - 0.29, wz - 0.12, 0.116)
      }
    }
    limb(jacket, 0, -0.61, 0.036, 0, -0.31, 0.07, 0.178, 0.124)
    limb(0x173634, 0, -0.575, -0.072, 0, -0.33, -0.044, 0.009)
    limb(0xa2aaa3, 0, -0.39, -0.06, 0, -0.36, -0.049, 0.006)
    mesh.count = count
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true
    mesh.updateMatrixWorld(true)
  }
}
