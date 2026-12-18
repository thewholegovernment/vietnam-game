import { litMaterial, late, bikeLights } from './evening.js'
import { idleMotion } from './tailoring.js'
import { characterMaterial } from './portrait.js'
import * as T from 'three'
import { streetZ as Z } from './drive.mjs'
import { vehicle, resident } from './people.js'
import { neighborhoodAudio } from './sound.js'

// Right-hand circulation. Turn back before each barrier. One courier
// takes the extra loop through the flared entrance to the alley.
function route(i) {
  const points = []
  function add(x, z) {
    points.push(new T.Vector3(x, 0, Z + z))
  }
  const width = 2.1 + 0.43 * Math.sin(i * 5)
  function straight(a, b, s) {
    for (let j = 0; j <= 6; j++) {
      const x = a + ((b - a) * j) / 6
      add(x, s * (width + 0.22 * Math.sin(x * 0.29 + i)))
    }
  }
  function turn(x, z, r, a) {
    for (let j = 1; j < 9; j++)
      add(x + r * Math.sin(a + (j * Math.PI) / 8), z + r * Math.cos(a + (j * Math.PI) / 8))
  }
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
    straight(5, 29, 1)
  } else straight(-29, 29, 1)
  turn(29, 0, width, 0)
  straight(29, -29, -1)
  turn(-29, 0, width, Math.PI)
  points.pop()
  const path = new T.CatmullRomCurve3(points, true)
  path.arcLengthDivisions = 900
  path.updateArcLengths()
  return path
}
const forward = new T.Vector3(),
  ahead = new T.Vector3()
export function traffic(scene, camera, ride, shade, places, economy, mobile) {
  const audio = neighborhoodAudio()
  const clock = { value: 0 }
  const rider = characterMaterial(),
    compile = rider.onBeforeCompile
  rider.customProgramCacheKey = () => 'traffic-motion'
  rider.onBeforeCompile = (shader) => {
    compile(shader)
    shader.uniforms.streetTime = clock
    shader.vertexShader =
      'uniform float streetTime;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
      float pulse=sin(streetTime*1.25+modelMatrix[3].x*.24+modelMatrix[3].z);
      float torso=smoothstep(1.06,1.43,position.y);
      transformed.z+=torso*.015*pulse;
      transformed.x+=torso*.012*sin(streetTime*.96+modelMatrix[3].z);
      #include <project_vertex>`,
      )
  }
  const material = litMaterial(rider)
  const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches
  const clothing = litMaterial(idleMotion(characterMaterial(), clock))
  const people = places.map(({ id, pose, matrix }) => {
    const mesh = resident(id, pose, clothing)
    mesh.applyMatrix4(matrix)
    mesh.updateMatrixWorld(true)
    scene.add(mesh)
    return mesh
  })
  const count = mobile ? 6 : 8
  const pool = Array.from({ length: count }, (_, i) => {
    const path = route(i),
      length = path.getLength()
    const far = vehicle(i, true, material)
    const shadow = new T.Mesh(new T.PlaneGeometry(1.21, 2.65), shade)
    shadow.rotation.x = -Math.PI / 2
    const group = new T.Group()
    group.add(far, shadow)
    scene.add(group)
    const d = (21 + (i * length) / count) % length
    path.getPointAt(d / length, group.position)
    return {
      i,
      path,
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
  const lamps = bikeLights(scene, ride, pool)
  let time = 0
  function step(dt) {
    time += dt
    const player = ride.mounted ? ride.drive : camera.position
    for (const b of pool) {
      const { p, path, length, dir, i } = b
      b.offDuty = i >= pool.length - Math.round(late.value * pool.length * 0.5)
      if (b.offDuty) {
        b.speed = 0
        continue
      }
      path.getPointAt(((b.d + 0.14) % length) / length, ahead)
      path.getPointAt(b.d / length, forward)
      dir.subVectors(ahead, forward).normalize()
      const sideRoad = i === 0 && p.z > Z + 3.2,
        corner = Math.abs(p.x) > 26 || sideRoad || (!i && p.z > Z && Math.abs(p.x) < 5)
      if (!i && p.z > Z && p.x < -3.4 && p.x + dir.x * b.speed * dt >= -3.4) audio.beep(b)
      let goal = corner ? (sideRoad ? 1.37 : 2.48) : 4.8 + 0.76 * Math.sin(i * 2.57 + time * 0.23)
      let target = 0
      function avoid(x, z, r, human) {
        const dx = x - p.x,
          dz = z - p.z
        const along = dx * dir.x + dz * dir.z,
          side = dx * dir.z - dz * dir.x
        if (human && along >= -2.1 && along < 7 && !corner && Math.abs(side + b.offset) < r + 0.24)
          target = side + b.offset > 0 ? -1.32 : 1.32
        if (along < -0.25 || along > 8 || Math.abs(side) > r + 0.24) return
        if (Math.abs(side) < r) goal = Math.min(goal, Math.max(0, (along - (human ? 1.68 : 2.32)) * 1.24))
      }
      avoid(player.x, player.z, ride.mounted ? 1.07 : 0.84, true)
      if (!ride.mounted) avoid(ride.drive.x, ride.drive.z, 1, true)
      for (const other of pool) if (b !== other && !other.offDuty) avoid(other.p.x, other.p.z, 0.94, false)
      b.offset += Math.max(-dt * 1.3, Math.min(dt * 1.3, target - b.offset))
      b.wait = goal < 0.3 ? b.wait + dt : 0
      if (b.wait > 1.5) {
        audio.beep(b)
        b.wait = -7
      }
      b.braking = goal < b.speed - 0.35 || b.wait !== 0
      b.signal = Math.abs(p.x) > 25 ? -1 : !i && p.z > Z && Math.abs(p.x) < 6 ? (p.z > Z + 6 ? -1 : 1) : 0
      b.speed += Math.max(-6 * dt, Math.min(1.76 * dt, goal - b.speed))
      // Final clearance check also handles a sudden pedestrian crossing.
      const px = p.x,
        pz = p.z,
        d = b.d
      b.d = (b.d + dt * b.speed) % length
      path.getPointAt(b.d / length, p)
      p.x += dir.z * b.offset
      p.z -= dir.x * b.offset
      const dx = player.x - p.x,
        dz = player.z - p.z
      const along = T.MathUtils.clamp(dx * dir.x + dz * dir.z, -0.67, 0.67)
      if (
        (dx - along * dir.x) ** 2 + (dz - along * dir.z) ** 2 < (ride.mounted ? 0.86 : 0.51) ** 2 &&
        dx * dir.x + dz * dir.z > 0
      ) {
        b.speed = 0
        b.d = d
        p.x = px
        p.z = pz
      }
      b.spin += (dt * b.speed) / 0.289
      p.y = (p.z < Z + 5.2 ? 0.019 : 0.004) + 0.004 * Math.sin(p.x * 3.6 + p.z * 2)
      path.getPointAt(((b.d + 0.74) % length) / length, ahead)
      path.getPointAt(b.d / length, forward)
      ahead.sub(forward).normalize()
      b.group.rotation.y = Math.atan2(dir.x, dir.z)
      b.lean = T.MathUtils.clamp((dir.x * ahead.z - dir.z * ahead.x) * b.speed * 0.45, -0.23, 0.23)
    }
  }
  // Warm one chassis at a time while approaching the street.
  function display() {
    if (animate) clock.value = time
    const eye = camera.position
    let built = false
    for (const mesh of people) {
      const d = eye.distanceTo(mesh.position)
      mesh.visible = d < (economy ? 18 : 28)
      if (mesh.visible) mesh.userData.select(d)
    }
    for (const b of pool) {
      const distance = eye.distanceTo(b.p)
      b.group.visible = !b.offDuty && distance < 65 && (eye.z < -29 || Math.abs(b.p.x) < 3.3)
      if (!b.group.visible) continue
      if (!b.near && (!built || distance < 9) && distance < (economy ? 13 : 19)) {
        built = true
        b.near = vehicle(b.i, false, material)
        b.group.add(b.near)
      }
      const near = b.near && distance < (economy ? 9 : 16)
      b.far.visible = !near
      b.far.rotation.z = b.lean || 0
      if (b.near) {
        b.near.visible = !!near
        b.near.rotation.z = b.lean || 0
        for (const wheel of b.near.children) wheel.rotation.x = b.spin
      }
      b.group.updateMatrixWorld(true)
    }
    lamps(time)
  }
  function clear(x, z, r) {
    if (z > -30) return true
    for (const b of pool) {
      if (b.offDuty) continue
      const dx = x - b.p.x,
        dz = z - b.p.z
      const t = T.MathUtils.clamp(dx * b.dir.x + dz * b.dir.z, -0.68, 0.68)
      if ((dx - t * b.dir.x) ** 2 + (dz - t * b.dir.z) ** 2 < (r + 0.305) ** 2) return false
    }
    return true
  }
  function update(dt) {
    const n = Math.ceil(dt / 0.025)
    for (let j = 0; j < n; j++) step(dt / n)
    audio.update(pool, camera, time)
  }
  return { display, update, pool, clear, people, audio }
}
