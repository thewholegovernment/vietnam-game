import { atmosphere, solar } from './sky.js'
import { rainfall, cloudCover } from './rain.js'
import * as T from 'three'
const riderBeam = { value: new T.Vector4() }
export const dusk = { value: 0 }
export const blackout = { value: 0 }
export const late = { value: 0 }
const smooth = T.MathUtils.smoothstep
// Half-metre voxels, quadratic falloff encoded in linear RGB.
const W = 192,
  H = 32,
  D = 172,
  data = new Uint8Array(W * H * D * 4)
const field = new T.Data3DTexture(data, W, H, D)
field.minFilter = field.magFilter = T.LinearFilter
field.needsUpdate = true
// A second, coarser metre grid covers the full eastern district.
const eastData = new Uint8Array(256 * 16 * 144 * 4)
const eastField = new T.Data3DTexture(eastData, 256, 16, 144)
eastField.minFilter = eastField.magFilter = T.LinearFilter
eastField.needsUpdate = true
const warm = [1, 0.55, 0.22],
  cool = [0.68, 0.91, 1]
export function luminaires(scene, frame) {
  const windows = [],
    lamps = []
  function light(x, y, z, r, c, power) {
    const pos = new T.Vector3(x, y, z).applyMatrix4(frame())
    const east = pos.x > 47
    const W = east ? 256 : 192,
      H = east ? 16 : 32,
      D = east ? 144 : 172
    const voxels = east ? eastData : data
    const a = (east ? pos.x - 40 : (pos.x + 48) * 2) - 0.5,
      b = pos.y * (east ? 1 : 2) - 0.5,
      d = (east ? pos.z + 128 : (pos.z + 52) * 2) - 0.5,
      R = (east ? 1 : 2) * r
    for (let k = Math.max(0, Math.floor(d - R)); k <= Math.min(D - 1, d + R); k++)
      for (let j = Math.max(0, Math.floor(b - R)); j <= Math.min(H - 1, b + R); j++)
        for (let i = Math.max(0, Math.floor(a - R)); i <= Math.min(W - 1, a + R); i++) {
          const q = ((k - d) ** 2 + (j - b) ** 2 + (i - a) ** 2) / (R * R)
          if (q >= 1) continue
          const weight = (power * 60 * (1 - q) ** 2) / (1 + 4 * q)
          const index = (i + W * (j + k * H)) * 4
          for (let ch = 0; ch < 3; ch++)
            voxels[index + ch] = Math.min(255, voxels[index + ch] + Math.round(c[ch] * weight))
        }
  }
  function panel(out, x, y, z, w, h, c) {
    const matrix = frame()
      .clone()
      .multiply(new T.Matrix4().makeScale(w, h, 1).setPosition(x, y, z))
    out.push({ matrix, c })
  }
  function windowPane(x, y, z, w, h, id) {
    if (Math.sin(id * 73.32) < -0.18) return
    const c = id % 4 === 0 ? cool : warm
    panel(windows, x, y, z, w, h, c)
    light(x, y, z + 0.33, 2.34, c, 0.52)
  }
  function lamp(x, y, z, w, h, street = false) {
    const c = street ? [1, 0.69, 0.34] : cool
    panel(lamps, x, y, z, w, h, c)
    light(x, y - 0.4, z, street ? 11 : 6.4, c, street ? 1.32 : 0.89)
    light(x, 0.5, z, street ? 5.9 : 3.5, c, street ? 0.29 : 0.26)
  }
  function shop(h) {
    light(0, h - 0.8, -0.63, 4.6, cool, 3.9)
    light(0, 1.62, 0.46, 3.42, [1, 0.78, 0.51], 1.25)
    light(0, 0.65, 1.08, 2.74, cool, 0.52)
  }
  function house(h, shrine = true) {
    light(0, h - 0.83, -1, 4.2, warm, 3)
    if (!shrine) {
      panel(lamps, 0, h - 0.83, -2.16, 0.82, 0.038, cool)
      return
    }
    light(0.52, 1.14, -1.84, 1.45, [1, 0.093, 0.018], 4.4)
    panel(lamps, 0.52, 1.47, -2.079, 0.43, 0.032, [1, 0.062, 0.012])
  }
  function finish() {
    const meshes = [windows, lamps].map((items, j) => {
      const mat = new T.ShaderMaterial({
        uniforms: { night: dusk, late, blackout },
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        vertexShader: `varying vec2 st;varying vec3 hue;varying float seed,grid;
 void main(){grid=step(abs(instanceMatrix[3].x),6.)*step(-25.,instanceMatrix[3].z);st=uv;hue=instanceColor;seed=fract(dot(instanceMatrix[3].xyz,vec3(.173,.346,.257)));
 gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 st;varying vec3 hue;varying float seed,grid;uniform float night,late,blackout;
 void main(){
 float f=1.;
 ${
   j
     ? 'f=3.;'
     : `
 float fold=.54+.14*sin(st.x*35.+seed*4.)+.08*cos(st.x*71.);
 float curtain=smoothstep(.14,.18,abs(st.x-.5)+seed*.22);
 f=(.36+.65*st.y)*mix(1.,fold,curtain)*(.55+.8*seed);
 f*=1.-.77*smoothstep(st.y,st.y+.02,.21+.08*sin(seed*67.+st.x));
 f*=1.-late*step(.4,seed)*.94;
 `
 }
 gl_FragColor=vec4(hue*f,night*.91*(1.-grid*blackout));}`,
      })
      const mesh = new T.InstancedMesh(new T.PlaneGeometry(), mat, items.length)
      items.forEach(({ matrix, c }, i) => {
        mesh.setMatrixAt(i, matrix)
        mesh.setColorAt(i, new T.Color(...c))
      })
      scene.add(mesh)
      mesh.visible = false
      return mesh
    })
    return () => {
      for (const m of meshes) m.visible = dusk.value > 0.001
    }
  }
  return { windowPane, lamp, shop, house, finish }
}
// Share one interpolated sample across the static and mobile shading paths.
export function spill(shader, staticSite = false) {
  shader.uniforms.riderBeam = riderBeam
  shader.uniforms.blackout = blackout
  shader.uniforms.night = dusk
  shader.uniforms.eastLight = { value: eastField }
  shader.uniforms.nightMap = { value: field }
  shader.uniforms.quiet = late
  if (!staticSite) {
    shader.vertexShader =
      'varying vec3 lampSite;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
 lampSite=(modelMatrix*vec4(transformed,1.)).xyz;
 #include <project_vertex>`,
      )
  }
  shader.fragmentShader =
    (staticSite ? '' : 'varying vec3 lampSite;\n') +
    'uniform vec4 riderBeam; uniform float night,quiet,blackout; uniform highp sampler3D nightMap,eastLight;\n' +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
 if(night>0.){
 vec3 lightPos=${staticSite ? 'site' : 'lampSite'};
 vec3 localGlow=lightPos.x>47.?texture(eastLight,(lightPos+vec3(-40.,0.,128.))/vec3(256.,16.,144.)).rgb:texture(nightMap,(lightPos+vec3(48.,0.,52.))/vec3(96.,16.,86.)).rgb;
 if(abs(lightPos.x)<6. && lightPos.z>-25.)localGlow*=1.-blackout;
 vec2 delta=lightPos.xz-riderBeam.xy;
 float reach=dot(delta,riderBeam.zw)-.53;
 if(reach>0. && reach<8.){
 float crossTrack=dot(delta,vec2(riderBeam.w,-riderBeam.z));
 vec2 cone=vec2(crossTrack,lightPos.y-.97+.205*reach)/(.1+reach*vec2(.31,.238));
 float intensity=(1.-smoothstep(.16,1.,dot(cone,cone)))*(1.-smoothstep(2.,8.,reach));
 localGlow+=vec3(.41,.36,.27)*intensity;
 }
 outgoingLight+=night*localGlow*diffuseColor.rgb*(3.85-quiet*.95)*${staticSite ? '(.43+.82*bounce)' : '1.'};
 }
 #include <opaque_fragment>`,
    )
}
export function litMaterial(m) {
  const before = m.onBeforeCompile,
    key = m.customProgramCacheKey()
  m.customProgramCacheKey = () => key + '-spill'
  m.onBeforeCompile = (s, r) => {
    before.call(m, s, r)
    spill(s)
  }
  return m
}

export function daylight(scene, sun, updateShadow, redraw) {
  const hemi = scene.children.find((o) => o.isHemisphereLight)
  const horizon = { value: new T.Color() },
    zenith = { value: new T.Color() }
  const dome = atmosphere(scene, horizon, zenith)
  const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches
  const input = document.querySelector('#hour'),
    label = document.querySelector('#clock'),
    play = document.querySelector('#cycle')
  const c = (hex) => new T.Color(hex)
  const sky = [0x172441, 0xffab7a, 0xdcefff].map(c),
    fog = [0x222a41, 0xe79e78, 0xe3e9ee].map(c)
  let minute = 720,
    angle = -1,
    elapsed = 0
  function set(value) {
    minute = (Math.round(value) + 1440) % 1440
    input.value = minute
    label.value = [Math.floor(minute / 60), minute % 60].map((x) => String(x).padStart(2, '0')).join(':')
    const t = minute / 60,
      alt = Math.min(t - 5.7, 18.2 - t)
    const light = smooth(alt, -0.76, 0.5),
      day = smooth(alt, -0.06, 2.7)
    dusk.value = 1 - smooth(alt, -0.65, 0.45)
    late.value = 1 - smooth(Math.min(t, 24 - t), 1.25, 4.85)
    scene.background.copy(sky[0]).lerp(sky[1], light).lerp(sky[2], day)
    scene.fog.color.copy(fog[0]).lerp(fog[1], light).lerp(fog[2], day)
    const morning = t < 12
    const edge = (1 - day) * light
    horizon.value.copy(scene.background).lerp(c(morning ? 0xffe9cb : 0xff9158), edge * 0.74)
    zenith.value
      .copy(c(0x08142d))
      .lerp(c(morning ? 0x83b6e3 : 0x716ca6), light)
      .lerp(c(0x508ecb), day)
    scene.fog.density = 0.0087 + 0.005 * dusk.value + (morning ? .006 : .002) * edge
    hemi.color.setHex(0x94b8ff).lerp(c(0xe1eeff), light)
    hemi.groundColor.setHex(0x82788e).lerp(c(0xead0af), light)
    hemi.color.lerp(c(morning ? 0xffe3c1 : 0xffaa6a), edge * 0.48)
    hemi.intensity = 0.205 + light * 0.595 + day * 0.63
    sun.color.setHex(morning ? 0xffce94 : 0xff9139).lerp(c(0xffebcc), day)
    sun.intensity = 5.1 * smooth(alt, -0.15, 1.55)
    dome.set(t, light)
    const storm = Math.max(rainfall.value, cloudCover.value ** 2)
    sun.intensity *= 1 - 0.95 * storm
    hemi.intensity *= 1 - 0.16 * storm
    const cloud = c(0x25334b).lerp(c(0x9aaaba), light)
    scene.background.lerp(cloud, storm * 0.88)
    horizon.value.lerp(cloud, storm * 0.88)
    zenith.value.lerp(cloud, storm * 0.89)
    scene.fog.color.lerp(cloud, storm * 0.8)
    scene.fog.density += 0.015 * storm
    const slots = document.body.classList.contains('dining') ? 10 : 2
    const next = Math.round(t * slots) / slots
    if (sun.intensity > 0.04 && angle !== next) {
      angle = next
      solar(angle, sun.position).multiplyScalar(60).add(sun.target.position)
      sun.updateMatrixWorld(true)
      updateShadow()
    }
    redraw()
  }
  function save() {
    const url = new URL(location.href)
    url.searchParams.set('time', String(+(minute / 60).toFixed(4)))
    history.replaceState(null, '', url)
  }
  input.oninput = () => {
    play.checked = false
    set(+input.value)
  }
  input.addEventListener('weather', () => set(minute))
  input.onchange = save
  play.onchange = save
  const query = new URLSearchParams(location.search).get('time')
  set(query !== null && Number.isFinite(+query) && +query >= 0 && +query <= 24 ? +query * 60 : 720)
  return (dt) => {
    if (animate) dome.advance(dt)
    if (!play.checked) return
    elapsed += dt * 6
    if (elapsed >= 1) {
      set(minute + Math.floor(elapsed))
      elapsed %= 1
    }
  }
}

// One instanced pass for all lenses and one for the low beams on the road.
// Beam cookies add light without a shadow map per moving scooter.
export function bikeLights(scene, ride, pool) {
  const bulbs = new T.InstancedMesh(new T.SphereGeometry(1, 10, 6), new T.MeshBasicMaterial(), 320)
  const beam = new T.InstancedMesh(
    new T.PlaneGeometry(),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { night: dusk },
      vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 st;uniform float night;
 void main(){float d=1.-st.y;float x=abs(st.x-.5)/(.055+.49*d);
 float strength=(1.-smoothstep(.08,1.,x))*smoothstep(.02,.3,d)*(1.-smoothstep(.38,1.,d));
 gl_FragColor=vec4(1.,.874,.641,.32*night*strength);}`,
    }),
    80,
  )
  for (const m of [beam, bulbs]) {
    m.frustumCulled = false
    scene.add(m)
  }
  const o = new T.Object3D(),
    color = new T.Color()
  function bike(p, yaw, lean, brake, signal, model, t) {
    const dx = Math.sin(yaw),
      dz = Math.cos(yaw)
    function spot(x, y, z, w, h, col, power) {
      const side = x - y * lean
      o.position.set(p.x + dx * z + dz * side, y, p.z + dz * z - dx * side)
      o.rotation.set(0, yaw, lean, 'YXZ')
      o.scale.set(w, h, 0.038)
      o.updateMatrix()
      bulbs.setMatrixAt(bulbs.count, o.matrix)
      bulbs.setColorAt(bulbs.count++, color.setHex(col).multiplyScalar(power))
    }
    const h = [1.048, 0.999, 0.749, 1.031, 1.023, 0.964][model]
    const front = [0.552, 0.525, 0.785, 0.565, 0.558, 0.518][model]

    spot(0, h, front, 0.088, 0.048, 0xfff0c9, 4.1 * dusk.value)
    spot(0, 0.722, -0.934, 0.091, 0.033, 0xff1905, brake ? 4.6 : 1.2)
    if (signal && t % 0.76 < 0.38) {
      spot(0.146 * signal, h - 0.026, front, 0.037, 0.033, 0xff9307, 5)
      spot(0.116 * signal, 0.705, -0.912, 0.034, 0.029, 0xff9704, 5)
    }

    const length = 5.2
    o.position.set(p.x + dx * (length / 2 + 0.72), 0.025, p.z + dz * (length / 2 + 0.72))
    o.rotation.set(-Math.PI / 2, yaw, 0, 'YXZ')
    o.scale.set(length * 0.68, length, 1)
    o.updateMatrix()
    beam.setMatrixAt(beam.count++, o.matrix)
  }
  return (t) => {
    riderBeam.value.set(0, 0, 0, 0)
    bulbs.count = beam.count = 0
    if (dusk.value > 0.025) {
      for (const b of pool)
        if (b.group.visible && !b.park && b.band !== 2)
          bike(b.p, b.group.rotation.y, b.lean || 0, b.braking, b.signal, b.variant % 6, t)
    }
    if (ride.rig && ride.drive.key) {
      const d = ride.drive,
        { head, tail } = ride.rig.anchors
      function emit(anchor, offset, w, h, col, power) {
        // The packed model still owns the pivot hierarchy in millimetres.
        o.matrix.makeScale(w * 1000, h * 1000, 24)
        o.matrix.setPosition(offset, 0, 0).premultiply(anchor.matrixWorld)
        bulbs.setMatrixAt(bulbs.count, o.matrix)
        bulbs.setColorAt(bulbs.count++, color.setHex(col).multiplyScalar(power))
      }
      if (d.lights) {
        const m = head[0].matrixWorld.elements
        const last = head.at(-1).matrixWorld.elements
        const len = Math.hypot(m[8], m[10])
        riderBeam.value.set((m[12] + last[12]) / 2, (m[14] + last[14]) / 2, m[8] / len, m[10] / len)
        for (const anchor of head) emit(anchor, 0, 0.067, 0.027, 0xfff0c9, 1 + 3.1 * dusk.value)
      }
      emit(tail, 0, 0.078, 0.028, 0xff1905, ride.input.brake ? 4.6 : 1.2)
      if (d.signal && t % 0.76 < 0.38) {
        emit(
          head[d.signal > 0 ? head.length - 1 : 0],
          d.signal * (head.length > 1 ? 60 : 146),
          0.031,
          0.019,
          0xff9307,
          5,
        )
        emit(tail, 116 * d.signal, 0.031, 0.025, 0xff9704, 5)
      }
    }
    for (const mesh of [bulbs, beam]) {
      mesh.visible = mesh.count > 0
      if (mesh.visible) mesh.instanceMatrix.needsUpdate = true
    }
    if (bulbs.instanceColor) bulbs.instanceColor.needsUpdate = true
  }
}
