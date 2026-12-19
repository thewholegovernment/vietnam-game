import * as T from 'three'
import { createMan } from './model.js'
import { stage } from './stage.js'
import { clips, choreograph } from './movement.js'
const el = (q) => document.querySelector(q)
const area = el('main'),
  renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
const camera = new T.PerspectiveCamera(32, 1, 0.025, 55)
area.append(renderer.domElement)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFSoftShadowMap
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
const props = stage(renderer),
  man = await createMan()
props.scene.add(man.mesh)
const pose = choreograph(man, props)
let mode = 'stand',
  playing = true,
  t = 0,
  az = 0.54,
  pitch = 0.07,
  zoom = 1,
  face = false
const angles = { Front: 0, Quarter: 0.64, Side: 1.571, Back: Math.PI, Face: 0.28 }
const still = location.search.includes('capture')
function render() {
  pose(mode, t)
  const ride = mode === 'ride',
    sit = mode === 'sit',
    head = man.bones.head.getWorldPosition(new T.Vector3())
  const y = face ? head.y : ride ? 0.855 : sit ? 0.873 : 0.887
  const d =
    (face ? 0.866 : ride ? 3.95 : 3.82) *
    zoom *
    Math.max(1, (face ? 0.72 : ride ? 1.03 : 0.58) / camera.aspect)
  const x = face ? head.x : mode === 'reach' ? -0.116 : 0,
    z = face ? head.z : 0
  camera.position.set(
    x + d * Math.sin(az) * Math.cos(pitch),
    y + d * Math.sin(pitch),
    z + d * Math.cos(az) * Math.cos(pitch),
  )
  camera.lookAt(x, y, z)
  renderer.render(props.scene, camera)
  el('#timeline').value = t * 1000
  el('output').textContent = (t * clips[mode]).toFixed(2) + ' / ' + clips[mode].toFixed(2) + ' s'
}
function size() {
  const w = area.clientWidth,
    h = area.clientHeight
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.updateProjectionMatrix()
  render()
}
function options(id, list, action) {
  for (const name of Object.keys(list)) {
    const btn = document.createElement('button')
    btn.textContent = list[name]
    btn.onclick = () => {
      for (const other of el(id).children) other.setAttribute('aria-pressed', other === btn)
      action(name)
      render()
    }
    el(id).append(btn)
  }
}
const setPlay = (on) => {
  playing = on
  el('#toggle').textContent = on ? 'Pause' : 'Play'
}
options(
  '#moves',
  {
    stand: 'Standing',
    walk: 'Walking',
    sit: 'Sitting',
    look: 'Head turn',
    reach: 'Reaching',
    ride: 'Riding',
  },
  (key) => {
    mode = key
    t = 0
    setPlay(true)
  },
)
options('#angles', Object.fromEntries(Object.keys(angles).map((a) => [a, a])), (k) => {
  az = angles[k]
  face = k === 'Face'
  zoom = 1
  pitch = face ? 0 : 0.07
})
el('#moves button').setAttribute('aria-pressed', true)
el('#angles button:nth-child(2)').setAttribute('aria-pressed', true)
el('#toggle').onclick = () => setPlay(!playing)
el('#timeline').oninput = (e) => {
  t = e.target.value / 1000
  setPlay(false)
  render()
}
const canvas = renderer.domElement,
  touches = new Map()
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId)
  touches.set(e.pointerId, e)
}
canvas.onpointerup = canvas.onpointercancel = (e) => touches.delete(e.pointerId)
const dist = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
function scale(f) {
  zoom = T.MathUtils.clamp(zoom * f, 0.48, 1.75)
}
canvas.onpointermove = (e) => {
  const old = touches.get(e.pointerId)
  if (!old) return
  const second = [...touches.values()].find((p) => p !== old)
  if (second) scale(dist(old, second) / Math.max(1, dist(e, second)))
  else {
    az -= (e.clientX - old.clientX) * 0.009
    pitch = T.MathUtils.clamp(pitch + 0.006 * (e.clientY - old.clientY), -0.14, 1.03)
    for (const button of el('#angles').children) button.setAttribute('aria-pressed', false)
  }
  touches.set(e.pointerId, e)
  if (!playing) render()
}
canvas.onwheel = (e) => {
  e.preventDefault()
  scale(Math.exp(0.001 * e.deltaY))
  if (!playing) render()
}
size()
if (still)
  window.capture = (clip, phase, angle, portrait = false) => {
    mode = clip
    t = phase
    az = angle
    face = portrait
    render()
    return canvas.toDataURL('image/jpeg', 0.94)
  }
else {
  new ResizeObserver(size).observe(area)
  let last = performance.now()
  renderer.setAnimationLoop((now) => {
    if (playing) {
      t = (t + (Math.min(0.09, (now - last) / 1000) * el('#speed').value) / clips[mode]) % 1
      render()
    }
    last = now
  })
}
