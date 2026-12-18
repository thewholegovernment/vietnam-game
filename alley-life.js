import * as T from 'three'
import { diary, occasion } from './daily.mjs'
import { occasions, sculpture } from './street-props.js'
import { pets } from './alley-animals.js'
import { localModel } from './local-model.js'
import { clearOf } from './garage.mjs'
import { blackout } from './evening.js'

// Both rotation variants share one stable character cache, regardless of save day.
const names = [...new Set([...diary(1), ...diary(2)].map((p) => p.name))]
export function alleyLife(scene, shade, ride, life, state, camera) {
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
      for (const p of diary(day)) {
        let a = cast.get(p.name)
        if (!a) {
          a = { i: 60 + names.indexOf(p.name), phase: 0, partner: null }
          cast.set(p.name, a)
        }
        a.p = { ...p, bike: p.ride ? 0 : null }
        a.last = -Infinity
        visitors.push(a)
      }
      for (const a of visitors)
        a.partner =
          visitors.find((b) => b !== a && b.p.action === 'chat' && Math.abs(b.p.z - a.p.z) < 2)?.i ?? null
    }
    const m = state.time % 1440,
      events = occasion(day, m)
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
    if (events.works) life.temporary.push({ x: 1.32, z: -18.5, w: 0.26, d: 0.81 })
    if (events.fruit) life.temporary.push({ x: 35, z: -34.63, w: 2.07, d: 0.81 })
    if (events.supper) life.temporary.push({ x: 0.83, z: -5.74, w: 0.305, d: 0.36 })
    if (events.wedding)
      for (const z of [-16.48, -20.36]) life.temporary.push({ x: 0.43, z, w: 0.045, d: 0.045 })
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
      if (age < 0 || left <= 0 || !near(p.x, p.z, p.action === 'tickets' ? 32 : 16)) continue
      const enter = age < left,
        edge = Math.min(age, left)
      const rideIn = p.ride && edge < 2.8
      const shift = Math.max(0, 1 - edge / (p.ride ? 2.8 : 1.6))
      let x = p.x,
        z = p.z,
        yaw = p.yaw,
        action = p.action
      a.moving = false
      a.wet = wet
      a.floor = p.x > 30 ? 0.126 : 0
      if (action === 'rally') {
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
      if (wet && p.action !== 'crate' && p.action !== 'repair' && p.action !== 'tickets') {
        x += Math.sign(x) * 0.29
        action = 'shelter'
        a.moving = false
      }
      // Reserve the centre for bikes and keep residents out of occupied seats.
      const free = (X, Z) =>
        Math.hypot(X - eye.x, Z - eye.z) > (ride.mounted ? 0.63 : 0.4) &&
        !visitors.some((b) => b.visible && Math.hypot(X - b.x, Z - b.z) < 0.55) &&
        !roster.some((b) => b.visible && Math.hypot(X - b.x, Z - b.z) < 0.52) &&
        !staff.some((b) => b.action !== 'inside' && Math.hypot(X - b.x, Z - b.z) < 0.48) &&
        ride.garage.every((b) => (b === ride.current && ride.mounted) || clearOf(b, X, Z, 0.2))
      if (!free(x, z)) {
        const dz = [0.57, -0.57, 1.12, -1.12].find((d) => free(x, z + d))
        if (!dz) continue
        z += dz
      }
      a.visible = true
      const snap = !a.model || time - a.last > 0.45 || Math.abs(a.minute - m) > 4
      if (!a.model) {
        Object.assign(a, { x, z, yaw, action })
        a.model = localModel(a, shade)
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
    const pets = animals(time, dt, m, state.inside ? { x: 999, z: 999 } : eye, wet, roster)
    return { events, pets, playing }
  }
  return { visitors, update, props, shuttle }
}
