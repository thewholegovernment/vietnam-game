import { register } from './solid-geometry.mjs'
import { shape, radius, contact } from './collision.mjs'
import { gesture, ease } from './motion.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { centre, origin, floor, mattress } from './building.mjs'
export function rental(world, camera, grid) {
  const scene = new T.Group()
  scene.position.set(origin, floor, centre)
  scene.rotation.y = Math.PI / 2
  world.add(scene)
  const cream = 0xded6ba,
    wood = 0x854d30,
    blue = 0x196573,
    dark = 0x282727,
    white = 0xf6f1dd,
    steel = 0x8c9695
  function put(g, c, x, y, z) {
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: c, roughness: 0.76 }))
    scene.add(m)
    m.position.set(x, y, z)
    return m
  }
  const box = (c, x, y, z, w, h, d, r = 0) =>
    put(r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d), c, x, y, z)
  const can = (c, x, y, z, r, h) => put(new T.CylinderGeometry(r, r, h, 20), c, x, y, z)
  for (const s of [-1, 1]) {
    box(cream, 2.04 * s, 1.5, 0, 0.08, 3, 4.6)
    if (s > 0) box(cream, 0, 1.5, 2.29 * s, 4, 3, 0.08)
    box(blue, 2 * s, 0.07, 0, 0.03, 0.14, 4.5)
    if (s > 0) box(blue, 0, 0.07, 2.25 * s, 4, 0.14, 0.03)
  }
  box(white, 0, 3, 0, 4, 0.08, 4.5)
  const tile = document.createElement('canvas')
  tile.width = tile.height = 256
  const c = tile.getContext('2d')
  c.fillStyle = '#c7c2ac'
  c.fillRect(0, 0, 256, 256)
  c.strokeStyle = '#716b60'
  c.lineWidth = 3
  c.strokeRect(0, 0, 256, 256)
  for (let i = 0; i < 18000; i++) {
    c.fillStyle = i % 2 ? '#ffffff1c' : '#362f2415'
    c.fillRect(Math.random() * 256, Math.random() * 256, 2, 2)
  }
  const map = new T.CanvasTexture(tile)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(10, 11)
  map.colorSpace = T.SRGBColorSpace
  box(0xffffff, 0, -0.03, 0, 4, 0.06, 4.5).material.map = map
  // Each floor shares one tiled finish. The stair runs towards the rear.
  const hall = new T.Group()
  hall.position.set(0, -floor, -origin)
  scene.add(hall)
  function slab(color, x, y, z, w, h, d) {
    const m = box(color, x, y - floor, z - origin, w, h, d)
    return m
  }
  function plaque(parent, x, y, z, angle, text, w = 0.42, h = 0.19) {
    const canvas = document.createElement('canvas')
    canvas.width = 384
    canvas.height = 144
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#125361'
    ctx.fillRect(0, 0, 384, 144)
    ctx.strokeStyle = ctx.fillStyle = '#fff1cf'
    ctx.lineWidth = 5
    ctx.strokeRect(7, 7, 370, 130)
    ctx.font = 'bold 96px Arial'
    ctx.textAlign = 'center'
    ctx.fillText(text, 192, 108, 343)
    const tex = new T.CanvasTexture(canvas)
    tex.colorSpace = T.SRGBColorSpace
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex }))
    m.position.set(x, y, z)
    m.rotation.y = angle
    parent.add(m)
  }
  slab(cream, 0, 1.62, 8.09, 4, 3.24, 0.12)
  slab(cream, 0, 2.98, 2.3, 4, 1.4, 0.24)
  slab(cream, 0, 4.85, 2.8, 4, 3.25, 0.15)
  slab(white, 0, 6.3, 6.05, 4, 0.14, 7.4)
  slab(white, 0, -0.035, 5.12, 4, 0.07, 5.76).material.map = map
  slab(white, 0, floor - 0.085, 8.86, 4, 0.17, 1.54).material.map = map
  for (const side of [-1, 1]) {
    slab(cream, side * 1.96, 3.2, 5.94, 0.14, 6.4, 7.32)
    slab(0x85aaa0, side * 1.88, 0.53, 5.19, 0.03, 1.06, 5.8)
    slab(blue, side * 1.86, 1.07, 5.19, 0.025, 0.035, 5.8)
    slab(cream, side * 1.83, 1.26, 2.3, 0.38, 2.52, 0.41)
    for (let j = 0; j < 5; j++) slab(blue, side * (1.61 + j * 0.044), 1.13, 2.21, 0.03, 2.26, 0.35)
    slab(0xd7d195, side * 1.12, 0.006, 3.99, 0.82, 0.008, 0.046)
    for (let i = 0; i < 2; i++) slab(0xd7d195, side * 1.12 + i * 0.84 - 0.42, 0.006, 4.14, 0.035, 0.008, 2.65)
    // Neighbours' pressed steel doors, meter boxes and conduit.
    slab(blue, side * 1.86, floor + 1.08, 8.86, 0.11, 2.16, 1)
    for (let j = -4; j <= 4; j++) slab(0x36747b, side * 1.795, floor + 1.04, 8.86 + j * 0.096, 0.03, 2, 0.078)
    slab(steel, side * 1.74, floor + 1, 9.18, 0.1, 0.035, 0.17)
    plaque(hall, side * 1.77, floor + 1.58, 8.86, (-side * Math.PI) / 2, side > 0 ? '202' : '203')
    for (let j = 0; j < 3; j++) {
      const z = 3.15 + j * 0.34
      slab(steel, side * 1.84, 1.55, z, 0.12, 0.35, 0.27)
      slab(white, side * 1.77, 1.53, z, 0.03, 0.27, 0.22)
      slab(dark, side * 1.75, 1.59, z, 0.02, 0.062, 0.154)
      slab(blue, side * 1.79, 2.47, z, 0.026, 1.5, 0.026)
    }
    for (let j = 0; j < 2; j++) slab(dark, side * (1.34 + j * 0.18), floor + 0.028, 8.9, 0.12, 0.055, 0.28)
    for (let j = 0; j < 18; j++) {
      slab(steel, side * 0.631, (j + 1) * 0.18 + 0.45, 3.725 + j * 0.25, 0.023, 0.9, 0.023)
    }
    slab(wood, side * 0.631, 2.61, 5.85, 0.064, 0.07, 5.54).rotation.x = -Math.atan(0.72)
    slab(blue, side * 1.875, 3.24, 5.85, 0.036, 0.05, 5.54).rotation.x = -Math.atan(0.72)
  }
  for (let i = 0; i < 18; i++) {
    const y = (i + 1) * 0.18,
      z = 3.725 + i * 0.25
    slab(0xaba799, 0, y / 2, z, 1.23, y, 0.25).userData.step = true
    slab(0xe8dfc8, 0, y - 0.018, z - 0.009, 1.27, 0.036, 0.268).userData.step = true
    slab(blue, 0, y + 0.002, z - 0.098, 1.23, 0.004, 0.023)
  }
  plaque(hall, 0, 2.67, 2.44, 0, 'LỐI RA ↓', 1, 0.29)
  plaque(hall, 1.81, 1.85, 2.08, Math.PI, '47/24', 0.37, 0.18)
  for (const z of [4.2, 8.7]) slab(white, 0, 6.18, z, 1.18, 0.075, 0.14).material.emissive.setHex(0xfff6d7)
  // Sliding leaf runs against the landing side of the partition.
  for (const side of [-1, 1]) {
    box(cream, side * 1.27, 1.5, -2.29, 1.46, 3, 0.08)
    box(wood, side * 0.531, 1.11, -2.25, 0.057, 2.22, 0.13)
  }
  box(cream, 0, 2.59, -2.29, 1.1, 0.82, 0.08)
  box(steel, -0.55, 2.19, -2.39, 2.22, 0.05, 0.05)
  const leaf = new T.Group()
  scene.add(leaf)
  const panel = box(wood, 0, 1.08, -2.376, 1.09, 2.16, 0.074)
  leaf.add(panel)
  for (const side of [-1, 1]) {
    for (const x of [-0.245, 0.245])
      leaf.add(box(0x995c38, x, 0.84, -2.376 + side * 0.047, 0.43, 1.43, 0.024))
    for (let j = 0; j < 6; j++)
      leaf.add(box(blue, 0, 1.84 + j * 0.046, -2.376 + side * 0.052, 0.94, 0.03, 0.024))
    leaf.add(box(steel, 0.422, 1, -2.376 + side * 0.086, 0.033, 0.24, 0.072))
    plaque(leaf, 0, 1.67, -2.376 + side * 0.044, side > 0 ? 0 : Math.PI, '201')
  }
  const furnitureStart = scene.children.length
  for (const x of [0.69, -1.6]) {
    box(white, x, 1.31, -2.19, 0.12, 0.17, 0.05)
    for (const i of [-1, 1]) box(dark, x + 0.022 * i, 1.31, -2.157, 0.012, 0.04, 0.02)
  }
  box(wood, -1.32, 0.18, 0.48, 1.26, 0.36, 2.06, 0.018)
  for (const z of [-0.02, 0.98]) {
    box(0xa7643a, -0.687, 0.19, z, 0.018, 0.248, 0.962, 0.008)
    box(steel, -0.668, 0.244, z, 0.027, 0.026, 0.176, 0.01)
  }
  for (const y of [0.368, 0.456]) box(cream, -0.69, y, 0.48, 0.009, 0.008, 1.95, 0.003)
  box(0x708c94, mattress.x, mattress.top - 0.075, mattress.z, mattress.width, 0.15, mattress.length, 0.05)
  // Mattress piping, headboard and a rolled blanket at the foot.
  box(wood, -1.32, 0.455, 1.54, 1.27, 0.84, 0.061, 0.026)
  for (const y of [0.38, 0.45]) box(0xaac9c2, -0.687, y, 0.48, 0.011, 0.009, 1.97, 0.004)
  for (let i = 0; i < 6; i++) box(0x925934, -1.85 + i * 0.21, 0.699, 1.502, 0.176, 0.263, 0.019, 0.009)
  box(white, -1.3, 0.54, 1.21, 0.78, 0.18, 0.41, 0.08)
  box(0x9b5143, -1.32, 0.531, -0.36, 1.24, 0.092, 0.35, 0.043)
  for (let i = 0; i < 7; i++) box(0xe5b499, -1.32, 0.578, -0.484 + i * 0.039, 1.18, 0.006, 0.013)
  box(steel, 1.62, 0.58, -1.8, 0.65, 1.16, 0.65, 0.04)
  box(dark, 1.62, 0.8, -1.8, 0.66, 0.022, 0.66)
  for (const [y, h] of [
    [0.59, 0.308],
    [0.962, 0.216],
  ])
    box(dark, 1.38, y, -1.463, 0.026, h, 0.046, 0.012)
  for (let i = 0; i < 6; i++) box(dark, 1.291, 0.077 + 0.016 * i, -1.79, 0.008, 0.007, 0.36)
  box(white, 1.51, 0.7, -1.47, 0.15, 0.17, 0.01)
  for (let i = 0; i < 3; i++) {
    can(blue, 1.48 + i * 0.13, 1.3, -1.8, 0.053, 0.28)
    can(white, 1.48 + i * 0.13, 1.46, -1.8, 0.027, 0.042)
  }
  box(wood, 1.68, 0.72, -0.64, 0.6, 0.05, 1.48)
  for (const x of [1.45, 1.9]) for (const z of [-1.29, -0.04]) box(steel, x, 0.35, z, 0.035, 0.7, 0.035)
  // Enamel cooker, latch, insulated handles, steam vent and indicator.
  can(white, 1.65, 0.9, -1, 0.194, 0.3)
  for (const side of [-1, 1]) box(dark, 1.65, 0.983, -1 + side * 0.214, 0.117, 0.043, 0.074, 0.018)
  box(blue, 1.457, 0.87, -1, 0.035, 0.109, 0.12, 0.015)
  box(cream, 1.431, 0.847, -1, 0.03, 0.022, 0.066, 0.007)
  box(0xbd3018, 1.437, 0.897, -1, 0.013, 0.013, 0.027, 0.005)
  can(steel, 1.73, 1.086, -1.08, 0.026, 0.024)
  for (let i = 0; i < 4; i++)
    box(
      [blue, white, wood, cream][i],
      1.29,
      0.986 - i * 0.09,
      -1.84 + 0.04 * (i % 2),
      0.021,
      0.054,
      0.061,
      0.008,
    )
  can(blue, 1.65, 1.055, -1, 0.2, 0.05)
  can(dark, 1.65, 1.1, -1, 0.05, 0.05)
  box(dark, 1.68, 0.78, -0.32, 0.45, 0.055, 0.44)
  can(steel, 1.68, 0.88, -0.32, 0.145, 0.16)
  box(wood, 1.46, 0.91, -0.32, 0.23, 0.038, 0.04)
  const red = 0xb12724
  box(red, 1, 0.42, -0.56, 0.39, 0.04, 0.4, 0.018)
  box(red, 0.79, 0.868, -0.56, 0.052, 0.089, 0.394, 0.024)
  for (let j = -3; j <= 3; j++)
    box(red, 0.81 + 0.002 * j * j, 0.643, -0.56 + j * 0.06, 0.034, 0.444, 0.036, 0.012).rotation.z = 0.091
  for (const s of [-1, 1])
    for (const t of [-1, 1]) box(red, 1 + s * 0.16, 0.2, -0.56 + t * 0.16, 0.04, 0.42, 0.04)
  // Wet room with a half-width entry
  box(0x96b3a9, 0.56, 1.27, 1.52, 0.08, 2.54, 1.49)
  box(0x96b3a9, 1.68, 1.27, 0.82, 0.64, 2.54, 0.08)
  can(white, 1.64, 0.24, 1.7, 0.23, 0.48)
  box(white, 1.65, 0.55, 2, 0.48, 0.56, 0.22, 0.05)
  can(steel, 0.75, 1.4, 2.11, 0.018, 1.4)
  can(steel, 0.75, 2.1, 2.04, 0.095, 0.04)
  box(wood, -1.67, 0.98, -1.56, 0.58, 1.96, 1.18)
  for (let i = 0; i < 8; i++)
    box([blue, white, dark, red][i % 4], -1.36, 1.24, -2 + i * 0.13, 0.36, 0.84, 0.09, 0.04).rotation.z = 0.12
  can(blue, -0.62, 0.04, 1.89, 0.21, 0.08)
  can(steel, -0.62, 0.54, 1.89, 0.019, 1)
  for (let i = 1; i <= 9; i++) put(new T.TorusGeometry(i * 0.027, 0.003, 4, 36), steel, -0.62, 1.05, 1.8)
  for (let j = 0; j < 3; j++) {
    const a = j * 2.094
    const blade = put(
      new T.SphereGeometry(1, 14, 8),
      blue,
      -0.62 + 0.115 * Math.sin(a),
      1.05 + 0.115 * Math.cos(a),
      1.84,
    )
    blade.scale.set(0.062, 0.116, 0.014)
    blade.rotation.set(0.26, 0, -a + 0.27, 'ZXY')
  }
  can(cream, -0.62, 1.05, 1.807, 0.049, 0.094).rotation.x = Math.PI / 2
  const bulb = box(white, 0, 2.93, 0, 1.18, 0.06, 0.12)
  // Printed wall calendar, barred frosted window and a shelf above the bed.
  const paper = document.createElement('canvas')
  paper.width = 256
  paper.height = 340
  const ink = paper.getContext('2d')
  ink.fillStyle = '#faf4df'
  ink.fillRect(0, 0, 256, 340)
  ink.textAlign = 'center'
  ink.fillStyle = '#a73623'
  ink.fillRect(0, 0, 256, 85)
  ink.fillStyle = '#fff1b4'
  ink.font = 'bold 30px Arial'
  ink.fillText('GÒ VẤP', 128, 52)
  ink.fillStyle = '#c43e2b'
  ink.font = 'bold 143px Arial'
  ink.fillText('17', 128, 235)
  ink.font = 'bold 24px Arial'
  ink.fillText('THÁNG 5', 128, 294)
  const print = new T.CanvasTexture(paper)
  print.colorSpace = T.SRGBColorSpace
  const calendar = put(new T.PlaneGeometry(0.33, 0.44), 0xffffff, -1.55, 1.56, 2.232)
  calendar.rotation.y = Math.PI
  calendar.material.map = print
  box(wood, -1.57, 1.85, 2.14, 0.78, 0.032, 0.21)
  for (let i = 0; i < 6; i++)
    box([white, blue, red, wood][i % 4], -1.74 + i * 0.04, 1.975, 2.13, 0.037, 0.21, 0.15).rotation.z = -0.09
  const pane = box(0x8aa4aa, -0.44, 1.8, 2.22, 1.06, 1.01, 0.035)
  for (const s of [-1, 1]) {
    box(blue, -0.44 + s * 0.551, 1.8, 2.176, 0.065, 1.15, 0.088)
    box(blue, -0.44, 1.8 + s * 0.532, 2.176, 1.12, 0.067, 0.088)
  }
  for (let j = 0; j < 8; j++) box(steel, -0.89 + 0.128 * j, 1.8, 2.16, 0.017, 1.02, 0.023)
  box(steel, -0.44, 1.86, 2.143, 1.08, 0.027, 0.031)
  box(white, -0.44, 1.23, 2.14, 1.24, 0.07, 0.19)
  box(0x164e41, -1.05, 0.25, -1.31, 0.49, 0.5, 0.47, 0.035)
  box(0x286656, -1.05, 0.515, -1.31, 0.5, 0.07, 0.48, 0.02)
  box(white, -1.05, 0.31, -1.31, 0.501, 0.043, 0.48)
  put(new T.SphereGeometry(0.16, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0x212631, -1.05, 0.55, -1.31)
  box(dark, -1.05, 0.56, -1.18, 0.3, 0.025, 0.2, 0.01)
  const furniture = new T.Group()
  furniture.add(...scene.children.slice(furnitureStart))
  scene.add(furniture)
  scene.updateMatrixWorld(true)
  scene.traverse((m) => {
    if (m.isMesh && m.parent !== leaf && !m.userData.step && m.geometry.type !== 'PlaneGeometry')
      register(grid, m.geometry, m.matrixWorld, '201')
  })
  const moving = shape(origin - 2.376, centre, 0.037, 0.545, 0, floor, floor + 2.16)
  moving.id = '201'
  moving.source = '47/24'
  moving.visible = [0.074, 2.16, 1.09]
  moving.name = 'Cửa 201'
  grid.dynamic.push(moving)
  // Bake solid room props by vertex colour into a single draw.
  function batch(group) {
    const solids = group.children.filter(
      (m) => m.isMesh && !m.material.map && m !== bulb && m !== pane && !m.material.emissive.getHex(),
    )
    const meshes = solids.map((m) => {
      m.updateMatrix()
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry
      g.applyMatrix4(m.matrix)
      const colors = new Float32Array(g.attributes.position.count * 3)
      for (let i = 0; i < colors.length; i += 3) m.material.color.toArray(colors, i)
      g.setAttribute('color', new T.BufferAttribute(colors, 3))
      group.remove(m)
      return g
    })

    return mergeGeometries(meshes)
  }
  // Local bounced fluorescent light without a world-wide point light pass.
  const solid = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.79 })
  const power = { value: 1 }
  solid.onBeforeCompile = (shader) => {
    shader.uniforms.roomPower = power
    shader.vertexShader =
      'varying vec3 roomPos;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nroomPos=position;')
    shader.fragmentShader =
      'varying vec3 roomPos; uniform float roomPower;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      float inRoom=step(-2.34,roomPos.z);
      vec3 delta=roomPos-vec3(0.,2.86,inRoom>.5?0.:-3.9);
      float bounce=mix(.36,roomPower,inRoom)/(1.+dot(delta,delta)*.12);
      outgoingLight=outgoingLight*.68+diffuseColor.rgb*bounce*vec3(1.,.94,.81);
      #include <opaque_fragment>`,
      )
  }
  scene.add(new T.Mesh(batch(scene), solid))
  furniture.add(new T.Mesh(batch(furniture), solid))
  leaf.add(new T.Mesh(batch(leaf), solid))
  scene.updateMatrixWorld(true)
  return (s) => {
    scene.visible =
      Math.abs(camera.position.z - centre) < 21 && camera.position.x > -14 && camera.position.x < 25
    if (!scene.visible) return
    // Below the first step the landing slab hides the entire room.
    leaf.visible = camera.position.x > 2
    furniture.visible =
      camera.position.x > 3.5 && (camera.position.x > 9.25 || s.doorOpen || gesture.kind === 'door')
    pane.material.emissive.setHex(s.time % 1440 >= 360 && s.time % 1440 < 1080 ? 0x678889 : 0x081021)
    power.value = s.light ? 0.82 : 0.03
    bulb.material.emissive.setHex(s.light ? 0xfff5cc : 0)
    // A closing panel reopens when the player occupies its swept path.
    const slide = gesture.kind === 'door' && !moving.reopening ? ease(gesture.phase, 0.15, 0.96) : 1
    leaf.position.x = -1.1 * (s.doorOpen ? slide : 1 - slide)
    moving.z = centre - leaf.position.x
    if (!s.doorOpen && contact(moving, camera.position.x, camera.position.z, radius)) {
      s.doorOpen = true
      moving.reopening = true
      leaf.position.x = -1.1
      moving.z = centre + 1.1
    }
    if (gesture.kind !== 'door') moving.reopening = false
    leaf.updateMatrixWorld(true)
  }
}
