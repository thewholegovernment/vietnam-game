import { stamp } from './hydrology.mjs'
import { profiles, settings, initGPU, diagnostics } from './graphics.js'
import { roofMap, weatherMaterial, rainfall, wetness, pooling } from './rain.js'
import { procession } from './procession.js'
import { launcher, mapped } from './launcher.js'
import { prefs } from './platform.js'
import { session } from './worlds.mjs'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { showroom } from './motor-shop.js'
import { parkedSections } from './bike-body.mjs'
import { collisionView } from './collision-view.js'
import { register } from './solid-geometry.mjs'
import { walk, radius, Stance } from './collision.mjs'
import { signals } from './road-signals.js'
import { crossing } from './signals.mjs'
import { inhabited, locateRoom } from './domestic.mjs'
import { renovation } from './renovation.js'
import { roadFleet } from './road-fleet.js'
import { districtLife } from './block-life.js'
import { pavement as pavementHeight } from './surface.mjs'
import { tune } from './handling.mjs'
import { footprints } from './hud.js'
import { avenue } from './avenue.js'
import { embodiment, gesture, updateGesture } from './motion.js'
import { sound } from './feedback.js'
import { passage, height, indoors, centre, door } from './building.mjs'
import { clearOf } from './garage.mjs'
import { courier } from './courier.js'
import { seller } from './neighborhood.js'
import { kitchen } from './kitchen.js'
import { district } from './lanes.mjs'
import { streaming } from './streaming.js'
import { expand } from './market.js'
import { showers, shelter } from './rain.js'
import { daylight, luminaires } from './evening.js'
import { traffic } from './traffic.js'
import { lettering } from './lettering.js'
import { boulevard } from './boulevard.js'
import { Lane, streetZ, onStreet } from './drive.mjs'
import { riding } from './riding.js'
import { cadence } from './pacing.mjs'
import { prepareCast, releaseCloseups } from './cast.js'
import { characterStyle, graphics } from './quality.js'
import { fixtures } from './fixtures.js'
import { finishConcrete } from './surface.js'
import { bladeMesh, leafAtlas } from './botany.js'
import { visibility } from './visibility.js'
import { signage } from './signage.js'
import { bake } from './bounce.js'
import { supply, business } from './stalls.js'
import { grow, wind } from './garden.js'
import { homes, cloth } from './homes.js'
import { motorcycles } from './bikes.js'
import { lens } from './light.js'
import * as T from 'three'
await launcher.boot()
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(63, 1, 0.045, 150)
const params = new URLSearchParams(location.search)
const requested = params.get('quality') || (session.enabled ? prefs.quality : null)
const profile = profiles.includes(requested)
  ? requested
  : matchMedia('(pointer:coarse)').matches
    ? 'Mobile'
    : 'Balanced'
const mode = profile === 'Cinematic' ? 'High' : profile
const mobile = mode === 'Mobile'
const economy = mobile || mode === 'Laptop'
const castReady = prepareCast(mode, characterStyle(mode, params))
const renderer = initGPU(profile)
document.body.append(renderer.domElement)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate = false
renderer.shadowMap.needsUpdate = true
scene.background = new T.Color(0xdcefff)
scene.fog = new T.FogExp2(0xe3e9ee, 0.0098)
scene.add(new T.HemisphereLight(0xe1eeff, 0xead0af, 1.58))
const sun = new T.DirectionalLight(0xffebcc, 5.1)
sun.position.set(-10, 48, -34)
sun.castShadow = true
Object.assign(sun.shadow.camera, { left: -54, right: 54, top: 39, bottom: -55, near: 0.1, far: 115 })
sun.shadow.mapSize.setScalar(
  Math.min(settings.limit, Number(prefs.shadowSize) || (economy ? 2048 : mode === 'High' ? 4096 : 3072)),
)
settings.shadow = sun.shadow.mapSize.x
sun.shadow.normalBias = 0.018
sun.shadow.bias = -0.00013
scene.add(sun)
let seed = 987
function r(a = 0, b = 1) {
  seed = (1664525 * seed + 1013904223) >>> 0
  return a + ((b - a) * seed) / 4294967296
}
const pick = (a) => a[Math.floor(r(0, a.length))],
  V = T.Vector3,
  pi = Math.PI
function canvas(w, h, paint) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  paint(c.getContext('2d'), w, h)
  const t = new T.CanvasTexture(c)
  t.anisotropy = 8
  return t
}
const noise = canvas(1024, 1024, (c, w, h) => {
  for (let n = 4; n <= w; n *= 2) {
    const tile = document.createElement('canvas')
    tile.width = tile.height = n
    const ctx = tile.getContext('2d'),
      im = ctx.createImageData(n, n)
    for (let i = 0; i < im.data.length; i += 4) {
      im.data[i] = r(0, 255)
      im.data[i + 1] = r(0, 255)
      im.data[i + 2] = r(0, 255)
      im.data[i + 3] = 255
    }
    ctx.putImageData(im, 0, 0)
    c.globalAlpha = n === 4 ? 1 : n === 1024 ? 0.36 : 0.2
    c.drawImage(tile, 0, 0, w, h)
  }
})
noise.wrapS = noise.wrapT = T.RepeatWrapping
// Generate a periodic stain field and a cracked pavement mask independently of lot layout.
const earlierSeed = seed
const erosion = canvas(1024, 1024, (c, w, h) => {
  for (let n = 6; n < 1024; n *= 2) {
    const tile = document.createElement('canvas')
    tile.width = tile.height = n
    const ctx = tile.getContext('2d')
    // Avoid parsing a CSS colour and allocating an array for each texel.
    const image = ctx.createImageData(n, n)
    for (let i = 0; i < image.data.length; i += 4) {
      image.data[i] = r(0, 256)
      image.data[i + 1] = r(0, 256)
      image.data[i + 2] = r(0, 256)
      image.data[i + 3] = 255
    }
    ctx.putImageData(image, 0, 0)
    c.globalAlpha = n === 6 ? 1 : 0.155
    c.drawImage(tile, 0, 0, w, h)
  }
})
erosion.wrapS = erosion.wrapT = T.MirroredRepeatWrapping
const plaster = new T.MeshStandardMaterial()
finishConcrete(plaster, canvas, noise, erosion, r)
seed = earlierSeed
const metal = new T.MeshStandardMaterial({ roughness: 0.43, metalness: 0.16 })
metal.onBeforeCompile = (s) => {
  s.uniforms.grit = { value: noise }
  s.vertexShader =
    'varying vec3 worldPos;\n' +
    s.vertexShader.replace(
      '#include <project_vertex>',
      `#include <project_vertex>
 worldPos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;`,
    )
  s.fragmentShader =
    'varying vec3 worldPos; uniform sampler2D grit;\n' +
    s.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
 float n=texture2D(grit,vec2(worldPos.x+worldPos.z,worldPos.y)*.45).r;
 diffuseColor.rgb*= (.65+n*.7)*(.34+.66*smoothstep(0.,.77,worldPos.y));
 float rust=smoothstep(.64,.74,n+.057*(1.-smoothstep(.1,.68,worldPos.y)));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.223,.066,.023),rust*.53);
 float fade=smoothstep(.15,2.3,worldPos.y);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.138,.098),(.14-.11*fade)*smoothstep(.41,.66,n));
 float gate=1.-smoothstep(2.2,3.54,worldPos.y);
 diffuseColor.rgb*=1.-.53*gate*smoothstep(1.66,2.58,min(abs(worldPos.x),abs(worldPos.z)*1.25));`,
    )
  weatherMaterial(s, 'worldPos', 0.53, 0.095)
}
// Approximate the sky slot and facing façades in polished surfaces.
const enamel = new T.MeshStandardMaterial({ roughness: 0.252, metalness: 0.21 })
enamel.onBeforeCompile = (s) => {
  s.uniforms.abrasion = { value: noise }
  s.fragmentShader =
    'uniform sampler2D abrasion;\n' +
    s.fragmentShader
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
  float speck=texture2D(abrasion,vec2(site.x+site.z,site.y)*1.21).g;
  float dust=(1.-smoothstep(.11,.79,site.y))*smoothstep(.32,.68,speck);
  roughnessFactor+=.24*dust;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.17,.13),.154*dust);`,
      )
      .replace(
        '#include <opaque_fragment>',
        `
 vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 float sky=smoothstep(.22,.79,ray.y-.65*abs(ray.x));
 float stripe=smoothstep(.72,.93,ray.y+.36*ray.z);
 float fresnel=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
 outgoingLight+=(1.-night*.9)*vec3(.79,.88,1.)*(sky*.12+stripe*.014+.01)*(.32+fresnel);
 #include <opaque_fragment>`,
      )
}
const cube = new T.BoxGeometry(),
  round = new T.CylinderGeometry(1, 1, 1, 8),
  ball = new T.SphereGeometry(1, 12, 8),
  potGeo = new T.CylinderGeometry(1, 0.7, 1, 32, 1, true)
let nearOnly = false
let frame = new T.Matrix4()
const lights = luminaires(scene, () => frame)
const batches = new Map(),
  obj = new T.Object3D()
function local(x, y, z, a, fn, pitch = 0) {
  const old = frame
  frame = old
    .clone()
    .multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch, a, 0, 'YXZ')).setPosition(x, y, z))
  fn()
  frame = old
}
function put(geo, mat, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
  obj.position.set(x, y, z)
  obj.scale.set(w, h, d)
  if (rx.isQuaternion) obj.quaternion.copy(rx)
  else obj.rotation.set(rx, ry, rz, mat === blade ? 'YXZ' : 'XYZ')
  obj.updateMatrix()
  const origin = frame.elements
  const cellSize = mat === blade ? 4 : 9
  const key = [
    nearOnly,
    geo.id,
    mat.id,
    Math.round((origin[12] + x * origin[0] + z * origin[8]) / cellSize),
    Math.round((origin[14] + x * origin[2] + z * origin[10]) / (mat === blade ? 4 : 12)),
  ].join('_')
  if (!batches.has(key)) batches.set(key, { geo, mat, nearOnly, list: [] })
  batches.get(key).list.push([new T.Matrix4().multiplyMatrices(frame, obj.matrix), color])
}
const stoolTop = new RoundedBoxGeometry(0.32, 0.052, 0.32, 1, 0.018)
const box = (c, ...a) => put(cube, plaster, c, ...a),
  bar = (c, ...a) => put(cube, metal, c, ...a),
  orb = (c, ...a) => put(ball, enamel, c, ...a)
function rod(c, a, b, width) {
  const p = new V(...a),
    v = new V(...b).sub(p),
    len = v.length()
  p.addScaledVector(v, 0.5)
  put(
    round,
    metal,
    c,
    p.x,
    p.y,
    p.z,
    width,
    len,
    width,
    new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), v.normalize()),
  )
}
const dark = 0x232527,
  steel = 0xa9afb0,
  white = 0xf5eddb
const shade = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: canvas(128, 128, (c) => {
      const grad = c.createRadialGradient(64, 64, 0, 64, 64, 64)
      grad.addColorStop(0, '#020202eb')
      grad.addColorStop(0.51, '#02020294')
      grad.addColorStop(1, '#02020200')
      c.fillStyle = grad
      c.fillRect(0, 0, 128, 128)
    }),
  }),
  plane = new T.PlaneGeometry()
function shadow(x, y, z, w, d) {
  put(plane, shade, 0xffffff, x, y + 0.005, z, w, d, 1, -pi / 2)
}
const labels = signage(scene)
function sign(
  x,
  y,
  z,
  w,
  h,
  bg,
  fg,
  title,
  sub = '',
  angle = 0,
  roll = 0.014 * Math.sin(x * 5 + y + z * 2),
  design,
) {
  if (!design && /^(47\/|\d+$)/.test(title)) design = { kind: 'plate' }
  const size = w < 0.45 ? 144 : design?.kind === 'blade' ? 224 : design ? 640 : 448
  const map = canvas(size, Math.round((size * h) / w), (c, W, H) => {
    if (design) return lettering(c, W, H, title, sub, bg, fg, design)
    c.fillStyle = bg
    c.fillRect(0, 0, W, H)
    c.strokeStyle = fg
    c.lineWidth = 5
    c.strokeRect(10, 10, W - 20, H - 20)
    c.fillStyle = fg
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font =
      (title === 'Có phòng' ? 'italic bold ' : '900 ') + Math.round(H * (sub ? 0.5 : 0.66)) + 'px Arial'
    c.fillText(title, W / 2, H * (sub ? 0.39 : 0.54), W - 54)
    for (let j = 0; j < (W * H) / 130; j++) {
      const u = (j * 173.343) % W,
        v = (j * j * 0.618) % H
      c.fillStyle = j % 2 ? '#3020032b' : '#f8eddc38'
      c.fillRect(u, v, 1 + (j % 4), 1 + (j % 3))
    }
    if (sub) {
      c.fillStyle = fg
      c.font = 'bold ' + Math.round(H * 0.19) + 'px Arial'
      c.fillText(sub, W / 2, H * 0.78, W - 50)
    }
  })
  const transform = new T.Matrix4().makeRotationFromEuler(new T.Euler(0, angle, roll))
  transform.scale(new V(w, h, 1)).setPosition(x, y, z)
  labels.add(map, transform.premultiply(frame))
}
const blade = new T.MeshStandardMaterial({
  map: leafAtlas(canvas),
  roughness: 0.65,
  side: T.DoubleSide,
  alphaTest: 0.39,
  emissive: 0x070b02,
})
const leaf = bladeMesh(0, 6)
const garden = grow({ blade, leaf, put, rod, r, pick, shadow, plaster, potGeo, detail })
let MULTIPLIER = 1,
  INCREMENT = 0
for (let i = 0; i < 406; i++) {
  MULTIPLIER = Math.imul(MULTIPLIER, 1664525)
  INCREMENT = (Math.imul(INCREMENT, 1664525) + 1013904223) >>> 0
}
function plant(x, y, z, s) {
  // Keep the original lot sequence independent of the plant generator.
  const start = seed
  garden.plant(x, y, z, s)
  seed = start
  // Jump ahead by the original 406 LCG draws.
  seed = (Math.imul(seed, MULTIPLIER) + INCREMENT) >>> 0
}
function detail(fn) {
  nearOnly = true
  fn()
  nearOnly = false
}
const chrome = new T.MeshStandardMaterial({ metalness: 0.83, roughness: 0.26 })
const objects = fixtures({ put, local, rod, bar, orb, sign, shadow, cable, chrome, metal, canvas, plane })
const lane = new Lane()
const stance = new Stance()
const walkingFloor = (x, z) => height(x, z) || pavementHeight(x, z)
let spawn
const garage = []
const nearbyBikes = []
const scooter = motorcycles({
  local,
  put,
  sign,
  shadow,
  scene,
  shade,
  register(id, materials, model) {
    const e = frame.elements
    const record = {
      id,
      ...model,
      materials,
      pose: { x: e[12], y: e[13], z: e[14], yaw: Math.atan2(e[8], e[10]) },
    }
    garage.push(record)
    if (id === 2) spawn = record
  },
})
// Deep shop bays, glass counters and scissor gates
const tube = new T.MeshBasicMaterial({ color: new T.Color(3.4, 2.95, 2.2) })
const glass = new T.MeshStandardMaterial({
  color: 0xbcebed,
  transparent: true,
  opacity: 0.135,
  roughness: 0.08,
  depthWrite: false,
})
glass.onBeforeCompile = (s) => {
  s.fragmentShader = s.fragmentShader.replace(
    '#include <opaque_fragment>',
    `
 diffuseColor.a+=.39*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
 #include <opaque_fragment>`,
  )
}
const inventory = supply({ put, bar, rod, orb, sign, chrome, cube, shadow, detail })
const places = []
export const restaurants = []
const dining = kitchen({
  tile: (...a) => home.tile(...a),
  bar,
  rod,
  box,
  put,
  sign,
  local,
  stool,
  shadow,
  detail,
  cube,
  chrome,
  glass,
  orb,
  tube,
  seat: (id, pose) => places.push({ id, pose, matrix: frame.clone() }),
})
function bay(w, H, id, counter) {
  const meal = id === 13 || id === 43
  if (!meal && (!counter || id === 3))
    local(0.45, 0.16, -1.26, -0.19, () => places.push({ id: id % 8, pose: 'vendor', matrix: frame.clone() }))
  const h = H - 0.54
  lights.shop(H)
  if (!meal) inventory(id, w, counter)
  if (!counter && [3, 33].includes(id)) {
    const a = -w * 0.1
    sign(
      a - 0.24,
      1.455,
      -0.237,
      0.345,
      0.226,
      '#ffdb48',
      '#a31811',
      id === 3 ? '20.000đ' : 'MINH ANH',
      id === 33 ? 'TẠP HÓA' : 'MANG ĐI',
      0,
      -0.055,
    )
    for (let j = 0; j < 3; j++) {
      const x = a - 0.47 + j * 0.119
      const c = [0x8a2013, 0xe8ae32, 0x3b2919][j]
      rod(c, [x, 1.646, -0.56], [x, 1.837, -0.56], 0.045)
      rod(white, [x, 1.691, -0.56], [x, 1.768, -0.56], 0.046)
      rod(0x9f1c0a, [x, 1.837, -0.56], [x, 1.89, -0.56], 0.019)
    }
    for (let j = 0; j < 7; j++)
      rod(white, [a + 0.06, 1.645 + j * 0.017, -0.48], [a + 0.06, 1.661 + j * 0.017, -0.48], 0.096)
  }
  const deep = meal && !!counter
  if (deep) {
    lights.lamp(0, 2.718, -3.99, 1.07, 0.045)
    box(0xded7c8, 0, h / 2, -4.405, w, h, 0.127)
    box(0xaead9c, 0, 0.074, -2.18, w, 0.16, 4.38)
    box(0x989082, 0, h + 0.1, -2.18, w, 0.15, 4.38)
    for (const s of [-1, 1]) box(0xcac7b7, (s * w) / 2, h / 2, -3.38, 0.11, h, 2.1)
  }
  if (!deep) box(0x444039, 0, 1.52, -2.36, w, 3.04, 0.18)
  if (!deep) box(0x787675, 0, 0.074, -1.13, w, 0.16, 2.35)
  if (!deep) box(0x5d584d, 0, h + 0.1, -1.17, w, 0.15, 2.43)
  for (let i of [-1, 1]) {
    box(0x666253, (i * w) / 2, h / 2, -1.2, 0.11, h, 2.41)
    for (let j = 0; j < 7; j++)
      bar(0x345557, i * (w / 2 - 0.05 - j * 0.028), h / 2, 0, 0.018, h, 0.245, 0, i * (j % 2 ? 0.28 : -0.28))
  }
  put(cube, tube, white, 0, h - 0.19, -0.76, 1.21, 0.042, 0.054)
  if (meal) {
    // Preserve the seeded layout downstream of the old four shelves.
    for (let n = 0; n < 4 * 19 * 2; n++) r()
    const name = counter || (id === 43 ? 'CƠM TẤM' : 'BÚN BÒ')
    const index = restaurants.length
    const matrix = frame.clone()
    const reachable =
      Math.abs(matrix.elements[12]) < 34 || (matrix.elements[12] > 200 && matrix.elements[14] < -59)
    restaurants.push({ name, w, matrix, reachable })
    if (reachable)
      entries.push({
        id: id === 13 && !counter ? 13 : 100 + index,
        shop: true,
        matrix,
        inverse: matrix.clone().invert(),
        reach: deep ? 3 : id === 43 ? 2 : 3.36,
        depth: deep ? 3.52 : 1.68,
        width: Math.min(0.31, w / 2 - 1.32),
        restaurant: true,
      })
    local(0, 0.154, 0, 0, () =>
      dining(name, w, !!counter, index, () => {
        restaurants[index].seat = frame.clone()
      }),
    )
    return
  }
  for (let j = 0; j < 4; j++) {
    const y = 0.948 + j * 0.371
    bar(0x966841, 0, y - 0.018, -2.09, w - 0.24, 0.036, 0.36)
    for (let k = 0; k < 19; k++) {
      const x = ((k - 9) * (w - 0.48)) / 19,
        c = pick([0x9c2617, 0xf5c62a, 0x3c7553, 0xeece99, 0x203774, 0xc96a31])
      const height = r(0.14, 0.25)
      if (id === 23 || id === 38) {
        if ((j === 0 && k > 7) || (k + 2 * j) % 7 === 0) continue
        if ((j === 2 && k < 8) || j === 3) {
          const label = k % 2 ? 0xb49052 : 0x684533
          bar(label, x, y + 0.132, -2.015, 0.145, 0.264, 0.155, 0, 0.136 * Math.sin(k))
          bar(0xe4c593, x, y + 0.137, -1.928, 0.109, 0.106, 0.007)
          sign(x, y + 0.138, -1.916, 0.103, 0.086, '#d7b179', '#402413', k % 2 ? 'MỘC' : 'ĐẬM', 'CÀ PHÊ')
          bar(0x705238, x, y + 0.257, -2.015, 0.15, 0.014, 0.162)
          continue
        }
      }
      if (id === 3 && (k + j) % 5 === 0) continue
      rod(c, [x, y, -2.02], [x, y + height, -2.02], 0.053)
      rod(white, [x, y + 0.051, -2.02], [x, y + 0.102, -2.02], 0.055)
      rod(c, [x, y + height, -2.02], [x, y + height + 0.055, -2.02], 0.025)
      rod(0xe5d5bf, [x, y + height + 0.055, -2.02], [x, y + height + 0.078, -2.02], 0.027)
      bar(c, x, y + 0.081, -1.964, 0.048, 0.019, 0.004)
    }
  }
  const width = w * 0.56
  local(-w * 0.1, 0, -0.52, 0, () => {
    bar(0x633f28, 0, 0.503, 0, width, 0.75, 0.56)
    for (let i = -5; i <= 5; i++) bar(0x825837, (width * i) / 11, 0.5, 0.288, 0.022, 0.68, 0.026)
    bar(steel, 0, 0.9, 0, width + 0.085, 0.051, 0.63)
    for (let i of [-1, 1])
      for (let j of [-1, 1]) bar(steel, i * width * 0.49, 1.26, j * 0.26, 0.028, 0.76, 0.028)
    for (let j = 0; j < 3; j++) bar(steel, 0, 0.94 + j * 0.344, 0, width, 0.026, 0.55)
    put(cube, glass, white, 0, 1.28, 0.267, width, 0.68, 0.009)
    for (let s of [-1, 1]) put(cube, glass, white, s * width * 0.49, 1.28, 0, 0.01, 0.68, 0.526)
    if (id === 23 || id === 38) {
      bar(0x242b24, 0.312, 1.842, 0, 0.396, 0.384, 0.042, 0, 0.06)
      sign(0.312, 1.862, 0.032, 0.372, 0.348, '#2c3831', '#f5eace', 'Cà phê sữa', '18.000 đ')
      for (let j = 0; j < 4; j++)
        rod(0xe7d9bb, [-0.54, 1.643 + j * 0.028, 0], [-0.54, 1.66 + j * 0.028, 0], 0.109)
    }
  })
}
function grille(w, h, color) {
  const n = Math.ceil(w / 0.162),
    gap = w / n
  bar(0x142222, 0, h / 2 + 0.11, -0.19, w, h, 0.03)
  for (let j = 0; j <= n; j++) {
    const x = j * gap - w / 2
    bar(color, x, h / 2 + 0.14, -0.095, 0.043, h, 0.126)
    bar(0xbbcebd, x - 0.017, h / 2 + 0.14, -0.028, 0.009, h, 0.014)
    if (j === n) continue
    for (let y of [0.53, h * 0.53, h - 0.29])
      for (let s of [-1, 1]) bar(0xc4c9bd, x + gap / 2, y, s * 0.012, 0.025, 0.338, 0.013, 0, 0, s * 0.533)
  }
  bar(0x877761, 0, 0.148, 0.029, w, 0.022, 0.069)
  detail(() => {
    for (let j = 0; j < n; j++) {
      for (let y of [0.53, h * 0.53, h - 0.29]) {
        const x = (j + 0.5) * gap - w / 2
        rod(0x786952, [x, y, 0.011], [x, y, 0.027], 0.014)
      }
    }
    bar(0xb3a688, 0, 1.076, 0.084, 0.173, 0.066, 0.016)
    for (let i of [-1, 1]) {
      const x = 0.044 * i
      rod(steel, [x, 1.15, 0.079], [x, 1.15, 0.137], 0.009)
      rod(steel, [x, 1.15, 0.137], [x, 1.32, 0.137], 0.011)
      rod(steel, [x, 1.32, 0.137], [x, 1.32, 0.079], 0.009)
    }
    bar(0xae823f, 0, 1.027, 0.111, 0.063, 0.078, 0.036)
  })
  for (let x of [-0.041, 0.041]) bar(color, x, h / 2 + 0.14, 0.034, 0.064, h, 0.082)
}
function utilities(edge, id, H) {
  const x = edge - 0.163
  objects.doorstep(id, edge)
  detail(() => objects.meter(x, H, id))
  if (id % 4 !== 1) objects.drip(x, H - 0.28, 0.169, 0.21, H - 0.52)
  rod(0xcac6af, [x, 0.14, 0.248], [x, H + 0.07, 0.248], 0.045)
  for (let y of [0.32, 1.52, H - 0.25]) rod(0x696b65, [x, y, 0.248], [x, y + 0.043, 0.248], 0.053)
  if (id % 3 !== 0) {
    bar(0xa6a597, x - 0.046, 1.88, 0.251, 0.26, 0.38, 0.163)
    bar(0x393e3d, x - 0.046, 1.925, 0.337, 0.184, 0.146, 0.013)
    bar(0xe4ddca, x - 0.046, 1.936, 0.346, 0.135, 0.039, 0.013)
    for (let i of [-1, 1])
      cable([x + i * 0.061, 2.06, 0.27], [x + i * 0.091, H - 0.39, 0.258], 0.12 + 0.06 * Math.sin(id), 0.009)
    cable([x, 1.75, 0.28], [x - 0.13, 1.85, 0.29], 0.39, 0.013)
  }
  if (id % 7 === 4)
    sign(x - 0.033, 1.356, 0.304, 0.225, 0.221, '#f2dfaf', '#483824', 'Có phòng', 'cho thuê', 0.045)
  if (id % 2 === 0) {
    sign(x - 0.031, 0.965, 0.302, 0.178, 0.239, '#eee8d7', '#155580', 'HÚT HẦM', 'CẦU GIÁ RẺ')
    sign(x - 0.041, 0.71, 0.302, 0.146, 0.175, '#eee8d7', '#8d2a24', 'WIFI', 'CÁP QUANG')
  }
}
function vines(x, y, z, length) {
  for (let j = 0; j < 13; j++) {
    let X = x + r(-0.37, 0.37),
      Z = z + r(-0.087, 0.087),
      drop = r(0.21, length)
    for (let i = 0; i < drop * 14; i++) {
      const at = (k) => [
        X + 0.057 * Math.sin(k * 0.46 + j),
        y - k * 0.071,
        Z + 0.052 * Math.sin(k * 0.69 + j * 0.82),
      ]
      const [u, Y, v] = at(i)
      rod(0x515725, at(i), at(i + 1), 0.0032)
      const angle = (i % 2 ? 1 : -1) * (0.87 + 0.67 * Math.sin(i * 1.72 + j)),
        len = (0.092 + 0.021 * Math.sin(j + i * 2.35)) * (1 - i * 0.017)
      put(
        garden.heart,
        blade,
        pick([0x395519, 0x75963a, 0x375321, 0x688938]),
        u + Math.sin(angle) * len * 0.69,
        Y - 0.044,
        v + Math.cos(angle) * len * 0.59,
        len * 0.71,
        len * 0.21,
        len,
        0.49 + 0.38 * Math.cos(i + j),
        angle,
        0.44 * Math.sin(j + i),
      )
      if (j % 3 === 0 && i < 6) garden.bloom(u, Y, v + 0.06, r(0.025, 0.046))
    }
  }
}

const home = homes({
  put,
  local,
  detail,
  rod,
  box,
  bar,
  orb,
  sign,
  shadow,
  cube,
  chrome,
  metal,
  glass,
  stool,
  cable,
})
// Doorways stay in lot space, including the small yaw of each house.
export const entries = []
function entrance(x, z) {
  for (const room of entries) {
    const e = room.inverse.elements
    const u = e[0] * x + e[8] * z + e[12],
      d = e[2] * x + e[10] * z + e[14]
    if (d > room.reach || d < -room.depth || Math.abs(u) > (d > 0.02 && !room.restaurant ? 0.47 : room.width))
      continue
    if (!room.shop && d < -0.76 && u < -0.13) continue
    return d
  }
  return Infinity
}
function frontRoom(id, w) {
  const wood = id === 4 ? 0x77402a : 0x663820,
    brass = 0xc49146
  for (const s of [-1, 1]) {
    bar(wood, -0.513 + s * 0.399, 1.195, -2.148, 0.069, 2.12, 0.078)
    bar(wood, 0.52 + s * 0.391, 1.242, -2.056, 0.053, 0.659, 0.095)
    bar(brass, 0.52 + s * 0.343, 1.257, -2.059, 0.009, 0.58, 0.018)
    bar(wood, 0.52 + s * 0.217, 0.513, -1.649, 0.408, 0.636, 0.04)
    orb(brass, 0.52 + s * 0.063, 0.623, -1.609, 0.019, 0.021, 0.016)
  }
  bar(wood, -0.513, 2.255, -2.156, 0.901, 0.065, 0.097)
  for (const y of [0.64, 1.65]) {
    bar(wood, -0.513, y, -2.15, 0.691, 0.883, 0.045)
    bar(0x552f20, -0.513, y, -2.119, 0.616, 0.805, 0.031)
    for (let i = -2; i <= 2; i++) bar(wood, -0.513 + i * 0.119, y, -2.098, 0.114, 0.775, 0.019)
  }
  orb(brass, -0.252, 1.058, -2.044, 0.033, 0.034, 0.043)
  sign(0.52, 1.315, -2.083, 0.31, 0.241, '#8c1712', '#ffcf52', id === 4 ? 'PHÚC' : 'AN', '', 0, 0)
  for (const s of [-1, 1]) {
    const x = 0.52 + s * 0.306
    rod(brass, [x, 0.88, -1.77], [x, 1.12, -1.77], 0.019)
    rod(brass, [x, 1.094, -1.77], [x, 1.128, -1.77], 0.041)
    orb(0xe82c17, x, 1.169, -1.77, 0.035, 0.054, 0.035)
  }
  rod(0xe0d4ba, [0.52, 0.878, -1.842], [0.52, 1.033, -1.842], 0.082)
  rod(0x224382, [0.52, 1.014, -1.842], [0.52, 1.025, -1.842], 0.085)
  for (const y of [0.934, 0.961]) rod(0x224382, [0.52, y, -1.842], [0.52, y + 0.009, -1.842], 0.083)
  sign(0.51, 1.994, -2.269, 0.282, 0.379, '#f5ead2', '#b32314', String(id), 'THÁNG 5', 0, 0.012)
  home.tile(0xdad6c3, 0, 0.172, -1.06, w - 0.13, 0.034, 2.13)
}

let displayStore
let updateRenovation
let count = 0
function house(w, low = false) {
  const id = ++count,
    H = r(3.18, 4.14),
    N = low ? 0 : pick([0, 1, 1, 2, 2, 3]),
    // The east cross-alley backs onto 47/24. Reserve the south wall of
    // the stairwell and room 201, including the upper facade setback.
    backsOntoRoom =
      frame.elements[10] < -0.99 &&
      frame.elements[14] > 0 &&
      frame.elements[14] < 3 &&
      frame.elements[12] + w / 2 > 9.5 &&
      frame.elements[12] - w / 2 < 14.2,
    // Keep the deepest alley lots clear of the restaurant kitchens.
    D = Math.min(
      r(5, 9),
      backsOntoRoom ? centre - 2.1 - frame.elements[14] - 0.23 : 9,
      frame.elements[14] < -22 && Math.abs(frame.elements[12]) < 4 ? 5.55 : 9,
    ),
    edge = w / 2
  const wall = pick([0xe5d6b3, 0xd1e4d8, 0xf3ead9, 0xe4b29a, 0x97c2be, 0xdad7ca, 0xf3db99]),
    trim = pick([0xf1eddc, 0x766e60, 0xe0c29f, wall]),
    gate = pick([0x265250, 0x7d8677, 0x49555a, 0xddd8c9, 0x633f32, 0x284455])
  const shop = id % 5 === 3,
    style = Math.floor(r(0, 4)),
    width = w - r(0.55, 1.1)
  const state = seed
  const open = shop || inhabited(id) || [4, 9, 11, 19, 24, 32, 37].includes(id)
  const visit = [3, 4, 11, 13, 24, 33].includes(id)
  const extra = visit && shop ? 1.34 : 0
  if (id === 21) {
    displayStore = showroom({ scene, lane, H, box, bar, put, cube, glass, tube, sign, shade, lights })
    seed = state
  } else if (id === 24) {
    // Leave the stairwell open behind the original upper facade.
    sign(0, 2.54, 0.24, 2.32, 0.48, '#164964', 'white', 'NHÀ TRỌ 47/24', 'PHÒNG 201 • 202 • 203')
    shadow(0, 0, 0.28, w * 1.75, 2.2)
  } else {
    if (visit) {
      const matrix = frame.clone()
      if (id !== 13)
        entries.push({
          id,
          shop,
          matrix,
          inverse: matrix.clone().invert(),
          reach: Math.abs(frame.elements[12]) - 0.76,
          depth: shop ? 1.21 : 1.31,
          width: Math.min(shop ? 0.93 : 0.53, width * 0.29),
        })
      if (shop) {
        home.tile(0xc5bca8, 0, 0.076, -0.57, width, 0.154, 1.39)
        box(0x847965, 0, H - 0.47, -0.58, width, 0.16, 1.46)
        for (const s of [-1, 1]) {
          home.tile(0xcecab4, s * (width / 2 - 0.048), 0.782, -0.59, 0.084, 1.25, 1.4)
          bar(steel, s * (width / 2 - 0.08), 1.411, -0.59, 0.035, 0.044, 1.37)
        }
        local(-width / 2 + 0.09, 0, -0.69, Math.PI / 2, () => {
          bar(0x4d3525, 0, 1.94, 0, 0.725, 0.838, 0.044)
          const menu =
            id === 3
              ? ['BÁNH MÌ', 'Thịt nướng  25.000', 'Xíu mại  20.000']
              : id === 13
                ? ['BÚN BÒ', 'Tô thường  40.000', 'Đặc biệt  55.000']
                : ['TẠP HÓA', 'Cà phê sữa  18.000', 'Trà đá  3.000']
          for (let j = 0; j < 3; j++)
            sign(
              0,
              2.19 - 0.25 * j,
              0.025,
              0.67,
              0.241,
              j ? '#fff3cb' : '#942816',
              j ? '#5d2312' : 'white',
              menu[j],
              '',
              0,
              0,
            )
        })
        put(cube, tube, white, 0, H - 0.585, -0.76, 1.08, 0.054, 0.062)
        lights.shop(H)
      }
    }
    if (open) {
      box(wall, 0, H / 2, -D / 2 - 1.355 - extra / 2, w, H, D - 2.25 - extra)
      for (let i of [-1, 1])
        box(wall, (i * (w + width)) / 4, H / 2, -1.32 - extra / 2, (w - width) / 2, H, 2.29 + extra)
      if (shop) local(0, 0, -extra, 0, () => bay(width, H, id))
      else {
        if (inhabited(id)) locateRoom(id, frame)
        home.residence(id, width, H)
        if (id === 37)
          updateRenovation = renovation(scene, frame.clone(), width, H, {
            cube,
            plaster,
            metal,
            glass,
            enamel,
          })
        if (visit) detail(() => frontRoom(id, width))
        lights.house(H, !inhabited(id))
      }
    } else box(wall, 0, H / 2, -D / 2 - 0.23, w, H, D)
    home.front(id, w, width, H)
    home.belongings(id, edge)
    utilities(edge, id, H)
    seed = state
    box(0x89857a, 0, 0.066, 0.016, w, 0.132, 0.69)
    shadow(0, 0, 0.28, w * 1.75, 2.2)
    shadow(0, 0.002, 0.29, w * 1.55, 0.61)
    for (let i of [-1, 1]) {
      let x = (i * (w + width)) / 4
      box(trim, x, H / 2, -0.048, (w - width) / 2, H, 0.43)
      box(0x76736b, x, 0.34, 0.002, (w - width) / 2 + 0.02, 0.68, 0.38)
      bar(steel, i * (edge - 0.09), H * 0.51, 0.223, 0.053, H, 0.047)
    }
    box(wall, 0, H - 0.246, 0, w, 0.49, 0.42)
    if (!open) {
      bar(0x141719, 0, (H - 0.38) / 2, -0.215, width, H - 0.47, 0.04)
      for (let i = 0; i < 5; i++) bar(steel, 0, H - 0.67 + i * 0.043, -0.092, width, 0.017, 0.041)
      const h = H - 0.73
      if (id % 4 === 1) {
        for (let y = 0.19; y < h + 0.14; y += 0.075) {
          bar(gate, 0, y, -0.066, width, 0.076, 0.064, 0.125)
          bar(0x696963, 0, y - 0.029, -0.028, width, 0.008, 0.01)
        }
        for (let x of [-1, 1]) bar(steel, x * (width / 2 - 0.034), h / 2 + 0.144, -0.029, 0.064, h, 0.105)
        bar(dark, 0, 0.205, -0.015, width, 0.091, 0.081)
      } else if (id % 4 === 2 || id % 7 === 0) grille(width, h, id % 2 ? 0x2a6460 : 0x3e8170)
      else {
        for (let j = 0; j < 5; j++) bar(gate, width * (j / 4 - 0.5), h / 2 + 0.14, -0.046, 0.075, h, 0.11)
        for (let y of [0.2, 0.91, h - 0.29, h + 0.1]) bar(gate, 0, y, -0.041, width, 0.09, 0.11)
        if (style === 0 || style === 2) {
          for (let y = 0.26; y < h + 0.09; y += style ? 0.122 : 0.077)
            bar(gate, 0, y, -0.112, width, style ? 0.058 : 0.074, 0.053, 0.19)
        } else {
          for (let x = -width / 2; x < width / 2; x += 0.108)
            bar(gate, x, h / 2 + 0.14, -0.117, 0.054, h, 0.051)
          for (let i = 0; i < 4; i++)
            bar(gate, ((i - 1.5) * width) / 4, 0.57, -0.085, width / 4 - 0.09, 0.654, 0.044)
        }
        for (let i of [-1, 1]) rod(steel, [i * 0.081, 1, -0.005], [i * 0.081, 1.37, 0.02], 0.017)
      }
    }
    sign(-edge + 0.23, 1.98, 0.225, 0.37, 0.22, '#16428a', 'white', '47/' + id, 'P. 11  •  GÒ VẤP')
  }
  if (shop || r() < 0.46) {
    const depth = r(0.69, 1.43),
      fabric = pick([0x366c66, 0xe4ac38, 0x56777e, 0x923931])
    for (let i of [-1, 1]) {
      const X = i * (edge - 0.19)
      bar(0x76706a, X, H - 1.305, 0.183, 0.092, 0.218, 0.048)
      rod(0x474b4d, [X, H - 1.33, 0.207], [X, H - 1.33, 0.24], 0.026)
      rod(steel, [X, H - 0.456, 0.157], [X, H - 0.613 - depth * 0.14, depth - 0.077], 0.02)
    }
    bar(fabric, 0, H - 0.58, depth / 2, w - 0.13, 0.067, depth, 0.29)
    for (let x = -edge + 0.095; x < edge - 0.1; x += 0.103)
      bar(fabric, x, H - 0.54, depth / 2, 0.031, 0.034, depth, 0.29)
    put(cube, cloth, fabric, 0, H - 0.68 - depth * 0.14, depth - 0.025, w - 0.14, 0.22, 0.036)
    for (let i of [-1, 1])
      rod(
        steel,
        [i * (edge - 0.19), H - 1.33, 0.16],
        [i * (edge - 0.19), H - 0.613 - depth * 0.14, depth - 0.077],
        0.019,
      )
  }
  const floorHeight = 3.14 + 0.24 * Math.cos(id * 3.8)
  const offset = r(-0.59, 0.135),
    bal = r(0.42, 1.24),
    rail = pick([dark, white, gate]),
    solid = r() < 0.32
  if (shop) {
    // Fit to the projecting balcony edge, clear of the slab and railing.
    const [title, sub, bg, fg] = business[id]
    const face = N ? bal + 0.165 : 0.345
    const y = H + 0.014
    for (const side of [-1, 1]) bar(steel, side * (edge - 0.29), H + 0.06, face - 0.147, 0.054, 0.09, 0.21)
    bar(dark, 0, y, face - 0.07, w - 0.18, 0.78, 0.12)
    sign(0, y, face, w - 0.21, 0.745, bg, fg, title, sub, 0, 0, { number: '47/' + id })
  }
  for (let k = 0; k < N; k++) {
    const Y = H + k * floorHeight,
      L = k === 0 && shop ? 0.51 : 0
    const depth = id === 24 && !k ? 0.16 : backsOntoRoom ? D + 0.23 + offset : D
    box(wall, 0, Y + floorHeight / 2, -depth / 2 + offset, w, floorHeight, depth)
    box(trim, 0, Y + 0.09, bal / 2 - 0.32, w, 0.21, bal + 0.78)
    box(wall, 0, Y + 0.23, bal, w, 0.17, 0.13)
    if ((id === 1 || id === 12 || id === 26) && k === 0) {
      for (let j = 0; j <= 16; j++) {
        const angle = (j * pi) / 16
        bar(
          trim,
          1.41 * Math.cos(angle),
          Y + 2.01 + 0.84 * Math.sin(angle),
          offset + 0.153,
          0.094,
          0.291,
          0.145,
          0,
          0,
          angle,
        )
      }
    }
    if (id % 3 === 1 && k === 0) {
      const backup = seed
      vines(edge - 0.73, Y + 0.35, bal + 0.16, 1.61)
      seed = backup
    }
    const win = w * pick([0.51, 0.71, 0.83])
    bar(rail, 0, Y + 1.42, offset + 0.034, win, 2.44, 0.095)
    for (let j = 0; j < 4; j++) {
      let x = (win * (j - 1.5)) / 4
      lights.windowPane(x, Y + 1.39, offset + 0.114, win / 4 - 0.062, 2.26, id * 11 + k)
      put(
        cube,
        enamel,
        pick([0x263336, 0x405253, 0x273234]),
        x,
        Y + 1.39,
        offset + 0.091,
        win / 4 - 0.061,
        2.26,
        0.04,
      )
    }
    bar(rail, 0, Y + 2.17, offset + 0.126, win, 0.049, 0.043)
    home.balcony(id, k, Y, w, bal, rail)
    if (id % 4 === 1) bar(rail, 0, Y + 0.31, bal, w, 0.047, 0.061)
    else if (solid) box(trim, 0, Y + 0.57, bal, w, 0.62, 0.143)
    else if (style % 2)
      for (let x = -edge; x < edge; x += 0.122) bar(rail, x, Y + 0.76, bal, 0.023, 0.877, 0.023)
    else for (let j = 0; j < 6; j++) bar(rail, 0, Y + 0.4 + 0.135 * j, bal, w, 0.026, 0.031)
    bar(rail, 0, Y + 1.19 + L, bal, w, 0.068, 0.07)
    for (let i of [-1, 1]) {
      let x = i * (edge - 0.086)
      box(trim, x, Y + 0.71, bal, 0.168, 1.08, 0.177)
      for (let j = 0; j < 5; j++) bar(rail, x, Y + 0.4 + 0.193 * j, bal / 2, 0.03, 0.035, bal)
      if (style === 2) box(trim, x, Y + floorHeight / 2, bal, 0.173, floorHeight, 0.18)
      if (r() < 0.48) plant(x * 0.69, Y + 0.2, bal - 0.24, r(0.67, 1.18))
    }
    if (r() < 0.46) {
      const x = edge - 0.59
      bar(white, x, Y + 2.38, offset + 0.277, 0.86, 0.54, 0.34)
      rod(dark, [x - 0.113, Y + 2.38, offset + 0.44], [x - 0.113, Y + 2.38, offset + 0.46], 0.207)
      for (let j = -5; j <= 5; j++)
        bar(steel, x - 0.113, Y + 2.38 + j * 0.037, offset + 0.47, 0.41, 0.01, 0.01)
    }
  }
  const roof = H + floorHeight * N
  box(trim, 0, roof + 0.1, -0.47, w + 0.04, 0.22, 3.55)
  home.rooftop(id, roof, w, N && r() < 0.6)
  if (r() < 0.84) {
    const size = r(0.82, 1.72)
    if (id === 37) plant(edge - 0.23, 0, 0.55, 0.61)
    else plant(edge - 0.41, 0, 0.64, size)
  }
  if (r() < 0.44) plant(-edge + 0.36, 0, 0.6, r(0.53, 1.17))
  if (id % 4 === 2) {
    r()
    r()
    if (id === 38) {
      scooter(id, -0.67, 0.96)
      scooter(39, 0.46, 0.96)
    } else scooter(id, 0.1 + 0.16 * Math.sin(id), 0.95)
  }
}
// A shallow crown drains out into the channels at the two sides.
const roadSurface = new T.PlaneGeometry(66, 84, 110, 168)
roadSurface.rotateX(-pi / 2)
const pavement = roadSurface.attributes.position
for (let i = 0; i < pavement.count; i++) {
  const x = pavement.getX(i),
    z = pavement.getZ(i)
  pavement.setY(i, -0.001 - Math.min(0.009, 0.004 * x * x) + 0.0018 * Math.sin(z * 1.72 + x * 2.7))
}
roadSurface.computeVertexNormals()
// Preserve the sampled crown and its normals. Pavement beneath the blocks
// beyond both rows of houses is never exposed to either walkable corridor.
const roadIndices = []
for (let i = 0; i < roadSurface.index.count; i += 3) {
  const a = roadSurface.index.getX(i)
  if (Math.abs(pavement.getX(a)) < 7 || Math.abs(pavement.getZ(a)) < 7)
    roadIndices.push(a, roadSurface.index.getX(i + 1), roadSurface.index.getX(i + 2))
}
roadSurface.setIndex(roadIndices)
put(roadSurface, plaster, 0xb5ab9e, 0, 0, 0, 1, 1, 1)
for (let i = -9; i <= 9; i++) {
  const z = i * 3.59
  for (let j = -5; j < 5; j++) {
    const a = z + 0.042 * Math.sin(j + i * 2),
      b = z + 0.042 * Math.sin(j + 1 + i * 2)
    bar(0x6a665f, j * 0.5 + 0.25, 0.001, (a + b) / 2, 0.506, 0.003, 0.009, 0, Math.atan2(a - b, 0.5))
  }
  if (i % 3 === 0) box(0x97948e, 0.47, 0.003, z + 0.55, 0.84, 0.008, 0.94, 0, i * 0.011)
  for (let t of [-1, 1]) {
    const X = t * (1.71 + Math.sin(i) * 0.041)
    box(0x7d7a71, X, -0.017, z, 0.19, 0.04, 3.55)
    bar(0x4d4a47, X + t * 0.071, 0.003, z, 0.017, 0.007, 3.55)
  }
  if (i % 2)
    local(-1.23 + 0.082 * Math.cos(i), 0, z + 0.49 + 0.14 * Math.sin(i), 0.04 * Math.sin(i), () => {
      box(0x827f77, 0, 0.002, 0, 0.73, 0.005, 0.87)
      for (let a of [-1, 1]) {
        bar(0x56514a, 0.292 * a, 0.008, 0, 0.033, 0.011, 0.828)
        bar(0x49453e, 0, 0.008, 0.407 * a, 0.612, 0.011, 0.029)
        for (let b of [-1, 1])
          rod(0x685447, [0.293 * a, 0.012, b * 0.367], [0.293 * a, 0.018, b * 0.367], 0.016)
      }
      for (let j = 0; j < 12; j++) bar(dark, 0, 0.006, -0.34 + j * 0.062, 0.49, 0.005, 0.025)
    })
}
const scrap = new T.OctahedronGeometry(0.58)
for (let j = 0; j < 1300; j++) {
  const x = pick([-1, 1]) * r(1.09, 2.38)
  put(
    scrap,
    metal,
    pick([0x776b50, 0x928457, 0x696b41, 0x62544b]),
    x,
    -0.002,
    r(-31, 31),
    r(0.008, 0.045),
    0.014,
    r(0.014, 0.082),
    0,
    r(-3, 3),
  )
}
for (let s of [-1, 1]) {
  for (let t of [1, -1]) {
    let z = 1.79
    for (let j = 0; j < 7; j++) {
      let w = r(3.37, 5.02)
      local(
        s * (2.18 + r(-0.159, 0.69)),
        0,
        t * (z + w / 2),
        (-s * pi) / 2 + 0.011 * Math.sin(j * 2.81 + t),
        () => house(w),
      )
      z += w
    }
    for (let j = 0; j < 3; j++) {
      // Trim the corner lot so its rear wall clears the first market pitch.
      const trim = s < 0 && t > 0 && j === 2 ? 1.82 : 0
      local(t * (11.7 + j * 3.8 - trim / 2), 0, s * r(1.72, 2.09), s === 1 ? pi : 0, () => house(3.8 - trim))
    }
  }
  local(0, s < 0 ? 0.122 : 0, s < 0 ? streetZ - 7.6 : 31, s === 1 ? pi : 0, () => house(6))
  local(s < 0 ? -24 : 41, 0, s < 0 ? 13 : 0, s < 0 ? pi : -pi / 2, () => house(5))
}
function cable(a, b, sag, width) {
  let p = a
  for (let j = 1; j <= 12; j++) {
    const t = j / 12,
      q = a.map((v, i) => v + (b[i] - v) * t - (i === 1 ? 4 * sag * t * (1 - t) : 0))
    rod(0x191819, p, q, width)
    p = q
  }
}
const coil = new T.TorusGeometry(0.24, 0.014, 5, 24)
for (let i = -2; i <= 2; i++) {
  let z = i * 12 + 3,
    x = -1.63
  rod(0x938e82, [x, 0, z], [x + 0.09, 8, z], 0.115)
  for (let y of [4.6, 5.1, 7.5]) bar(dark, x, y, z, 1.04, 0.082, 0.08)
  rod(steel, [x, 4.01, z], [x + 0.89, 4.19, z], 0.035)
  bar(dark, x + 0.89, 4.18, z, 0.57, 0.12, 0.24)
  for (const s of [-1, 1]) lights.lamp(x + 0.89, 4.14, z + s * 0.124, 0.53, 0.054)
  objects.cabinet(x + 0.16, 2.36, z)
  bar(0x77766b, x + 0.16, 2.36, z, 0.24, 0.63, 0.4)
  sign(x + 0.285, 2.39, z, 0.28, 0.24, '#f3c92b', 'black', '⚡', 'CẤM SỜ', pi / 2)
  for (let j = 0; j < 5; j++)
    put(coil, metal, dark, x + 0.2, 4.33, z + 0.02 * j, 1 + j * 0.024, 1 + j * 0.024, 1, 0, pi / 2)
  for (let j = 0; j < 25; j++) {
    const y = j < 4 ? 7.56 : j < 11 ? 5.15 : 4.65,
      X = x + ((j % 7) - 3) * 0.131
    if (j % 2 === 0) rod(0x474642, [X, y - 0.085, z], [X, y + 0.053, z], 0.033)
    if (i < 2) cable([X, y, z], [X + r(-0.13, 0.14), y, z + 12], r(0.19, 0.93), r(0.008, 0.024))
    if (j < 9) {
      const Y = r(3.4, 5.7),
        Z = z + r(-6, 6)
      cable([X, 4.67, z], [2.67, Y, Z], r(0.16, 0.76), 0.006 + j * 0.001)
      rod(0x373432, [2.67, Y, Z], [3.29, Y + 0.039, Z], 0.023)
      bar(0x363534, 2.67, Y, Z, 0.06, 0.113, 0.089)
    }
  }
}
// Side walls along the connecting lanes
for (let t of [-1, 1])
  for (let u of [-1, 1])
    local(6.14 * t, 0, 1.64 * u, u === 1 ? pi : 0, () => {
      box(pick([0xc9be9f, 0xb7d2c2, 0xe3b591, 0xcecec6]), 0, 1.63, -0.18, 7.58, 3.26, 0.34)
      box(0x706963, 0, 0.23, 0.015, 7.58, 0.46, 0.08)
      box(white, 0, 3.27, 0, 7.65, 0.105, 0.51)
      for (let x of [r(-3, -1.7), r(1.3, 2.85)]) {
        objects.drip(x, 1.214, -0.007, 1.46, 0.717)
        objects.drip(x - 0.598, 1.224, -0.006, 0.179, 0.749)
        objects.drip(x + 0.593, 1.224, -0.006, 0.24, 0.544)
        objects.drip(x, 2.641, -0.007, 1.67, 0.448)
        bar(0x302a23, x, 1.89, 0.01, 1.3, 1.16, 0.06)
        for (let i of [-1, 1]) {
          const X = x + i * 0.324
          put(cube, enamel, 0x263839, X, 1.89, 0.044, 0.618, 1.134, 0.014)
          for (let side of [-1, 1]) bar(0x857867, X + side * 0.315, 1.89, 0.056, 0.031, 1.18, 0.038)
          for (let y of [1.328, 2.156, 2.46]) bar(0x998e7c, X, y, 0.056, 0.622, 0.032, 0.042)
          bar(0x544d42, x + 0.663 * i, 1.89, 0.06, 0.053, 1.19, 0.069)
          for (let y of [1.46, 2.31]) {
            bar(steel, x + 0.68 * i, y, 0.092, 0.1, 0.036, 0.035)
            rod(0x735445, [x + 0.71 * i, y, 0.107], [x + 0.71 * i, y, 0.12], 0.013)
          }
          rod(dark, [x + 0.623 * i, 2.31, 0.084], [x + 0.623 * i, 2.55, 0.427], 0.014)
        }
        for (let y of [1.465, 2.318]) bar(0x89887f, x, y, 0.095, 1.337, 0.024, 0.021)
        bar(0x958576, x, 1.221, 0.067, 1.464, 0.038, 0.158)
        bar(0x514b45, x, 1.245, 0.179, 1.493, 0.01, 0.017)
        for (let i = -5; i <= 5; i++) {
          bar(0x9a927b, x + i * 0.117, 1.337, 0.08, 0.031, 0.05, 0.031)
          bar(0x766452, x + i * 0.117, 2.435, 0.08, 0.031, 0.05, 0.031)
        }
        for (let i = -8; i <= 8; i++) bar(0x497e7b, x + i * 0.095, 2.666, 0.18, 0.018, 0.024, 0.656, 0.27)

        for (let j = -5; j <= 5; j++)
          rod(steel, [x + j * 0.117, 1.26, 0.08], [x + j * 0.117, 2.51, 0.08], 0.013)
        box(white, x, 1.28, 0.071, 1.47, 0.089, 0.22)
        bar(0x437177, x, 2.63, 0.18, 1.69, 0.06, 0.65, 0.27)
      }
      plant(-0.89, 0, 0.37, r(0.54, 1.92))
      plant(-0.25, 0, 0.38, 0.82)
      objects.drip(0.34, 3.167, -0.007, 0.242, 3.032)
      if (t < 0 && u < 0) {
        sign(0.76, 1.58, -0.003, 0.295, 0.391, '#ede6ce', '#234983', 'DẠY KÈM', 'TOÁN • TIẾNG ANH')
        for (let j = 0; j < 6; j++)
          bar(0xd0c8b7, 0.647 + j * 0.046, 1.347, 0.002, 0.042, 0.084, 0.005, 0.02 * j, 0, 0.012 * j)
      }
      for (let y of [0.35, 1.4, 2.9]) {
        rod(0x656159, [0.34, y, 0.099], [0.34, y + 0.031, 0.099], 0.058)
        bar(0x847b6d, 0.34, y, 0.024, 0.166, 0.032, 0.066)
      }
      rod(steel, [0.34, 0, 0.099], [0.34, 3.24, 0.099], 0.052)
      shadow(0, 0, 0, 12, 1.72)
    })
// Small businesses spill onto the edge of the lane
function stool(x, z, c) {
  shadow(x, 0, z, 0.76, 0.76)
  for (let i of [-1, 1]) for (let j of [-1, 1]) shadow(x + i * 0.151, 0.001, z + j * 0.151, 0.152, 0.151)
  put(stoolTop, enamel, c, x, 0.32, z, 1, 1, 1)
  for (const s of [-1, 1]) bar(c, x, 0.119, z + s * 0.14, 0.28, 0.035, 0.024)
  for (let i of [-1, 1]) bar(0x472628, x + i * 0.045, 0.347, z, 0.046, 0.002, 0.013)
  for (let i of [-1, 1])
    for (let j of [-1, 1])
      bar(c, x + 0.132 * i, 0.155, z + 0.132 * j, 0.041, 0.31, 0.041, j * 0.122, 0, -i * 0.122)
  for (let i of [-1, 1]) bar(c, x + 0.14 * i, 0.12, z, 0.027, 0.039, 0.28)
}
for (let z of [3.36, 4.52, -13.6, -14.5, 23.5])
  local(1.56, 0, z, Math.sin(z) * 0.36, () => stool(0, 0, z < 0 ? 0x2248a2 : 0xc53124))
rod(steel, [1.61, 0, 3.98], [1.61, 0.48, 3.98], 0.044)
put(new T.CylinderGeometry(1, 1, 1, 36), chrome, 0xe5e6e8, 1.61, 0.47, 3.98, 0.38, 0.04, 0.38)
objects.cafe()
for (const [id, z, angle] of [
  // The near stool at Liên’s table is available to the player.
  // The other stool is occupied according to residents’ coffee runs.
  [7, -13.6, -1.97],
  [0, 23.5, -1.42],
]) {
  local(1.56, 0, z, angle, () => places.push({ id, pose: 'seated', matrix: frame.clone() }))
}
shadow(1.61, 0, 3.98, 0.92, 0.92)
for (let s of [-1, 1])
  for (let t of [-1, 1]) rod(steel, [1.61, 0.14, 3.98], [1.61 + s * 0.152, 0.02, 3.98 + t * 0.152], 0.014)
for (let [x, z, title, sub, bg, fg] of [
  [1.56, 4.4, 'CÀ PHÊ', 'ĐEN ĐÁ • SỮA ĐÁ', '#fff0bc', '#9d2316'],
  [-1.58, -7, 'BÚN BÒ', 'HUẾ', '#b62113', '#ffec93'],
  [1.58, 19, 'HỚT TÓC', 'THANH TÚ', '#194973', '#ffffff'],
]) {
  const side = Math.sign(x)
  rod(0x353330, [x + 0.26 * side, 2.97, z], [x + 1.12 * side, 3.263, z], 0.016)
  bar(0x4a4741, x + 1.12 * side, 3.09, z, 0.066, 0.46, 0.089)
  for (let i of [-1, 1]) {
    bar(0x787272, x + i * 0.32, 2.921, z, 0.039, 0.106, 0.143)
    rod(0x5d5652, [x + i * 0.32, 2.921, z - 0.083], [x + i * 0.32, 2.921, z + 0.083], 0.011)
  }
  bar(dark, x + side * 0.49, 2.95, z, 1.64, 0.044, 0.055)
  bar(0x5c5143, x, 2.48, z, 0.89, 0.92, 0.13)
  for (let j of [-1, 1])
    sign(x, 2.48, z + j * 0.071, 0.86, 0.89, bg, fg, title, sub, j < 0 ? pi : 0, 0, { kind: 'blade' })
}
for (let t of [-1, 1]) {
  for (let i = 0; i < 6; i++)
    cable([0, 4.6 + i * 0.041, 1.3 * t], [20 * t, 4.73 + i * 0.083, 1.44 * t], r(0.48, 1.15), 0.012)
  local(3.88 * t, 0, -1.62 * t, t === 1 ? 0 : pi, () => {
    // Stand the lane plate on its own post ahead of the window grilles.
    rod(steel, [0.31, 0, 0.55], [0.31, 2.48, 0.55], 0.037)
    bar(steel, 0.31, 2.28, 0.61, 1.28, 0.53, 0.047)
    sign(0.31, 2.28, 0.642, 1.24, 0.49, '#124590', 'white', 'HẺM 47', 'ĐƯỜNG SỐ 8 • P. 11', 0, 0)
    for (let j = 0; j < 2; j++) {
      let x = j * 0.63
      box(j ? 0x2a6348 : 0x40685d, x, 0.386, 0.36, 0.53, 0.76, 0.49)
      bar(0x1d483c, x, 0.79, 0.36, 0.59, 0.071, 0.55)
      shadow(x, 0, 0.36, 1.23, 1.2)
    }
  })
}
// Branching street trees with individual folded leaves
for (let [x, z] of [
  [1.69, 2.4],
  [-1.78, -10.48],
  [1.8, -22],
  [-1.73, 18.3],
]) {
  shadow(x, 0, z, 2.3, 2.3)
  rod(0x574530, [x, 0, z], [x * 0.86, 2.44, z], 0.081)
  for (let i = 0; i < 16; i++) {
    const X = x * 0.8 + r(-0.88, 0.88),
      Y = r(2.27, 4.19),
      Z = z + r(-1.09, 1.09)
    rod(0x51412e, [x * 0.89, 1.94, z], [X, Y, Z], 0.026)
    for (let j = 0; j < 9; j++) {
      const a = X + r(-0.44, 0.44),
        b = Y + r(-0.24, 0.46),
        d = Z + r(-0.48, 0.48)
      rod(0x645433, [X, Y, Z], [a, b, d], 0.007)
      for (let k = 0; k < 8; k++)
        put(
          leaf,
          blade,
          pick([0x314d20, 0x718532, 0x789534, 0x324d15, 0x507025]),
          a + r(-0.13, 0.13),
          b + r(-0.1, 0.1),
          d + r(-0.14, 0.14),
          0.069,
          0.029,
          r(0.12, 0.225),
          r(-1, 1),
          r(0, 6),
          r(-0.8, 0.8),
        )
    }
  }
}
// An original painted riverside scene on the low wall of the east lane.
function paintedWall() {
  const map = canvas(2048, 320, (c, w, h) => {
    const wash = c.createLinearGradient(0, 0, 0, h)
    wash.addColorStop(0, '#83b0ba')
    wash.addColorStop(0.58, '#f1dea8')
    wash.addColorStop(0.59, '#85a8a2')
    wash.addColorStop(1, '#57787a')
    c.fillStyle = wash
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 1800; i++) {
      c.fillStyle = pick(['#f8f2d13d', '#14412f21', '#e2c88848'])
      c.fillRect(r(0, w), r(195, h), r(2, 42), r(1, 4))
    }
    for (let i = 0; i < 360; i++) {
      const x = r(0, w),
        y = 178 + Math.sin(x * 0.006) * 15
      c.fillStyle = pick(['#667946', '#376560', '#68886d', '#516543'])
      c.beginPath()
      c.arc(x, y, r(6, 29), 0, pi * 2)
      c.fill()
    }
    for (let x of [142, 312, 376, 815, 1000, 1134, 1850]) {
      const y = r(48, 142)
      c.strokeStyle = '#403c27'
      c.lineWidth = 7
      c.beginPath()
      c.moveTo(x + 37, 222)
      c.quadraticCurveTo(x, 188, x, y)
      c.stroke()
      for (let j = 0; j < 15; j++) {
        let a = r(-108, 108),
          b = r(-54, 53)
        c.fillStyle = pick(['#495324', '#1e4927', '#788639'])
        c.beginPath()
        c.moveTo(x, y)
        c.quadraticCurveTo(x + a * 0.54, y - 54, x + a, y + b)
        c.quadraticCurveTo(x + a * 0.54, y - 26, x, y)
        c.fill()
      }
    }
    for (let i = 0; i < 42000; i++) {
      c.fillStyle = pick(['#e4dbc67a', '#31261946', '#cdba9544'])
      c.fillRect(r(0, w), r(0, h), r(1, 5), r(0.3, 2))
    }
  })
  map.colorSpace = T.SRGBColorSpace
  put(plane, new T.MeshStandardMaterial({ map }), white, 0, 0.68, 0.063, 7.55, 1.18, 1)
}
local(6.14, 0, 1.64, pi, () => {
  paintedWall()
  for (let x of [-0.54, 0.21, 0.97]) {
    let y = r(1.43, 1.85)
    for (let j of [-1, 1]) rod(dark, [x, 2.38, 0.056], [x + j * 0.125, y + 0.13, 0.237], 0.004)
    plant(x, y, 0.23, 0.49)
  }
})
for (let t of [1, -1]) {
  local(t * 6.14, 0, -t * 1.64, t === 1 ? 0 : pi, () => {
    for (let x of [-3.02, 2.83]) {
      rod(0x454947, [x, 0, 0.34], [x, 2.89, 0.34], 0.026)
      rod(0x424240, [x, 2.83, 0.34], [x, 2.73, 2.54], 0.02)
    }
    for (let i = 0; i < 6; i++)
      rod(0x54503e, [-3.04, 2.81, 0.33 + i * 0.399], [2.84, 2.81, 0.33 + i * 0.399], 0.012)
    for (let i = 0; i < 39; i++) {
      const x = r(-2.95, 2.82),
        z = r(0.3, 2.41)
      if (i % 3 === 0) vines(x, 2.89, z, r(0.36, 0.88))
      for (let k = 0; k < 69; k++) {
        const X = x + r(-0.48, 0.48),
          Y = r(2.72, 3.065),
          Z = z + r(-0.36, 0.36)
        put(
          leaf,
          blade,
          pick([0x426221, 0x587b39, 0x274518, 0x6c8125]),
          X,
          Y,
          Z,
          0.078 + 0.019 * Math.cos(X * 63),
          0.021 + 0.01 * Math.sin(k * 2.3),
          0.148 + 0.044 * Math.sin(Z * 19),
          r(-1, 1),
          r(0, 6),
          0.61 * Math.sin(X * 43 + Y),
        )
        if (k % 16 === 0) garden.bloom(X, Y - 0.126, Z, 0.026 + 0.012 * Math.sin(k))
      }
    }
  })
}
for (let z of [8.14, 9.28, 10.43, -12.1]) {
  local(1.91, 3.46, z, -pi / 2, () => {
    vines(0, 0, 0.52, 1.17)
    for (let j = 0; j < 180; j++) {
      const x = r(-0.66, 0.66),
        y = r(-0.18, 0.27),
        d = r(0.28, 0.99)
      put(
        leaf,
        blade,
        pick([0x325120, 0x608627, 0x344c13, 0x738a37]),
        x,
        y,
        d,
        0.065,
        0.019,
        0.134,
        r(-1, 1),
        r(0, 6),
        r(-1, 1),
      )
      if (j % 7 === 0) garden.bloom(x, y - 0.13, d, r(0.031, 0.055))
    }
  })
}
// Telecommunication slack loops, junction boxes and pole banding.
const loop = new T.TorusGeometry(1, 0.035, 6, 36)
for (let z of [3, -9, 15, -21, 27]) {
  for (let y of [1.01, 1.12, 2.01, 2.69, 3.21, 3.87, 4, 4.22])
    rod(0x535350, [-1.631, y, z], [-1.631, y + 0.03, z], 0.126)
  for (let j = 0; j < 7; j++)
    put(loop, metal, dark, -1.49, 3.84, z + j * 0.014, 0.246, 0.321, 0.236, 0, 0.45, 0.2)
  for (let j = 0; j < 6; j++)
    cable([-1.66, 4.49, z + 0.08 * j], [-2.15, 3.4, z + 3.1], r(0.29, 0.83), r(0.008, 0.015))
  sign(-1.628, 1.67, z + 0.123, 0.159, 0.299, '#e5e3c9', '#233958', 'SỬA', 'ĐIỆN NƯỚC')
  sign(-1.624, 1.37, z + 0.124, 0.151, 0.22, '#f4f1d8', '#9b2518', 'CHO', 'THUÊ PHÒNG')
}
// A short run of neighborhood flags on the quieter western lane.
const bunting = canvas(192, 128, (c, w, h) => {
  c.fillStyle = '#bd1e19'
  c.fillRect(0, 0, w, h)
  c.beginPath()
  for (let j = 0; j < 10; j++) {
    const a = (j * pi) / 5 - pi / 2,
      l = j % 2 ? 14.7 : 38.4
    c.lineTo(96 + l * Math.cos(a), 64 + l * Math.sin(a))
  }
  c.fillStyle = '#ffdc36'
  c.fill()
})
bunting.colorSpace = T.SRGBColorSpace
const pennant = new T.MeshStandardMaterial({ map: bunting, side: T.DoubleSide, roughness: 0.88 })
const clothShape = new T.PlaneGeometry(1, 1, 12, 6)
const folds = clothShape.attributes.position
for (let i = 0; i < folds.count; i++) {
  const x = folds.getX(i),
    y = folds.getY(i)
  folds.setZ(i, (0.5 - y) * (0.11 * Math.sin(10 * x + 2 * y) + 0.15))
}
clothShape.computeVertexNormals()
for (let x of [-4.3, -7.72]) {
  cable([x, 3.376, -1.7], [x, 3.421, 1.7], 0.263, 0.006)
  for (let j = -3; j <= 3; j++) {
    const z = j * 0.46,
      t = (z + 1.7) / 3.4
    put(
      clothShape,
      pennant,
      white,
      x,
      3.251 + 0.045 * t - 1.052 * t * (1 - t),
      z,
      0.378,
      0.252,
      1,
      0.05 * j,
      pi / 2,
      0.017 * j,
    )
  }
}
const shopsEast = boulevard({
  lights,
  r,
  pick,
  canvas,
  local,
  put,
  box,
  bar,
  rod,
  cable,
  sign,
  shadow,
  glass,
  plaster,
  orb,
  cube,
  plane,
  blade,
  leaf,
  plant,
  stool,
  bay,
  home,
  scooter,
})
export const stream = streaming(scene, mode, batches)
const rowEast = expand({
  local,
  box,
  bar,
  rod,
  sign,
  cable,
  shadow,
  lights,
  places,
  home,
  plant,
  stool,
  cube,
  put,
  plane,
  plaster,
  metal,
  enamel,
  scooter,
  stream,
  frame: () => frame,
})
seller({ local, bar, rod, sign, shadow })
avenue({
  ...shopsEast,
  scooter,
  leaf,
  blade,
  row: rowEast,
  stream,
  lights,
  local,
  box,
  bar,
  rod,
  sign,
  cable,
  shadow,
  plant,
  stool,
  cube,
  plane,
  plaster,
  put,
  pick,
  orb,
  r,
  home,
  places,
})
// Pick up fixed obstacles from the same transforms used for rendering.
const bounds = new T.Box3()
for (const { geo, list } of batches.values()) {
  if (geo !== cube && geo !== stoolTop && geo.type !== 'CylinderGeometry') continue
  if (!geo.boundingBox) geo.computeBoundingBox()
  for (const [m] of list) {
    const e = m.elements
    if (
      geo === cube &&
      e[13] < 6 &&
      Math.abs(e[5]) > 2 &&
      Math.hypot(e[0], e[2]) > 2 &&
      Math.hypot(e[8], e[10]) > 2
    ) {
      bounds.copy(geo.boundingBox).applyMatrix4(m)
      footprints.push([bounds.min.x, bounds.min.z, bounds.max.x - bounds.min.x, bounds.max.z - bounds.min.z])
    }
    if (geo === cube) stamp(roofMap.image.data, e)
    register(lane, geo, m)
  }
}
labels.finish()
const showLights = lights.finish()
bake(batches, cube, mode !== 'High')
const cells = visibility(scene, blade, shade)
for (const batch of batches.values()) {
  if (batch.mat === blade) {
    const list = batch.list
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(r(0, i + 1)),
        tmp = list[i]
      list[i] = list[j]
      list[j] = tmp
    }
  }
  cells.register(batch)
}
batches.clear()
scene.matrixWorldAutoUpdate = false
scene.updateMatrixWorld(true)
renderer.info.autoReset = false
export const shadowStats = cells.shadows(renderer, camera)
let debugView
const draw = lens(renderer, scene, camera, mode)
let report
export function render() {
  const start = report ? performance.now() : 0
  const east = camera.position.x > 31
  const tx = east ? Math.round(camera.position.x / 32) * 32 : 0,
    tz = east ? Math.round(camera.position.z / 32) * 32 : 0
  if (sun.target.position.x !== tx || sun.target.position.z !== tz) {
    sun.position.sub(sun.target.position)
    sun.target.position.set(tx, 0, tz)
    sun.position.add(sun.target.position)
    sun.target.updateMatrixWorld(true)
    sun.updateMatrixWorld(true)
    cells.shadows(renderer, camera)
  }
  renderer.info.reset()
  updateRenovation(game.state, renderer, seamstress)
  if (game?.render()) return
  body(ride, phase, gait, game?.seated, stance.drop)
  ride.display()
  displayStore(camera, mobile)
  stream.update(camera.position)
  showLights()
  life.display()
  releaseCloseups()
  cells.update(
    camera,
    mode,
    game?.state.inside && camera.position.x > 9.85 && !game.state.doorOpen && gesture.kind !== 'door',
  )
  debugView?.()
  draw()
  report?.(start)
}
const keys = {},
  touches = new Map()
let mx = 0,
  mz = 0,
  dirty = true,
  last = performance.now()
camera.rotation.order = 'YXZ'
export const ok = (x, z) =>
  (Math.abs(x) < 2.94 && z < -47.72 && z > -59.7) ||
  (Math.abs(x) < 1.68 && z < 29.64 && z > streetZ) ||
  (Math.abs(z) < 1.38 && Math.abs(x) < 19.8) ||
  onStreet(x, z, radius) ||
  district(x, z, radius) ||
  entrance(x, z) !== Infinity
export const ride = riding({
  scene,
  camera,
  lane,
  spawn,
  garage,
  shade,
  keys,
  walkable: (x, z) => (ok(x, z) || (x < 3.4 && passage(x, z, false))) && life.clear(x, z, radius),
  invalidate: () => {
    resizePending = dirty = true
    mx = mz = 0
    touches.clear()
  },
})
await castReady
export const life = traffic(scene, camera, ride, shade, places, economy, mobile)
ride.drive.dynamicClear = (x, z, r, oldX, oldZ) =>
  life.clear(x, z, r, oldX, oldZ) &&
  garage.every((b) => b === ride.current || clearOf(b, x, z, r, oldX, oldZ))
const tickClock = daylight(
  scene,
  sun,
  () => cells.shadows(renderer, camera),
  () => {
    dirty = true
  },
)
const rainTick = showers(scene, camera, mode, ride)
function reset() {
  camera.position.set(0.09, 1.5, 11.72)
  camera.rotation.set(0.084, 0.014, 0)
  dirty = true
}
reset()
// A recommendation only. Do not silently change the selected preset.
let lastActive = 0
const timings = []
function assess(now) {
  if (timings.length >= 60) return
  const ms = now - lastActive
  lastActive = now
  if (ms > 0 && ms < 500) timings.push(ms)
  if (timings.length === 60) {
    const median = timings.sort((a, b) => a - b)[30]
    settings.suggested = Math.min(
      settings.limit < 4096 ? 1 : 3,
      Math.max(0, profiles.indexOf(mode) + (median > 38 ? -1 : median < 15 ? 1 : 0)),
    )
    settings.median = median
  }
}
const sample = graphics(mode, params, renderer, camera)
if (profile === 'Cinematic') document.querySelector('#quality').value = profile
let resolution = 1,
  turning = false
addEventListener('bike-ready', () => {
  dirty = true
})
// Resizing clears WebGL's drawing buffer. Commit viewport and adaptive
// changes together, immediately before drawing the replacement frame.
let resizePending = true
onresize = () => {
  resizePending = dirty = true
}
function applySize() {
  const width = Math.max(1, innerWidth)
  const height = Math.max(1, innerHeight)
  const budget =
    profile === 'Cinematic'
      ? 5600000
      : { Mobile: 720000, Laptop: 740000, Balanced: 1480000, High: 3200000 }[mode]
  const ratio =
    Math.min(
      settings.limit / Math.max(width, height),
      1.5,
      devicePixelRatio,
      Math.sqrt(budget / (width * height)),
    ) *
    resolution *
    (session.enabled ? prefs.scale / 100 : 1)
  const canvas = renderer.domElement
  if (canvas.width !== Math.floor(width * ratio) || canvas.height !== Math.floor(height * ratio)) {
    renderer.setDrawingBufferSize(width, height, ratio)
  }
  canvas.style.width = width + 'px'
  canvas.style.height = height + 'px'
  camera.aspect = width / height
  camera.fov = ride.mounted ? Math.min(100, tune.fov + (camera.aspect < 0.75 ? 14 : 0)) : prefs.fov
  camera.updateProjectionMatrix()
  resizePending = false
}
onkeydown = (e) => {
  const code = mapped(e)
  if (!code || launcher.blocked || e.target.closest?.('input,select,textarea,[contenteditable]')) return
  const walkingKey =
    !ride.mounted &&
    (code === 'ControlLeft' || (keys.ControlLeft && ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space'].includes(code)))
  if (
    game.paused ||
    game.seated ||
    e.altKey ||
    (e.ctrlKey && !walkingKey) ||
    e.metaKey ||
    e.target.closest?.('details')
  )
    return
  if (walkingKey || code === 'Space' || code === 'KeyE' || code === 'KeyP') e.preventDefault()
  if (!ride.mounted && code === 'Space') {
    if (!e.repeat) keys.jump = 1
    return
  }
  if (code === 'ControlLeft' && prefs.toggle) {
    if (!e.repeat) keys[code] = !keys[code]
    return
  }
  keys[code] = 1
  if (dev && !ride.mounted && !game.state.inside && code === 'KeyR') {
    reset()
    ride.reset()
    Object.assign(game.player, { x: camera.position.x, z: camera.position.z })
  }
  if (code === 'KeyE' && !e.repeat) game.act('primary')
}
onkeyup = (e) => {
  const code = mapped(e)
  if (code !== 'ControlLeft' || !prefs.toggle) delete keys[code]
}
function look(dx, dy) {
  if (launcher.blocked || game.paused || game.seated) return
  turning = dirty = true
  dx *= prefs.mouse
  dy *= prefs.mouse
  if (session.enabled ? prefs.invert : tune.invertY) dy = -dy
  if (ride.mounted) return ride.look(dx, dy)
  camera.rotation.y -= dx * 0.004
  camera.rotation.x = T.MathUtils.clamp(camera.rotation.x - dy * 0.004, -1.42, 1.42)
}
const view = renderer.domElement
let freeLook = !prefs.capture || !view.requestPointerLock
document.addEventListener('pointerlockerror', () => {
  freeLook = true
})
document.addEventListener('pointerlockchange', () => {
  freeLook = false
})
document.addEventListener('mousemove', (e) => {
  if (document.pointerLockElement === view || (freeLook && e.target === view)) {
    look(e.movementX, e.movementY)
  }
})
onpointerdown = (e) => {
  if (launcher.blocked || game.paused) return
  if (e.target.closest?.('details,#mount,#ride,#shift')) return
  if (e.pointerType === 'mouse') {
    if (
      e.target === view &&
      localStorage.getItem('hem47.fullscreen') === '1' &&
      !document.fullscreenElement &&
      !window.hem47
    )
      document.documentElement.requestFullscreen?.()?.catch(() => {})
    if (prefs.capture && e.target === view && e.button === 0 && !document.pointerLockElement) {
      view.requestPointerLock?.()?.catch(() => {
        freeLook = true
      })
    }
    return
  }
  touches.set(e.pointerId, {
    x: e.clientX,
    y: e.clientY,
    walk: e.pointerType === 'touch' && e.clientX < innerWidth / 2,
  })
}
onpointermove = (e) => {
  const p = touches.get(e.pointerId)
  if (!p) return
  let dx = e.clientX - p.x,
    dy = e.clientY - p.y
  if (p.walk) {
    const dead = Math.hypot(dx, dy) < 4
    mx = dead || Math.abs(dx) < 0.15 * Math.abs(dy) ? 0 : dx / 44
    mz = dead || Math.abs(dy) < 0.15 * Math.abs(dx) ? 0 : dy / 44
    return
  }
  look(dx, dy)
  p.x = e.clientX
  p.y = e.clientY
}
onpointerup = onpointercancel = (e) => {
  if (touches.get(e.pointerId)?.walk) mx = mz = 0
  touches.delete(e.pointerId)
}
onblur = () => {
  for (const k in keys) delete keys[k]
  touches.clear()
  mx = mz = 0
}
const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches
const due = cadence()
const limit = document.querySelector('#limit')
let lastWind = 0,
  moving = false

const velocity = new V(),
  up = new V(0, 1, 0)
const dev = params.has('dev')
if (dev)
  report = diagnostics(renderer, profile, wetness, rainfall, pooling, () => {
    dirty = true
  })
if (dev) {
  const link = document.createElement('a')
  link.href = './residents.html'
  link.textContent = 'Character studio'
  link.style.color = 'inherit'
  document.querySelector('details').append(link)
}
export const game = courier({
  life,
  look,
  ride,
  camera,
  renderer,
  scene,
  mode,
  restaurants,
  keys,
  dev,
  refresh(resetInput = false) {
    dirty = true
    if (!resetInput) return
    touches.clear()
    mx = mz = 0
  },
})
if (!dev) rainTick.bindWorld(game.state)
export const locals = districtLife({ scene, camera, ride, game, life, shade, restaurants, mobile, ok, lane })
export const fleetTraffic = roadFleet(scene, ride, game, life)
const lightsSystem = signals(scene, game, ride, camera, shade)
ride.drive.contact = (x, z, yaw, speed) => fleetTraffic.collision(x, z, yaw, speed) || lightsSystem.stop(x, z)
life.heavyClear = fleetTraffic.clear
debugView =
  params.get('dev') === '1'
    ? collisionView(scene, camera, lane, game, ride, life, fleetTraffic, stance, () => {
        dirty = true
      })
    : null
const seamstress = locals.roster.find((a) => a.p.address === '47/37')
seamstress.station = updateRenovation.station
game.persist.before = locals.save
ride.onChange = () => {
  if (!ride.mounted)
    Object.assign(game.player, { x: camera.position.x, z: camera.position.z, yaw: camera.rotation.y })
  resizePending = true
  game.persist()
}
document.addEventListener('handlingchange', () => {
  resizePending = dirty = true
})
const body = embodiment(scene, camera),
  stride = new V()
let phase = 0,
  gait = 0,
  glance = 0
const shipper = launcher.preview ? procession(scene, life, locals) : null
function frameLoop(now) {
  if (launcher.blocked) {
    if (!document.hidden) game.poll(0, launcher.menu)
    if (launcher.preview && !document.hidden && (resizePending || (prefs.motion && now - last > 66))) {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      const pan = Math.sin(now * 0.00012)
      camera.position.set(-0.31 + 0.27 * pan, 1.53, 6.7 + 0.65 * pan)
      camera.rotation.set(0.078, -0.13 + 0.055 * pan, 0)
      wind.value = now * 0.001
      rainTick(dt)
      shipper(dt)
      life.update(dt, camera.position, 420, locals.roster)
      fleetTraffic.update(dt)
      locals.update(dt, camera.position)
      tickClock(dt)
      if (resizePending) applySize()
      render()
    } else if (!launcher.preview) {
      last = now
      if (resizePending) {
        applySize()
        render()
      }
    }
    requestAnimationFrame(frameLoop)
    return
  }
  const [gx, gz] = game.poll(Math.max(0, Math.min(0.1, (now - last) / 1000)))
  if (launcher.blocked || game.paused || document.hidden) {
    last = now
    requestAnimationFrame(frameLoop)
    return
  }
  if (!ride.mounted) {
    camera.rotation.x += glance
    glance = 0
  }
  const step = Math.max(0, Math.min(1, (now - last) / 1000))
  const inside = (game.state.inside = !ride.mounted && indoors(game.player))
  launcher.tick(step)
  game.tick(step, !!(gx || gz || mx || mz || keys.KeyW || keys.KeyA || keys.KeyS || keys.KeyD))
  if (!inside && animate && now - lastWind >= 65 && !document.hidden) {
    lastWind = now
    wind.value = now * 0.001
    dirty = true
  }

  const dt = Math.min(0.1, step)
  last = now
  if (!document.hidden) {
    if (rainTick(dt) && !inside && animate) moving = dirty = true
    tickClock(dt)
    const observer = game.seated ? game.seatPosition : game.player
    lightsSystem.tick(step)
    fleetTraffic.update(dt)
    locals.update(dt, observer || game.player)
    if (!inside)
      life.update(dt, game.seated ? game.seatPosition : null, game.state.time % 1440, locals.roster)
    if (camera.position.z < -24 || (animate && camera.position.z < -15)) dirty = true
  }
  if (updateGesture(dt)) dirty = true
  if (ride.mounted || game.seated || game.state.activity) {
    stance.drop = stance.lift = stance.speed = 0
  } else {
    const p = game.player
    if (stance.update(dt, lane, p, walkingFloor(p.x, p.z), keys.jump, keys.ControlLeft)) dirty = true
  }
  delete keys.jump
  const v = velocity.set(
    mx + gx + (keys.KeyD || 0) - (keys.KeyA || 0),
    0,
    mz + gz + (keys.KeyS || 0) - (keys.KeyW || 0),
  )
  if (game.seated) {
    gait = 0
    stride.set(0, 0, 0)
    dirty = true
  } else if (ride.mounted) {
    stride.set(0, 0, 0)
    gait = 0
    if (ride.tick(dt, mx + gx, mz + gz)) moving = dirty = true
  } else if (v.lengthSq() || stride.lengthSq() > 0.0001 || gait) {
    v.clampLength(0, 1)
      .multiplyScalar(ride.drive.energy * (stance.drop ? 1 : keys.ShiftLeft ? 4 : 1.88))
      .applyAxisAngle(up, camera.rotation.y)
    stride.lerp(v, 1 - Math.exp(-dt * (v.lengthSq() ? 12 : 19)))
    v.copy(stride).multiplyScalar(dt)
    const p = game.player,
      px = p.x,
      pz = p.z
    // Guide a nearly straight approach through the narrow landing/door.
    // Leave strafing and deliberate turns fully under player control.
    const through = game.state.doorOpen && !(gesture.kind === 'door' && gesture.phase < 0.61)
    if (
      inside &&
      Math.abs(v.x) > Math.abs(v.z) * 1.65 &&
      Math.abs(centre - p.z) < 0.86 &&
      ((through && Math.abs(p.x - door) < 1.32) || (p.x > 2.8 && p.x < 8.86))
    ) {
      const limit = Math.abs(v.x) * 0.8
      v.z = T.MathUtils.clamp((centre - p.z) * Math.min(1, dt * 7), -limit, limit)
    }
    walk(
      lane,
      p,
      v.x,
      v.z,
      walkingFloor,
      (x, z) => !crossing(p, x, z) && (passage(x, z, true) || ok(x, z)) && life.clear(x, z, radius),
      parkedSections(garage, p, Math.hypot(v.x, v.z), nearbyBikes),
      stance,
    )
    const ds = Math.hypot(p.x - px, p.z - pz)
    const next = phase + ds * (keys.ShiftLeft ? 3.5 : 4.65)
    if (!stance.lift && Math.floor(next / Math.PI) !== Math.floor(phase / Math.PI)) sound('step')
    phase = next
    gait += (Math.min(1, ds / Math.max(0.001, dt * 2)) - gait) * (1 - Math.exp(-dt * 18))
    if (gait < 0.005) gait = 0
    camera.position.x = p.x
    camera.position.z = p.z
    moving = dirty = true
  }
  if (!ride.mounted && !game.seated) {
    game.player.yaw = camera.rotation.y
    if (!inside || camera.position.x < 3.42) ride.tick(0, 0, 0)
    else document.querySelector('#mount').hidden = true
    const depth = inside ? -1 : entrance(camera.position.x, camera.position.z)
    camera.position.y =
      1.5 +
      (inside ? height(game.player.x, game.player.z) : 0.15 * (1 - T.MathUtils.smoothstep(depth, 0.08, 0.57)))
    if (!inside && depth === Infinity) camera.position.y += pavementHeight(game.player.x, game.player.z)
    const act = gesture.amount,
      sitting = ['rest', 'next'].includes(gesture.kind)
    const sway = 0.012 * gait * Math.sin(phase)
    camera.position.x = game.player.x + sway * Math.cos(camera.rotation.y)
    camera.position.z = game.player.z - sway * Math.sin(camera.rotation.y)
    camera.position.y +=
      stance.lift - stance.drop + 0.014 * gait * Math.cos(phase * 2) - (sitting ? 0.39 : 0.04) * act
    const ramp = Math.min(
      T.MathUtils.smoothstep(game.player.x, 3, 4),
      1 - T.MathUtils.smoothstep(game.player.x, 8, 9.48),
    )
    glance = (inside ? 0.32 * ramp * Math.sin(camera.rotation.y) : 0) + act * (sitting ? 0.16 : 0.06)
    glance = T.MathUtils.clamp(glance, camera.rotation.x - 1.46, camera.rotation.x + 1.46)
    camera.rotation.x -= glance
    shelter.value = 1 - T.MathUtils.smoothstep(depth, -0.75, 0.74)
  } else shelter.value = 0
  // Input integration stays at display refresh even when a render is skipped.
  if (dirty && !document.hidden && due(now, limit.checked)) {
    if (animate) wind.value = now * 0.001
    const active = turning || moving || camera.position.z < -24 || !!ride.mounted
    const sampled = sample(now, active)
    if (active) assess(now)
    const next = prefs.adaptive ? sampled : 1
    settings.budget = next
    moving = false
    turning = false
    if (next !== resolution) {
      resolution = next
      resizePending = true
    }
    if (resizePending) applySize()
    render()
    dirty = false
  }
  requestAnimationFrame(frameLoop)
}
view.tabIndex = -1
launcher.ready({
  game,
  ride,
  canvas: view,
  render,
  gpu: renderer.getContext().getParameter(renderer.getContext().VERSION),
  clear() {
    window.onblur()
    stride.set(0, 0, 0)
    last = performance.now()
    dirty = true
  },
  apply() {
    game.state.vi = prefs.vi
    game.localize()
    limit.checked = prefs.fps
    freeLook = !prefs.capture || !view.requestPointerLock
    dirty = resizePending = true
  },
})
frameLoop(last)
setTimeout(() => (document.querySelector('aside').style.opacity = 0), 6500)
export { camera, renderer, scene }
