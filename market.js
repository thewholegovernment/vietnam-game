import * as T from 'three'
import { laneX } from './lanes.mjs'

// A small morning market along the east lane. Keep all random choices
// local to the lot so revisiting a streamed block restores the same stock.
export function expand({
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
  frame,
}) {
  const pi = Math.PI,
    iron = 0x474947,
    cream = 0xefe7ce
  const walls = [0xc6d7ce, 0xc5ada1, 0xe4dfc5, 0xbed2d9, 0xe7ce94, 0xb9b9aa]
  const gates = [0x3f655a, 0x557285, 0x716055, 0x969588, 0x514f48]
  const cloth = [0xb24636, 0x26697f, 0x276858, 0xc98629, 0x983754, 0x353d72]
  const produce = new T.SphereGeometry(1, 8, 5)
  const fruit = (color, x, y, z, w, h, d, tilt = 0) =>
    put(produce, enamel, color, x, y, z, w, h, d, 0, tilt, 0.12 * Math.sin(x * 13))
  let id = 0
  function row(x, z, yaw, w, market = -1) {
    const lot = ++id
    const wall = walls[(lot * 5 + Math.floor(lot / 3)) % walls.length]
    const gate = gates[(lot * 7) % 5],
      tile = walls[lot % 6]
    const floors = [1, 3, 2, 1, 2, 0, 2][lot % 7],
      H = 3.46 + 0.19 * Math.sin(lot),
      top = H + floors * 3.13
    const locate = (fn) => local(x, 0, z, yaw, fn)
    locate(() => {
      box(wall, 0, top / 2, -1.66, w, top, 3.26)
      box(cream, 0, H - 0.17, 0.06, w, 0.29, 0.47)
      home.tile(tile, 0, 0.11, 0.23, w, 0.22, 0.62)
      bar(iron, 0, 1.55, 0.001, w - 0.35, 2.92, 0.067)
      for (const s of [-1, 1]) home.tile(tile, s * (w / 2 - 0.13), 1.6, 0.07, 0.26, 3.2, 0.28)
      if (market < 0) bar(gate, 0, 1.39, 0.047, w - 0.55, 2.48, 0.071)
      for (let k = 0; k < floors; k++) {
        const base = H + 3.13 * k
        const depth = 0.44 + 0.31 * (lot % 3)
        box(cream, 0, base, 0.32, w, 0.145, depth * 1.6)
        for (const s of [-1, 1]) {
          const X = s * w * 0.188
          put(cube, enamel, 0x29434b, X, base + 1.36, 0.023, w * 0.333, 2.23, 0.07)
          lights.windowPane(X, base + 1.36, 0.065, w * 0.328, 2.205, lot * 4 + k)
          bar(cream, X, base + 1.36, 0.074, 0.048, 2.25, 0.044)
          bar(cream, X, base + 2.05, 0.074, w * 0.35, 0.046, 0.044)
        }
        if (lot % 3 === 1) box(tile, 0, base + 0.43, depth, w, 0.78, 0.12)
        else {
          for (const y of [0.17, 0.96]) bar(iron, 0, base + y, depth, w, 0.05, 0.05)
          for (let j = -8; j <= 8; j++) bar(iron, (w * j) / 17, base + 0.55, depth, 0.029, 0.83, 0.032)
        }
      }
      box(tile, 0, top, -1, w + 0.035, 0.18, 3.24)
      if (lot % 3 === 2) home.rooftop(90 + lot, top, w, true)
      if (market >= 0) stall(market, w)
      else {
        sign(
          w * 0.5 - 0.15,
          1.93,
          0.219,
          0.35,
          0.209,
          '#164881',
          'white',
          (x > 70 ? '182/' : x < 0 ? '45/' : '49/') + lot,
        )
        if (lot % 3 !== 0 && (x < 70 || lot % 4 === 1)) plant(-w * 0.39, 0, 0.71, lot % 2 ? 1.31 : 0.82)
        if (lot % 2) {
          bar(cloth[lot % 6], 0, 2.98, 0.57, w - 0.17, 0.067, 1.21, 0.185)
          bar(cloth[lot % 6], 0, 2.78, 1.15, w - 0.17, 0.193, 0.044)
        }
      }
      shadow(0, 0.004, 0.62, w * 1.35, 2.36)
    })
    stream.defer(x, z, () =>
      locate(() => {
        rod(0x94978d, [w * 0.44, 0, 0.215], [w * 0.44, top, 0.215], 0.046)
        for (let i = 1; i < top; i += 1.77)
          rod(iron, [w * 0.44, i, 0.215], [w * 0.44, i + 0.052, 0.215], 0.055)
        if (market >= 0) {
          stock(market)
          return
        }
        if (lot % 3 === 2)
          for (let j = 0; j < 29; j++) bar(0x808078, 0, 0.207 + j * 0.084, 0.088, w - 0.55, 0.032, 0.022)
        else {
          for (let j = -10; j <= 10; j++) {
            const u = ((w - 0.57) * j) / 20
            bar(iron, u, 1.38, 0.108, 0.029, 2.42, 0.042)
            if (lot % 3 === 0)
              for (let k = 0; k < 4; k++)
                bar(cream, u, 0.51 + k * 0.56, 0.137, 0.015, 0.594, 0.019, 0, 0, j % 2 ? 0.305 : -0.305)
          }
          for (const y of [0.21, 1.07, 1.83, 2.54, 2.91]) bar(gate, 0, y, 0.13, w - 0.51, 0.064, 0.042)
        }
        for (let i = -9; i <= 9; i++) bar(gate, (i * (w - 0.5)) / 19, 2.82, 0.089, 0.027, 0.46, 0.053)
        for (const s of [-1, 1]) rod(0xc8c5b7, [s * 0.063, 1.03, 0.176], [s * 0.063, 1.34, 0.176], 0.017)
        bar(0x737c73, -w / 2 + 0.146, 1.73, 0.228, 0.238, 0.345, 0.137)
        bar(0x20282a, -w / 2 + 0.146, 1.79, 0.305, 0.154, 0.079, 0.018)
        if (floors && lot % 2 === 0) {
          box(0xd1cec1, w * 0.374, 5.86, 0.235, 0.81, 0.524, 0.33)
          rod(iron, [w * 0.37, 5.86, 0.403], [w * 0.37, 5.86, 0.423], 0.195)
          for (let j = -4; j <= 4; j++) bar(0xb2b1a8, w * 0.37, 5.86 + j * 0.039, 0.437, 0.39, 0.012, 0.016)
        }
      }),
    )
  }
  // Local metres: seller, display centre, radius and height to the rim.
  // Leave working space behind the stock and breaks between neighbouring pitches.
  const pitches = [
    [
      [-1.22, 1.61, 0.39, 0.31, 'cabbage'],
      [-0.5, 1.84, 0.35, 0.22, 'tomato'],
      [0.19, 1.73, 0.34, 0.29, 'lime'],
      [1.05, 1.43, 0.45, 0.52, 'roots'],
      [1.29, 2.13, 0.28, 0.19, 'chilli'],
    ],
    [
      [-0.96, 1.46, 0.5, 0.68, 'fish'],
      [0.12, 1.46, 0.53, 0.68, 'fish'],
      [1.11, 1.96, 0.39, 0.25, 'fish'],
    ],
    [
      [-0.97, 1.76, 0.43, 0.8, 'mango'],
      [-0.09, 1.73, 0.44, 0.8, 'dragon'],
      [0.83, 1.72, 0.45, 0.8, 'lime'],
      [1.49, 1.08, 0.32, 0.39, 'mango'],
    ],
    [
      [-0.96, 1.58, 0.52, 0.61, 'orange'],
      [0.08, 1.48, 0.49, 0.61, 'orange'],
      [0.93, 1.97, 0.36, 0.24, 'orange'],
    ],
    [
      [-1.24, 1.96, 0.31, 0.21, 'roots'],
      [-0.56, 1.59, 0.42, 0.28, 'herbs'],
      [0.27, 1.89, 0.4, 0.2, 'herbs'],
      [1.15, 1.67, 0.42, 0.32, 'cabbage'],
      [1.51, 1, 0.28, 0.23, 'chilli'],
    ],
    [
      [-1.03, 1.26, 0.53, 0.31, 'melon'],
      [0.01, 1.68, 0.51, 0.26, 'melon'],
      [1.09, 1.49, 0.54, 0.49, 'melon'],
    ],
  ]
  const containers = new T.LatheGeometry(
    [
      [0.001, 0],
      [0.76, 0],
      [0.98, 0.85],
      [1.02, 0.89],
      [1.02, 1],
      [0.94, 1],
      [0.89, 0.84],
      [0.72, 0.16],
      [0.001, 0.16],
    ].map((v) => new T.Vector2(...v)),
    16,
  )
  const canopy = new T.ConeGeometry(1, 0.44, 10, 1, true)
  const basket = (c, x, h, z, r, depth) => put(containers, enamel, c, x, h - depth, z, r, depth, r)
  function stall(i, w) {
    const W = [3.56, 3.96, 3.77, 3.04, 3.87, 3.36][i],
      reach = [1.85, 2.46, 2.01, 1.33, 2.25, 1.16][i]
    const edge = [2.14, 2.43, 2.65, 2.41, 2.22, 2.63][i],
      drop = 3.04 - edge
    const X = [-0.16, 0, 0.12, -0.27, 0.07, 0.23][i]
    for (const s of [-1, 1]) {
      const u = X + s * (W / 2 - 0.08)
      if (i === 1 || i === 4 || (s === -1 && i === 0)) rod(iron, [u, 0, reach], [u, edge, reach], 0.023)
      rod(iron, [u, edge, reach], [u, 3.04, 0], 0.026)
      rod(iron, [u, edge, reach], [u, 1.87, 0.14], 0.016)
    }
    rod(iron, [X - W / 2, edge, reach], [X + W / 2, edge, reach], 0.026)
    for (let j = 0; j < 14; j++) {
      const u = X + W * ((j + 0.5) / 14 - 0.5),
        c = i === 4 ? (j % 2 ? 0x268450 : cream) : i === 2 && j % 4 < 2 ? 0xe4c77c : cloth[i]
      const sag = 0.045 * Math.sin((pi * (j + 0.5)) / 14)
      box(
        c,
        u,
        edge + drop / 2 - sag,
        reach / 2,
        W / 14 + 0.004,
        0.033,
        Math.hypot(reach, drop),
        Math.atan2(drop, reach),
      )
      bar(c, u, edge - 0.075 - sag, reach, W / 14 + 0.002, 0.157 + 0.041 * Math.sin(j * 2 + i), 0.023)
    }
    if (i === 3 || i === 5) {
      const x = i === 3 ? 1.03 : -0.86,
        z = 1.62,
        y = i === 3 ? 2.18 : 2.43
      rod(iron, [x, 0, z], [x, y + 0.31, z], 0.025)
      put(canopy, plaster, i === 3 ? 0xa72f23 : 0x1f555e, x, y, z, 1.14, 1, 1.14)
      for (let j = 0; j < 10; j++) {
        const t = (j * pi) / 5
        rod(cream, [x, y + 0.19, z], [x + 1.14 * Math.sin(t), y - 0.23, z + 1.14 * Math.cos(t)], 0.009)
        bar(
          i === 3 ? 0x9a2019 : 0x1a474a,
          x + 1.077 * Math.sin(t + pi / 10),
          y - 0.284,
          z + 1.077 * Math.cos(t + pi / 10),
          0.71,
          0.135,
          0.018,
          0,
          t + pi / 10,
        )
      }
    }
    if (i === 1 || i === 2 || i === 5) {
      const label =
        i === 1
          ? ['CÁ TƯƠI  •  DÌ BA', 'CÁ LÓC  –  CÁ THU', '#126783', 'white']
          : i === 2
            ? ['TRÁI CÂY', 'MIỀN TÂY', '#fff0bd', '#ba1818']
            : ['DƯA HẤU', 'LONG AN', '#29512e', '#f9ce55']
      const y = i === 5 ? 2.11 : edge - 0.38,
        x = i === 1 ? -0.67 : 0.73,
        z = i === 5 ? 0.41 : reach - 0.15
      for (const s of [-1, 1]) rod(iron, [x + s * 0.51, y, z], [x + s * 0.51, edge + 0.13, z], 0.007)
      bar(iron, x, y, z, 1.39, 0.427, 0.035)
      sign(x, y, z + 0.022, 1.37, 0.412, label[2], label[3], label[0], label[1])
    } else {
      const x = i === 4 ? 1.35 : -1.15,
        z = i === 3 ? 2.07 : 2.12,
        y = i === 3 ? 0.98 : 0.66
      rod(0x936241, [x, 0, z], [x, y + 0.08, z], 0.014)
      sign(
        x,
        y,
        z + 0.022,
        0.42,
        0.247,
        i === 3 ? '#ffe45c' : '#e4ddc0',
        '#a52a1c',
        i === 0 ? '10K' : i === 3 ? '25.000' : '5K / bó',
        i === 3 ? 'CAM SÀNH' : '',
        0.12,
        i === 4 ? -0.13 : 0.082,
      )
    }
    lights.lamp(X, edge - 0.22, 1.1, 0.66, 0.067)
    // Pull partly rolled shutters, shelves and bundled goods into the shade.
    const shutter = [0.57, 0.22, 0.33, 0.89, 0.37, 1.2][i]
    for (let j = 0; j < shutter; j += 0.081)
      bar(i % 2 ? 0x59605b : 0x657881, 0, 2.99 - j, 0.078, w - 0.55, 0.078, 0.074, 0.13)
    for (let j = 0; j < 2 + (i % 3); j++) {
      const u = (i % 2 ? -1 : 1) * (1.38 - j * 0.44)
      bar(0x836546, u, 0.48, 0.32, 0.406, 0.49, 0.41)
      bar(0xb99464, u, 0.49, 0.32, 0.071, 0.51, 0.424)
    }
    // Shoppers face the goods, keeping the through lane clear.
    if (i === 1 || i === 3) {
      const x = i === 1 ? -0.78 : 0.25,
        z = i === 1 ? 2.42 : 2.53
      local(x, 0, z, i === 1 ? 2.61 : -2.75, () => {
        places.push({ id: i === 1 ? 17 : 18, pose: 'vendor', matrix: frame().clone() })
        shadow(0, 0.004, 0, 1.03, 0.84)
      })
    }
    const slats = [8, 3, 6, 15, 0, 21][i]
    for (let k = 0; k < slats; k++) {
      const u = (i % 2 ? -1 : 1) * (1.69 - k * 0.105)
      bar(k % 2 ? 0x767669 : 0x545a54, u, 1.43, 0.12, 0.11, 2.43, 0.074, 0, k % 2 ? 0.46 : -0.46)
    }
    if (i === 0 || i === 4 || i === 2) {
      const x = i === 0 ? -0.91 : 0.89
      for (const side of [-1, 1]) bar(iron, x + side * 0.677, 1.12, 0.232, 0.037, 1.79, 0.046)
      for (let k = 0; k < 3; k++) {
        const y = 0.75 + k * 0.42
        bar(0x926e46, x, y, 0.28, 1.38, 0.041, 0.375)
        for (let j = 0; j < 6; j++) {
          if ((j + k + i) % 5 === 0) continue
          const X = x - 0.55 + j * 0.214,
            H = 0.16 + 0.111 * Math.abs(Math.sin(4 * j + k))
          const c = [0xb3572a, 0xdfb152, 0x9f7538, 0x68452b][(j + k + i) % 4]
          rod(c, [X, y, 0.309], [X, y + H, 0.309], 0.094)
          rod(k % 2 ? 0x93261a : 0xe5e1cf, [X, y + H, 0.309], [X, y + H + 0.038, 0.309], 0.097)
          bar(cream, X, y + H * 0.55, 0.404, 0.113, 0.072, 0.012)
        }
      }
    } else if (i === 1) {
      home.tile(0x95bfc4, 0, 1.03, 0.055, w - 0.55, 1.63, 0.042)
      rod(iron, [-1.37, 1.49, 0.18], [1.36, 1.49, 0.18], 0.019)
      for (let j = 0; j < 3; j++) {
        const x = -1.24 + j * 0.35
        rod(iron, [x, 1.51, 0.18], [x, 1.03, 0.18], 0.015)
        rod(0x949c98, [x, 1.07, 0.17], [x, 1.07, 0.23], 0.137)
      }
    }
    if (i === 4 || i === 1 || i === 3) {
      const x = i === 1 ? 1.29 : -1.26
      sign(x, 1.65, 0.23, 0.323, 0.425, '#f3eada', '#b72616', String(11 + i), 'THÁNG 5', 0, 0.03)
    }
    const [sx, sz, yaw, id, sitting] = [
      [-0.58, 0.87, 0.44, 9, true],
      [0.41, 0.79, -0.56, 10, false],
      [-1.12, 0.81, 0.77, 11, false],
      [0.38, 0.73, -0.31, 12, false],
      [0.65, 0.88, -0.72, 13, true],
      [-0.15, 0.72, 0.21, 15, true],
    ][i]
    if (sitting) stool(sx, sz, i === 4 ? 0x194daf : 0xa6201a)
    local(sx, 0, sz, yaw, () =>
      places.push({ id, pose: sitting ? 'seated' : 'vendor', matrix: frame().clone() }),
    )
    shadow(sx, 0.003, sz, 0.97, 0.91)
    if (i === 2 || i === 1) {
      const width = i === 2 ? 2.78 : 2.18,
        h = i === 2 ? 0.68 : 0.56,
        x = i === 2 ? -0.06 : -0.42,
        z = i === 2 ? 1.75 : 1.44
      bar(i === 2 ? 0x886237 : 0xb7c5bd, x, h - 0.042, z, width, 0.084, 1)
      for (const a of [-1, 1])
        for (const b of [-1, 1]) bar(iron, x + a * (width / 2 - 0.08), h / 2, z + b * 0.39, 0.055, h, 0.055)
      for (let j = -1; j <= 1; j++) bar(j ? 0x315154 : 0x962414, x + j * 0.65, 0.21, z, 0.61, 0.39, 0.75)
    }
    for (const [x, z, r, h, type] of pitches[i]) {
      const depth = h > 0.6 && i < 3 ? 0.12 : Math.min(h, 0.16)
      if (h - depth > 0.01 && !((i === 2 || i === 1) && h > 0.6)) {
        bar(i === 3 ? 0xb62b1b : 0x315550, x, (h - depth) / 2, z, r * 1.41, h - depth, r * 1.41, 0, x * 0.17)
      }
      basket(
        type === 'fish'
          ? 0x5188a6
          : [0xa72c25, 0xd8993b, 0x347756, 0xb28c52, 0x994549, 0x28628c][(i + Math.floor(3 + x * 2)) % 6],
        x,
        h,
        z,
        r,
        depth,
      )
      shadow(x, 0.004, z, r * 3.6, r * 3.6)
    }
    if (i === 1 || i === 3 || i === 4) {
      const x = i === 1 ? 1.24 : -1.44,
        z = i === 1 ? 1.1 : 0.85
      bar(0x1e7650, x, 0.135, z, 0.28, 0.27, 0.26)
      rod(cream, [x, 0.156, z + 0.12], [x, 0.156, z + 0.153], 0.119)
      rod(iron, [x, 0.156, z + 0.16], [x + 0.05, 0.207, z + 0.16], 0.007)
      basket(0xadb5ad, x, 0.359, z, 0.213, 0.092)
    }
  }
  function stock(i) {
    let seed = 513 + i * 371
    const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    const colors = {
      orange: 0xe88618,
      mango: 0xe7b431,
      tomato: 0xce3922,
      lime: 0x83a335,
      cabbage: 0x96b953,
      melon: 0x275632,
      dragon: 0xc42b51,
      roots: 0xa36840,
      chilli: 0xb82512,
      herbs: 0x3c7628,
    }
    for (const [x, z, radius, h, type] of pitches[i]) {
      const size =
        { cabbage: 0.102, melon: 0.128, mango: 0.071, dragon: 0.077, herbs: 0.085, fish: 0.116 }[type] ||
        0.055
      const n = Math.floor(((radius * 0.91) / size) ** 2)
      for (let j = 0; j < n; j++) {
        const angle = j * 2.4 + r() * 0.24,
          d = Math.sqrt(j / n)
        const X = x + Math.sin(angle) * d * (radius - size),
          Z = z + Math.cos(angle) * d * (radius - size)
        const Y = h - 0.026 + (1 - d * d) * 0.129 + r() * 0.032,
          R = size * (0.84 + r() * 0.29),
          turn = r() * pi
        const c = new T.Color(colors[type] ?? 0xffffff).multiplyScalar(0.62 + r() * 0.66)
        if (type === 'fish') {
          fruit(0x98abb3, X, Y, Z, 0.063, 0.049, 0.18, angle)
          fruit(
            0x242728,
            X + 0.134 * Math.sin(angle),
            Y + 0.034,
            Z + 0.134 * Math.cos(angle),
            0.013,
            0.01,
            0.013,
          )
          for (const s of [-1, 1])
            fruit(
              0x526676,
              X - 0.164 * Math.sin(angle) + s * 0.023 * Math.cos(angle),
              Y,
              Z - 0.164 * Math.cos(angle) - s * 0.023 * Math.sin(angle),
              0.022,
              0.012,
              0.069,
              angle - s * 0.45,
            )
        } else if (type === 'herbs') {
          for (let k = -3; k <= 3; k++) {
            const t = turn + k * 0.28
            fruit(
              k % 2 ? c : 0x719838,
              X + 0.085 * Math.sin(t),
              Y + 0.043 * r(),
              Z + 0.085 * Math.cos(t),
              0.034,
              0.028,
              0.136,
              t,
            )
          }
          fruit(0xb9cb76, X - 0.086 * Math.sin(turn), Y, Z - 0.086 * Math.cos(turn), 0.03, 0.034, 0.117, turn)
        } else if (type === 'chilli' || type === 'roots') {
          fruit(c, X, Y, Z, R * 0.54, R * 0.55, R * 1.92, turn)
        } else {
          fruit(c, X, Y, Z, R, R * 0.97, R * (type === 'mango' ? 1.41 : 1.08), turn)
          if (type === 'cabbage' || type === 'dragon') {
            for (let k = 0; k < 5; k++) {
              const t = turn + k * 1.257
              fruit(
                type === 'dragon' ? 0x96ad43 : 0x608637,
                X + R * 0.76 * Math.sin(t),
                Y + R * 0.18,
                Z + R * 0.76 * Math.cos(t),
                R * 0.63,
                R * 0.86,
                R * 0.24,
                t,
              )
            }
          } else if (type !== 'melon' && r() < 0.29)
            fruit(0x426726, X + 0.01, Y + R, Z, 0.018, 0.009, 0.047, turn)
        }
      }
    }
    if (i === 4 || i === 0) {
      const end = i === 4 ? -1 : 1
      for (let k = 0; k < 6; k++) {
        const x = end * (1.47 - k * 0.195),
          y = 1.17 + r() * 0.52
        rod(0x826f54, [x, y, 0.3], [x, 2.82, 0.3], 0.005)
        fruit([0xd6a353, 0xc5a874, 0x9c4224, 0xd4cfac][k % 4], x, y, 0.3, 0.108, 0.194, 0.117)
        fruit(cream, x, y + 0.181, 0.3, 0.066, 0.068, 0.064)
      }
    }
    for (let j = 0; j < (i % 3) + 1; j++) {
      const x = i === 3 ? 1.49 : -1.48,
        y = 0.28 + j * 0.246
      bar(cloth[(i + j) % 6], x, y + 0.107, 0.46, 0.56, 0.213, 0.45)
      for (let k = -3; k <= 3; k++) bar(iron, x + k * 0.071, y + 0.12, 0.691, 0.046, 0.108, 0.014)
    }
  }
  // Narrow concrete slab strips and individual expansion joints.
  function slab(x, z, w, d, h) {
    put(plane, plaster, 0xa8a197, x, h, z, w, d, 1, -pi / 2)
  }
  for (const s of [-1, 1]) {
    slab(25 * s, -17, 8, 39, -0.004)
    for (let k = 0; k < 7; k++) {
      const z = -4.21 - k * 3.98
      for (const side of [-1, 1]) {
        if (s === 1 && side === 1 && (k === 3 || k === 4)) continue
        const market = s === 1 && k < 3
        const x = s * (laneX(z) + side * (market ? 4.48 : 2.76 + 0.11 * Math.sin(k * 4)))
        const slope = k === 2 || k === 3 || k === 4 ? 0.19 : 0
        // Clear the rear wall of the rice restaurant on Đường Số 8.
        const cut = s === 1 && side === -1 && k === 6 ? 1.37 : 0
        row(
          x,
          z + cut / 2,
          (-s * side * pi) / 2 - s * slope,
          4.09 - cut,
          market ? k + (side > 0 ? 3 : 0) : -1,
        )
      }
    }
    for (let j = 0; j < 10; j++) {
      const z = -2 - j * 3.48
      bar(0x635f59, s * laneX(z), 0.001, z, 5.58, 0.003, 0.016, 0, 0.037 * Math.sin(j))
    }
    for (let j = 0; j < 4; j++) {
      const z = -1.6 - j * 9.78,
        x = s * (laneX(z) - 1.97)
      rod(0x83847c, [x, 0, z], [x + 0.08, 6.52, z], 0.094)
      bar(iron, x, 5.64, z, 1.43, 0.08, 0.084)
      lights.lamp(x, 4.2, z, 0.55, 0.066)
      bar(iron, x, 4.25, z - 0.044, 0.61, 0.135, 0.088)
      if (j < 3)
        for (let n = 0; n < 9; n++)
          cable(
            [x + n * 0.09, 4.68 + n * 0.11, z],
            [s * (laneX(z - 9.78) - 1.97) + n * 0.09, 4.68 + n * 0.11, z - 9.78],
            0.31 + 0.091 * (n % 4),
            0.009 + 0.003 * (n % 3),
          )
    }
    for (const signSide of [-1, 1])
      local(s * 26, 0, -34.5, signSide < 0 ? pi : 0, () => {
        sign(
          0,
          3.22,
          0.047,
          1.94,
          0.59,
          '#174889',
          'white',
          s > 0 ? 'HẺM 49' : 'HẺM 45',
          s > 0 ? 'CHỢ NHỎ • 20 m' : 'THÔNG HẺM 47',
          0,
          0,
        )
      })
    bar(iron, s * 26, 3.22, -34.5, 2, 0.65, 0.08)
    bar(iron, s * 26, 3.66, -34.5, 6.25, 0.077, 0.078)
    for (const t of [-1, 1]) bar(iron, s * 26 + t * 0.73, 3.54, -34.5, 0.045, 0.35, 0.035)
  }
  slab(-24, 7, 7, 13, -0.005)
  for (let j = 0; j < 3; j++)
    for (const s of [-1, 1]) row(-24 + s * 2.72, 3.79 + j * 3.64, (-s * pi) / 2, 3.7)
  row(-26.79, 0, pi / 2, 4.38)
  slab(35, -9, 13, 23, -0.002)
  slab(30, -18, 13, 6, -0.001)
  for (let j = 0; j < 4; j++) {
    row(38.66, -3.72 - j * 4.55, -pi / 2, 4.61)
    if (j < 3) row(33.32, -4.12 - j * 4.48, pi / 2, 4.53)
  }
  for (let j = 0; j < 2; j++) {
    row(29.74 + 4.76 * j, -20.64, 0, 4.8)
    row(30.53 + 3.89 * j, -15.52, pi, 3.93)
  }
  for (let j = 0; j < 5; j++) row(20 + j * 4.21, 2.55, pi, 4.27)
  for (let j = 0; j < 2; j++) row(29.34 + j * 3.02, -2.07, 0, 3.07)
  row(39.65, -2.09, 0, 2.35)
  for (const [x, z, yaw, bike] of [
    [22.13, -13.81, pi / 2, 74],
    [37.97, -8, -pi / 2, 75],
    [-25.98, 5, pi / 2, 76],
  ])
    local(x, 0, z, yaw, () => scooter(bike, 0, 0))
  for (const x of [21.96, 26.04]) rod(iron, [x, 0, -1.92], [x, 3.68, -1.92], 0.052)
  bar(0x27654b, 24, 3.21, -1.92, 4.15, 0.94, 0.106)
  for (const s of [-1, 1])
    sign(
      24,
      3.21,
      -1.92 + s * 0.062,
      4.07,
      0.88,
      '#17604c',
      '#ffe89b',
      'CHỢ NHỎ',
      'HẺM 49 • GÒ VẤP',
      s > 0 ? 0 : pi,
      0,
    )
  rod(iron, [1.84, 0, 1.87], [1.84, 2.7, 1.87], 0.038)
  bar(iron, 1.46, 2.51, 1.9, 1.2, 0.43, 0.054)
  sign(1.46, 2.51, 1.94, 1.16, 0.39, '#164b7e', 'white', 'CHỢ NHỎ  →', 'HẺM 49', 0, 0)
  return row
}
