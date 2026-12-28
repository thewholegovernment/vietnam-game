import * as T from 'three'
import { footLift, footTravel } from '../anatomy.js'
import { localModel } from '../local-model.js'

export const actions = {
  walk: 'Walk',
  ride: 'Ride',
  coffee: 'Coffee',
  eat: 'Eat noodles',
  sweep: 'Sweep',
  phone: 'Phone',
  chat: 'Conversation',
  wave: 'Greeting',
  chess: 'Chess',
  rally: 'Badminton',
  stretch: 'Stretch',
  crate: 'Move crates',
  pickup: 'Pickup',
  buy: 'Shopping',
  carry: 'Carry child',
  tickets: 'Lottery tickets',
  setup: 'Set out stools',
  move: 'Move table',
  cover: 'Cover stall',
  repair: 'Bike repair',
  wash: 'Wash bike',
  water: 'Water plants',
  laundry: 'Hang laundry',
  collect: 'Collect laundry',
  feed: 'Feed cat',
  greens: 'Sort vegetables',
  fan: 'Fan',
  watch: 'Watch',
  work: 'Counter work',
  shelter: 'Shelter',
  nap: 'Nap',
  hammock: 'Hammock',
  smoke: 'Smoke',
}
const V = T.Vector3,
  Q = T.Quaternion
const ghost = new T.MeshBasicMaterial({ visible: false })
const ages = [24, 49, 68, 26, 43, 11]
export function signals(i, legacy = false) {
  const a = {
    i,
    p: {
      age: ages[i],
      bike: null,
      woman: [1, 3, 5].includes(i),
      look: ['courier', 'floral', 'old', 'office', 'polo', 'school'][i],
    },
    yaw: 0,
    phase: 0,
    x: 0,
    z: 0,
    partner: 12,
  }
  const model = localModel(a, ghost, !legacy)
  function step(action, t, dt, dist = 2) {
    a.i = action === 'chess' ? 0 : i
    a.action = action === 'ride' ? 'travel' : action === 'wave' ? 'chat' : action
    a.greeting = action === 'wave'
    a.moving = action === 'walk' || action === 'pickup'
    a.phase = t * 6.2
    a.stroke = 0.5 + 0.5 * Math.cos((Math.PI * t) / 0.94)
    a.p.bike = action === 'ride' ? 0 : null
    model.display(t, dt, dist, { x: 0, z: dist })
    model.actor.scale.setScalar(1)
    model.actor.position.y = 0
  }
  return { ...model, step }
}

// Two-link IK in the character's unscaled bind frame. The elbows and knees
// use different bend directions. The grip/sole stays independent of joint twist.
export function retarget(person, i, live = null) {
  const { bones, rest, scale, root, meta } = person
  const source = live || signals(i)
  const group = live ? root : new T.Group()
  if (!live) group.add(root, source.actor)
  const dir = new V(),
    upper = new V(),
    lower = new V(),
    bend = new V(),
    goal = new V(),
    start = new V(),
    grip = new V()
  const q = new Q(),
    r = new Q(),
    forward = new Q(),
    identity = new Q()
  const offset = 1 / scale
  const origin = rest.spine_02
  const base = 0.01 - meta.bottom * scale
  const hip = rest.thigh_l.y * scale + base
  const limb = []
  for (const side of [-1, 1]) {
    const k = side > 0 ? 'l' : 'r'
    function pair(first, second, last) {
      const a = first + '_' + k,
        b = second + '_' + k,
        c = last + '_' + k
      const u = rest[b].clone().sub(rest[a]),
        v = rest[c].clone().sub(rest[b])
      return {
        a: bones[a],
        b: bones[b],
        c: bones[c],
        origin: rest[a],
        end: rest[c],
        A: u.length(),
        B: v.length(),
        u: u.normalize(),
        v: v.normalize(),
        palm: new V(...meta.bones[c][2]).sub(rest[c]).normalize(),
      }
    }
    const arm = pair('upperarm', 'lowerarm', 'hand')
    arm.digits = Object.keys(bones)
      .filter((n) => /^(index|middle|ring|pinky)_0[23]/.test(n) && n.endsWith(k))
      .map((n) => bones[n])
    limb.push({ side, arm, leg: pair('thigh', 'calf', 'foot') })
  }
  function solve(chain, parent) {
    const { A, B, a, b, u, v } = chain
    dir.subVectors(goal, start)
    const d = T.MathUtils.clamp(dir.length(), Math.abs(A - B) + 0.002, A + B - 0.0002)
    dir.normalize()
    const along = (A * A - B * B + d * d) / (2 * d)
    bend.addScaledVector(dir, -bend.dot(dir)).setLength(Math.sqrt(Math.max(0, A * A - along * along)))
    upper.copy(dir).multiplyScalar(along).add(bend).normalize()
    lower
      .copy(dir)
      .multiplyScalar(d - along)
      .sub(bend)
      .normalize()
    q.setFromUnitVectors(u, upper)
    r.setFromUnitVectors(v, lower)
    a.quaternion.copy(parent).invert().multiply(q)
    b.quaternion.copy(q).invert().multiply(r)
    chain.c.quaternion.copy(r).invert()
  }
  function update(action, t, dt, dist = 2, mood = 'Natural') {
    if (!live) source.step(action, t, dt, dist)
    const { gait, posture, reachL, reachR } = source.signals
    const { x: phase, y: pace, z: sit, w: ride } = gait.value
    const { x: idle, y: turn, z: lean, w: nod } = posture.value
    person.expression(t, mood)
    const low = ['setup', 'move', 'feed', 'chess', 'repair'].includes(action)
    const pitch = lean * 1.6 + (low ? 0.27 : 0) + ride * 0.105
    const grasp = [
      'patrol',
      'ride',
      'sweep',
      'coffee',
      'repair',
      'rice',
      'mend',
      'write',
      'teaVisit',
      'phone',
      'rally',
      'water',
      'wash',
      'eat',
      'crate',
      'buy',
      'pickup',
    ].includes(action)
    const bob = pace * (0.012 * Math.cos(phase * 2) - 0.027) + idle
    const drop = (hip - 0.436) * sit + (hip - 0.865) * ride
    // Shift over the planted leg, keeping the ankle fixed in world space.
    const shift = -0.018 * pace * Math.cos(phase)
    root.position.set(shift, base + bob - drop, -0.105 * ride)
    bones.spine_02.rotation.set(pitch, 0.075 * pace * Math.sin(phase), shift * 1.2)
    forward.copy(bones.spine_02.quaternion)
    bones.head.rotation.set(nod * 0.67 - pitch * 0.47, turn, 0.012 * Math.sin(t + i))
    const size = meta.height / 1.64
    for (const { side, arm, leg } of limb) {
      start.copy(leg.origin)
      const lift = footLift(side * Math.cos(phase))
      goal.copy(leg.end)
      goal.x = leg.origin.x * 1.13 - shift * offset + side * (ride * 0.083 + sit * 0.03)
      goal.z +=
        pace * 0.258 * side * footTravel(Math.sin(phase)) +
        (sit * 0.35 + ride * (action === 'passenger' ? 0.15 : 0.29))
      goal.y += (0.088 * pace * lift + ride * 0.219 - bob + drop) * offset
      bend.set(0.13 * side, 0.02, 1)
      solve(leg, identity)
      leg.c.rotateY(side * 0.11)
      leg.c.rotateX(-0.14 * pace * lift)
      start.copy(arm.origin).sub(origin).applyQuaternion(forward).add(origin)
      const hand = side < 0 ? reachL.value : reachR.value
      goal.copy(hand)
      if (action === 'ride') goal.set(side * 0.277, 1.065, 0.397)
      if (action === 'passenger') goal.set(side * 0.196, 0.96, 0.21)
      if (action === 'sweep' && side > 0) {
        const broom = source.parts.broom
        goal.set(0, 0.236, 0).applyQuaternion(broom.quaternion).add(broom.position)
      }
      const localHeight = hand.y + 0.445 * sit + 0.04 * ride
      if (!ride) goal.y += (size - 1) * Math.max(0, localHeight - 0.42)
      if (action === 'coffee' && side < 0) goal.y += 0.125 * T.MathUtils.smoothstep(hand.y, 0.62, 0.866)
      if (action === 'eat' && side > 0) goal.y += 0.092 * T.MathUtils.smoothstep(hand.y, 0.69, 0.91)
      goal.sub(root.position).multiplyScalar(offset)
      grip.subVectors(goal, start).normalize()
      grip.z += 0.39
      grip.normalize()
      if (action === 'stitch') grip.set(-side * 0.23, -0.09, 1).normalize()
      if (action === 'ride') grip.set(0, -0.06, 1).normalize()
      goal.addScaledVector(grip, -0.072)
      bend.set(0.46 * side, -1, -0.62)
      solve(arm, forward)
      arm.c.quaternion.multiply(q.setFromUnitVectors(arm.palm, grip))
      const curl = grasp ? 0.78 : 0.15
      for (const digit of arm.digits) digit.rotation.x = curl
      // Correct unreachable targets on shorter bodies at the actual palm.
      goal
        .copy(start)
        .addScaledVector(upper, arm.A)
        .addScaledVector(lower, arm.B)
        .addScaledVector(grip, 0.072)
      goal.multiplyScalar(scale).add(root.position).sub(hand)
      const props = side < 0 ? leftItems : rightItems
      for (const key of props) {
        const item = source.parts[key]
        if (item?.visible) item.position.add(goal)
      }
      if (side < 0 && action === 'fan') source.parts.sheet.position.add(goal)
    }
  }
  function reset() {
    root.position.set(0, 0, 0)
    bones.spine_02.rotation.set(0, 0, 0)
    for (const { arm } of limb) for (const digit of arm.digits) digit.rotation.x = 0
  }
  return { group, update, source, reset }
}
const leftItems = ['bag', 'cup', 'broom', 'hose', 'phone']
const rightItems = ['spanner', 'sticks', 'cigarette', 'racket', 'tickets', 'baton']
