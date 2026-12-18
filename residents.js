import { walkers } from './road-users.mjs'
import { localModel } from './local-model.js'
import { locals } from './routines.mjs'
import { diner } from './diner.js'
import * as T from 'three'
import { resident, vehicle } from './people.js'
import { characterMaterial } from './portrait.js'
import { idleMotion } from './tailoring.js'
import { litMaterial } from './evening.js'
import { solar } from './sky.js'
import { lens } from './light.js'
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(36, innerWidth / innerHeight, 0.015, 40),
  renderer = new T.WebGLRenderer()
document.body.append(renderer.domElement)
renderer.setSize(innerWidth, innerHeight)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFSoftShadowMap
renderer.info.autoReset = false
const sun = new T.DirectionalLight(0xffebcc, 5.1)
solar(12, sun.position).multiplyScalar(6)
sun.castShadow = true
Object.assign(sun.shadow.camera, { left: -2, right: 2, bottom: -2, top: 2, near: 0.1, far: 12 })
sun.shadow.mapSize.setScalar(1024)
sun.shadow.normalBias = 0.003
scene.add(sun, new T.HemisphereLight(0xe1eeff, 0xead0af, 1.58))
scene.background = new T.Color(0x879087)
scene.fog = new T.FogExp2(0xe3e9ee, 0.0098)
const floor = new T.Mesh(new T.PlaneGeometry(50, 50), new T.MeshStandardMaterial({ color: 0x998f7f }))
floor.rotation.x = -Math.PI / 2
floor.receiveShadow = true
scene.add(floor)
const stool = new T.Group()
for (let i = 0; i < 5; i++) {
  const part = new T.Mesh(
    new T.BoxGeometry(i ? 0.035 : 0.32, i ? 0.32 : 0.03, i ? 0.035 : 0.32),
    new T.MeshStandardMaterial({ color: 0x90251b }),
  )
  part.position.set(i ? (i % 2 ? -0.13 : 0.13) : 0, i ? 0.16 : 0.33, i ? (i > 2 ? -0.13 : 0.13) : 0)
  stool.add(part)
}
scene.add(stool)
const draw = lens(renderer, scene, camera, 'Mobile'),
  clothing = litMaterial(idleMotion(characterMaterial(), { value: 0 })),
  paint = litMaterial(characterMaterial())
let model, selected, animation
const zoom = document.querySelector('#zoom'),
  light = document.querySelector('#sun'),
  play = document.querySelector('#play')
const ghost = new T.MeshBasicMaterial({ visible: false })
let phase = 0
function inspect(id, view, angle) {
  const sit = view === 'seated',
    face = view === 'face',
    ride = view === 'ride',
    player = view === 'player',
    moving = [
      'walk',
      'sweep',
      'coffee',
      'eat',
      'phone',
      'repair',
      'laundry',
      'chess',
      'nap',
      'water',
      'wash',
      'feed',
      'hammock',
      'smoke',
      'carry',
      'fan',
      'move',
      'cover',
      'travel',
    ].includes(view)
  if (selected !== id + view) {
    selected = id + view
    if (model) {
      scene.remove(model)
      if (!animation && !model.userData.select) model.traverse((o) => o.geometry?.dispose())
    }
    animation = null
    if (moving) {
      const street = view === 'walk' && id >= 20 ? walkers()[id - 20] : null,
        i = street?.i ?? id % locals.length,
        a = {
          i,
          p: street?.p ?? locals[i],
          place: ['sweep', 'laundry', 'fan', 'carry', 'hammock', 'water'].includes(view) ? 'h' : null,
          x: 0,
          z: 0,
          yaw: 0,
          phase,
          action: view === 'walk' ? 'travel' : view,
          moving: view === 'walk',
          partner: null,
        }
      const rig = localModel(a, ghost)
      model = rig.actor
      animation = (t) => {
        a.phase = t * 6
        rig.display(t, 1, 1, { x: 0, z: 3 })
      }
    } else if (player) {
      const rig = diner()
      model = rig.root
      animation = (t) => rig.pose('coffee', 0.49, t, false, 1)
    } else model = ride ? vehicle(id % 8, false, paint) : resident(id, sit ? 'seated' : 'vendor', clothing)
    stool.visible = sit || player
    scene.add(model)
    model.userData.select?.(1)
    model.castShadow = true
  }
  solar(+light.value, sun.position).multiplyScalar(6)
  sun.intensity = +light.value < 7 || +light.value > 17 ? 2.4 : 5.1
  sun.color.set(+light.value < 7 || +light.value > 17 ? 0xffbd88 : 0xffebcc)
  animation?.(phase)
  const hand = view === 'hands',
    foot = view === 'feet',
    shirt = view === 'cloth'
  const height = hand
    ? 1.04
    : foot
      ? 0.112
      : shirt
        ? 1.22
        : face
          ? model.userData.eye || 1.49
          : sit
            ? 0.62
            : 0.84
  const z = hand ? 0.32 : foot ? 0.064 : face ? model.userData.depth || 0.1 : 0
  const d =
    +zoom.value *
    (hand ? 0.98 : foot ? 0.89 : shirt ? 1.2 : face ? 0.58 : sit ? 2.45 : 3.25) *
    Math.max(1, 0.68 / camera.aspect)
  camera.position.set(
    d * Math.sin(angle),
    height + (face ? 0 : hand || foot || shirt ? 0.12 : 0.37),
    z + d * Math.cos(angle),
  )
  camera.lookAt(0, height, z)
  draw()
}
window.inspectResident = (...args) => {
  phase = args[3] ?? 0
  inspect(...args)
  return renderer.domElement.toDataURL('image/jpeg', 0.96)
}
window.benchmark = (distance) => {
  scene.remove(model, stool, floor)
  renderer.shadowMap.enabled = false
  camera.position.set(0, 1, 0)
  camera.lookAt(0, 1, -1)
  const t = performance.now()
  const actors = Array.from({ length: 6 }, (_, i) => {
    const m = resident(i + 9, i % 2 ? 'seated' : 'vendor', clothing)
    m.position.set(((i % 3) - 1) * 0.72, 0, i < 3 ? -distance : -9)
    scene.add(m)
    m.userData.select?.(m.position.distanceTo(camera.position))
    return m
  })
  const build = performance.now() - t,
    gl = renderer.getContext(),
    pixel = new Uint8Array(4),
    times = []
  for (let i = 0; i < 25; i++) {
    renderer.info.reset()
    const start = performance.now()
    renderer.render(scene, camera)
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
    if (i >= 5) times.push(performance.now() - start)
  }
  if (gl.getError()) throw Error('GL error')
  scene.remove(...actors)
  return {
    distance,
    build,
    median: times.sort((a, b) => a - b)[10],
    calls: renderer.info.render.calls,
    triangles: renderer.info.render.triangles,
    firstActor: actors[0].geometry.index.count / 3,
  }
}
const who = document.querySelector('#who'),
  view = document.querySelector('#view'),
  slider = document.querySelector('input')
for (let i = 0; i < 26; i++) who.add(new Option('No. ' + i, i))
for (const k of [
  'hands',
  'feet',
  'cloth',
  'player',
  'walk',
  'sweep',
  'coffee',
  'eat',
  'phone',
  'repair',
  'laundry',
  'chess',
  'nap',
  'water',
  'wash',
  'feed',
  'hammock',
  'smoke',
  'carry',
  'fan',
  'move',
  'cover',
  'travel',
])
  view.add(new Option(k, k))
function tick(t) {
  if (play.checked) {
    phase = t * 0.001
    show()
    requestAnimationFrame(tick)
  }
}
play.onchange = () => {
  if (play.checked) requestAnimationFrame(tick)
}
zoom.oninput = light.oninput = () => show()
function show() {
  Array.from(who.options).forEach((o, i) => {
    o.hidden = i >= 19 && (i === 19 || view.value !== 'walk')
    o.textContent =
      i >= 20 ? 'Pedestrian ' + (i - 19) : (view.selectedIndex >= 8 ? locals[i]?.name : null) || 'No. ' + i
  })
  if (who.selectedOptions[0].hidden) who.value = '0'
  inspect(+who.value, view.value, slider.value / 100)
}
who.onchange = view.onchange = slider.oninput = show
onresize = () => {
  renderer.setSize(innerWidth, innerHeight)
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  show()
}
show()
