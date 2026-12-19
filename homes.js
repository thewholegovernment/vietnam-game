import { wind } from './garden.js'
import * as T from 'three'

// Material coordinates are in metres, so tile sizes survive changes in lot width.
function cladding(brick) {
  const m = new T.MeshStandardMaterial({ roughness: brick ? 0.89 : 0.199, metalness: brick ? 0 : 0.09 })
  m.customProgramCacheKey = () => (brick ? 'exposedBrick' : 'patternedTile')
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec2 tile;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
 vec3 p=(instanceMatrix*vec4(transformed,1.)).xyz;
 tile=abs(normal.y)>.9?p.xz:vec2(p.x+p.z,p.y);
 #include <project_vertex>`,
      )
    s.fragmentShader =
      'varying vec2 tile;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
 vec2 st=tile/${brick ? 'vec2(.215,.082)' : 'vec2(.203)'};
 ${brick ? 'st.x+=.5*mod(floor(st.y),2.);' : ''}
 vec2 q=fract(st)-.5;
 float h=fract(sin(dot(floor(st),vec2(17.16,71.34)))*4375.18);
 float edge=max(abs(q.x),abs(q.y));
 float grout=smoothstep(.485-min(.023,fwidth(edge)),.499,edge);
 ${
   brick
     ? `diffuseColor.rgb*=.57+.56*h+.12*sin(330.*tile.y+sin(93.*tile.x));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.31,.28,.24),grout);`
     : `
 float petals=length(abs(q)-.246);
 float ring=length(q);
 float motif=(1.-smoothstep(.0,.013,abs(petals-.201)))+.48*step(ring,.065);
 diffuseColor.rgb*=.93+.07*h-.29*motif-.17*step(.427,edge);
 diffuseColor.rgb*=1.+.096*smoothstep(.46,.484,edge)*sign(q.y-q.x);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.168,.13),grout);`
 }`,
      )
    s.fragmentShader = s.fragmentShader.replace(
      '#include <roughnessmap_fragment>',
      `#include <roughnessmap_fragment>
    roughnessFactor=mix(roughnessFactor+.032*h,.91,grout);`,
    )
  }
  return m
}
const masonry = cladding(true),
  glaze = cladding(false)
const hoop = new T.TorusGeometry(1, 0.125, 4, 12)
const spool = new T.TorusGeometry(1, 0.054, 5, 20)
const tank = new T.CylinderGeometry(0.534, 0.534, 1.34, 32)
const cap = new T.SphereGeometry(1, 20, 10)
const laundry = new T.PlaneGeometry(1, 1, 16, 6)
export const cloth = new T.MeshStandardMaterial({ side: T.DoubleSide })
cloth.customProgramCacheKey = () => 'hanging-fabric'
cloth.onBeforeCompile = (shader) => {
  shader.uniforms.breeze = wind
  shader.vertexShader =
    'uniform float breeze;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
    #include <begin_vertex>
    vec3 line=instanceMatrix[3].xyz;
    float phase=dot(line,vec3(1.4,.72,1.08));
    float gust=sin(breeze*1.8+phase+position.x*2.)+.42*sin(breeze*3.1+phase*.67);
    float hem=clamp(.5-position.y,0.,1.);
    transformed.z+=hem*hem*gust*.036/max(length(instanceMatrix[2].xyz),.6);
    transformed.y+=hem*abs(gust)*.014;
  `,
    )
}
const att = laundry.attributes.position
for (let i = 0; i < att.count; i++) {
  const x = att.getX(i),
    y = att.getY(i)
  att.setXYZ(i, x, y + 0.027 * Math.sin(10 * x), 0.07 * Math.sin(25 * x) + 0.06 * y)
}
laundry.computeVertexNormals()

export function homes({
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
}) {
  const ivory = 0xefdfbd,
    dark = 0x323234,
    grey = 0x939698
  const tile = (c, ...a) => put(cube, glaze, c, ...a)
  function front(id, w, width, H) {
    const e = w / 2
    if (id % 3 !== 0) {
      const color = [0xbdd5bd, 0x93afba, 0xe5c095, 0xf2e5ce, 0xbd9379][id % 5]
      const h = id % 2 ? 1.32 : H - 0.19
      for (let i of [-1, 1])
        tile(color, (i * (w + width)) / 4, 0.14 + h / 2, 0.176, (w - width) / 2 + 0.012, h, 0.021)
    }
    if (id % 3 === 2) {
      const n = Math.floor(width / 0.262),
        y = H - 0.26
      bar(0x474137, 0, y, 0.216, n * 0.262, 0.249, 0.018)
      for (let j = 0; j < n; j++) {
        const x = (j - (n - 1) / 2) * 0.262
        put(hoop, metal, ivory, x, y, 0.245, 0.111, 0.111, 0.121)
        bar(ivory, x - 0.125, y, 0.241, 0.02, 0.262, 0.074)
        for (let k of [-1, 1]) bar(ivory, x, y, 0.25, 0.016, 0.204, 0.039, 0, 0, k * 0.785)
      }
    }
    if (id % 4 === 0) {
      bar(grey, -e + 0.201, 2.77, 0.32, 0.053, 0.055, 0.34)
      bar(0xdcdccb, -e + 0.195, 2.757, 0.493, 0.122, 0.104, 0.227, 0.41, 0.26)
      orb(0x151819, -e + 0.17, 2.716, 0.592, 0.048, 0.045, 0.02)
      cable([-e + 0.203, 2.8, 0.376], [-e + 0.33, 2.92, 0.17], 0.22, 0.007)
    }
    if (id % 5 === 1) put(cube, masonry, 0xca6845, 0, H - 0.22, 0.217, w, 0.421, 0.024)
  }
  function balcony(id, k, Y, w, bal, color) {
    const e = w / 2
    if (id % 4 === 1) {
      for (let x = -e + 0.21; x < e - 0.12; x += 0.31) {
        bar(color, x, Y + 0.732, bal, 0.021, 0.9, 0.026)
        for (let s of [-1, 1])
          put(hoop, metal, color, x + 0.144, Y + 0.746 + s * 0.176, bal, 0.13, 0.159, 0.098)
      }
    } else if (id % 4 === 2) tile(0xe5c09b, 0, Y + 0.432, bal + 0.088, w, 0.391, 0.046)
    if ((id + k) % 6 === 1) {
      rod(dark, [-e, Y + 1.93, bal - 0.124], [e, Y + 1.88, bal - 0.124], 0.006)
      for (let j = 0; j < 4; j++) {
        const x = (j - 1.6) * 0.54,
          h = [0.61, 0.87, 0.49, 0.79][j]
        put(
          laundry,
          cloth,
          [0x658495, 0xffeee0, 0x933d45, 0x36405a][j],
          x,
          Y + 1.895 - h / 2,
          bal - 0.13,
          0.476,
          h,
          0.81,
          0,
          0.13 * j,
          0.041,
        )
        for (let s of [-1, 1]) bar(ivory, x + 0.168 * s, Y + 1.902, bal - 0.123, 0.019, 0.081, 0.033)
      }
    }
  }
  function rooftop(id, roof, w, hasTank) {
    if (id % 4 === 3) {
      put(cube, masonry, 0xcb724a, -0.27, roof + 1.13, -2.36, w * 0.65, 2.03, 2.82)
      bar(0x445652, -0.24, roof + 2.21, -2.32, w * 0.79, 0.09, 3.8, 0.082)
      bar(0x384343, -0.37, roof + 1.07, -0.921, 0.91, 1.9, 0.075)
    } else if (hasTank) {
      put(tank, chrome, 0xe2e6e9, 0.44, roof + 1.1, -1.15, 1, 1, 1)
      for (let i of [-1, 1]) {
        put(cap, chrome, 0xe9ebed, 0.44, roof + 1.1 + i * 0.667, -1.15, 0.536, 0.139, 0.536)
        for (let j of [-1, 1]) bar(grey, 0.44 + i * 0.35, roof + 0.332, -1.15 + j * 0.35, 0.048, 0.42, 0.048)
      }
      for (let j = 0; j < 7; j++)
        put(spool, chrome, 0xbec5ce, 0.44, roof + 0.48 + 0.202 * j, -1.15, 0.54, 0.54, 0.54, Math.PI / 2)
      sign(0.44, roof + 1.1, -0.595, 0.65, 0.199, '#1d4b8e', 'white', 'BỒN NƯỚC')
    }
  }
  function residence(id, w, H) {
    box(0x8e8a72, 0, H / 2, -2.36, w, H, 0.16)
    tile(0xbcb59e, 0, 0.082, -1.19, w, 0.14, 2.53)
    box(0x746e5f, 0, H - 0.38, -1.229, w, 0.183, 2.37)
    for (let s of [-1, 1]) {
      box(0xa6a386, (s * w) / 2, H / 2, -1.222, 0.088, H, 2.36)
      if (id === 37) continue // Removable folding leaves belong to the renovation.
      local(s * (w / 2 - 0.28), 0.15, -0.34, s * 0.9, () => {
        bar(0x334946, 0, 1.24, 0, 0.84, 2.48, 0.052)
        for (let j = 0; j < 12; j++) bar(0x596a62, -0.408 + j * 0.073, 1.24, 0.037, 0.032, 2.46, 0.044)
        bar(0x506660, 0, 0.411, 0.061, 0.828, 0.74, 0.053)
      })
    }
    bar(0x453731, -0.513, 1.172, -2.21, 0.848, 2.09, 0.076)
    bar(0x47312a, 0.52, 0.524, -1.916, 0.926, 0.716, 0.509)
    bar(0x82251a, 0.52, 1.258, -2.136, 0.797, 0.712, 0.086)
    bar(0xb57d31, 0.52, 1.615, -2.029, 0.884, 0.091, 0.341)
    for (let i of [-1, 0, 1]) {
      orb(0xffac2a, 0.52 + i * 0.23, 0.997, -1.864, 0.076, 0.084, 0.076)
      rod(0xbe4331, [0.52 + i * 0.033, 1, -1.84], [0.53 + i * 0.06, 1.331, -1.84], 0.005)
    }
    stool(-0.53, -1.18, id % 2 ? 0x982e19 : 0x274896)
  }
  function belongings(id, e) {
    // Leave the new door swing clear. The hose stays attached to the original pillar.
    const x = id === 37 ? 0.055 : -e + 0.62
    if ([1, 4, 9, 11, 15, 19, 24, 27, 32, 37].includes(id)) {
      for (let i of [-1, 1]) {
        orb(0x382a23, x + i * 0.091, 0.025, 0.59, 0.071, 0.021, 0.132, 0, 0.203 * i)
        orb(0x725743, x + i * 0.097, 0.052, 0.63, 0.074, 0.029, 0.048)
      }
      if (id % 2) {
        const broom = id === 37 ? -e + 0.39 : x + 0.41
        const offset = id === 37 ? 0.25 : 0
        rod(0xa57741, [broom, 0.129, 0.57 + offset], [id === 37 ? -e + 0.16 : x + 0.076, 1.43, 0.178], 0.019)
        for (let j = 0; j < 12; j++)
          rod(
            j % 2 ? 0xc49456 : 0xb08042,
            [broom - 0.033, 0.326, 0.514 + offset * 0.85],
            [broom - 0.08 + j * 0.025, 0.006, 0.59 + offset],
            0.009,
          )
        rod(0x396983, [x + 0.737, 0.011, 0.526], [x + 0.737, 0.347, 0.526], 0.162)
        rod(0x182e3c, [x + 0.737, 0.346, 0.526], [x + 0.737, 0.352, 0.526], 0.147)
        for (let j = 0; j < 5; j++)
          put(spool, metal, 0x3c7254, -e + 0.26, 0.891, 0.246 + j * 0.026, 0.167, 0.24, 0.221)
      } else {
        box(0xb88b5c, x + 0.54, 0.151, 0.611, 0.431, 0.302, 0.35)
        bar(0xceae76, x + 0.54, 0.155, 0.613, 0.064, 0.305, 0.354)
        bar(ivory, x + 0.648, 0.305, 0.614, 0.117, 0.009, 0.181)
      }
    }
  }
  return { front, balcony, rooftop, residence, belongings, tile }
}
