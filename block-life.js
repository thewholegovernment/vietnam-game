import { assignOwners } from './bike-keys.mjs'
import { pavement } from './surface.mjs'
import { alleyLife } from './alley-life.js'
import { canChat, conversation } from './ties.mjs'
import { shifts, separate } from './population.mjs'
import * as T from 'three'
import { rainfall } from './rain.js'
import { movingPerson } from './cast.js'
import { community } from './routines.mjs'

// Retractable steel curtains at restaurant thresholds. Ribs share one mesh.
function curtain(shop) {
  const panel = new T.BoxGeometry(1, 1, 0.037, 1, 96)
  const v = panel.attributes.position
  for (let i = 0; i < v.count; i++) v.setZ(i, v.getZ(i) + 0.009 * Math.cos(v.getY(i) * 96 * Math.PI))
  panel.computeVertexNormals()
  const mesh = new T.Mesh(
    panel,
    new T.MeshStandardMaterial({ color: 0x66726c, roughness: 0.68, metalness: 0.26 }),
  )
  mesh.receiveShadow = true
  mesh.applyMatrix4(shop.matrix)
  mesh.translateZ(0.158)
  mesh.scale.x = shop.w - 0.26
  mesh.visible = false
  return mesh
}
export function districtLife({ scene, camera, ride, game, life, shade, restaurants, mobile, ok, lane }) {
  const s = game.state
  const kitchen = restaurants[0].matrix
  const position = (x, z) => new T.Vector3(x, 0, z).applyMatrix4(kitchen)
  const place = position(-restaurants[0].w / 2 + 0.599, -1.689)
  const diningRoom = {
    x: place.x,
    z: place.z,
    yaw: Math.atan2(kitchen.elements[8], kitchen.elements[10]),
    entry: position(0, 0),
    aisle: position(0, -1.689),
  }
  const { step, roster, save } = community(s, diningRoom)
  Object.assign(game.street, { roster, audio: life.audio })
  const population = shifts(s, game.shops, life.people, life.pool, life.crossing)
  game.street.patrons = population.staff.filter((a) => a.seat)
  const visitorBikes = assignOwners(ride.garage, game.street.patrons, roster)
  const lost = new T.Group()
  const brass = new T.MeshStandardMaterial({ color: 0xffcd49, emissive: 0x8a540b })
  const blade = new T.Mesh(new T.BoxGeometry(0.105, 0.022, 0.014), brass)
  blade.position.x = 0.076
  const tooth = new T.Mesh(new T.BoxGeometry(0.022, 0.035, 0.014), brass)
  tooth.position.set(0.112, -0.016, 0)
  lost.add(new T.Mesh(new T.TorusGeometry(0.038, 0.011, 6, 16), brass), blade, tooth)
  lost.visible = false
  scene.add(lost)
  const doors = restaurants
    .filter((r) => r.reachable)
    .map((r, i) => {
      const panel = curtain(r)
      scene.add(panel)
      return { panel, shop: game.shops[i + 2], y: r.matrix.elements[13] }
    })
  let time = 0,
    last = 0,
    previous,
    voiceAt = 0
  const extras = alleyLife(scene, shade, ride, life, s, camera, visitorBikes)
  game.street.visitors = extras.visitors
  const parked = []
  // Bucket the registered street furniture once. Leave the restaurant
  // doorway and the two designated seat approaches to the room path.
  const furniture = new Map()
  for (const o of lane.solids) {
    for (let z = Math.floor(o.z - o.d - 0.4); z <= Math.floor(o.z + o.d + 0.4); z++) {
      if (!furniture.has(z)) furniture.set(z, [])
      furniture.get(z).push(o)
    }
  }
  const blocked = (x, z, r) => {
    if (!ok(x, z) || !life.clear(x, z, r)) return true
    const nearby = furniture.get(Math.floor(z))
    return nearby && !lane.free(nearby, x, z, r)
  }
  function update(dt, player) {
    time += dt
    const drop = s.lostKey
    lost.visible = !!drop && !s.inside && Math.hypot(drop.x - player.x, drop.z - player.z) < 16
    if (lost.visible) {
      lost.position.set(drop.x, pavement(drop.x, drop.z) + 0.11 + 0.018 * Math.sin(time * 3), drop.z)
      lost.rotation.set(-0.7, time, 0.3)
    }
    const d = ride.drive
    const watch = ride.mounted
      ? {
          x: d.x,
          z: d.z,
          rider: true,
          speed: d.speed,
          braking: d.brakeAmount > 0.65 && d.speed > 2,
          horn: d.horn,
        }
      : player
    // Spread the off-screen work across frames. Never advance footsteps at
    // the accelerated café rate while a resident is in the shot.
    const far = s.inside
    if (far) life.audio.update(life.pool, camera, time, s.time % 1440, true)
    if (far && time - last < 0.6) return
    const elapsed = time - last
    last = time
    if (!far) {
      parked.length = 0
      for (const b of ride.garage) if (!ride.mounted || b !== ride.current) parked.push(b)
    }
    const jump = previous !== undefined && Math.abs(s.time - previous) > 45
    previous = s.time
    game.street.wet = rainfall.value > 0.2
    population.update(roster, far)
    step(elapsed, far ? { x: 999, z: 999 } : watch, rainfall.value, blocked, parked)
    separate(roster, population.staff, blocked)
    for (const a of roster) {
      const dist = Math.hypot(a.x - camera.position.x, a.z - camera.position.z)
      a.visible = !far && a.action !== 'inside' && dist < (mobile ? 17 : 25)
      const entering = a.visible && !a.model?.actor.visible
      if (a.model) a.model.actor.visible = a.visible
      if (!a.visible) continue
      if (!a.model) {
        a.model = movingPerson(a, shade)
        scene.add(a.model.actor)
      }
      a.greeting = Math.max(0, (a.greeting || 0) - elapsed)
      if (!ride.mounted && !game.seated && dist < 2.5 && time > voiceAt && canChat(a)) {
        const reply = conversation(s, a, game.street.wet, true)
        if (reply) {
          a.greeting = 1.8
          voiceAt = time + 10
          life.audio.speak(reply.audio, dist, a, camera)
          game.street.greet(a.p.name + ' · ' + reply.text)
        }
      }
      a.elapsed = (a.elapsed || 0) + elapsed
      if (entering || jump || dist < 8 || a.elapsed > 0.09) {
        a.model.display(time, jump || entering ? 1 : a.elapsed, dist, watch)
        a.elapsed = 0
      }
      if (dist < 8 && time > voiceAt) {
        const other = a.partner !== null
        const atTable = other && (a.action === 'teaVisit' || a.action === 'mend')
        const text = a.reaction
          ? 'Coi chừng nghen!'
          : atTable
            ? a.action === 'mend'
              ? 'Ừ, ghé qua đây uống miếng nước.'
              : 'Bữa nay khỏe không?'
            : a.action === 'chat' && other
              ? a.i % 2
                ? 'Đi chợ về hả chị?'
                : 'Bữa nay khỏe không?'
              : a.action === 'buy' && a.place === 'lien'
                ? 'Cho em ly cà phê sữa đá nghen.'
                : a.action === 'pickup'
                  ? 'Có đơn chưa chị?'
                  : a.action === 'setup'
                    ? 'Ghé mua đi cô ơi!'
                    : a.i === 0 && dist < 2 && Math.sin(time * 0.13) > 0.96
                      ? 'Đi làm hả con?'
                      : null
        if (text && time > (a.lastLine || 0)) {
          if (atTable) life.audio.street?.say(text, dist, a, camera, true, a.p.age > 45 ? 0.92 : 1)
          else life.audio.speak(text, dist, a, camera)
          voiceAt = time + 8
          a.lastLine = time + 55
        }
      }
      if (a.lastAction !== a.action) {
        if (!entering && dist < 9) {
          if (a.action === 'travel' && a.p.bike !== null) life.audio.foley('start', a, camera, false)
          else if (a.action === 'coffee' || a.action === 'eat') life.audio.foley('chair', a, camera, false)
        }
        a.lastAction = a.action
      }
      if (time > (a.soundAt || 0) && dist < 9) {
        const midX = (camera.position.x + a.x) * 0.5,
          midZ = (camera.position.z + a.z) * 0.5
        life.audio.foley(a.action, a, camera, !ok(midX, midZ))
        a.soundAt = time + 2.4 + 2 * Math.sin(a.i + time) ** 2
      }
    }
    extras.status = extras.update(time, elapsed, watch, game.street.wet, roster, population.staff)
    const min = s.time % 1440
    for (const door of doors) {
      const { panel, shop, y } = door
      const near = !far && camera.position.distanceToSquared(panel.position) < 33 ** 2
      const closed = min < shop.open || min >= shop.close
      const active =
        s.activity?.venue === game.shops.indexOf(shop) ||
        (s.job?.p === game.shops.indexOf(shop) && !s.job.picked)
      const target =
        closed && !active && Math.hypot(player.x - shop.counter.x, player.z - shop.counter.z) > 1.4 ? 1 : 0
      if (near && door.target !== undefined && target !== door.target)
        life.audio.foley('shutter', panel.position, camera, false)
      door.target = target
      door.amount =
        door.amount === undefined || !near || jump
          ? target
          : door.amount + T.MathUtils.clamp(target - door.amount, -dt * 0.4, dt * 0.4)
      panel.visible = near && door.amount > 0.001
      if (panel.visible) {
        panel.scale.y = door.amount * 2.6
        panel.position.y = y + 2.75 - panel.scale.y * 0.5
        panel.updateMatrixWorld(true)
      }
    }
  }
  return {
    roster,
    extras,
    update,
    population,
    save() {
      save()
      population.save()
    },
  }
}
