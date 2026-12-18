import * as T from 'three'
import { actor } from './actor.js'
import { retarget, signals } from './motion.js'
import { daylight } from '../evening.js'
import { lens } from '../light.js'
const el = (id) => document.getElementById(id),
  qs = new URLSearchParams(location.search)
const preset = el('quality'),
  count = el('count'),
  version = el('version'),
  status = el('status')
for (const field of [preset, count, version]) {
  if ([...field.options].some((o) => o.value === qs.get(field.id))) field.value = qs.get(field.id)
  field.onchange = () => {
    qs.set(field.id, field.value)
    location.search = qs
  }
}
const mode = preset.value,
  scene = new T.Scene(),
  camera = new T.PerspectiveCamera(63, 16 / 9, 0.02, 100)
const renderer = new T.WebGLRenderer({ antialias: false })
renderer.info.autoReset = false
renderer.shadowMap.enabled = true
renderer.shadowMap.autoUpdate = false
renderer.shadowMap.type = T.PCFSoftShadowMap
const budget = { Laptop: 740000, Mobile: 720000, Balanced: 1480000, High: 3200000 }[mode]
const w = qs.has('test')
  ? Number(qs.get('test'))
  : Math.min(
      Math.floor(Math.sqrt((budget * 16) / 9)),
      Math.floor(innerWidth * Math.min(1.5, devicePixelRatio)),
    )
const h = Math.floor((w * 9) / 16)
renderer.setSize(w, h, false)
el('stage').append(renderer.domElement)
const gl = renderer.getContext(),
  info = gl.getExtension('WEBGL_debug_renderer_info')
const device = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'WebGL2'
scene.background = new T.Color()
scene.fog = new T.FogExp2(0xe3e9ee, 0.0098)
const sun = new T.DirectionalLight()
sun.castShadow = true
Object.assign(sun.shadow.camera, { left: -20, right: 20, bottom: -20, top: 20, near: 0.1, far: 100 })
sun.shadow.mapSize.setScalar(mode === 'Laptop' || mode === 'Mobile' ? 2048 : 3072)
scene.add(sun, new T.HemisphereLight())
const ground = new T.Mesh(new T.PlaneGeometry(90, 90), new T.MeshStandardMaterial({ color: 0x998f7f }))
ground.rotation.x = -Math.PI / 2
ground.receiveShadow = true
scene.add(ground)
daylight(
  scene,
  sun,
  () => {
    renderer.shadowMap.needsUpdate = true
  },
  () => {},
)
camera.position.set(0, 1.72, 0)
camera.lookAt(0, 0.94, -5)
const draw = lens(renderer, scene, camera, mode)
const total = +count.value
const lineup = [
  'walk',
  'coffee',
  'phone',
  'sweep',
  'chat',
  'wave',
  'crate',
  'walk',
  'fan',
  'eat',
  'walk',
  'stretch',
]
const groups = new Map()
let current
async function choose(type) {
  if (!groups.has(type)) {
    const group = new T.Group(),
      cast = [],
      levels = {}
    for (let j = 0; j < total; j++) {
      const row = Math.floor(j / 6),
        col = j % 6
      const z = -(3.24 + row * 2.32 + 0.24 * (j % 2)),
        x = (col - 2.5 + ((row % 3) - 1) * 0.29) * (1 + 0.29 * row)
      const dist = Math.hypot(x, z)
      const economy = mode === 'Laptop' || mode === 'Mobile'
      const level =
        type === 'adaptive'
          ? dist > (economy ? 5.4 : 8)
            ? 'far'
            : dist > (economy ? 2.65 : 3.4)
              ? 'street'
              : ''
          : ''
      const id = (col + row * 2) % 6
      const model = type === 'original' ? signals(id, true) : retarget(await actor(id, level), id)
      const body = model.group || model.actor
      const node = new T.Group()
      node.add(body)
      node.position.set(x, 0, z)
      node.rotation.y = -x * 0.095
      group.add(node)
      const tier = type === 'original' ? 'current' : level || 'full'
      levels[tier] = (levels[tier] || 0) + 1
      cast.push({
        advance: model.update || model.step,
        key: lineup[j % lineup.length],
        dist,
        phase: j * 0.37,
        interval: level === 'far' ? 1 / 15 : level === 'street' ? 1 / 30 : 0,
        last: -100,
      })
    }
    groups.set(type, { group, cast, levels, type })
  }
  if (current) scene.remove(current.group)
  current = groups.get(type)
  scene.add(current.group)
  for (const c of current.cast) c.last = -100
  version.value = type
}
const stamp = () => performance.now()
function pose(time) {
  for (const c of current.cast) {
    const dt = time - c.last
    if (dt + 1e-6 >= c.interval || dt < 0) {
      c.advance(c.key, time + c.phase, dt < 0 ? 1 : Math.min(1, dt), c.dist)
      c.last = time
    }
  }
}
function frame(t) {
  const start = stamp()
  pose(t)
  scene.updateMatrixWorld()
  const cpu = stamp() - start
  renderer.info.reset()
  draw()
  return cpu
}
const quantile = (values, f = 0.5) => [...values].sort((a, b) => a - b)[Math.floor(values.length * f)]
function summary(intervals, cpu) {
  return {
    model: current.type,
    count: total,
    preset: mode,
    width: w,
    height: h,
    levels: current.levels,
    frames: intervals.length,
    fps: (1000 * intervals.length) / intervals.reduce((a, b) => a + b),
    median: quantile(intervals),
    p95: quantile(intervals, 0.95),
    cpu: quantile(cpu),
    draws: renderer.info.render.calls,
    triangles: renderer.info.render.triangles,
  }
}
const next = () => new Promise((resolve) => requestAnimationFrame(resolve))
if (qs.has('test')) {
  const pixel = new Uint8Array(4)
  window.bench = async (type, samples = 12) => {
    await choose(type)
    const cpu = [],
      intervals = []
    for (let j = -3; j < samples; j++) {
      const start = stamp()
      const elapsed = frame((j + 3) / 30)
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
      if (j >= 0) intervals.push(stamp() - start)
      if (elapsed < 0) throw Error('Invalid time')
    }
    for (let j = 0; j < 240; j++) {
      const start = stamp()
      pose(1 + j / 60)
      scene.updateMatrixWorld()
      cpu.push(stamp() - start)
    }
    return { ...summary(intervals, cpu), device, image: renderer.domElement.toDataURL() }
  }
} else {
  let busy = false
  const caption = () => mode + ' · ' + w + ' × ' + h + ' · ' + total + ' residents'
  async function compare() {
    busy = true
    const fields = document.querySelectorAll('select,button')
    fields.forEach((e) => (e.disabled = true))
    const rows = document.querySelector('tbody')
    rows.replaceChildren()
    try {
      for (const type of ['original', 'full', 'adaptive']) {
        status.textContent = 'Warming up · ' + type
        await next()
        await choose(type)
        let start = stamp()
        do {
          await next()
          frame((stamp() - start) / 1000)
        } while (stamp() - start < 1200)
        const cpu = [],
          intervals = []
        start = stamp()
        let last = start
        while (last - start < 8000 || intervals.length < 3) {
          await next()
          if (document.hidden) throw Error('Tab hidden. Run the comparison again.')
          const now = stamp()
          cpu.push(frame((now - start) / 1000 + 2))
          intervals.push(now - last)
          last = now
          status.textContent =
            caption() + ' · ' + type + ' · ' + Math.max(0, Math.ceil(8 - (now - start) / 1000)) + ' s'
        }
        const r = summary(intervals.slice(1), cpu.slice(1))
        const tr = rows.insertRow()
        for (const v of [
          version.selectedOptions[0].text,
          r.fps.toFixed(1),
          r.median.toFixed(1),
          r.p95.toFixed(1),
          r.cpu.toFixed(2),
          r.draws,
          r.triangles.toLocaleString(),
        ])
          tr.insertCell().textContent = v
      }
      status.textContent = caption() + ' · Complete'
    } catch (e) {
      status.textContent = e.message
    } finally {
      busy = false
      fields.forEach((e) => (e.disabled = false))
    }
  }
  el('run').disabled = true
  choose(version.value).then(() => {
    status.textContent = caption()
    el('run').disabled = false
    el('run').onclick = compare
    function tick(t) {
      if (!busy) frame(t / 1000)
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
}
