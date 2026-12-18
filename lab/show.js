import { actions, retarget } from './motion.js'
import * as T from 'three'
import { courtyard } from './courtyard.js'
import { actor } from './actor.js'
import { daylight } from '../evening.js'
import { lens } from '../light.js'
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(37, 1, 0.012, 200),
  renderer = new T.WebGLRenderer({ preserveDrawingBuffer: true })
const stage = document.querySelector('#stage'),
  capture = location.search.includes('test')
stage.append(renderer.domElement)
if (!capture) renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
renderer.setSize(innerWidth, innerHeight, false)
scene.background = new T.Color()
scene.fog = new T.FogExp2(0xe3e9ee, 0.0098)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFSoftShadowMap
const sun = new T.DirectionalLight()
sun.castShadow = true
Object.assign(sun.shadow.camera, { left: -2, right: 2, bottom: -2, top: 2, near: 0.1, far: 75 })
sun.shadow.mapSize.setScalar(1536)
sun.shadow.normalBias = 0.002
scene.add(sun, new T.HemisphereLight())
const draw = lens(renderer, scene, camera, 'Balanced')
function box(x, y, z, w, h, d, c, parent = scene) {
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color: c }))
  m.position.set(x, y, z)
  m.receiveShadow = true
  parent.add(m)
  return m
}
courtyard(box)
const stool = new T.Group()
scene.add(stool)
box(0, 0.98, 0, 0.34, 0.08, 0.34, 0xa72716, stool)
for (const s of [-1, 1])
  for (const k of [-1, 1]) box(0.13 * s, 0.49, 0.13 * k, 0.042, 0.98, 0.042, 0xa72716, stool)
const names = [
  'Minh · Delivery rider',
  'Liên · Shopkeeper',
  'Ông Sáu · Retired',
  'Thư · Office worker',
  'Dũng · Street vendor',
  'An · Student',
]
const cache = []
const motion = document.querySelector('#motion')
motion.add(new Option('Still poses', ''))
for (const [k, v] of Object.entries(actions)) motion.add(new Option(v, k))
let t = 0,
  previous = -1
let current,
  mood = 'Natural',
  mode = 'Full body',
  angle = 0.28
function render(time = t) {
  if (!current) return
  const w = capture ? innerWidth : stage.clientWidth,
    hgt = capture ? innerHeight : stage.clientHeight
  camera.aspect = w / hgt
  if (
    renderer.domElement.width !== Math.floor(w * renderer.getPixelRatio()) ||
    renderer.domElement.height !== Math.floor(hgt * renderer.getPixelRatio())
  )
    renderer.setSize(w, hgt, false)
  const sit = mode === 'Seated',
    feet = mode === 'Shoes',
    face = mode === 'Portrait'
  const activity = motion.value
  if (activity) {
    current.driver.update(activity, time, previous < 0 ? 1 : Math.max(0, time - previous), 2, mood)
    previous = time
  } else current.pose(sit, time, mood)
  stool.visible = sit && !activity
  stool.scale.y = current.seat()
  const eye = current.eyes()
  const h = activity && !face && !feet ? 0.85 : feet ? 0.175 : face ? eye.y : sit ? 0.61 : 0.89
  const d =
    (activity && !face && !feet
      ? ['ride', 'repair', 'wash'].includes(activity)
        ? 4.55
        : activity === 'rally'
          ? 4.45
          : 3.52
      : feet
        ? 1.08
        : face
          ? +select.value === 0
            ? 0.69
            : 0.59
          : sit
            ? 2.87
            : 3.13) * Math.max(1, 0.55 / camera.aspect)
  camera.updateProjectionMatrix()
  camera.position.set(
    d * Math.sin(angle),
    h + (feet ? 0.245 : face ? 0.01 : 0.19),
    d * Math.cos(angle) + (face ? eye.z : 0),
  )
  camera.lookAt(0, h, face ? eye.z : 0.04)
  draw()
}
const update = daylight(
  scene,
  sun,
  () => {},
  () => render(),
)
const select = document.querySelector('#person')
names.forEach((n, i) => {
  select.add(new Option(n, i))
  const button = document.createElement('button'),
    [name, job] = n.split(' · ')
  button.innerHTML = '<span>0' + (i + 1) + '</span><strong>' + name + '</strong><em>' + job + '</em>'
  button.onclick = () => show(i)
  document.querySelector('#people').append(button)
})
let serial = 0
async function show(i, v = mode, a = angle) {
  const ticket = ++serial,
    next = await (cache[i] ??= actor(i))
  if (ticket !== serial) return
  if (current) scene.remove(current.driver.group)
  current = next
  current.driver ??= retarget(current, i)
  previous = -1
  if (v === 'Seated') motion.value = ''
  scene.add(current.driver.group)
  current.driver.source.actor.visible = !!motion.value
  if (!motion.value) current.driver.reset()
  mode = v
  angle = a
  select.value = i
  document.querySelectorAll('#people button').forEach((b, j) => b.setAttribute('aria-pressed', i === j))
  for (const b of document.querySelectorAll('#poses button'))
    b.setAttribute('aria-pressed', b.textContent === mode)
  render()
  if (capture) return renderer.domElement.toDataURL('image/jpeg', 0.95)
}
select.onchange = () => show(+select.value)
for (const s of ['Full body', 'Portrait', 'Seated', 'Shoes']) {
  const b = document.createElement('button')
  b.textContent = s
  b.onclick = () => show(+select.value, s)
  document.querySelector('#poses').append(b)
}
for (const label of ['Neutral', 'Natural', 'Smile']) {
  const b = document.createElement('button')
  b.textContent = label
  b.setAttribute('aria-pressed', mood === label)
  b.onclick = () => {
    mood = label
    for (const btn of document.querySelectorAll('#moods button')) btn.setAttribute('aria-pressed', btn === b)
    render()
  }
  document.querySelector('#moods').append(b)
}
window.show = show
if (capture)
  window.motionFrame = (i, key, time, view) => {
    motion.value = key
    t = time
    return show(i, 'Full body', view)
  }

if (!capture) {
  show(0)
  new ResizeObserver(() => render()).observe(stage)
  let start,
    base,
    playing = false,
    last = 0
  const play = document.querySelector('#play')
  function advance(now) {
    if (!playing) return
    const dt = Math.min(0.08, (now - last) / 1000)
    t += dt
    last = now
    update(dt)
    render(t)
    requestAnimationFrame(advance)
  }
  motion.onchange = async () => {
    t = 0
    await show(+select.value, 'Full body', motion.value === 'ride' ? 1.04 : 0.34)
    if (motion.value && !playing) play.click()
  }
  play.onclick = () => {
    playing = !playing
    play.textContent = playing ? 'Pause' : 'Play'
    if (playing) advance(performance.now())
  }
  document.querySelector('#reset').onclick = () => {
    angle = 0.28
    t = 0
    previous = -1
    render()
  }
  stage.onpointerdown = (e) => {
    stage.setPointerCapture(e.pointerId)
    start = e.clientX
    base = angle
  }
  stage.onpointermove = (e) => {
    if (stage.hasPointerCapture(e.pointerId)) {
      angle = base - (e.clientX - start) * 0.009
      render(t)
    }
  }
  stage.style.touchAction = 'none'
  window.onkeydown = (e) => {
    if (['SELECT', 'INPUT'].includes(e.target.tagName)) return
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
      show((6 + Number(select.value) + (e.key === 'ArrowLeft' ? -1 : 1)) % 6)
  }
}
