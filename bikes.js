import * as T from 'three'

// Sections run from tail to nose. Each tuple specifies station, height,
// half-width and half-depth. Superellipses let the crease change per panel.
function shell(stations, power = 0.72, coarse = false) {
  // Interpolate the fairing sections without changing attachment points.
  const path = stations
  stations = []
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[Math.max(0, i - 1)],
      b = path[i],
      c = path[i + 1],
      d = path[Math.min(path.length - 1, i + 2)]
    stations.push(
      b,
      b.map((v, k) => (k === 0 ? (v + c[k]) * 0.5 : (9 * (v + c[k]) - a[k] - d[k]) / 16)),
    )
  }
  stations.push(path.at(-1))
  if (coarse) stations = path
  const vertices = [],
    indices = [],
    n = coarse ? 10 : 20
  const signed = (x) => Math.sign(x) * Math.pow(Math.abs(x), power)
  stations.forEach(([z, y, w, h], j) => {
    for (let k = 0; k < n; k++) {
      const a = (k * 2 * Math.PI) / n
      vertices.push(w * signed(Math.cos(a)), y + h * signed(Math.sin(a)), z)
      if (j) {
        const i = j * n + k,
          l = j * n + ((k + 1) % n)
        indices.push(i - n, l - n, i, l - n, l, i)
      }
    }
  })
  const end = (stations.length - 1) * n
  for (let k = 1; k < n - 1; k++) indices.push(0, k + 1, k, end, end + k, end + k + 1)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  if (!coarse) g.userData.distant = shell(path, power, true)
  return g
}
const seat = shell([
  [-0.87, 0.787, 0.085, 0.023],
  [-0.81, 0.79, 0.153, 0.048],
  [-0.62, 0.781, 0.186, 0.061],
  [-0.38, 0.744, 0.173, 0.058],
  [-0.21, 0.729, 0.14, 0.054],
  [-0.125, 0.716, 0.095, 0.037],
  [-0.11, 0.704, 0.044, 0.018],
])
const skirt = shell([
  [-0.89, 0.699, 0.068, 0.018],
  [-0.81, 0.69, 0.15, 0.06],
  [-0.65, 0.659, 0.193, 0.094],
  [-0.49, 0.602, 0.192, 0.13],
  [-0.31, 0.539, 0.182, 0.148],
  [-0.155, 0.504, 0.156, 0.174],
  [-0.089, 0.398, 0.109, 0.084],
  [-0.047, 0.344, 0.066, 0.026],
])
const shield = shell([
  [0.192, 0.326, 0.136, 0.047],
  [0.247, 0.469, 0.165, 0.191],
  [0.308, 0.604, 0.219, 0.262],
  [0.397, 0.729, 0.236, 0.195],
  [0.488, 0.783, 0.182, 0.104],
  [0.54, 0.797, 0.083, 0.045],
  [0.55, 0.813, 0.012, 0.008],
])
const cowl = shell([
  [0.246, 1, 0.161, 0.038],
  [0.326, 1.02, 0.228, 0.082],
  [0.42, 1.022, 0.186, 0.069],
  [0.487, 1.004, 0.088, 0.047],
  [0.492, 1.005, 0.047, 0.024],
])
const fender = shell([
  [-0.215, 0.127, 0.048, 0.009],
  [-0.146, 0.212, 0.074, 0.027],
  [0, 0.259, 0.081, 0.021],
  [0.129, 0.237, 0.073, 0.02],
  [0.224, 0.194, 0.034, 0.007],
])
const deck = shell([
  [-0.45, 0.31, 0.162, 0.061],
  [-0.238, 0.262, 0.188, 0.064],
  [0.12, 0.249, 0.188, 0.047],
  [0.246, 0.31, 0.18, 0.066],
  [0.31, 0.425, 0.141, 0.032],
])
const exhaust = shell([
  [-0.915, 0.328, 0.04, 0.043],
  [-0.858, 0.32, 0.067, 0.072],
  [-0.548, 0.258, 0.066, 0.069],
  [-0.427, 0.234, 0.031, 0.03],
])
const trim = shell([
  [-0.86, 0.34, 0.007, 0.024],
  [-0.827, 0.335, 0.014, 0.047],
  [-0.58, 0.29, 0.017, 0.041],
  [-0.482, 0.253, 0.007, 0.012],
])
const tyre = new T.TorusGeometry(0.221, 0.049, 14, 52)
const rim = new T.TorusGeometry(0.177, 0.013, 8, 44)
const disc = new T.RingGeometry(0.051, 0.108, 32)
tyre.userData.distant = new T.TorusGeometry(0.221, 0.049, 6, 24)
rim.userData.distant = new T.TorusGeometry(0.177, 0.013, 4, 20)
const brake = new T.MeshStandardMaterial({ roughness: 0.36, metalness: 0.65, side: T.DoubleSide })
const rubber = new T.MeshStandardMaterial({ roughness: 0.93 })
const satin = new T.MeshStandardMaterial({ roughness: 0.55 })
const bead = new T.TorusGeometry(0.194, 0.003, 4, 36)
const welt = new T.TorusGeometry(1, 0.046, 5, 28)
const vinyl = new T.MeshStandardMaterial({ roughness: 0.71 })
const lens = new T.MeshStandardMaterial({ roughness: 0.104, metalness: 0.48 })
const casting = new T.CylinderGeometry(1, 1, 1, 14)
const profiles = [
  // Compact step-through, spoke-wheel underbone, angular sport and tall-wheel.
  [0.61, 1, 1, 0.98, 0x961522],
  [0.612, 1.072, 0.79, 0.984, 0x1d4074],
  [0.64, 1, 0.99, 1.035, 0x292c34],
  [0.65, 1.09, 0.93, 1.062, 0xf5ebda],
]
export function motorcycles({
  local,
  rod,
  put,
  bar,
  orb,
  sign,
  shadow,
  detail,
  enamel,
  chrome,
  ball,
  noise,
}) {
  // Sub-millimetre grain across the top of the vinyl saddle.
  vinyl.onBeforeCompile = (s) => {
    s.uniforms.grain = { value: noise }
    s.vertexShader =
      'varying vec3 saddle;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n saddle=position;')
    s.fragmentShader =
      'varying vec3 saddle;uniform sampler2D grain;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
    vec3 grainRGB=texture2D(grain,(saddle.xz+saddle.y*.7)*1.8).rgb-.5;
    diffuseColor.rgb*=1.+grainRGB.x*1.35;
    diffuseColor.rgb+=.012*smoothstep(.72,.79,saddle.y);`,
      )
  }
  rubber.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec2 tread;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n tread=uv;')
    s.fragmentShader =
      'varying vec2 tread;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
    float band=abs(fract(tread.y+.5)-.5);
    float groove=abs(fract(tread.x*53.+band*2.7)-.5);
    diffuseColor.rgb*=.72+.65*smoothstep(.02,.14,groove);
    diffuseColor.rgb+=.012*(1.-smoothstep(.06,.21,band));`,
      )
  }

  const steel = 0xbcc1c6,
    black = 0x171719,
    pi = Math.PI
  return function bike(id, offset, depth) {
    const idx = ((id - 2) / 4) % 4
    const [axle, radius, width, height, base] = profiles[idx]
    const paint = id > 17 ? [0x78282d, 0xc9cdd4, 0x263531, 0x483736][idx] : base
    const gloss = id % 12 === 6 ? satin : enamel
    const panel = (g, c, x = 0, y = 0, z = 0, w = 1, h = 1, d = 1, mat = gloss) =>
      put(g, mat, c, x, y, z, w, h, d)
    local(
      offset + 0.16 * Math.sin(id),
      0,
      depth,
      (id % 3 === 0 ? -1 : 1) * (1.12 + 0.32 * Math.sin(id * 2)),
      () => {
        shadow(0, 0, 0, 1.17, 2.52)
        shadow(0, 0.002, 0, 0.72, 2.03)
        const Y = radius * 0.27
        for (const s of [-1, 1]) {
          local(0, Y, s * axle, s === 1 ? 0.18 * Math.sin(id) : 0, () => {
            shadow(0, -Y + 0.001, 0, 0.36, 0.68)
            put(tyre, rubber, 0x171615, 0, 0, 0, radius, radius, radius, 0, pi / 2)
            put(rim, chrome, idx === 1 ? steel : 0x5b5853, 0, 0, 0, radius, radius, radius, 0, pi / 2)
            rod(steel, [-0.084, 0, 0], [0.084, 0, 0], 0.039)
            put(disc, brake, 0xa9a39c, 0.056, 0, 0, 1, 1, 1, 0, pi / 2)
            for (let j = 0, n = idx === 1 ? 28 : 10; j < n; j++) {
              const a = (j * 2 * pi) / n
              rod(
                idx === 1 ? steel : 0x454342,
                [j % 2 ? 0.02 : -0.02, 0, 0],
                [0, 0.177 * radius * Math.sin(a), 0.177 * radius * Math.cos(a)],
                idx === 1 ? 0.003 : 0.009,
              )
            }
            detail(() => {
              for (let j = 0; j < 40; j++) {
                const a = (j * pi) / 20
                for (let t of [-1, 1])
                  put(
                    tyreMark,
                    rubber,
                    0x0d0e0e,
                    0.023 * t,
                    0.259 * radius * Math.cos(a),
                    0.259 * radius * Math.sin(a),
                    0.043,
                    0.003,
                    0.008,
                    a,
                    0.28 * t,
                    0,
                  )
                if (j % 2 === 0)
                  bar(black, 0.057, 0.091 * Math.cos(a), 0.091 * Math.sin(a), 0.003, 0.009, 0.009, a)
              }
              for (const side of [-1, 1]) {
                put(bead, rubber, 0x35312d, 0.041 * side * radius, 0, 0, radius, radius, radius, 0, pi / 2)
                put(casting, chrome, steel, side * 0.091, 0, 0, 0.018, 0.018, 0.018, 0, 0, pi / 2)
              }
              bar(0x875b36, 0.065, 0.044, -0.1, 0.033, 0.077, 0.046, -0.32)
            })
            if (s > 0) panel(fender, paint, 0, 0, 0, 1, radius, radius)
          })
        }
        panel(seat, 0x272324, 0, 0, 0, width, height, 1, vinyl)
        detail(() => {
          for (const s of [-1, 1]) {
            const seam = [
              [0.085, 0.794, -0.862],
              [0.153, 0.8, -0.81],
              [0.186, 0.787, -0.62],
              [0.174, 0.749, -0.38],
              [0.14, 0.734, -0.21],
              [0.093, 0.724, -0.128],
            ]
            for (let j = 1; j < seam.length; j++) {
              const xyz = ([x, y, z]) => [x * s * width, y * height, z]
              rod(0x77635a, xyz(seam[j - 1]), xyz(seam[j]), 0.0028)
            }
          }
        })
        panel(skirt, paint, 0, 0, 0, width, height, 1)
        // Belt drive case, pillion step, leg shield liner and kick lever.
        orb(0x3e3d3b, -0.126, 0.285, -0.412, 0.067, 0.088, 0.251, -0.036)
        orb(0x53504c, -0.157, 0.279, -0.267, 0.054, 0.107, 0.108)
        rod(black, [-0.211, 0.288, -0.287], [-0.222, 0.305, -0.459], 0.016)
        rod(0x6c6d6c, [-0.244, 0.312, -0.46], [-0.19, 0.312, -0.46], 0.014)
        for (let j = 0; j < 4; j++) bar(0x141415, -0.187, 0.262 + j * 0.012, -0.443, 0.008, 0.006, 0.113)
        bar(black, 0, 0.504, 0.21, 0.237, 0.461, 0.046, -0.25)
        for (let i of [-1, 1]) {
          rod(black, [i * 0.136, 0.288, 0.159], [i * 0.168, 0.706, 0.267], 0.018)
          rod(0xa6a7a4, [i * 0.165, 0.714, 0.267], [i * 0.123, 0.796, 0.304], 0.006)
          rod(
            black,
            [i * 0.19 * width, 0.666 * height, -0.611],
            [i * 0.2 * width, 0.595 * height, -0.43],
            0.009,
          )
          rod(
            0xd0cbc1,
            [i * 0.2 * width, 0.59 * height, -0.431],
            [i * 0.185 * width, 0.542 * height, -0.302],
            0.006,
          )
          for (let j = 0; j < 4; j++)
            rod(
              0x3f4547,
              [i * 0.187 * width, 0.492 * height + j * 0.017, -0.348],
              [i * 0.188 * width, 0.502 * height + j * 0.017, -0.273],
              0.004,
            )
        }
        panel(deck, black, 0, 0, 0, width, idx === 1 ? 1.31 : 1, 1, satin)
        panel(shield, paint, 0, 0, 0, width, height, idx === 1 ? 0.93 : 1)
        // Inner leg shield, handlebar stem, instrument nacelle and dial.
        rod(black, [0, 0.78 * height, 0.354], [0, height, 0.342], 0.071)
        orb(0x191b1d, 0, 1.036 * height, 0.262, 0.137, 0.057, 0.091, 0.26)
        put(ball, lens, 0x546674, 0, 1.067 * height, 0.231, 0.108, 0.038, 0.06, 0.36)
        for (let side of [-1, 1]) {
          orb(
            idx === 2 ? black : paint,
            side * 0.173 * width,
            0.674 * height,
            0.381,
            0.054,
            0.145,
            0.116,
            0.27,
            side * 0.19,
          )
          rod(black, [side * 0.109, 0.897 * height, 0.323], [side * 0.071, 0.962 * height, 0.311], 0.012)
          detail(() => {
            for (let j = 0; j < 4; j++)
              bar(
                0x28272a,
                side * 0.219 * width,
                (0.642 + j * 0.019) * height,
                0.384,
                0.009,
                0.009,
                0.075,
                0.29,
                side * 0.06,
              )
            for (let j = 0; j < 5; j++)
              rod(
                0x373534,
                [side * (0.284 + j * 0.014), height, 0.314 - j * 0.006],
                [side * (0.289 + j * 0.014), height, 0.312 - j * 0.006],
                0.023,
              )
            bar(black, side * 0.231, height + 0.012, 0.334, 0.059, 0.067, 0.071, 0, 0.18 * side)
            bar(side < 0 ? 0x8e291b : 0x867468, side * 0.23, height + 0.015, 0.296, 0.024, 0.021, 0.014)
            orb(steel, side * 0.378, height + 0.041, 0.313, 0.013, 0.013, 0.013)
            rod(0x262524, [side * 0.086, 0.333, 0.55], [side * 0.126, 0.712, 0.241], 0.005)
          })
        }
        panel(cowl, paint, 0, 0, 0, width, height, 1)
        if (idx === 1) rod(black, [0, 0.44, -0.21], [0, 0.59, 0.31], 0.064)
        else bar(black, 0, 0.303, 0, 0.326, 0.024, 0.386)
        for (let i of [-1, 1]) {
          const X = i * 0.09
          rod(steel, [X, Y, axle], [X, 0.79, 0.365], 0.019)
          rod(0x615e59, [X, Y, axle], [X, 0.495, 0.506], 0.031)
          rod(steel, [i * 0.122, Y, -axle], [i * 0.122, 0.628, -0.503], 0.018)
          rod(black, [i * 0.12, Y, -axle], [i * 0.12, 0.26, -0.182], 0.048)
          rod(steel, [i * 0.148, 0.783 * height, -0.62], [i * 0.144, 0.819 * height, -0.921], 0.014)
          rod(black, [i * 0.137, height, 0.376], [i * 0.355, height, 0.28], 0.022)
          rod(steel, [i * 0.241, height, 0.352], [i * 0.377, height + 0.041, 0.313], 0.008)
          rod(black, [i * 0.214, height + 0.041, 0.379], [i * 0.282, height + 0.194, 0.411], 0.008)
          rod(black, [i * 0.282, height + 0.194, 0.411], [i * 0.356, height + 0.222, 0.406], 0.009)
          orb(black, i * 0.364, height + 0.226, 0.406, 0.084, 0.049, 0.028, 0.1, -i * 0.34, i * 0.19)
          put(
            ball,
            lens,
            0xc0c7ca,
            i * 0.364,
            height + 0.226,
            0.385,
            0.074,
            0.039,
            0.014,
            0.1,
            -i * 0.34,
            i * 0.19,
          )
          orb(0xf99729, i * 0.127, 0.681 * height, -0.832, 0.038, 0.019, 0.032)
          orb(
            0xd5d9d4,
            i * 0.149 * width,
            0.782 * height,
            0.471,
            0.036,
            0.096,
            0.018,
            -0.53,
            i * 0.55,
            i * 0.29,
          )
          detail(() => {
            for (let j = 0; j < 11; j++)
              rod(
                0x4b4442,
                [i * 0.122, 0.337 + j * 0.018, -axle + 0.021 + j * 0.006],
                [i * 0.122, 0.345 + j * 0.018, -axle + 0.023 + j * 0.006],
                0.032,
              )
            rod(steel, [i * 0.179, 0.294, -0.32], [i * 0.266, 0.29, -0.32], 0.013)
            rod(
              0xe1e1dc,
              [i * 0.186 * width, 0.667 * height, -0.702],
              [i * 0.2 * width, 0.601 * height, -0.43],
              0.004,
            )
          })
        }
        rod(steel, [-0.144, 0.819 * height, -0.921], [0.144, 0.819 * height, -0.921], 0.014)
        panel(exhaust, 0x282728, 0.19, 0, 0, 1, 1, 1, satin)
        panel(trim, steel, 0.253, 0, 0, 1, 1, 1, chrome)
        rod(black, [0.19, 0.328, -0.926], [0.19, 0.328, -0.912], 0.031)
        rod(0x846e54, [0.19, 0.23, -0.433], [0.146, 0.18, -0.21], 0.021)
        rod(black, [-0.12, 0.235, -0.26], [-0.236, 0.008, -0.36], 0.016)
        orb(0xb51014, 0, 0.697 * height, -0.855, 0.128, 0.045, 0.043)
        const lampY = (idx === 2 ? 0.797 : 1.021) * height
        orb(0x353639, 0, lampY, 0.466, 0.144, 0.069, 0.042)
        put(ball, lens, 0xe4e9e9, 0, lampY, 0.484, 0.125, 0.054, 0.044)
        put(welt, chrome, steel, 0, lampY, 0.499, 0.124, 0.057, 0.079)
        for (let side of [-1, 1]) {
          orb(0xf79c29, side * 0.159 * width, 0.774 * height, 0.491, 0.024, 0.038, 0.017, -0.37, side * 0.39)
          orb(0xd91f15, side * 0.066, 0.691 * height, -0.874, 0.053, 0.028, 0.028)
        }
        rod(black, [-0.236, 0.008, -0.36], [-0.275, 0.008, -0.365], 0.012)
        shadow(-0.247, 0.001, -0.361, 0.163, 0.149)
        bar(0x343435, 0, 0.548, -0.898, 0.193, 0.151, 0.012)
        for (const side of [-1, 1])
          rod(steel, [0.076 * side, 0.585, -0.904], [0.076 * side, 0.585, -0.912], 0.005)
        bar(black, 0, 0.535, -0.862, 0.192, 0.27, 0.042, -0.18)
        sign(
          0,
          0.548,
          -0.906,
          0.18,
          0.133,
          '#ebe9da',
          '#131618',
          '59-' + String.fromCharCode(75 + idx) + '2',
          String(231 + id * 9) + '.' + (31 + id),
          pi,
        )
        if (id % 3 === 0) {
          orb(0x852223, 0, 0.886 * height, -0.581, 0.132, 0.124, 0.149)
          orb(0x272425, 0, 0.85 * height, -0.51, 0.14, 0.059, 0.129)
        }
      },
    )
  }
}
const tyreMark = new T.BoxGeometry()
