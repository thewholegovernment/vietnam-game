import * as T from 'three'
import { V } from './model.js'
const { sin, cos, PI } = Math,
  tau = 2 * PI
const smooth = (t, a, b) => T.MathUtils.smootherstep(t, a, b)
export const clips = { stand: 6, walk: 1.12, sit: 7, look: 5, reach: 5, ride: 5 }
const Q = () => new T.Quaternion()
const world = (bone) => bone.getWorldPosition(V())
function frame(axis, normal) {
  const y = axis.clone().normalize(),
    z = V().crossVectors(normal, y).normalize()
  return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(V().crossVectors(y, z), y, z))
}
function orient(bone, rotation) {
  bone.quaternion.copy(bone.parent.getWorldQuaternion(Q()).invert()).multiply(rotation)
}
// Two rigid segments. Solve the interior angle at the target distance,
// then rotate their shared hinge plane toward the anatomical pole.
function chain(man, names, pole) {
  const [a, b, c] = names.map((k) => man.bones[k])
  const [p, q, r] = names.map((k) => man.bind[k])
  const ab = q.clone().sub(p),
    bc = r.clone().sub(q)
  const first = ab.length(),
    second = bc.length()
  const reference = V().crossVectors(ab, bc).normalize()
  const basisA = frame(ab, reference).invert(),
    basisB = frame(bc, reference).invert()
  return (target, rotation) => {
    const origin = world(a),
      axis = target.clone().sub(origin)
    const d = T.MathUtils.clamp(axis.length(), Math.abs(first - second) + 0.001, first + second - 0.0007)
    axis.normalize()
    const u = (first * first - second * second + d * d) / (2 * d)
    const hinge = V().crossVectors(pole, axis).normalize()
    const elbow = V()
      .crossVectors(axis, hinge)
      .multiplyScalar(Math.sqrt(Math.max(0, first * first - u * u)))
      .addScaledVector(axis, u)
    const lower = axis.multiplyScalar(d).sub(elbow)
    orient(a, frame(elbow, hinge).multiply(basisA))
    orient(b, frame(lower, hinge).multiply(basisB))
    orient(c, rotation)
  }
}
export function choreograph(man, props) {
  const { bones: b, bind, eyes } = man
  const limbs = [-1, 1].map((side) => {
    const k = side > 0 ? '_l' : '_r',
      elbow = V(),
      knee = V()
    const arm = chain(
      man,
      ['upperarm', 'lowerarm', 'hand'].map((n) => n + k),
      elbow,
    )
    const leg = chain(
      man,
      ['thigh', 'calf', 'foot'].map((n) => n + k),
      knee,
    )
    const palm = bind['middle_01' + k].clone().sub(bind['hand' + k])
    const across = bind['index_01' + k].clone().sub(bind['pinky_01' + k])
    const handFrame = frame(palm, across).invert()
    return { side, k, elbow, knee, arm, leg, handFrame }
  })
  return (clip, t) => {
    const phase = t * tau,
      breath = sin(phase * (clip === 'walk' ? 1 : 2))
    const stride = clip === 'walk',
      bike = clip === 'ride',
      glance = clip === 'look'
    const sitting = clip === 'sit' ? smooth(t, 0.08, 0.36) - smooth(t, 0.7, 0.96) : 0
    const bend = clip === 'sit' ? sin((smooth(t, 0.04, 0.38) - smooth(t, 0.65, 0.99)) * PI) : 0
    const reach = clip === 'reach' ? smooth(t, 0.06, 0.34) - smooth(t, 0.69, 0.97) : 0
    const grasp = clip === 'reach' ? smooth(t, 0.28, 0.36) - smooth(t, 0.67, 0.75) : 0
    const lift = clip === 'reach' ? smooth(t, 0.36, 0.49) - smooth(t, 0.54, 0.67) : 0
    const turn = glance
      ? (smooth(t, 0.06, 0.24) - smooth(t, 0.43, 0.64)) * 0.99 -
        (smooth(t, 0.51, 0.71) - smooth(t, 0.82, 0.99)) * 0.66
      : 0
    const yaw = stride ? sin(phase) * 0.086 : bike ? 0 : 0.026 * sin(phase)
    const drift = stride ? 0.036 * sin(phase) : 0.036 * sin(phase) * (0.98 - sitting) - 0.043 * reach
    const steer = 0.065 * sin(phase)
    props.scroll.value = stride ? 1.061 * t : bike ? 42 * 0.5305 * t : 0
    man.helmet.visible = bike
    props.bike.visible = bike
    props.stool.visible = clip === 'sit'
    props.table.visible = props.cup.visible = clip === 'reach'
    props.cup.position.set(-0.332 + 0.055 * lift, 0.876 + 0.174 * lift, 0.402 - 0.135 * lift)
    props.steer.rotation.y = steer
    for (const wheel of props.wheels) wheel.rotation.x = phase * 12
    props.bike.rotation.z = bike ? 0.044 * sin(phase) : 0
    props.bike.updateMatrixWorld(true)
    const rideLift = 0.004 * cos(phase * 5)
    const hip = V(
      bike ? -0.041 * sin(phase) : drift,
      bike
        ? 0.88 + rideLift
        : 0.916 -
            0.375 * sitting +
            (stride ? -0.034 - 0.021 * cos(2 * phase) : 0.003 * breath) -
            0.045 * bend,
      bike ? -0.114 : -0.005 - 0.263 * sitting - 0.036 * bend,
    )
    b.pelvis.position.copy(hip)
    b.pelvis.rotation.set(0.078 * sitting, yaw, stride ? 0.042 * sin(phase) : -0.58 * drift)
    const lean =
      0.017 +
      0.103 * sitting +
      0.61 * bend +
      (0.31 - 0.2 * lift) * reach +
      (bike ? 0.265 : 0) +
      0.009 * breath
    b.spine_01.rotation.set(lean * 0.31, -yaw * 0.54, drift * 0.65)
    b.spine_02.rotation.set(lean * 0.32, -yaw * 0.65 + 0.135 * turn - 0.12 * reach, 0)
    b.spine_03.rotation.set(lean * 0.37, -yaw * 0.64 + 0.18 * turn - 0.093 * reach, drift * 0.43)
    const headPitch = 0.026 + 0.31 * reach - lean * 0.69 + 0.024 * sin(phase * 2)
    const headYaw = turn * 0.89 + (bike ? 0.16 : 0.063) * sin(phase) - 0.16 * reach
    b.neck_01.rotation.set(headPitch * 0.42, headYaw * 0.37, -0.021 * turn)
    b.head.rotation.set(headPitch * 0.58, headYaw * 0.63, 0.026 * sin(phase))
    const blink = Math.exp(-(((t - 0.365) / 0.018) ** 2)) + Math.exp(-(((t - 0.845) / 0.015) ** 2))
    man.mesh.morphTargetInfluences[0] = blink
    for (const e of eyes) {
      e.scale.y = 1 - 0.86 * blink
      e.rotation.y = 0.19 * turn - 0.08 * reach
      e.rotation.x = 0.17 * reach
    }
    for (const { side: s, k, leg, arm, knee, elbow, handFrame } of limbs) {
      const cycle = (t + (s < 0 ? 0.5 : 0)) % 1
      const swing = Math.max(0, (cycle - 0.59) / 0.41)
      const swingArc = sin(PI * swing)
      const forward = stride ? 0.313 - 1.061 * cycle + 1.061 * smooth(cycle, 0.59, 1) : 0
      const heel = -0.14 * (1 - smooth(cycle, 0, 0.115)) - 0.14 * smooth(cycle, 0.89, 1)
      const roll = heel + 0.55 * smooth(cycle, 0.45, 0.68) * (1 - smooth(cycle, 0.68, 0.9))
      const sole = 0.092 * Math.cos(roll) + Math.max(-0.067 * Math.sin(roll), 0.18 * Math.sin(roll))
      const ankle = V(
        s * (0.132 - 0.027 * stride + 0.022 * sitting),
        stride ? sole + 0.047 * swingArc : 0.093,
        forward + 0.015 + 0.085 * sitting,
      )
      const foot = new T.Euler(stride ? roll : 0, 0.135 * s, 0, 'YXZ')
      if (bike) {
        ankle.set(0.122 * s, 0.381, 0.025).applyQuaternion(props.bike.quaternion)
        foot.z = props.bike.rotation.z
        foot.y = s * 0.045
      }
      knee.set(s * (bike ? 0.32 : 0.115), 0.13, 1)
      leg(ankle, Q().setFromEuler(foot))
      const active = s < 0 ? reach : 0
      b['clavicle' + k].rotation.set(
        0.018 * breath,
        -s * (0.13 * active + 0.046 * bike),
        s * (0.024 * breath + 0.034 * active),
      )
      const shoulder = world(b['upperarm' + k])
      const relaxed = V(
        s * 0.249 + drift * 0.5,
        shoulder.y - 0.521 + 0.018 * s * sin(phase) + 0.058 * stride * Math.abs(forward),
        0.068 - forward * 0.8 + 0.036 * sin(phase + s),
      )
      const wrist = relaxed.lerp(V(s * 0.19, hip.y + 0.126, hip.z + 0.319), sitting)
      wrist.z += bend * 0.22
      const direction = V(s * 0.012, -1, 0.09 - forward * 0.6).lerp(V(-0.25 * s, -0.29, 1), sitting)
      const thumb = V(-s * 0.19, 0.22, 1).lerp(V(-s, 0.1, 0), sitting)
      if (bike) {
        const grip = V(s * 275, 1057, -268).applyMatrix4(props.steer.matrixWorld)
        wrist.copy(grip).add(V(s * 0.012, 0.052, -0.078))
        direction.set(-s * 0.14, -0.26, 1)
        thumb.set(-s, 0.06, 0.02)
      }
      if (active) {
        wrist.lerp(props.cup.position.clone().add(V(-0.045, 0.003, -0.102)), active)
        direction.lerp(V(0.05, -0.12, 1), active)
        thumb.lerp(V(0.04, 1, 0.12), active)
      }
      elbow.set(s * 0.47, -0.74, -0.89)
      arm(wrist, frame(direction, thumb).multiply(handFrame))
      const curl = 0.335 - 0.192 * sitting + 0.57 * grasp * (s < 0) + 0.69 * bike
      for (const digit of ['index', 'middle', 'ring', 'pinky']) {
        for (let j = 1; j <= 3; j++) {
          const joint = b[digit + '_0' + j + k]
          joint.quaternion.setFromAxisAngle(
            bind['index_01' + k]
              .clone()
              .sub(bind['pinky_01' + k])
              .normalize(),
            -s * curl * (j === 1 ? 0.58 : 1),
          )
        }
      }
    }
    man.mesh.updateMatrixWorld(true)
  }
}
