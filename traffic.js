import { approach, speedLimit } from './signals.mjs'
import { distantMesh } from './street-lod.js'
import { errand, errandSpeed, passLine, walkers, cross, shopper } from './road-users.mjs'
import { movingPerson, staffedPerson, modern, trafficCrew } from './cast.js'
import { pavement } from './surface.mjs'
import { rainfall } from './rain.js'
import { litMaterial, bikeLights } from './evening.js'
import { idleMotion, rainCape } from './tailoring.js'
import { characterMaterial } from './portrait.js'
import * as T from 'three'
import { streetZ as Z } from './drive.mjs'
import { vehicle, resident, trafficModels } from './people.js'
import { neighborhoodAudio } from './sound.js'

// Right-hand circulation. Turn back before each barrier. One courier
// takes the extra loop through the flared entrance to the alley.
function route(i) {
  const east = i === 8 || i === 9,
    high = i === 10,
    cross = i === 11
  const points = []
  function add(x, z) {
    points.push(high || cross ? new T.Vector3(135 - z, high ? 6.03 : 0, Z + x) : new T.Vector3(x, 0, Z + z))
  }
  const width = cross ? 7.6 : high ? 2.3 : east ? (i === 8 ? 2.25 : 5.31) : 2.1 + 0.43 * Math.sin(i * 5)
  function straight(a, b, s) {
    const n = Math.max(6, Math.ceil(Math.abs(b - a) / 8))
    for (let j = 0; j <= n; j++) {
      const x = a + ((b - a) * j) / n
      add(x, s * (width + 0.22 * Math.sin(x * 0.29 + i)))
    }
  }
  function turn(x, z, r, a) {
    for (let j = 1; j < 9; j++)
      add(x + r * Math.sin(a + (j * Math.PI) / 8), z + r * Math.cos(a + (j * Math.PI) / 8))
  }
  if (east || high || cross) {
    const left = cross ? -40 : high ? -46 : -29,
      right = cross ? 40 : high ? 46 : i === 8 ? 261 : 266
    for (let j = 0; j < 2; j++) {
      const s = j ? -1 : 1
      // Carry both flows through the old map seam. A U-turn here used to
      // block the courier between opposing streams at the start of the avenue.
      const westWidth = i === 9 ? 3.84 : width
      const samples = east ? 36 : 24
      for (let k = 0; k <= samples; k++) {
        const x = (j ? right : left) + (s * (right - left) * k) / samples
        const lane = westWidth + (width - westWidth) * T.MathUtils.smoothstep(x, 55, 68)
        add(x, s * (lane + 0.18 * Math.sin(k * 0.71 + i)))
      }
      turn(j ? left : right, 0, j ? westWidth : width, j ? Math.PI : 0)
    }
  } else {
    if (i === 0) {
      straight(-29, -5, 1)
      add(-3, 2.22)
      add(-1.55, 3.21)
      add(-1, 5)
      add(-0.97, 7.35)
      turn(0, 7.35, 0.97, -Math.PI / 2)
      add(1, 5)
      add(1.55, 3.21)
      add(3, 2.22)
      straight(5, 261, 1)
    } else straight(-29, 261, 1)
    turn(261, 0, width, 0)
    straight(261, -29, -1)
    turn(-29, 0, width, Math.PI)
  }
  points.pop()
  const path = new T.CatmullRomCurve3(points, true)
  path.arcLengthDivisions = 900
  path.updateArcLengths()
  return path
}
// Reuse the arc-length samples on through routes instead of doing five
// binary searches and spline evaluations per vehicle per simulation step.
// Shop approaches keep the original spline for precise parking.
function roadSamples(path) {
  const length = path.getLength()
  const n = Math.ceil(length / 0.05)
  const data = new Float32Array((n + 1) * 2),
    point = new T.Vector3()
  for (let i = 0; i <= n; i++) {
    path.getPointAt(i / n, point)
    data[i * 2] = point.x
    data[i * 2 + 1] = point.z
  }
  return (d, out) => {
    const u = ((d % length) * n) / length,
      i = Math.min(n - 1, Math.floor(u)),
      t = u - i
    out.set(data[i * 2] * (1 - t) + data[i * 2 + 2] * t, 0, data[i * 2 + 1] * (1 - t) + data[i * 2 + 3] * t)
  }
}
const forward = new T.Vector3(),
  ahead = new T.Vector3()
// Measure clearance from the whole moving scooter, including the fork and rack.
function gapSquared(dx, dz, dir) {
  const t = T.MathUtils.clamp(dx * dir.x + dz * dir.z, -0.68, 0.68)
  return (dx - t * dir.x) ** 2 + (dz - t * dir.z) ** 2
}
export function traffic(scene, camera, ride, shade, places, economy, mobile) {
  const audio = neighborhoodAudio()
  const clock = { value: 0 }
  // Four shared dye lots for the same traffic meshes. Plain shirts and the
  // dotted sun jacket vary by slot. Leave faces, paint and logos alone.
  const fabrics = [0xffffff, 0x7fa6b7, 0xffba99, 0x746d86].map((color) => {
    const rider = characterMaterial(),
      compile = rider.onBeforeCompile
    rider.customProgramCacheKey = () => 'traffic-motion'
    rider.onBeforeCompile = (shader) => {
      compile(shader)
      shader.uniforms.streetTime = clock
      shader.uniforms.dye = { value: new T.Color(color) }
      shader.vertexShader =
        'uniform vec3 dye;uniform float streetTime;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
      if((finish.z==-.25 || floor(-finish.z)==5.) && finish.y>=0.) vColor.rgb*=dye;
      // A moving bike must not speed up the rider's breathing.
      float offset=dot(dye,vec3(3.,7.,11.));
      float pulse=sin(streetTime*1.25+offset);
      float torso=smoothstep(1.06,1.43,position.y);
      transformed.z+=torso*.015*pulse;
      transformed.x+=torso*.012*sin(streetTime*.96+offset);
      #include <project_vertex>`,
        )
    }
    return litMaterial(rider)
  })
  const material = fabrics[0]
  const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches
  const clothing = litMaterial(idleMotion(characterMaterial(), clock))
  const people = places.map(({ id, pose, matrix }) => {
    const mesh = staffedPerson(resident, id, pose, clothing)
    mesh.userData.pose = pose
    mesh.applyMatrix4(matrix)
    mesh.updateMatrixWorld(true)
    scene.add(mesh)
    return mesh
  })
  const count = mobile ? 6 : 8
  const routes = [8, 9, 10, 11].map(route)
  const samples = routes.map(roadSamples)
  const farModels = [],
    getModel = trafficModels(material)
  const pool = Array.from({ length: count + 66 }, (_, i) => {
    const j = i - count,
      band = j < 0 ? -1 : j < 24 ? 0 : j < 42 ? 1 : j < 48 ? 2 : 3
    const trip = errand(i)
    const path = trip?.path ?? (band < 0 ? route(i) : routes[band]),
      length = path.getLength()
    const variant = (j < 0 ? i : j + 8) % 8
    const far = (farModels[variant] ??= vehicle(variant, true, material, modern)).clone()
    const fabric = fabrics[Math.floor(i / 8) % fabrics.length]
    far.material = fabric
    const shadow = new T.Mesh(new T.PlaneGeometry(1.21, 2.65), shade)
    shadow.rotation.x = -Math.PI / 2
    const group = new T.Group()
    group.add(far, shadow)
    scene.add(group)
    const d = trip
      ? trip.phase * length
      : band < 0
        ? (21 + (i * length) / count) % length
        : (((j + [0.14, 0.47, 0.39, 0.24][band] + 0.19 * Math.sin(j * 2.6)) * length) /
            [24, 18, 6, 18][band]) %
          length
    path.getPointAt(d / length, group.position)
    return {
      i,
      band,
      variant,
      errand: trip,
      path,
      sample: samples[band] ?? ((d, out) => path.getPointAt((d % length) / length, out)),
      length,
      group,
      far,
      shadow,
      d,
      speed: 3.4,
      spin: 0,
      offset: 0,
      p: group.position,
      dir: new T.Vector3(),
      wait: 0,
    }
  })
  const crossing = walkers()
  // Rainwear shares the baked rider transform, including the bike lean.
  const cape = rainCape(new T.Group())
  cape.material.color.set(0xffffff)
  cape.material.side = T.DoubleSide
  const coats = new T.InstancedMesh(cape.geometry, cape.material, pool.length * 2)
  coats.frustumCulled = false
  coats.instanceMatrix.setUsage(T.DynamicDrawUsage)
  coats.visible = false
  scene.add(coats)
  const dyes = [0x24548e, 0x715785, 0xc58d2c, 0x3d636c, 0x963638, 0x334b74].map((c) => new T.Color(c))
  const rear = new T.Matrix4().makeTranslation(0, 0.045, -0.43),
    back = new T.Matrix4()
  const lamps = bikeLights(scene, ride, pool)
  let time = 0,
    minute = 420,
    neighbors = []
  function step(dt, seatedPlayer) {
    time += dt
    const player = seatedPlayer || (ride.mounted ? ride.drive : camera.position)
    for (const a of crossing) cross(a, pool, player, ride.mounted, dt, minute, rainfall.value)
    const noseX = ride.mounted ? 0.66 * Math.sin(player.yaw) : 0
    const noseZ = ride.mounted ? 0.66 * Math.cos(player.yaw) : 0
    for (const b of pool) {
      const { p, length, dir, i } = b
      if (b.offDuty) {
        b.speed = 0
        continue
      }
      b.sample(b.d + 0.14, ahead)
      b.sample(b.d, forward)
      dir.subVectors(ahead, forward).normalize()
      const sideRoad = i === 0 && p.z > Z + 3.2,
        corner =
          b.band >= 0
            ? p.x > 260 || (b.band < 2 && p.x < -26)
            : p.x < -26 || p.x > 260 || sideRoad || (!i && p.z > Z && Math.abs(p.x) < 5)
      if (!i && p.z > Z && p.x < -3.4 && p.x + dir.x * b.speed * dt >= -3.4) audio.beep(b)
      let goal = corner ? (sideRoad ? 1.37 : 2.48) : 4.8 + 0.76 * Math.sin(i * 2.57 + time * 0.23)
      if ((b.band >= 0 || p.x > 32) && !corner) goal += 2.85
      if (b.band === 3) {
        // Cross traffic yields to the commercial road before entering it.
        const ahead = (Z - p.z) * dir.z
        if (
          ahead > 8.2 &&
          ahead < 18 &&
          pool.some((o) => o.band >= 0 && o.band < 2 && Math.abs(o.p.x - p.x) < 10 && !o.offDuty)
        )
          goal = Math.min(goal, Math.max(0, (ahead - 9) * 1.34))
      }
      if (b.errand) goal = errandSpeed(b, dt, pool, minute)
      goal *= (b.profile?.speed ?? 1) * (1 - 0.31 * rainfall.value)
      let target = passLine(b, pool, dt)
      if (b.band !== 2)
        for (const a of crossing) {
          if (!a.visible) continue
          const dx = a.x - p.x,
            dz = a.z - p.z
          if (Math.abs(dx) > 13 || Math.abs(dz) > 10) continue
          const along = dx * dir.x + dz * dir.z
          if (along <= 0 || along > 13) continue
          const space = dz * a.side
          // Once a front wheel has entered the crossing, clear it while
          // the pedestrian waits instead of blocking each other.
          if (along < 1.48 && Math.abs(space) > 0.67) continue
          // Yield to a walker entering this lane. Leave the other half
          // of the road flowing until they reach the centre line.
          if ((a.moving || a.request) && space > -0.68 && space < Math.min(a.curb + 0.6, 2.05 + along * 0.39))
            goal = Math.min(goal, Math.max(0, (along - 2.15) * 1.28))
          else if (Math.abs(dx * dir.z - dz * dir.x) < 0.72)
            goal = Math.min(goal, Math.max(0, (along - 1.55) * 1.55))
        }
      function avoid(x, z, r, human) {
        const dx = x - p.x,
          dz = z - p.z
        const along = dx * dir.x + dz * dir.z,
          side = dx * dir.z - dz * dir.x
        // Across an alley mouth, keep the crossing corridor clear instead
        // of swerving along it and stopping beside the rider's front tyre.
        if (human && ride.mounted && Math.abs(noseX * dir.x + noseZ * dir.z) < 0.4) {
          const approach = (dx * noseX + dz * noseZ) / 0.66
          const range = 1.7 + Math.min(3.5, Math.max(0, player.speed) * 0.75)
          if (along > 1.18 && along < 9 && approach < 1.5 && approach > -range) {
            goal = Math.min(goal, Math.max(0, (along - 2.25) * 1.55))
          }
          return
        }
        if (
          human &&
          !b.errand &&
          along >= -2.1 &&
          along < 7 &&
          !corner &&
          Math.abs(side + b.offset) < r + 0.24
        )
          target = side + b.offset > 0 ? -1.32 : 1.32
        if (along < -0.25 || along > 8 || Math.abs(side) > r + 0.24) return
        if (Math.abs(side) < r) goal = Math.min(goal, Math.max(0, (along - (human ? 1.68 : 2.32)) * 1.24))
      }
      if (b.band !== 2)
        for (const a of neighbors)
          if (a.visible && Math.abs(a.x - p.x) < 9 && Math.abs(a.z - p.z) < 9) avoid(a.x, a.z, 0.76, false)
      if (b.band !== 2) avoid(player.x, player.z, ride.mounted ? 1.07 : 0.84, true)
      if (b.band !== 2 && !ride.mounted) avoid(ride.drive.x, ride.drive.z, 1, true)
      let left = -Infinity,
        right = Infinity,
        clearAhead = Infinity
      for (const other of pool)
        if (
          b !== other &&
          Math.abs(other.p.x - p.x) < 10 &&
          Math.abs(other.p.z - p.z) < 10 &&
          (b.band === 2) === (other.band === 2) &&
          !other.offDuty
        ) {
          avoid(other.p.x, other.p.z, 0.94, false)
          // A leader can slow down during a pass. Keep the parallel track
          // occupied until there is room to merge, even after a timeout.
          const x = other.p.x - p.x,
            z = other.p.z - p.z
          const along = x * dir.x + z * dir.z,
            lateral = x * dir.z - z * dir.x
          if (Math.abs(along) < 2.4 && Math.abs(lateral) < 1.6) {
            if (lateral > 0) right = Math.min(right, Math.max(0, lateral - 0.98))
            else left = Math.max(left, Math.min(0, lateral + 0.98))
            if (along > 0 && Math.abs(lateral) < 0.88 && dir.dot(other.dir) > 0.75)
              clearAhead = Math.min(clearAhead, Math.max(0, along - 1.98))
          }
        }
      const oldOffset = b.offset
      const sweep = dt * Math.min(1.5, 0.32 + b.speed * 0.48)
      b.offset += T.MathUtils.clamp(target - b.offset, Math.max(left, -sweep), Math.min(right, sweep))
      if (b.pass) goal = Math.min(goal, 4.4)
      b.wait = goal < 0.3 ? b.wait + dt : 0
      if (b.wait > 1.5) {
        audio.beep(b)
        b.wait = -7
      }
      b.braking = goal < b.speed - 0.35 || b.wait !== 0
      b.signal =
        b.band >= 0
          ? corner
            ? -1
            : 0
          : p.x < -25 || p.x > 259
            ? -1
            : !i && p.z > Z && Math.abs(p.x) < 6
              ? p.z > Z + 6
                ? -1
                : 1
              : 0
      if (b.errand) b.signal = b.turn
      else if (b.pass && Math.abs(b.offset - target) > 0.2) b.signal = Math.sign(target - b.offset)
      b.speed += Math.max(-6 * dt, Math.min(1.76 * dt, goal - b.speed))
      const stop = b.band === 2 ? Infinity : speedLimit(approach(p.x, p.z, dir.x, dir.z, 0.94), dt)
      b.speed = Math.min(b.speed, clearAhead / dt, stop)
      // Final clearance check also handles a sudden pedestrian crossing.
      const px = p.x,
        pz = p.z,
        d = b.d
      b.d = (b.d + dt * b.speed) % length
      b.sample(b.d, p)
      forward.copy(p)
      p.x += dir.z * b.offset
      p.z -= dir.x * b.offset
      const dx = player.x - p.x,
        dz = player.z - p.z
      // The rider controller checks three contact points. Traffic must yield to
      // the same envelope or a turning scooter can pin the rear wheel in place.
      if (
        b.band !== 2 &&
        Math.abs(dx) < 3 &&
        Math.abs(dz) < 3 &&
        dx * dir.x + dz * dir.z > 0 &&
        (gapSquared(dx, dz, dir) < (ride.mounted ? 0.86 : 0.51) ** 2 ||
          (ride.mounted &&
            (gapSquared(dx + noseX, dz + noseZ, dir) < 0.68 ** 2 ||
              gapSquared(dx - noseX, dz - noseZ, dir) < 0.68 ** 2)))
      ) {
        b.speed = 0
        b.d = d
        p.x = px
        p.z = pz
      }
      // Reserve the space occupied by a crossing resident even when
      // steering avoidance runs out of room on a bend.
      if (
        b.band !== 2 &&
        (neighbors.some(
          (a) =>
            a.visible &&
            Math.abs(a.x - p.x) < 1.4 &&
            Math.abs(a.z - p.z) < 1.4 &&
            gapSquared(a.x - p.x, a.z - p.z, dir) < 0.31 &&
            Math.hypot(a.x - p.x, a.z - p.z) < Math.hypot(a.x - px, a.z - pz),
        ) ||
          crossing.some(
            (a) =>
              a.visible &&
              Math.abs(a.x - p.x) < 1.5 &&
              gapSquared(a.x - p.x, a.z - p.z, dir) < 0.38 &&
              Math.hypot(a.x - p.x, a.z - p.z) < Math.hypot(a.x - px, a.z - pz),
          ))
      ) {
        b.speed = 0
        b.d = d
        p.x = px
        p.z = pz
      }
      if (b.d === d && p.x === px && p.z === pz) b.offset = oldOffset
      b.spin += (dt * b.speed) / 0.289
      p.y =
        b.band === 2
          ? 6.03
          : pavement(p.x, p.z) + (p.z < Z + 5.2 ? 0.019 : 0.004) + 0.004 * Math.sin(p.x * 3.6 + p.z * 2)
      b.sample(b.d + 0.74, ahead)
      if (b.d === d) b.sample(b.d, forward)
      ahead.sub(forward).normalize()
      const angle = Math.atan2((b.offset - oldOffset) / dt, Math.max(1.5, b.speed))
      b.steer = (b.steer || 0) + (angle - (b.steer || 0)) * (1 - Math.exp(-dt * 9))
      b.group.rotation.y = Math.atan2(dir.x, dir.z) + b.steer
      if (b.errand) {
        b.wet = rainfall.value > 0.25
        shopper(b)
      }
      b.lean = T.MathUtils.clamp((dir.x * ahead.z - dir.z * ahead.x) * b.speed * 0.45, -0.23, 0.23)
    }
  }

  function showPerson(a, visible, distance) {
    if (!a) return
    if (visible && !a.model) {
      a.model = movingPerson(a, shade)
      scene.add(a.model.actor)
    }
    if (a.model) a.model.actor.visible = visible
    if (!visible) return
    const dt = time - (a.rendered ?? -1)
    if (distance < 10 || dt > 0.08) {
      a.model.display(time, dt, distance, camera.position)
      a.rendered = time
    }
  }
  function display() {
    if (animate) clock.value = time
    const eye = camera.position
    for (const a of crossing) {
      const d = Math.hypot(eye.x - a.x, eye.z - a.z)
      showPerson(a, d < (economy ? 20 : 29) && a.visible, d)
    }

    coats.count = 0
    for (const mesh of people) {
      const d = eye.distanceTo(mesh.position)
      mesh.visible = d < (economy ? 18 : 28) && mesh.userData.worker?.action !== 'inside'
      if (mesh.visible) mesh.userData.select(d, time)
    }
    for (const b of pool) {
      const distance = eye.distanceTo(b.p)
      b.group.visible =
        !b.offDuty && distance < (b.band >= 0 ? 46 : 65) && (eye.z < -29 || Math.abs(b.p.x) < 3.3)
      if (b.group.visible && !b.near && distance < (b.errand ? 32 : economy ? 18 : 24)) {
        const ready = getModel(b.variant, modern || !!b.errand)
        if (ready) {
          b.near = ready
          b.near.material = b.far.material
          b.group.add(b.near)
        }
      }
      const detailed = b.errand && b.near && b.group.visible && (distance < 24 || b.park > 0)
      if (b.errand) showPerson(b.customer, !!detailed, distance)
      if (!b.group.visible) continue
      if (modern) {
        b.crew ??= trafficCrew(b)
        b.crew(time, distance, !detailed)
      }
      const near = b.errand ? detailed : b.near && distance < (economy ? 9 : 16)
      b.far.visible = !near
      if (!near) {
        const base = farModels[b.variant].geometry
        b.far.geometry = distance > (economy ? 15 : 22) ? distantMesh(base, 0.043) : base
      }
      b.far.rotation.z = b.lean || 0
      if (b.near) {
        b.near.visible = !!near
        b.near.rotation.z = b.lean || 0
        for (const part of b.near.children) {
          if (part.name === 'stand') part.visible = !!b.park && b.customer.seat < 0.8
          else if (part.name !== 'visor') part.rotation.x = b.spin
        }
      }
      b.group.updateMatrixWorld(true)
      if (rainfall.value > 0.2 && !detailed && !b.park) {
        const mat = (near ? b.near : b.far).matrixWorld
        coats.setMatrixAt(coats.count, mat)
        coats.setColorAt(coats.count++, dyes[b.i % dyes.length])
        if (b.variant === 1 || b.variant === 4) {
          coats.setMatrixAt(coats.count, back.multiplyMatrices(mat, rear))
          coats.setColorAt(coats.count++, dyes[(b.i + 1) % dyes.length])
        }
      }
    }
    coats.visible = coats.count > 0
    if (coats.visible) coats.instanceMatrix.needsUpdate = coats.instanceColor.needsUpdate = true
    lamps(time)
  }
  const temporary = []
  function clear(x, z, r) {
    if (api.heavyClear && x > 60 && !api.heavyClear(x, z, r)) return false
    for (const b of temporary) if (Math.abs(x - b.x) < r + b.w && Math.abs(z - b.z) < r + b.d) return false
    if (z > -29) return true
    for (const a of crossing) if (Math.hypot(x - a.x, z - a.z) < r + 0.24 && a.visible) return false
    for (const b of pool) {
      if (b.offDuty || b.band === 2) continue
      if (b.park && b.customer && Math.hypot(x - b.customer.x, z - b.customer.z) < r + 0.23) return false
      const dx = x - b.p.x,
        dz = z - b.p.z
      if (Math.abs(dx) < 2 + r && Math.abs(dz) < 2 + r && gapSquared(dx, dz, b.dir) < (r + 0.305) ** 2)
        return false
    }
    return true
  }
  function update(dt, seatedPlayer, now = 420, locals = []) {
    // Reconstruct shifts on sleep or a developer clock jump. During
    // normal play change duty only outside the traffic visibility bounds.
    const elapsed = Math.abs(now - minute)
    const jump = Math.min(elapsed, 1440 - elapsed) > 45
    minute = now
    for (const b of pool) {
      const { i, p } = b
      const slot = b.profile?.slot ?? i
      const local = (minute + ((slot * 7) % 41) - 20 + 1440) % 1440
      const reduction =
        local < 300 || local >= 1320
          ? 0.82
          : local < 410 || local >= 1170
            ? 0.48
            : local >= 780 && local < 960
              ? 0.56
              : local < 540 || (local >= 960 && local < 1140)
                ? 0.02
                : 0.26
      if (
        jump ||
        b.offDuty === undefined ||
        camera.position.distanceToSquared(p) > (b.band >= 0 ? 47 : 66) ** 2 ||
        (camera.position.z >= -29 && Math.abs(p.x) > 3.4)
      )
        b.offDuty =
          i !== 0 &&
          (b.profile?.shift === 'night'
            ? local >= 360 && local < 1000
            : local < 300 || local >= 1320 || ((slot * 17) % 53) / 53 < reduction)
    }
    neighbors = locals
    // A 30 Hz frame fits one traffic step, even with timer jitter.
    const n = Math.ceil(dt / 0.034)
    for (let j = 0; j < n; j++) step(dt / n, seatedPlayer)
    audio.update(pool, camera, time, minute)
  }
  const api = { temporary, display, update, pool, clear, people, audio, crossing }
  return api
}
