import { textiles } from './textiles.js'
import * as T from 'three'
import { packedMaterial } from './fleet.js'

// Portrait coordinates are millimetres from the eye line. Paint in the
// same space used for sculpting, independent of head width and pose.
const seconds = {
  get value() {
    return performance.now() * 0.001
  },
}
let atlas
function pigment() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const c = canvas.getContext('2d')
  let state = 723
  const rnd = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
  function stroke(col, w, path) {
    c.strokeStyle = col
    c.lineWidth = w
    c.stroke(new Path2D(path))
  }
  function fill(col, path) {
    c.fillStyle = col
    c.fill(new Path2D(path))
  }
  function wash(x, y, w, h, col) {
    c.save()
    c.translate(x, y)
    c.scale(w, h)
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
    g.addColorStop(0, col)
    g.addColorStop(1, col.slice(0, 7) + '00')
    c.fillStyle = g
    c.fillRect(-1, -1, 2, 2)
    c.restore()
  }
  for (let i = 0; i < 4; i++) {
    const older = i >= 2,
      long = i % 2
    c.save()
    c.translate((i % 2) * 512 + 256, Math.floor(i / 2) * 448 + 192)
    c.scale(2, 2)
    c.fillStyle = long ? '#dfaa86' : '#ce936d'
    c.fillRect(-128, -96, 256, 224)
    wash(0, 70, 85, 62, '#78412f47')
    wash(0, 72, 51, 33, long ? '#aa58521f' : '#383e4252')
    wash(0, 71, 17, 5, '#5c302975')
    wash(0, 83, 21, 10, '#ffe2ae65')
    wash(0, 41, 22, 8, '#5d2b22bb')
    wash(0, 28, 17, 16, '#ce604d62')
    wash(0, 30, 6, 4, '#ffdcafb0')
    wash(0, 9, 4, 21, '#ffe4c373')
    wash(0, 49, 3, 7, '#7f473856')
    for (const s of [-1, 1]) {
      c.save()
      c.scale(s, 1)
      wash(64, 7, 24, 91, '#5d342f59')
      wash(49, 24, 28, 21, '#b234302b')
      wash(41, 17, 20, 8, '#ffdda330')
      wash(31, -3, 26, 17, '#582f24a7')
      wash(20, -2, 13, 19, '#602e2670')
      wash(32, 7, 16, 5, '#6b303480')
      wash(11, 19, 6, 21, '#72322465')
      wash(9, 38, 5, 2.5, '#301614fa')
      stroke('#47291f7a', 0.8, 'M6 39 Q10 35 13 37 M14 38 Q21 36 15 29')
      wash(19, 46, 5, 12, '#8b453b52')
      wash(21, 58, 5, 4, '#51262699')
      if (older) {
        stroke(
          '#66372958',
          0.85,
          'M16 37 Q26 46 27 64 M21 7 Q32 16 43 8 M45 2 L54 4 M46 0 L54 -2 M0 -33 Q12 -31 31 -35 M0 -40 Q17 -39 37 -43',
        )
        wash(31, 10, 20, 6, '#79433758')
      }
      // Eyelid opening and occlusion beneath the upper lid.
      const slit = 'M17 2 Q28 -7 45 -2 Q34 8 17 2Z'
      c.save()
      c.clip(new Path2D(slit))
      c.fillStyle = '#b69a87'
      c.fillRect(14, -9, 35, 20)
      wash(31, 3, 14, 7, '#eee2d0ff')
      c.fillStyle = '#241b18'
      c.beginPath()
      c.arc(30.5, 0, 5.8, 0, 7)
      c.fill()
      wash(30.5, 2, 5, 4, '#784733fd')
      wash(30.5, 0, 3.6, 4, '#09090aff')
      wash(31, -3, 18, 6, '#170e0bd4')
      wash(30.5 - 2 * s, -0.85, 1.25, 1.15, '#fffffaff')
      c.restore()
      stroke('#6f332969', 0.8, 'M18 3 Q34 9 45 -1')
      stroke('#f6c79c99', 0.85, 'M24 5 Q35 8 43 2')
      stroke('#3b241edb', long ? 1.4 : 1.05, 'M17 2 Q28 -7 46 -2')
      stroke('#55251f96', 0.85, 'M19 -1 Q30 -10 45 -4')
      wash(33, -16, 23, 6, '#40251b75')
      for (let j = 0; j < 150; j++) {
        const t = rnd(),
          x = 14 + 36 * t,
          y = -14 - 4 * Math.sin(t * 3.25) + (rnd() - 0.5) * (long ? 4 : 6) * (1 - t * 0.7)
        stroke(
          older ? '#392c2560' : '#231c1a74',
          0.6,
          'M' + x + ' ' + y + 'q2 ' + (t * 4 - 3) + ' 5 ' + (t * 7 - 4),
        )
      }
      c.restore()
    }
    fill(long ? '#a95449' : '#a05c49', 'M-21 58 Q-7 53 -4 54 L0 55 L4 54 Q8 53 21 58 Q0 63 -21 58')
    fill(long ? '#bf6960' : '#b76e5c', 'M-21 58 Q0 61 21 58 Q0 73 -21 58')
    stroke('#5f3029', 1.1, 'M-21 58 Q-11 58 -5 59 Q0 60 5 59 Q11 58 21 58')
    wash(0, 62, 12, 2, '#ffe2cc80')
    for (let j = 0; j < 1600; j++) wash(rnd() * 142 - 71, rnd() * 152 - 60, rnd() * 2, rnd() * 2, '#813d2920')
    c.restore()
  }
  c.fillStyle = '#231f1e'
  c.fillRect(0, 896, 1024, 128)
  for (let j = 0; j < 3100; j++) {
    const x = rnd() * 1024
    stroke(
      rnd() < 0.5 ? '#91797051' : '#070605a0',
      rnd() * 2,
      'M' + x + ' 896 q' + (rnd() * 20 - 10) + ' 65 0 128',
    )
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}

export function characterMaterial() {
  const m = packedMaterial(
      false,
      `
 // Negative Y reserves two finish channels for the shared skin/hair atlas.
 bool painted=surface.y<0.;
 if(surface.z < -1. && !painted){
   float code=-surface.z-2.;
   float tile=floor(code);
   bool graphic=(tile>7.5 && tile<10.5)||tile==13.;
   vec2 cloth=localSite.xy+localSite.z*vec2(.44,.19);
   vec2 coord=graphic ? vec2(localSite.x,localSite.y-fract(code)-.26)/.32+.5 : cloth*2.65;
   vec2 cell=vec2(mod(tile,4.),3.-floor(tile*.25));
   vec2 uv=(cell+.01+.98*fract(coord))*.25;
   vec4 dye=texture2D(prints,uv);
   float area=graphic ? 1.-step(.499,max(abs(coord.x-.5),abs(coord.y-.5))) : 1.;
   diffuseColor.rgb=mix(diffuseColor.rgb,dye.rgb*.83,dye.a*area*.92);
 }else if(surface.z<0. && !painted){
   vec2 weave=localSite.xy+vec2(localSite.z*.45,localSite.z*.11);
   float stripe=sin(weave.y*195.);
   float crossThread=sin(weave.x*183.);
   float fade=1.-smoothstep(.003,.014,length(fwidth(weave)));
   float pattern=surface.z<-.5?stripe*crossThread*.12+.11*(stripe+crossThread):.115*stripe;
   diffuseColor.rgb*=1.+fade*pattern;
   roughnessFactor=clamp(surface.x+.035*fade*crossThread,.48,.98);
 }
 float metalnessFactor=max(0.,surface.y);
 if(painted){
   vec2 uv=vec2(-surface.y,surface.z);
   if(uv.y>.125){
     vec2 eye=vec2(mod(uv.x,.5)-.25,mod(uv.y-.375,.4375));
     eye.y-=step(.21,eye.y)*.4375;
     float mask=(1.-smoothstep(.021,.033,abs(abs(eye.x)-.06)))*(1.-smoothstep(.007,.014,abs(eye.y)));
     float t=portraitTime+modelPhase;
     uv.x-=.0028*mask*sin(1.87*t+.54*sin(t));
     uv.y+=.017*mask*smoothstep(.994,.9999,cos(1.65*t+.24*sin(1.19*t)));
   }
   vec3 tex=texture2D(pigment,uv).rgb;
   diffuseColor.rgb*=tex;
   if(surface.z<.125) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.17,.156),step(.93,vColor.r)*.53);
   roughnessFactor=surface.x;
 }
 `,
    ),
    base = m.onBeforeCompile
  m.customProgramCacheKey = () => 'portrait-v1'
  m.onBeforeCompile = (s) => {
    base(s)
    s.uniforms.portraitTime = seconds
    s.vertexShader =
      'varying float modelPhase;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n modelPhase=modelMatrix[3].x*2.1+modelMatrix[3].z;',
      )
    s.uniforms.prints = { value: textiles() }
    s.uniforms.pigment = { value: (atlas ??= pigment()) }
    s.fragmentShader =
      'uniform sampler2D prints;uniform sampler2D pigment;uniform float portraitTime;varying float modelPhase;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
 if(painted && surface.z>.125){
   float wrap=1.-max(0.,dot(normal,normalize(vViewPosition)));
   outgoingLight+=diffuseColor.rgb*vec3(.16,.054,.024)*wrap*min(1.,length(outgoingLight)*4.);
 }
 #include <opaque_fragment>`,
      )
  }
  return m
}

const bell = (x, w) => Math.exp((-x * x) / (w * w))
export function visage(parent, tools, id, long, skin, low, helmet) {
  const { rings, oval, cord } = tools(parent)
  const older = parent.userData.years ? parent.userData.years >= 53 : id % 5 === 4 || id % 7 === 3
  const w = (long ? 0.938 : 1) + 0.045 * Math.sin(id * 7.8),
    jaw = (long ? 0.91 : 1) + 0.084 * Math.cos(id * 5)
  const rows = [
    [-108, 3, 48, 49],
    [-105, 22, 22, 76],
    [-98, 35, 3, 83],
    [-88, 47, -20, 85],
    [-73, 59, -44, 84],
    [-60, 65, -66, 89],
    [-41, 70, -85, 91],
    [-21, 76, -99, 92],
    [0, 77, -105, 89],
    [18, 76, -107, 93],
    [44, 78, -106, 91],
    [65, 75, -101, 85],
    [84, 68, -91, 72],
    [101, 51, -76, 55],
    [113, 29, -54, 30],
    [119, 1, -19, -17],
  ]
  const levels = low
    ? [-108, -98, -88, -73, -60, -41, -31, -21, 0, 18, 44, 65, 84, 101, 113, 119]
    : [
        -108, -105, -98, -88, -76, -71, -67, -64, -61, -59, -57, -54, -50, -46, -43, -40, -38, -36, -33, -30,
        -27, -23, -19, -15, -11, -8, -5, -3, 0, 3, 5, 8, 11, 15, 19, 24, 39, 59, 69, 80, 91, 101, 114, 119,
      ]
  const uv = [],
    n = low ? 18 : 40
  const tint = new T.Color(skin)
  const ref = new T.Color(long ? 0xdfaa86 : 0xce936d)
  tint.setRGB(tint.r / ref.r, tint.g / ref.g, tint.b / ref.b)
  const head = rings(
    tint,
    levels.map((y) => [y / 1000, 1]),
    n,
    (v, a, j) => {
      const y = levels[j],
        k = Math.max(
          1,
          rows.findIndex((r) => r[0] >= y),
        ),
        A = rows[k - 1],
        B = rows[k]
      const at = (i) => T.MathUtils.lerp(A[i], B[i], (y - A[0]) / (B[0] - A[0]))
      const u = a > Math.PI ? a - 2 * Math.PI : a
      // Concentrate samples on the nose and lids.
      const theta = u - 0.625 * Math.sin(u),
        front = Math.cos(theta)
      const xx = at(1) * Math.sin(theta),
        x = Math.abs(xx)
      let z = (at(2) + at(3)) / 2 + (at(3) - at(2)) * 0.5 * front
      if (front > 0) {
        const g = (cx, cy, rx, ry) => bell(x - cx, rx) * bell(y - cy, ry)
        z +=
          Math.min(1, front * 3) *
          (8 * g(43, -18, 24, 22) +
            4 * g(34, 16, 27, 9) -
            6 * g(30, 0, 21, 12) +
            3 * g(31, 0, 12, 6) +
            2 * g(31, 5, 14, 2) -
            1 * g(30, -7, 15, 2) +
            (long ? 11 : 14) * g(0, -14, 9, 24) +
            (long ? 14 : 16) * g(0, -30, 11, 10) +
            8 * g(13, -34, 7, 6) -
            2 * g(9, -38, 4, 2) -
            3 * g(0, -42, 15, 4) +
            3 * g(6, -51, 5, 7) +
            3 * g(0, -55, 16, 3) -
            2 * g(0, -59, 17, 1.6) +
            3 * g(0, -62, 16, 3.5) -
            3 * g(0, -70, 16, 4) +
            2 * g(0, -86, 19, 10) -
            (older ? 1.7 : 0.6) * g(21 - (y + 49) * 0.38, -49, 4, 14))
      }
      v.set(
        xx * w * (1 + (jaw - 1) * bell(y + 74, 25)),
        y + (0.8 + 1.7 * Math.sin(id * 4)) * bell(y + 57, 10) * bell(x - 21, 10),
        z,
      ).multiplyScalar(0.001)
      uv.push(
        -((long ? 768 : 256) + 2 * (front < 0 ? Math.sign(xx) * 76 : xx)) / 1024,
        1 - ((older ? 640 : 192) - 2 * (front < 0 ? 24 : Math.min(y, 90))) / 1024,
      )
    },
    0.64,
  )
  head.geometry.userData.paint = uv
  head.geometry.userData.tint = (i) => {
    const y = levels[Math.floor(i / n)]
    return (0.99 - 0.37 * bell(y + 108, 14) - 0.16 * bell(y - 65, 20)) * (helmet ? 0.82 : 1)
  }
  const hair = older ? 0x393332 : 0x201a18
  for (const s of [-1, 1]) {
    const x = s * w * 0.076
    rings(
      skin,
      [
        [-0.041, 0.003, 0.004],
        [-0.036, 0.009, 0.009],
        [-0.022, 0.011, 0.014],
        [-0.003, 0.013, 0.016],
        [0.01, 0.012, 0.015],
        [0.015, 0.004, 0.008],
      ],
      low ? 6 : 12,
      (v, a) => {
        v.x += x + s * v.y * 0.19
        v.z -= 0.007 + v.y * 0.27
      },
      0.66,
    )
    if (!low) {
      cord(
        skin,
        0.0028,
        [x + s * 0.01, -0.024, -0.004],
        [x + s * 0.012, -0.009, 0.002],
        [x + s * 0.01, 0.002, -0.008],
        [x + s * 0.008, -0.015, -0.016],
      )
      if (long) oval(0xe6bd78, x + s * 0.008, -0.035, 0.001, 0.003, 0.003, 0.003)
    }
  }
  // Follow the skull section at each hairline height. Sweep the part
  // backwards in layers and taper individual locks into the temples.
  const cols = low ? 16 : 44,
    hairUV = []
  const style = id % 3
  const cropped = !long && (older || style === 1)
  function sweep(a, t, lift = 0) {
    const f = Math.cos(a),
      part = long ? 0.17 : -0.36
    const curtain = !long && !older && (id === 0 || id === 4)
    const parting = curtain
      ? 0.021 * bell(Math.sin(a) - 0.08, 0.19) - 0.014 * bell(f - 0.86, 0.19)
      : long
        ? 0.008 * bell(Math.sin(a) - part, 0.23)
        : cropped
          ? 0.014 * bell(f - 0.68, 0.24)
          : -0.009 * bell(Math.sin(a) + 0.34, 0.38)
    const start =
      parting +
      (long ? 0.063 : 0.056) * Math.tanh(4 * (f - 0.33)) +
      0.066 * bell(f, 0.24) -
      0.018 * bell(f - 0.29, 0.105) +
      (older ? 0.009 : 0) +
      0.006 * Math.sin(3 * a + id) +
      0.0016 * Math.sin(13 * a + id) +
      0.006 * bell(Math.sin(a) - part, 0.13)
    const y = start + (0.119 - start) * Math.sin(t * Math.PI * 0.5)
    const k = Math.max(
        1,
        rows.findIndex((r) => r[0] >= y * 1000 - 0.001),
      ),
      A = rows[k - 1],
      B = rows[k]
    const at = (i) => T.MathUtils.lerp(A[i], B[i], (y * 1000 - A[0]) / (B[0] - A[0])) * 0.001
    const radius = (0.0045 + (cropped ? 0.002 : 0.008) * Math.sin(t * 3) + lift) * Math.min(1, (1 - t) * 5)
    const u = a + 0.48 * t * (long ? Math.sin(a - 0.16) : style === 1 ? 1 : -1)
    return new T.Vector3(
      w * (at(1) + radius) * Math.sin(u),
      y + t * (helmet || cropped ? 0.006 : 0.015) + 0.003 * Math.cos(7 * a + id) * Math.sin(t * 6),
      (at(2) + at(3)) * 0.5 + ((at(3) - at(2)) * 0.5 + radius) * Math.cos(u),
    )
  }
  const layers = low ? [0, 0.22, 0.46, 0.75, 1] : [0, 0.054, 0.13, 0.23, 0.35, 0.48, 0.68, 0.86, 1]
  const cap = rings(
    older ? 0xfff4ef : 0xb9afa8,
    layers.map((t) => [t, 1]),
    cols,
    (v, a, j) => {
      v.copy(sweep(a, layers[j], j === 0 ? -0.005 : 0))
      hairUV.push(-(0.49 + 0.45 * Math.sin(a)), 0.01 + layers[j] * 0.1)
    },
    0.84,
  )
  cap.geometry.userData.paint = hairUV
  if (!low && !helmet) {
    // Narrow, overlapping strips follow the scalp rather than standing
    // perpendicular to it. Each strip samples a different run of strands.
    for (let k = 0; k < 17; k++) {
      const a = (k - 8) * 0.142 + 0.037 * Math.sin(k * 4 + id)
      const dir = long ? Math.sign(a - 0.15) : style === 1 ? -1 : 1
      const drop =
        (long || cropped ? 0.001 : style === 0 ? 0.012 : 0.005) * (0.65 + 0.35 * Math.sin(5 * k + id))
      const strands = []
      const lock = rings(
        older ? 0xe9dacf : 0xada399,
        [
          [0, 0.015],
          [0.06, 0.067],
          [0.18, 0.104],
          [0.31, 0.108],
          [0.58, 0.063],
        ],
        6,
        (v, b, j) => {
          const t = v.y
          const angle = a + v.x + dir * (long ? -0.05 : 0.19) * Math.exp(-t * 10)
          const lift = 0.0008 + 0.0012 * Math.cos(b) + 0.001 * Math.sin(t * 8) - 0.021 * t * t
          v.copy(sweep(angle, t, lift))
          v.y -= drop * Math.max(0, 1 - t * 9)
          strands.push(-(0.065 + k * 0.053 + 0.037 * Math.sin(b)), 0.011 + t * 0.176)
        },
        0.82,
      )
      lock.geometry.userData.paint = strands
    }
  }
  if (long) {
    const loose = !helmet && !parent.userData.clip && id % 6 === 3
    const tail = helmet || (!parent.userData.clip && id % 4 === 1)
    for (let j = 0; j < (loose ? 9 : 1); j++) {
      const at = loose ? (j - 4) * 0.32 : 0,
        strand = []
      const locks = rings(
        hair,
        loose
          ? [
              [-0.31, 0.01],
              [-0.28, 0.024],
              [-0.19, 0.03],
              [-0.09, 0.028],
              [-0.028, 0.034],
              [0.04, 0.021],
            ]
          : tail
            ? [
                [-0.25, 0.009],
                [-0.185, 0.032],
                [-0.12, 0.038],
                [-0.081, 0.029],
                [-0.067, 0.023],
                [-0.045, 0.047],
                [0.017, 0.042],
                [0.03, 0.01],
              ]
            : [
                [-0.089, 0.012],
                [-0.074, 0.044],
                [-0.046, 0.056],
                [-0.014, 0.047],
                [0.008, 0.01],
              ],
        low ? 7 : 15,
        (v, a) => {
          v.x += Math.sin(at) * 0.081 + 0.009 * Math.sin(v.y * 23 + id)
          v.z -= loose ? 0.096 * Math.cos(at) + 0.04 + Math.max(0, -v.y - 0.14) * 0.46 : 0.111 - 0.29 * v.y
          strand.push(-(0.46 + 0.23 * Math.sin(a) + 0.02 * j), 0.06 + v.y * 0.15)
        },
      )
      locks.geometry.userData.paint = strand
      locks.material.color.setHex(older ? 0xded6ca : 0x9b948d)
    }
  }
}
