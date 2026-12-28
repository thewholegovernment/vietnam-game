import { fleet, catalog } from './catalog.mjs'
export { fleet }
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
  return g
}
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
const pi = Math.PI,
  V = T.Vector3
export function motorcycle(
  name,
  { variant = 0, low = false, turn = 0, lean = 0, gear = '', age = 0, weathered = false } = {},
) {
  const [base, H, front, rear, colors] = fleet[name],
    A = base / 2
  const dream = name === 'Dream',
    wave = name === 'Wave' || name === 'Future',
    wire = dream || wave,
    sport = name === 'Exciter',
    ab = name === 'AirBlade',
    sh = name.startsWith('SH'),
    auto = !wire && !sport
  const frontLights = []
  const root = new T.Group()
  root.name = name
  root.scale.setScalar(0.001)
  root.rotation.z = lean
  function group(parent, name, x = 0, y = 0, z = 0) {
    const o = new T.Group()
    parent.add(o)
    o.name = name
    o.position.set(x, y, z)
    return o
  }
  const body = group(root, 'Body'),
    steer = group(root, 'Steering', 0, 0, A),
    fork = group(steer, 'Fork'),
    arm = group(root, 'Swingarm', 0, 270, -180)
  steer.rotation.y = turn
  const mat = (color, roughness = 0.4, metalness = 0.05) =>
    new T.MeshStandardMaterial({ color, roughness, metalness })
  const paint = mat(colors[variant % 3], 0.205 + age * 0.24, 0.26),
    black = mat(0x24242a, 0.6),
    tyre = mat(0x17171a, 0.88),
    seat = mat(sh ? 0x483333 : 0x242327, 0.77),
    steel = mat(0x85878b, 0.36, 0.69),
    chrome = mat(0xb7babc, 0.119, 0.89),
    alloy = mat(wire ? 0xb3b5b5 : 0x373841, 0.32, 0.58),
    red = mat(0xba0812, 0.18),
    amber = mat(0xf68008, 0.21),
    ivory = mat(0xeee9d7, 0.34),
    lamp = mat(0xc5d4db, 0.16, 0.45),
    glass = mat(0xd8efff, 0.08)
  glass.transparent = true
  glass.opacity = 0.24
  glass.depthWrite = false
  paint.name = 'Sơn thân xe'
  paint.color.lerp(new T.Color(0x938881), age * 0.14)
  const accent = dream ? mat(0xe5b570) : sport ? mat(0x88c2ff) : red
  const sides = [-1, 1],
    N = low ? 14 : 36
  function part(p, m, g, x = 0, y = 0, z = 0) {
    const o = new T.Mesh(g, m)
    p.add(o)
    o.position.set(x, y, z)
    o.castShadow = !m.transparent
    o.receiveShadow = true
    return o
  }
  function panel(p, m, rows, x = 0, pow = 0.68, up = false) {
    const o = part(p, m, shell(rows, pow, low), x)
    if (up) o.rotation.x = -pi / 2
    return o
  }
  function pad(p, m, x, y, z, w, h, d, r = 10) {
    return part(p, m, new RoundedBoxGeometry(w, h, d, 1, r), x, y, z)
  }
  function bulb(p, m, x, y, z, w, h, d) {
    const o = part(p, m, new T.SphereGeometry(1, low ? 6 : 14, low ? 4 : 9), x, y, z)
    o.scale.set(w, h, d)
    return o
  }
  function line(p, m, r, ...pts) {
    const path = new T.CatmullRomCurve3(pts.map((v) => new V(...v)))
    return part(
      p,
      m,
      new T.TubeGeometry(path, (pts.length - 1) * (pts.length === 2 ? 1 : low ? 2 : 4), r, low ? 4 : 7),
    )
  }
  function axle(p, m, x, y, z, r, w) {
    const g = new T.CylinderGeometry(r, r, w, low ? 10 : 24)
    g.rotateZ(pi / 2)
    return part(p, m, g, x, y, z)
  }
  function ring(p, m, x, r, t) {
    const g = new T.TorusGeometry(r, t, low ? 5 : 9, N)
    g.rotateY(pi / 2)
    return part(p, m, g, x)
  }
  for (const f of [true, false]) {
    const [w, aspect, inches] = f ? front : rear,
      R = inches * 12.7,
      r = R + (w * aspect) / 100
    const p = f ? fork : arm,
      z = f ? 0 : 180 - A,
      y = f ? r : r - 270
    const wheel = group(p, f ? 'Front wheel' : 'Rear wheel', 0, y, z)
    const section = [
      [0, R - 3],
      [0.35, R],
      [0.48, R + 10],
      [0.5, r - w * 0.37],
      [0.42, r - w * 0.17],
      [0.27, r - w * 0.055],
      [0, r],
    ]
    const points = section.concat(
      section
        .slice(1, -1)
        .reverse()
        .map(([x, y]) => [-x, y]),
      [section[0]],
    )
    part(
      wheel,
      tyre,
      new T.LatheGeometry(
        points.map(([x, y]) => new T.Vector2(y, x * w)),
        N,
      ).rotateZ(pi / 2),
    )
    ring(wheel, alloy, 0, R - 9, w * 0.31)
    axle(wheel, alloy, 0, 0, 0, wire ? 62 : 38, 115)
    const count = wire ? (low ? 14 : 36) : sh ? 10 : ab ? 6 : 5
    for (let j = 0; j < count; j++) {
      const a = (j * 2 * pi) / count,
        offset = wire ? (j % 2 ? -0.44 : 0.44) : 0.22
      const point = (x, t, b) => [x, t * Math.cos(b), t * Math.sin(b)]
      if (wire) line(wheel, chrome, low ? 2 : 1.45, point(j % 2 ? 38 : -38, 52, a + offset), point(0, R, a))
      else {
        const spoke = group(wheel, 'Spoke')
        spoke.rotation.x = a
        panel(spoke, alloy, [
          [20, 0, 17, 14],
          [80, -8, 12, sh ? 6 : 11],
          [R - 10, -32, 17, sh ? 5 : 10],
        ])
        if (!low && !sh) line(spoke, alloy, 6, [0, -11, 96], [0, 14, R - 14])
      }
    }
    if (!wire && (f || sport)) {
      const disc = sport ? 121 : 105
      axle(wheel, steel, 47, 0, 0, disc, 4)
      axle(wheel, alloy, 50, 0, 0, disc * 0.66, 6)
      pad(p, ab || sport ? red : alloy, 57, y + 37, z - disc + 14, 38, 80, 42, 17).rotation.x = 0.38
      if (!low)
        for (let j = 0; j < 18; j++)
          axle(wheel, black, 50, (disc - 11) * Math.cos(j * 0.349), (disc - 11) * Math.sin(j * 0.349), 4, 2)
    }
    if (!low)
      for (let j = 0; j < 40; j++) {
        const a = (j * pi) / 20,
          s = j % 2 ? -1 : 1
        line(
          wheel,
          black,
          1.6,
          [0, r * Math.cos(a), r * Math.sin(a)],
          [s * w * 0.27, (r - w * 0.05) * Math.cos(a + 0.054), (r - w * 0.05) * Math.sin(a + 0.054)],
          [s * w * 0.41, (r - w * 0.17) * Math.cos(a + 0.067), (r - w * 0.17) * Math.sin(a + 0.067)],
        )
      }
    for (const s of sides) {
      axle(wheel, steel, s * 73, 0, 0, 13, 29)
      if (f) {
        line(p, wire ? steel : alloy, 22, [s * 72, r - 12, 3], [s * 72, r + 194, -65])
        line(p, chrome, 15, [s * 72, r + 190, -64], [s * 72, 744, -148])
      } else {
        line(p, alloy, 25, [s * 79, y, z], [s * 76, 0, 0])
        if (!sport && (wire || ab || s === -1)) {
          const shock = group(p, 'Rear shock', s * 105, y, z + 19)
          shock.rotation.x = 0.39
          line(shock, steel, 12, [0, 0, 0], [0, 331, 0])
          line(shock, dream ? chrome : black, 23, [0, 195, 0], [0, 321, 0])
          if (!low)
            line(
              shock,
              ab ? red : chrome,
              4,
              ...Array.from({ length: 41 }, (_, i) => [
                20 * Math.sin(i * 1.25),
                36 + i * 4,
                20 * Math.cos(i * 1.25),
              ]),
            )
        }
      }
    }
    if (f) {
      const rows = []
      for (let i = -5; i <= 4; i++) {
        const t = i * 0.215
        rows.push([
          Math.sin(t) * (r + 34),
          r + Math.cos(t) * (r + 31),
          w * 0.55 + 14 - Math.max(i, 0) * 4,
          i === 4 ? 5 : 18,
        ])
      }
      panel(p, paint, rows)
    }
  }
  // Separate tail, side cover and saddle profiles preserve each model's belt line.
  const tails = {
    Future: [
      [-873, 790, 56, 21],
      [-696, 725, 132, 77],
      [-416, 623, 148, 123],
      [-172, 522, 128, 115],
      [12, 404, 75, 67],
    ],
    SH160: [
      [-902, 813, 80, 22],
      [-730, 765, 153, 79],
      [-490, 691, 183, 125],
      [-190, 577, 163, 158],
      [49, 353, 112, 90],
    ],
    SH350: [
      [-956, 847, 85, 24],
      [-767, 792, 168, 91],
      [-482, 673, 202, 142],
      [-192, 572, 186, 175],
      [48, 373, 123, 100],
    ],
    Dream: [
      [-853, 649, 72, 43],
      [-690, 631, 107, 63],
      [-440, 603, 112, 96],
      [-242, 542, 116, 137],
      [-80, 516, 96, 102],
      [5, 459, 53, 48],
    ],
    Wave: [
      [-880, 785, 48, 13],
      [-690, 727, 111, 65],
      [-382, 618, 135, 117],
      [-177, 565, 114, 123],
      [7, 491, 81, 67],
    ],
    Exciter: [
      [-884, 907, 34, 8],
      [-709, 846, 103, 51],
      [-475, 740, 144, 70],
      [-226, 650, 121, 81],
      [19, 629, 118, 64],
    ],
    Vision: [
      [-851, 784, 69, 16],
      [-694, 724, 141, 69],
      [-427, 641, 169, 107],
      [-198, 558, 148, 145],
      [-46, 418, 109, 162],
      [31, 330, 73, 72],
    ],
    SHMode: [
      [-885, 796, 57, 14],
      [-661, 725, 148, 78],
      [-337, 649, 176, 117],
      [-132, 541, 153, 156],
      [-53, 390, 110, 126],
      [21, 298, 86, 41],
    ],
    AirBlade: [
      [-874, 859, 55, 11],
      [-706, 799, 126, 57],
      [-423, 686, 163, 93],
      [-198, 595, 155, 117],
      [6, 470, 122, 128],
      [104, 391, 90, 75],
    ],
  }
  const tail = tails[name],
    [end, top] = tail[0]
  panel(body, paint, tail, 0, dream ? 0.51 : 0.74)
  const rise = dream ? 0 : sport ? 143 : ab ? 107 : wave ? 46 : 66
  // Seat bucket and inner skirt track the underside of the saddle
  panel(
    body,
    dream ? paint : black,
    [
      [-807, H + rise - 86, 76, 22],
      [-702, H + rise - 92, 110, 45],
      [-496, H + rise - 119, 137, 76],
      [-304, H - 131, 135, 106],
      [-130, H - 141, 124, 102],
      [-41, H - 164, 93, 109],
      [-10, H - 212, 62, 59],
    ],
    0,
    0.56,
  )
  if (!auto) {
    panel(body, black, [
      [-447, 504, 83, 45],
      [-260, 479, 107, 119],
      [-14, 437, 85, 86],
      [173, 410, 57, 42],
    ])
    if (sport) {
      panel(body, black, [
        [-163, 382, 115, 126],
        [44, 376, 129, 166],
        [166, 397, 102, 169],
        [251, 433, 71, 98],
      ])
      panel(body, paint, [
        [-237, 184, 103, 15],
        [74, 185, 151, 56],
        [209, 279, 143, 64],
        [304, 489, 125, 28],
      ])
      for (const s of sides) {
        panel(
          body,
          paint,
          [
            [-75, 568, 11, 23],
            [172, 571, 46, 87],
            [338, 626, 66, 119],
            [493, 711, 48, 64],
            [624, 749, 11, 14],
          ],
          s * 117,
        )
        panel(
          body,
          black,
          [
            [107, 556, 5, 6],
            [325, 603, 24, 63],
            [445, 695, 11, 14],
          ],
          s * 165,
        )
        for (let i = 0; i < 3; i++)
          line(body, red, 6, [s * 174, 554, 223 + i * 34], [s * 190, 644, 172 + i * 34])
        line(body, black, 26, [s * 64, 414, -235], [s * 67, 550, -394])
      }
    }
  } else {
    panel(body, black, [
      [-138, 419, 99, 82],
      [-51, 415, 123, 162],
      [5, 408, 91, 95],
      [29, 361, 81, 51],
    ])
  }
  panel(
    body,
    seat,
    [
      [-790, H + rise - 61, 65, 21],
      [-726, H + rise - 48, 118, 47],
      [-514, H + rise - 47, wire ? 128 : 159, 53],
      [-390, H + rise * 0.52 - 44, 146, 49],
      [-230, H - 49, 139, 49],
      [-83, H - 45, 119, 50],
      [-32, H - 55, 71, 26],
    ],
    0,
    dream ? 0.4 : 0.63,
  )
  if (!sport)
    line(
      body,
      dream ? chrome : alloy,
      12,
      [-120, H + rise - 85, -482],
      [-141, H + rise - 32, -754],
      [-94, H + rise - 25, end - 22],
      [94, H + rise - 25, end - 22],
      [141, H + rise - 32, -754],
      [120, H + rise - 85, -482],
    )
  panel(
    body,
    red,
    [
      [end - 23, top - 23, 65, 20],
      [end, top - 23, 96, 34],
      [end + 113, top - 42, 115, 7],
    ],
    0,
    0.54,
  )
  // End the rear stay at the specified overall length, accounting for plate thickness.
  const { length } = catalog[name]
  const plateZ = A + front[2] * 12.7 + (front[0] * front[1]) / 100 + 13 - length
  line(
    body,
    black,
    36,
    [0, top - 20, end + 118],
    [0, top - 93, end + 12],
    [0, 550, plateZ + 52],
    [0, 355, plateZ + 52],
  )
  pad(body, black, 0, 544, plateZ + 28, 114, 95, 55, 16)
  pad(body, black, 0, 544, plateZ, 194, 155, 17)
  pad(body, ivory, 0, 544, plateZ - 10, 181, 137, 6)
  for (const s of sides) {
    bulb(body, amber, s * 102, top - 40, end + 12, 26, 19, 48)
    if (!low) {
      const pts = tail.slice(0, -1).map(([z, y, w]) => [s * (w + 2), y, z])
      line(body, accent, dream ? 5 : 4, ...pts)
      line(body, dream ? red : alloy, 2, ...pts.map(([x, y, z]) => [x, y - 10, z]))
      line(
        body,
        steel,
        1.6,
        [s * 120, H + rise - 24, -716],
        [s * 157, H + rise - 35, -509],
        [s * 145, H + rise * 0.52 - 29, -389],
        [s * 139, H - 39, -223],
        [s * 120, H - 38, -84],
      )
    }
  }
  // Engine, CVT / chain and exhaust
  bulb(body, wire ? steel : alloy, 0, 304, -165, 135, 129, 202)
  for (const s of sides) {
    axle(body, alloy, s * 109, 297, -133, 91, 55)
    axle(body, wire ? steel : black, s * 140, 297, -133, 69, 12)
    if (!low)
      for (let j = 0; j < 6; j++)
        axle(
          body,
          chrome,
          s * 145,
          297 + 79 * Math.sin((j * pi) / 3),
          -133 + 79 * Math.cos((j * pi) / 3),
          6,
          18,
        )
    line(body, steel, 12, [s * 106, 286, -327], [s * 186, 311, -366])
    line(body, tyre, 15, [s * 169, 312, -362], [s * 191, 318, -454])
  }
  if (auto) {
    panel(
      arm,
      black,
      [
        [-564, 0, 35, 41],
        [-477, 10, 59, 86],
        [-212, -7, 46, 69],
        [0, 17, 65, 111],
        [109, 12, 42, 50],
      ],
      -118,
    )
    axle(arm, alloy, -176, 9, -12, 83, 23)
  } else {
    for (let i = 0; i < 8; i++)
      pad(
        body,
        steel,
        0,
        318 + (sport ? i * 16 : 0),
        sport ? 12 : 14 + i * 15,
        176,
        sport ? 7 : 136,
        sport ? 139 : 8,
      )
    if (dream)
      panel(
        arm,
        steel,
        [
          [-509, 12, 21, 32],
          [-436, 14, 30, 72],
          [-74, 29, 27, 49],
          [40, 28, 26, 48],
        ],
        -98,
        0.52,
      )
    else for (const y of [-34, 63]) line(arm, black, 7, [-86, y, 0], [-86, y, -442])
    line(body, steel, 18, [-198, 251, -44], [198, 251, -44])
    for (const s of sides) line(body, tyre, 22, [s * 136, 251, -44], [s * 207, 251, -44])
  }
  line(body, alloy, 19, [0, 280, 92], [56, 170, 93], [146, 156, -167], [161, 215, -422])
  const muff = dream ? -842 : sport ? -682 : -808,
    lift = dream ? 251 : sport ? 406 : 340
  panel(
    body,
    dream ? chrome : black,
    [
      [muff, lift, 42, 45],
      [muff + 58, lift - 16, 57, dream ? 48 : 74],
      [-437, 238, 51, dream ? 42 : 62],
      [-300, 201, 21, 22],
    ],
    161,
  )
  if (!dream)
    panel(
      body,
      sport ? alloy : steel,
      [
        [muff + 40, lift, 6, 36],
        [-511, 265, 13, 51],
        [-327, 210, 4, 7],
      ],
      211,
    )
  bulb(body, tyre, 161, lift, muff - 1, 27, 27, 6)
  // Step-through frame vs high sport spine and separate floorboards
  if (auto) {
    panel(body, black, [
      [-472, 454, 135, 103],
      [-241, 409, 146, 168],
      [-56, 296, 155, 109],
      [142, 231, 187, 54],
      [326, 251, 175, 71],
      [405, 323, 140, 55],
    ])
    panel(body, paint, [
      [-245, 215, 119, 20],
      [-38, 195, 169, 31],
      [247, 197, 188, 27],
      [395, 287, 156, 23],
    ])
    if (ab)
      panel(body, black, [
        [-211, 551, 96, 137],
        [12, 442, 91, 96],
        [207, 448, 82, 77],
        [413, 596, 111, 124],
      ])
    for (const s of sides) pad(body, tyre, s * 126, 286, 144, 108, 16, 351)
  } else {
    panel(body, sport ? black : dream ? ivory : paint, [
      [-256, 503, 94, 102],
      [-10, sport ? 558 : 456, 94, sport ? 117 : 63],
      [196, sport ? 625 : 480, 97, 76],
      [408, 689, 101, 108],
    ])
    if (sport)
      panel(body, paint, [
        [-348, 641, 119, 12],
        [-44, 614, 128, 51],
        [223, 667, 146, 91],
        [411, 703, 165, 66],
      ])
  }
  // Vertical sections: height, negative longitudinal centre, width, depth
  const upright = (p, m, rows, x = 0, q = 0.64) => panel(p, m, rows, x, q, true)
  const shield = {
    Future: [
      [241, -302, 143, 27],
      [506, -350, 157, 81],
      [680, -455, 169, 98],
      [805, -532, 198, 115],
      [914, -493, 103, 61],
    ],
    SH160: [
      [243, -361, 179, 47],
      [480, -441, 209, 83],
      [633, -521, 235, 122],
      [778, -606, 254, 167],
      [953, -507, 192, 105],
      [1005, -482, 105, 57],
    ],
    SH350: [
      [240, -392, 187, 50],
      [492, -462, 228, 98],
      [688, -582, 249, 149],
      [825, -652, 274, 178],
      [942, -570, 211, 137],
      [1034, -513, 108, 64],
    ],
    Dream: [
      [257, -278, 183, 13],
      [394, -273, 207, 54],
      [609, -338, 208, 57],
      [790, -428, 177, 61],
      [891, -469, 93, 43],
    ],
    Wave: [
      [235, -300, 114, 12],
      [470, -339, 136, 66],
      [640, -409, 151, 83],
      [794, -508, 172, 108],
      [920, -473, 84, 58],
    ],
    Vision: [
      [228, -307, 150, 30],
      [448, -373, 196, 62],
      [625, -453, 213, 82],
      [745, -552, 218, 141],
      [919, -487, 159, 82],
      [956, -461, 73, 61],
    ],
    SHMode: [
      [240, -337, 160, 42],
      [470, -381, 215, 74],
      [653, -480, 224, 108],
      [779, -544, 231, 142],
      [911, -491, 187, 117],
      [968, -462, 104, 64],
    ],
    AirBlade: [
      [239, -328, 156, 13],
      [471, -384, 202, 84],
      [630, -487, 231, 115],
      [732, -586, 245, 168],
      [815, -556, 213, 145],
      [953, -467, 122, 57],
    ],
    Exciter: [
      [408, -242, 111, 29],
      [559, -340, 158, 101],
      [663, -476, 203, 129],
      [762, -616, 240, 164],
      [855, -557, 187, 122],
      [920, -470, 104, 57],
    ],
  }
  upright(body, dream ? ivory : paint, shield[name], 0, sport || ab ? 0.84 : 0.61)
  upright(body, black, [
    [373, -316, 126, 42],
    [667, -348, 153, 65],
    [895, -437, 116, 66],
    [1006, -426, 73, 57],
  ])
  if (dream)
    upright(body, paint, [
      [667, -482, 54, 39],
      [827, -507, 66, 67],
      [925, -439, 58, 47],
    ])
  if (dream) {
    upright(body, paint, [
      [573, -557, 44, 15],
      [692, -548, 73, 46],
      [885, -481, 77, 57],
      [956, -438, 63, 37],
    ])
    for (const s of sides) line(fork, alloy, 24, [s * 72, 432, -53], [s * 72, 683, -132])
  } else if (wave) {
    upright(body, black, [
      [613, -481, 31, 16],
      [787, -584, 83, 34],
      [918, -509, 59, 21],
    ])
  } else if (!sport && !ab) {
    upright(body, sh ? chrome : black, [
      [681, -665, 13, 11],
      [794, -671, sh ? 111 : 39, 30],
      [889, -589, sh ? 119 : 86, 27],
      [929, -531, 53, 13],
    ])
    if (sh) {
      upright(body, black, [
        [700, -683, 15, 10],
        [798, -696, 97, 21],
        [881, -623, 101, 15],
      ])
      for (let i = 0; i < 5; i++)
        line(
          body,
          chrome,
          3,
          [-82, 788 + 17 * i, 704 - 14 * i],
          [0, 788 + 17 * i, 720 - 14 * i],
          [82, 788 + 17 * i, 704 - 14 * i],
        )
    }
    for (const s of sides) {
      line(
        body,
        sh ? chrome : black,
        6,
        [s * 46, 683, 666],
        [s * 172, 747, 650],
        [s * 202, 844, 566],
        [s * 159, 910, 494],
      )
      if (!sh)
        for (let i = 0; i < 3; i++)
          line(body, black, 4, [s * 54, 767 + i * 16, 697 - i * 8], [s * 91, 774 + i * 16, 685 - i * 8])
    }
  } else {
    upright(body, black, [
      [664, -713, 37, 21],
      [715, -743, 146, 45],
      [771, -700, 201, 63],
      [819, -639, 149, 45],
    ])
    if (ab)
      upright(body, red, [
        [786, -747, 7, 13],
        [863, -659, 94, 31],
        [938, -559, 82, 30],
        [984, -482, 34, 17],
      ])
  }
  if (ab || sport)
    upright(body, black, [
      [697, -667, 24, 24],
      [799, -695, 109, 39],
      [932, -548, 87, 37],
    ])
  for (const s of sides) {
    if (!wire) {
      const x = s * (sh ? 143 : 147)
      if (ab) {
        const lens = panel(
          body,
          lamp,
          [
            [665, 754, 84, 62],
            [748, 749, 92, 47],
            [798, 734, 64, 22],
          ],
          s * 99,
        )
        lens.rotation.z = s * 0.24
        lens.position.x += s * 178
        const cover = part(body, glass, lens.geometry.clone(), lens.position.x, 0, 7)
        cover.rotation.copy(lens.rotation)
        cover.updateMatrix()
        frontLights.push(new V(0, 734, 798).applyMatrix4(cover.matrix).toArray())
        line(body, ivory, 6, [s * 41, 751, 802], [s * 164, 785, 758], [s * 223, 829, 595])
      } else {
        const l = bulb(body, sport ? amber : lamp, x, 798, sport ? 715 : 635, 35, sport ? 28 : 93, 30)
        l.rotation.set(-0.48, 0, -s * 0.46)
      }
      bulb(body, amber, s * 175, 788, ab || sport ? 683 : 616, 19, 31, 24)
    }
  }
  const { h } = catalog[name]
  if (name === 'SH160' || name === 'SH350') {
    const z = name === 'SH350' ? 821 : 764
    upright(body, black, [
      [680, -z + 48, 81, 15],
      [781, -z + 16, 192, 39],
      [867, -z + 74, 133, 17],
    ])
    for (const s of sides) {
      panel(
        body,
        lamp,
        [
          [z - 64, 782, 92, 46],
          [z, 781, 78, 36],
          [z + 20, 790, 58, 27],
        ],
        s * 83,
      )
      frontLights.push([s * 83, 790, z + 20])
      line(body, chrome, 8, [s * 14, 745, z + 8], [s * 161, 778, z - 10], [s * 191, 877, z - 129])
      line(body, ivory, 6, [s * 11, 811, z + 14], [s * 118, 823, z], [s * 181, 845, z - 79])
    }
    if (name === 'SH350') {
      pad(body, alloy, -144, 327, -451, 124, 209, 498, 61)
      for (let i = 0; i < 5; i++) pad(body, black, -207, 310 + 15 * i, -481, 6, 5, 169, 2)
    }
  }
  if (name === 'Future')
    for (const s of sides) {
      line(body, chrome, 6, [s * 40, 718, 611], [s * 153, 790, 601], [s * 156, 853, 536])
      line(body, ivory, 10, [s * 33, 758, 635], [s * 131, 789, 620], [s * 181, 833, 554])
    }
  if (!low)
    for (const s of sides) {
      line(
        body,
        seat,
        3,
        [s * 110, H + rise - 15, -695],
        [s * 133, H + rise * 0.65, -515],
        [s * 133, H + rise * 0.36, -390],
        [s * 110, H - 13, -197],
      )
    }
  line(steer, black, 57, [0, 689, -144], [0, h, -222])
  panel(
    steer,
    sport ? black : paint,
    [
      [-340, h - 12, 116, 34],
      [-248, h, 201, 59],
      [-158, h, 178, 65],
      [-118, h - 16, 109, 37],
    ],
    0,
    dream ? 0.34 : 0.62,
  )
  pad(steer, black, 0, h + 22, -323, 192, 76, 46, 20).rotation.x = 0.86
  const dash = group(steer, 'Instruments', 0, h + 33, -342)
  dash.rotation.x = 0.86
  pad(dash, alloy, 0, 0, 0, 153, 55, 18, 8)
  if (!low) {
    if (wire || sh || name === 'Vision') {
      bulb(dash, black, 0, 0, -11, 42, 24, 3)
      for (let j = -4; j <= 4; j++)
        line(
          dash,
          ivory,
          1,
          [30 * Math.sin(j * 0.43), 16 * Math.cos(j * 0.43), -15],
          [36 * Math.sin(j * 0.43), 21 * Math.cos(j * 0.43), -15],
        )
      line(dash, red, 1.8, [0, 0, -16], [-31, -6, -16])
    } else pad(dash, lamp, 0, 0, -11, 108, 37, 3, 2)
    for (const s of sides) bulb(dash, amber, s * 62, 0, -12, 4, 4, 3)
  }
  if (ab) {
    upright(steer, black, [
      [h - 39, 154, 87, 34],
      [h + 6, 180, 105, 41],
      [h + 73, 251, 104, 19],
    ])
  }
  if (catalog[name].headlight === 'Steering') {
    frontLights.push([0, h - 10, -85])
    const w = dream ? 86 : sport ? 77 : sh ? 113 : 123
    panel(
      steer,
      sh ? chrome : black,
      [
        [-176, h, 90, 41],
        [-135, h, w + 12, sport ? 36 : 62],
        [-104, h - 7, w, 47],
      ],
      0,
      dream ? 0.26 : sh ? 0.99 : 0.66,
    )
    for (const m of [lamp, glass])
      panel(
        steer,
        m,
        [
          [-131, h, w, 48],
          [-101, h - 6, w - 4, sport ? 26 : 44],
          [m === glass ? -85 : -94, h - 10, w - 19, sport ? 17 : 33],
        ],
        0,
        dream ? 0.26 : sh ? 0.99 : 0.7,
      )
    if (!low)
      for (let k = -3; k <= 3; k++) line(steer, chrome, 1.6, [k * 15, h - 36, -92], [k * 15, h + 19, -92])
  }
  for (const s of sides) {
    if (wire) pad(steer, amber, s * 149, h - 8, -144, 73, 57, 49, 14)
    line(steer, alloy, 13, [0, h, -221], [s * 194, h - 7, -238], [s * 332, h, -286])
    line(steer, tyre, 18, [s * 218, h - 3, -249], [s * 337, h, -286])
    pad(steer, black, s * 199, h, -243, 43, 51, 67)
    if (!low)
      line(steer, chrome, 5, [s * 188, h - 12, -222], [s * 217, h - 24, -172], [s * 327, h - 32, -199])
    line(
      steer,
      dream ? chrome : black,
      6,
      [s * 171, h, -220],
      [s * 185, h + 128, -191],
      [s * 273, h + 203, -181],
    )
    const mirror = group(steer, 'Mirror', s * 278, h + 199, -181)
    mirror.rotation.set(0.12, s * 0.39, -s * 0.33)
    bulb(mirror, black, 0, 0, 0, 76, dream ? 54 : 42, 30)
    bulb(mirror, chrome, 0, 0, -18, 66, dream ? 47 : 36, 14)
  }
  if (gear === 'helmet') {
    line(steer, black, 7, [-298, h, -290], [-320, h - 131, -292])
    bulb(steer, red, -315, h - 193, -290, 126, 119, 137)
    bulb(steer, black, -315, h - 234, -258, 127, 78, 136)
  } else if (gear === 'phone') {
    line(steer, black, 8, [190, h, -240], [177, h + 90, -291])
    pad(steer, black, 177, h + 90, -293, 78, 145, 19).rotation.x = 0.44
  } else if (gear === 'poncho') {
    panel(body, mat(0x394954, 0.59), [
      [-716, H + rise, 95, 17],
      [-640, H + rise + 14, 127, 39],
      [-604, H + rise + 15, 139, 32],
      [-561, H + rise + 9, 131, 35],
      [-509, H + rise, 88, 21],
    ])
  }
  if (sport) {
    const shock = group(arm, 'Monoshock', 0, 31, -154)
    shock.rotation.x = 0.46
    line(shock, steel, 16, [0, 0, 0], [0, 258, 0])
    if (!low)
      line(
        shock,
        red,
        5,
        ...Array.from({ length: 46 }, (_, i) => [
          28 * Math.sin(i * 1.25),
          28 + i * 4,
          28 * Math.cos(i * 1.25),
        ]),
      )
  }
  const stand = group(root, 'Stands')
  if (wire && !low) {
    const rack = group(body, 'Step-through carrier')
    for (const s of sides)
      line(
        rack,
        chrome,
        5,
        [s * 62, 522, -8],
        [s * 78, 566, 17],
        [s * 78, 583, 164],
        [s * 68, 717, 274],
        [s * 49, 791, 322],
      )
    for (let i = 0; i < 7; i++) {
      const y = 565 + i * 3 + Math.max(0, i - 3) * 35,
        z = 21 + i * 43
      line(rack, chrome, 3, [-78, y, z], [78, y, z])
    }
  }
  for (const s of sides) {
    const x = s * 131,
      y = lean ? 141 : 8,
      z = lean ? -413 : -246
    line(stand, black, 11, [s * 86, 221, -204], [x, y, z])
    pad(stand, alloy, x, y, z, 36, 13, 49)
  }
  const foot = lean ? [-247, 7 + 247 * Math.tan(lean), -292] : [-147, 157, -421]
  line(stand, steel, 9, [-115, 222, -91], foot)
  pad(stand, black, ...foot, 39, 12, 52).rotation.z = -lean
  if (age && !low)
    for (const s of sides)
      for (let i = 0; i < 4; i++) {
        const [z, y, w] = tail[2]
        line(body, steel, 0.86, [s * w, y + 9 * i, z], [s * (w - 1), y + 10 * i + 2, z + 12 + 6 * i])
      }
  if (weathered) {
    // Bake rest coordinates once, before the worker packs the static rig
    // or the controller detaches and animates its steering and wheels.
    root.rotation.z = steer.rotation.y = 0
    root.updateMatrixWorld(true)
    root.traverse((o) => {
      if (!o.isMesh || o.material.transparent) return
      const m = o.material,
        g = o.geometry
      const kind =
        m === paint
          ? 1
          : m === ivory
            ? 2
            : [alloy, chrome, steel].includes(m)
              ? 3
              : m === seat
                ? 4
                : [black, tyre].includes(m)
                  ? 5
                  : 6
      g.userData.wear = kind + Math.min(0.99, age)
      const rest = g.attributes.position.clone().applyMatrix4(o.matrixWorld)
      g.setAttribute('wearSite', rest)
    })
    root.rotation.z = lean
    steer.rotation.y = turn
  }
  root.userData = { age, plateZ, frontLights, rearLight: [0, top - 23, end - 23] }
  return root
}

// Pack surface properties alongside colour so parked bikes need just two draws.
export function packedMaterial(clear, surfaceShader = '') {
  const m = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.32,
    transparent: clear,
    opacity: clear ? 0.24 : 1,
    depthWrite: !clear,
  })
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      'attribute vec3 finish; varying vec3 surface; varying vec3 localSite;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nsurface=finish;localSite=position;',
      )
    s.fragmentShader =
      'varying vec3 surface; varying vec3 localSite;\n' +
      s.fragmentShader.replace(
        '#include <metalnessmap_fragment>',
        `
 ${surfaceShader || 'float metalnessFactor=surface.y;'}
 ${surfaceShader ? 'if(!painted){' : ''}
 float grain=fract(52.982*fract(dot(floor((localSite.xy+localSite.z*.48)*830.),vec2(.06711,.00584))));
 float amount=surface.z>=1.?.085:(surface.z<0.?.14:surface.z);
 roughnessFactor=clamp(surface.x+amount*(grain-.5),.08,1.);
 diffuseColor.rgb*=1.+amount*(grain-.5);
 ${surfaceShader ? '}' : ''}
 `,
      )
  }
  return m
}
// Consumes the temporary rig. Call motorcycle() without packing for poseable parts.
export function pack(root) {
  root.updateMatrixWorld(true)
  const sets = [[], []]
  root.traverse((o) => {
    if (!o.isMesh) return
    const g = o.geometry,
      m = o.material
    g.applyMatrix4(o.matrixWorld)
    g.deleteAttribute('uv')
    const pos = g.attributes.position,
      n = pos.count,
      c = new Float32Array(n * 3),
      f = new Float32Array(n * 3)
    const shadeVertex = g.userData.tint
    const dust = new T.Color(0x93836d),
      tint = new T.Color()
    for (let i = 0; i < n; i++) {
      const dirt = root.userData.age * Math.max(0, 0.54 - pos.getY(i)) * 0.34
      tint
        .copy(m.color)
        .lerp(dust, dirt)
        .multiplyScalar(shadeVertex ? shadeVertex(i) : 1)
        .toArray(c, 3 * i)
      const paint = g.userData.paint
      if (paint) f.set([m.roughness, paint[i * 2], paint[i * 2 + 1]], 3 * i)
      else
        f.set(
          [
            m.roughness + dirt,
            m.metalness,
            g.userData.wear ?? g.userData.weave ?? (m.roughness > 0.72 ? 0.24 : 0.035),
          ],
          3 * i,
        )
    }
    g.setAttribute('color', new T.BufferAttribute(c, 3))
    g.setAttribute('finish', new T.BufferAttribute(f, 3))
    if (!g.index) g.setIndex(Array.from({ length: n }, (_, i) => i))
    sets[+m.transparent].push(g)
  })
  return sets.map((gs) => (gs.length ? mergeGeometries(gs) : null))
}
