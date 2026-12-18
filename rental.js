import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { lens } from './light.js'
export function rental(renderer, camera, mode) {
  const scene = new T.Scene(),
    lamp = new T.PointLight(0xfff1d9, 8, 7)
  scene.background = new T.Color(0xe5e8ea)
  scene.fog = new T.FogExp2(0xe3e9ee, 0.009)
  lamp.position.set(0, 2.6, 0)
  const ambient = new T.HemisphereLight(0xe1eeff, 0xd7bf9d, 1)
  scene.add(lamp, ambient)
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
    box(cream, 0, 1.5, 2.29 * s, 4, 3, 0.08)
    box(blue, 2 * s, 0.07, 0, 0.03, 0.14, 4.5)
    box(blue, 0, 0.07, 2.25 * s, 4, 0.14, 0.03)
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
  box(wood, 0, 1.07, -2.21, 1.04, 2.14, 0.07)
  for (const x of [-0.21, 0.21]) box(0x995c38, x, 0.79, -2.16, 0.39, 1.42, 0.04)
  for (let j = 0; j < 7; j++) box(blue, 0, 1.6 + j * 0.07, -2.15, 0.92, 0.052, 0.04).rotation.x = 0.4
  can(0xd4ab5f, 0.4, 1, -2.1, 0.044, 0.07)
  for (const x of [0.69, -1.6]) {
    box(white, x, 1.31, -2.19, 0.12, 0.17, 0.05)
    for (const i of [-1, 1]) box(dark, x + 0.022 * i, 1.31, -2.157, 0.012, 0.04, 0.02)
  }
  box(wood, -1.32, 0.18, 0.48, 1.26, 0.36, 2.06)
  box(0x708c94, -1.32, 0.41, 0.48, 1.26, 0.15, 2.06, 0.05)
  box(white, -1.3, 0.54, 1.21, 0.78, 0.18, 0.41, 0.08)
  box(0x9b5143, -1.29, 0.56, -0.13, 1.26, 0.16, 0.66, 0.05)
  for (let i = 0; i < 7; i++) box(0xe5b499, -1.29, 0.642, -0.36 + i * 0.075, 1.18, 0.006, 0.013)
  box(steel, 1.62, 0.58, -1.8, 0.65, 1.16, 0.65, 0.04)
  box(dark, 1.62, 0.8, -1.8, 0.66, 0.022, 0.66)
  box(white, 1.51, 0.7, -1.47, 0.15, 0.17, 0.01)
  for (let i = 0; i < 3; i++) {
    can(blue, 1.48 + i * 0.13, 1.3, -1.8, 0.053, 0.28)
    can(white, 1.48 + i * 0.13, 1.46, -1.8, 0.027, 0.042)
  }
  box(wood, 1.68, 0.72, -0.64, 0.6, 0.05, 1.48)
  for (const x of [1.45, 1.9]) for (const z of [-1.29, -0.04]) box(steel, x, 0.35, z, 0.035, 0.7, 0.035)
  can(white, 1.65, 0.9, -1, 0.194, 0.3)
  can(blue, 1.65, 1.055, -1, 0.2, 0.05)
  can(dark, 1.65, 1.1, -1, 0.05, 0.05)
  box(dark, 1.68, 0.78, -0.32, 0.45, 0.055, 0.44)
  can(steel, 1.68, 0.88, -0.32, 0.145, 0.16)
  box(wood, 1.46, 0.91, -0.32, 0.23, 0.038, 0.04)
  const red = 0xb12724
  box(red, 1, 0.42, -0.56, 0.39, 0.04, 0.4)
  box(red, 0.81, 0.66, -0.56, 0.04, 0.5, 0.4)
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
    box(
      blue,
      -0.62 + 0.12 * Math.sin(a),
      1.05 + 0.12 * Math.cos(a),
      1.84,
      0.1,
      0.23,
      0.024,
      0.03,
    ).rotation.z = -a
  }
  box(white, 0, 2.93, 0, 1.18, 0.06, 0.12).material.emissive.setHex(0x999988)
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
  // Bake solid room props by vertex colour into a single draw.
  const solids = scene.children.filter(
    (m) => m.isMesh && !m.material.map && m !== pane && !m.material.emissive.getHex(),
  )
  const meshes = solids.map((m) => {
    m.updateMatrix()
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry
    g.applyMatrix4(m.matrix)
    const colors = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) m.material.color.toArray(colors, i)
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    scene.remove(m)
    return g
  })
  scene.add(
    new T.Mesh(mergeGeometries(meshes), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.76 })),
  )
  const draw = lens(renderer, scene, camera, mode)
  return {
    render(s) {
      const daylight = s.time % 1440 >= 360 && s.time % 1440 < 1080
      pane.material.emissive.setHex(daylight ? 0x9bbaba : 0x081021)
      lamp.intensity = s.light ? 8 : 0
      ambient.intensity = daylight ? 1 : 0.21
      draw()
    },
    fits(x, z) {
      return (
        Math.abs(x) < 1.82 &&
        Math.abs(z) < 2.03 &&
        !(x < -0.52 && z < 1.65) &&
        !(x > 1.17 && z < 0.29) &&
        !(x > 0.59 && z > -0.98 && z < -0.15) &&
        !(Math.abs(x - 0.56) < 0.21 && z > 0.63) &&
        !(x > 1.19 && z > 0.62) &&
        !(x < -0.25 && z > 1.58)
      )
    },
  }
}
