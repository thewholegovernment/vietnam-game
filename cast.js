import * as T from 'three'
import { localModel } from './local-model.js'
import { litMaterial } from './evening.js'
import { looks, look, staticLook } from './wardrobe.mjs'

// Only the small silhouettes block spawning. A failed upgrade keeps the last usable tier.
export let modern = false
let buildActor, load, retarget, near, middle
const data = new Map(),
  pending = new Set(),
  closeups = new Set()
const pool = Array.from({ length: 6 }, () => [])
export async function prepareCast(mode, style) {
  if (style === 'classic') return
  const economy = mode === 'Mobile' || mode === 'Laptop'
  near = economy ? 2.65 : 3.4
  middle = economy ? 5.4 : 8
  try {
    const [models, motion] = await Promise.all([import('./lab/actor.js'), import('./lab/motion.js')])
    ;({ buildActor, load } = models)
    retarget = motion.retarget
    await Promise.all(pool.map(async (_, i) => data.set('far' + i, await load(i, 'far'))))
    modern = true
  } catch (error) {
    console.warn('Using original characters', error)
  }
}
function request(id, tier) {
  const key = tier + id
  if (!pending.has(key)) {
    pending.add(key)
    load(id, tier)
      .then((result) => data.set(key, result))
      .catch((error) => console.warn('Character detail unavailable', error))
  }
}
function make(id, tier) {
  const body = buildActor(id, tier, data.get(tier + id))
  body.mesh.frustumCulled = true
  body.mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 0, 0), 1.38)
  // The street shadow atlas is static. Moving bodies retain their contact shadows.
  body.root.traverse((m) => {
    if (!m.isMesh) return
    m.castShadow = false
    if (m === body.mesh) litMaterial(m.material)
  })
  return body
}
export function releaseCloseups() {
  for (const slot of closeups) {
    let node = slot.node
    while (node && node.visible) node = node.parent
    if (node) slot.release()
  }
}

function identity(a) {
  if (a.p.age < 13) return 5
  if (a.p.look === 'trafficOfficer' || a.ownChassis || a.p.bike != null) return 0
  const female = a.p.woman ?? [1, 2, 4, 7, 8, 12, 15, 20, 22, 24].includes(a.i)
  return female ? (a.p.age >= 40 ? 1 : 3) : a.p.age >= 56 ? 2 : 4
}
const muted = new T.MeshBasicMaterial({ visible: false })
export function movingPerson(a, shade) {
  if (!modern) return localModel(a, shade)
  const source = localModel(a, shade, true)
  const node = source.actor
  const id = identity(a)
  const base = make(id, 'far')
  const low = retarget(base, id, source)
  node.add(base.root)
  node.userData.body = id
  let detail,
    driver = low,
    last = -Infinity,
    outfit
  const slot = {
    node,
    release() {
      if (!detail) return
      detail.root.removeFromParent()
      pool[id].push(detail)
      detail = null
      driver = low
      node.add(base.root)
      closeups.delete(slot)
      last = -Infinity
    },
  }
  function dye(body) {
    const colors = body.mesh.material.userData.dyes
    const dress = looks[outfit]
    colors.build.value = Math.sin((a.i + 1) * 17.13)
    colors.patrol.value = outfit === 'trafficOfficer' ? 1 : 0
    colors.dealer.value = a.p.dealer ? 1 : 0
    const shirt = a.p.shirt || dress?.top || [0x25635a, 0x863b56, 0xb49776, 0xe0d4c7, 0x446688, 0xeeeeee][id]
    if (id === 0) {
      const shells = [0x25313d, 0xaf3330, 0xd2c8ac, 0x264467, 0x403839, 0xd4d7d3, 0x7e556f]
      colors.helmetPaint.set(dress?.helmet || (dress?.delivery ? shirt : shells[a.i % shells.length]))
      colors.stripes.value = dress?.delivery ? 1 : 0
    }
    colors.shirt.set(shirt)
    colors.pants.set(
      dress?.set ? shirt : dress?.pants || [0x273543, 0x49363d, 0x414447, 0x302b39, 0x313337, 0x203450][id],
    )
  }
  function display(t, dt, d, viewer) {
    // Request the next tier before it is visible and use hysteresis on retreat.
    if (d < middle + 1.3) request(id, 'street')
    if (d < near + 0.7) request(id, '')
    if (d < near && !detail && data.has('' + id)) {
      detail = pool[id].pop() || make(id, '')
      driver = retarget(detail, id, source)
      node.remove(base.root)
      node.add(detail.root)
      closeups.add(slot)
      dye(detail)
      last = -Infinity
    } else if (d > near + 0.38 && detail) slot.release()
    if (!detail) {
      if (d < middle) {
        const street = data.get('street' + id)
        if (street) base.mesh.geometry = street.g
      } else if (d > middle + 0.6) base.mesh.geometry = data.get('far' + id).g
    }
    const next = look(a)
    if (next !== outfit || !node.userData.level) {
      outfit = next
      dye(base)
      if (detail) dye(detail)
    }
    node.userData.level = detail ? 'full' : base.mesh.geometry === data.get('far' + id).g ? 'far' : 'street'
    const action = a.passenger
      ? 'passenger'
      : a.action === 'travel' && a.p.bike != null && !a.stop
        ? 'ride'
        : a.action

    if (
      t < last ||
      t - last >= (detail ? 0 : d < middle ? 1 / 30 : 1 / 15) ||
      dt >= 0.45 ||
      action !== node.userData.activity
    ) {
      // Props and bones must advance on the same tick.
      const elapsed = last >= 0 ? Math.max(dt, t - last) : dt
      source.display(t, elapsed, d, viewer)
      node.scale.setScalar(1)
      if (a.passenger) source.signals.posture.value.z = 0.008
      driver.update(action, t + a.i * 0.317, elapsed, d)
      node.userData.activity = action
      last = t
    } else {
      node.position.x = a.x
      node.position.z = a.z
      if (a.floor != null) node.position.y = a.floor
      if (a.ownChassis) node.rotation.y = a.yaw
    }
    if (!a.attached) node.updateMatrixWorld(true)
  }
  return { actor: node, display }
}

// Keep the simulation's transform and worker record on the outer object.
export function staffedPerson(original, id, pose, material) {
  if (!modern) return original(id, pose, material)
  const node = new T.Group()
  const seated = pose === 'seated'
  const outfit = pose === 'dealer' ? 'worker' : staticLook(id, pose)
  const a = {
    i: id,
    x: 0,
    z: 0,
    yaw: 0,
    phase: 0,
    place: 'noodles',
    p: {
      dealer: pose === 'dealer',
      shirt: pose === 'dealer' ? 0x16394a : undefined,
      age: outfit === 'old' ? 67 : looks[outfit]?.set ? 47 : 31,
      woman: !!looks[outfit]?.set || ['skirt', 'polo'].includes(outfit),
      bike: null,
      look: outfit,
    },
  }
  const person = movingPerson(a, muted)
  node.add(person.actor)
  let last = -1
  a.attached = true
  node.userData.select = (d, time = performance.now() / 1000) => {
    const dt = time - last
    if (dt >= 0 && dt < (d > middle ? 0.12 : 1 / 30)) return
    a.action = node.userData.talking
      ? 'chat'
      : seated
        ? 'eat'
        : node.userData.worker?.action === 'rest'
          ? 'watch'
          : 'work'
    person.display(time, dt < 0 ? 1 : dt, d)
    node.updateMatrixWorld(true)
    last = time
  }
  return node
}

// Rig stays in chassis space through wheel, road height and steering updates.
export function trafficCrew(b) {
  const group = new T.Group()
  b.group.add(group)
  const crew = []
  const slot = b.profile?.slot ?? b.i
  for (const passenger of [false, true]) {
    if (passenger && ![1, 4].includes(b.variant)) continue
    const a = {
      i: slot + (passenger ? 100 : 40),
      p: {
        age: 30,
        bike: b.variant,
        look: staticLook(passenger ? slot : b.variant, passenger ? 'passenger' : 'ride'),
      },
      ownChassis: true,
      attached: true,
      passenger,
      seat: 1,
      phase: 0,
      x: 0,
      z: passenger ? -0.425 : 0,
      floor: passenger ? 0.045 : 0,
      yaw: 0,
      action: 'travel',
    }
    const model = movingPerson(a, muted)
    group.add(model.actor)
    crew.push(model)
  }
  let last = -1
  return (time, d, visible) => {
    group.visible = visible
    if (!visible) return
    group.rotation.z = b.lean || 0
    if (time - last < (d > middle ? 0.14 : 1 / 30)) return
    for (const model of crew) model.display(time, time - last, d)
    last = time
  }
}
