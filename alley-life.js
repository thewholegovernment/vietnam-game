import * as T from 'three'
import { diary, occasion, curb, schoolTrip } from './daily.mjs'
import { occasions, sculpture, curbProp } from './street-props.js'
import { pets } from './alley-animals.js'
import { movingPerson } from './cast.js'
import { clearOf } from './garage.mjs'
import { blackout } from './evening.js'

// Include appointment variants even when loading a save late in the week.
const names = [...new Set([...diary(1), ...diary(2), ...diary(3), ...diary(5)].map((p) => p.name))]
export function alleyLife(scene, shade, ride, life, state, camera, visitorBikes = []) {
  const animals = pets(scene, shade, ride)
  const shuttle = sculpture(({ oval, rings }) => {
    oval(0xecbb47, 0, -0.019, 0, 0.023, 0.023, 0.023)
    rings(
      0xfffae5,
      [
        [0, 0.012],
        [0.065, 0.046],
      ],
      10,
    )
  })
  scene.add(shuttle)
  const cast = new Map(),
    props = {},
    visitors = []
  let day,
    rally = 0,
    playing = false,
    lastHit = -1,
    retreat = 1,
    reply,
    voice = 0
  function update(time, dt, eye, wet, roster, staff) {
    if (day !== state.day) {
      for (const a of visitors) if (a.model) a.model.actor.visible = false
      visitors.length = 0
      reply = null
      day = state.day
      let rider = 0
      for (const p of diary(day)) {
        let a = cast.get(p.name)
        if (!a) {
          a = { i: 60 + names.indexOf(p.name), phase: 0, partner: null }
          cast.set(p.name, a)
        }
        a.p = { ...p, bike: p.ride ? 0 : null }
        a.parkedBike = p.ride && p.action === 'coffee' ? visitorBikes[rider++] : null
        a.last = -Infinity
        visitors.push(a)
      }
      for (const a of visitors)
        a.partner =
          visitors.find((b) => b !== a && b.p.action === 'chat' && Math.abs(b.p.z - a.p.z) < 2)?.i ?? null
    }
    const m = state.time % 1440,
      events = occasion(day, m)
    // Never close the service spur on a player or a vehicle parked at its end.
    if (events.closure) {
      const beyond = (p) => Math.abs(p.x - 84) < 2 && p.z < -61 && p.z > -70
      if (beyond(eye) || ride.garage.some(beyond)) events.closure = false
    }
    blackout.value = Number(events.outage)
    if (life.audio.street) life.audio.street.works = events.works
    const near = (x, z, d) => !state.inside && Math.hypot(eye.x - x, eye.z - z) < d
    for (const [key, [x, z, create]] of Object.entries(occasions)) {
      const visible = events[key] && near(x, z, 32)
      if (visible && !props[key]) {
        const mesh = (props[key] = create())
        mesh.position.set(x, key === 'fruit' ? 0.12 : 0, z)
        mesh.updateMatrixWorld(true)
        scene.add(mesh)
      }
      if (props[key]) props[key].visible = visible
    }
    life.temporary.length = 0
    if (events.closure) life.temporary.push({ x: 84, z: -62.5, w: 1.58, d: 0.22 })
    if (events.fruit) life.temporary.push({ x: 35, z: -34.63, w: 2.07, d: 0.81 })
    if (events.supper) life.temporary.push({ x: 0.83, z: -5.74, w: 0.305, d: 0.36 })
    if (events.wedding)
      for (const z of [-16.48, -20.36]) life.temporary.push({ x: 0.43, z, w: 0.045, d: 0.045 })
    for (const [key, b] of Object.entries(curb)) {
      const loaded = events[key] && near(b.x, b.z, 32)
      const blocked =
        loaded &&
        !props[key]?.visible &&
        ((Math.abs(eye.x - b.x) < b.w + 0.19 && Math.abs(eye.z - b.z) < b.d + 0.19) ||
          ride.garage.some(
            (bike) =>
              (bike !== ride.current || !ride.mounted) &&
              [-0.65, 0, 0.65].some((k) => !clearOf(bike, b.x, b.z + k * b.d, b.w)),
          ))
      const show = loaded && !blocked
      if (show) life.temporary.push(b)
      for (const layer of [key, key === 'market' ? 'stock' : 'hot']) {
        const visible = show && events[layer]
        if (visible && !props[layer]) {
          const mesh = (props[layer] = curbProp(layer))
          mesh.position.set(b.x, 0, b.z)
          mesh.updateMatrixWorld(true)
          scene.add(mesh)
        }
        if (props[layer]) props[layer].visible = visible
        if (visible && layer === 'grill') props.grill.userData.transfer?.(events.successor)
      }
    }
    const stop =
      wet ||
      (Math.abs(eye.x) < 1.7 && Math.abs(eye.z - 18) < (ride.mounted ? 7 : 3.6)) ||
      roster.some((a) => a.visible && Math.abs(a.z - 18) < 2.6 && Math.abs(a.x) < 0.72)
    retreat += (Number(stop) - retreat) * (1 - Math.exp(-dt * 6))
    const court = []
    for (const a of visitors) a.visible = false
    for (const a of visitors) {
      const p = a.p,
        age = m - p.start,
        left = p.end - m
      if (a.model) a.model.actor.visible = false
      if (age < 0 || left <= 0 || !near(p.x, p.z, p.speed ? 50 : p.action === 'tickets' ? 32 : 16)) continue
      const enter = age < left,
        edge = Math.min(age, left)
      const missing = a.parkedBike && (a.parkedBike.hasKey || !a.parkedBike.fuel)
      const rideIn = p.ride && !missing && edge < 2.8
      const shift = Math.max(0, 1 - edge / (p.ride ? 2.8 : 1.6))
      let x = p.x,
        z = p.z,
        yaw = p.yaw,
        action = p.action
      a.moving = false
      a.wet = wet
      a.floor = p.x > 30 ? 0.126 : 0
      if (p.stall && !props[p.stall]?.visible) continue
      if (p.speed) {
        ;[x, z, yaw] = schoolTrip(p, age)
        if (!near(x, z, 16)) continue
        a.moving = true
      } else if (p.queue) {
        // Follow the customer in front with a short stagger after each handoff.
        let ahead = 0
        for (const b of visitors) {
          if (b.p.queue < p.queue) ahead += T.MathUtils.clamp(1 - (m - b.p.queue) * 2, 0, 1)
        }
        z += 0.72 * ahead + 1.1 * Math.max(0, 1 - age)
        if (ahead > 0 || age < 1) yaw = Math.PI
        else action = 'buy'
        if (age < 1 || !Number.isInteger(ahead)) {
          action = 'walk'
          a.moving = true
        }
      } else if (action === 'rally') {
        if (wet) continue
        const s = Math.sign(x)
        x = s * (0.16 + 0.69 * retreat + 0.07 * Math.sin(time * 3) * (1 - retreat))
        a.stroke = 0.5 + 0.5 * Math.cos(Math.PI * (rally + (s > 0 ? 1 : 0)))
        if (retreat > 0.35) {
          action = 'watch'
          yaw = -s * 1.5
        }
      } else if (action === 'tickets') {
        z = 24 - age * 0.87
        x = -0.64
        yaw = Math.PI
        a.moving = true
        if (!near(x, z, 14)) continue
      } else if (shift > 0) {
        if (p.ride) {
          x -= 0.72 * Math.min(1, shift * 5)
          z += 8 * shift
          yaw = enter ? Math.PI : 0
        } else {
          x += Math.sign(x) * 0.44 * shift
          z += 1.3 * shift
          yaw = enter ? Math.PI : 0
        }
        action = rideIn ? 'travel' : 'walk'
        a.moving = true
      } else if (p.next && age > 3) action = p.next
      if (
        wet &&
        !p.speed &&
        !p.stall &&
        p.action !== 'crate' &&
        p.action !== 'repair' &&
        p.action !== 'tickets'
      ) {
        x += Math.sign(x) * 0.29
        action = 'shelter'
        a.moving = false
      }
      // Reserve the centre for bikes and keep residents out of occupied seats.
      const free = (X, Z) =>
        Math.hypot(X - eye.x, Z - eye.z) > (ride.mounted ? 0.63 : 0.4) &&
        !life.temporary.some((b) => Math.abs(b.x - X) < b.w + 0.2 && Math.abs(b.z - Z) < b.d + 0.2) &&
        !visitors.some((b) => b.visible && Math.hypot(X - b.x, Z - b.z) < 0.55) &&
        !roster.some((b) => b.visible && Math.hypot(X - b.x, Z - b.z) < 0.52) &&
        !staff.some((b) => b.action !== 'inside' && Math.hypot(X - b.x, Z - b.z) < 0.48) &&
        ride.garage.every((b) => (b === ride.current && ride.mounted) || clearOf(b, X, Z, 0.2))
      if (!free(x, z)) {
        if (p.speed && x < -1.3) {
          const dx = [-0.64, -1.25, 0.68].find((d) => free(x + d, z))
          if (!dx) continue
          x += dx
        } else {
          const dz = [0.57, -0.57, 1.12, -1.12].find((d) => free(x, z + d))
          if (!dz) continue
          z += dz
        }
      }
      a.visible = true
      const snap = !a.model || time - a.last > 0.45 || Math.abs(a.minute - m) > 4
      if (!a.model) {
        Object.assign(a, { x, z, yaw, action })
        a.model = movingPerson(a, shade)
        scene.add(a.model.actor)
      }
      a.last = time
      a.minute = m
      const k = snap ? 1 : 1 - Math.exp(-dt * 8)
      a.x = snap ? x : a.x + (x - a.x) * k
      a.z = snap ? z : a.z + (z - a.z) * k
      a.yaw = yaw
      a.action = action
      a.phase = time * 6.2
      a.model.actor.visible = true
      const d = Math.hypot(x - eye.x, z - eye.z)
      if (action === 'rally') court.push(a)
      if (d < 8 && time > voice && (action === 'coffee' || action === 'tickets' || action === 'watch')) {
        const text =
          action === 'tickets'
            ? 'Ghé mua đi cô ơi!'
            : action === 'watch'
              ? 'Bữa nay khỏe không?'
              : p.woman
                ? 'Đi chợ về hả chị?'
                : 'Cho em ly cà phê sữa đá nghen.'
        life.audio.speak(text, d, a, camera)
        if (action === 'coffee' && p.woman) reply = { from: a, at: time + 2 }
        voice = time + 22
      }
      if (snap || d < 8 || time - a.rendered > 0.1) {
        a.model.display(time, snap ? 1 : time - a.rendered, d, eye)
        a.rendered = time
      }
    }
    if (reply && time >= reply.at) {
      const listener = visitors.find(
        (b) =>
          b !== reply.from &&
          b.visible &&
          b.p.woman &&
          b.action === 'coffee' &&
          Math.abs(b.z - reply.from.z) < 2,
      )
      if (listener && reply.from.visible && near(listener.x, listener.z, 8))
        life.audio.speak(
          'Ừ, ghé qua đây uống miếng nước.',
          Math.hypot(eye.x - listener.x, eye.z - listener.z),
          listener,
          camera,
        )
      reply = null
    }
    shuttle.visible = playing = court.length === 2 && !stop && retreat < 0.25
    if (playing) {
      rally += dt / 0.94
      const n = Math.floor(rally),
        u = rally - n,
        from = court[n % 2],
        to = court[1 - (n % 2)]
      const at = (a) => a.z + Math.cos(a.yaw) * 0.51
      shuttle.position.set(
        T.MathUtils.lerp(from.x + 0.13 * Math.cos(from.yaw), to.x + 0.13 * Math.cos(to.yaw), u),
        1.26 + 4.9 * u * (1 - u),
        T.MathUtils.lerp(at(from), at(to), u),
      )
      shuttle.rotation.x = (n % 2 ? 1 : -1) * (Math.PI / 2 + 1.1 * (0.5 - u))
      shuttle.updateMatrixWorld(true)
      if (n !== lastHit) {
        lastHit = n
        life.audio.street?.tap(from, camera)
      }
    }
    life.audio.street?.activity?.(day, visitors, props, staff)
    const pets = animals(time, dt, m, state.inside ? { x: 999, z: 999 } : eye, wet, roster)
    return { events, pets, playing }
  }
  return { visitors, update, props, shuttle }
}
