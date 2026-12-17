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
        sign(w * 0.5 - 0.15, 1.93, 0.219, 0.35, 0.209, '#164881', 'white', (x < 0 ? '45/' : '49/') + lot)
        if (lot % 3 !== 0) plant(-w * 0.39, 0, 0.71, lot % 2 ? 1.31 : 0.82)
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
  const products = [
    ['RAU CỦ', 'ĐÀ LẠT'],
    ['CÁ TƯƠI', 'CÁ LÓC • CÁ THU'],
    ['TRÁI CÂY', 'MIỀN TÂY'],
    ['CAM SÀNH', '25.000 / KG'],
    ['RAU THƠM', 'HÀNH • NGÒ'],
    ['DƯA HẤU', 'LONG AN'],
  ]
  function stall(i, w) {
    const c = cloth[i],
      W = w - 0.17
    for (const s of [-1, 1]) {
      const u = s * (W / 2 - 0.05)
      rod(iron, [u, 0, 2.23], [u, 2.51, 2.23], 0.029)
      rod(iron, [u, 2.49, 2.23], [u, 3.07, 0.14], 0.024)
    }
    for (let j = 0; j < 12; j++) {
      const u = W * ((j + 0.5) / 12 - 0.5),
        tint = i % 2 && j % 3 === 1 ? cream : c
      bar(tint, u, 2.79, 1.23, W / 12 + 0.01, 0.042, 2.41, 0.26)
      bar(tint, u, 2.415, 2.383, W / 12 + 0.01, 0.21 + 0.034 * Math.sin(j * 3), 0.039)
    }
    bar(iron, 0, 2.29, 2.25, 1.72, 0.494, 0.049)
    sign(0, 2.29, 2.28, 1.69, 0.463, '#ffdf64', '#ae1915', ...products[i], 0, 0)
    lights.lamp(0, 2.45, 1.51, 0.86, 0.067)
    local(0.24, 0.19, 0.72, 0, () => places.push({ id: i + 1, pose: 'vendor', matrix: frame().clone() }))
    for (let j = -1; j <= 1; j++) {
      const u = j * 0.97
      bar(iron, u, 0.38, 1.71, 0.91, 0.59, 0.69)
      box(i === 1 ? 0xd7e4df : 0xb6864e, u, 0.72, 1.74, 0.95, 0.146, 0.77, 0.13)
      for (const s of [-1, 1]) bar(0xb49266, u + s * 0.46, 0.797, 1.74, 0.039, 0.145, 0.762, 0.13)
      bar(0x976a38, u, 0.706, 2.11, 0.958, 0.149, 0.037)
    }
    shadow(0, 0.004, 1.73, 4.7, 2.6)
    stool(-0.97, 0.94, i % 2 ? 0xac2419 : 0x294d86)
  }
  function stock(i) {
    let seed = 513 + i * 371
    const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    for (let j = -1; j <= 1; j++) {
      const u = j * 0.97
      for (let k = 0; k < 7; k++) bar(cloth[i], u, 0.15 + k * 0.073, 2.07, 0.91, 0.052, 0.034)
      for (let k = -5; k <= 5; k++) bar(cloth[i], u + k * 0.083, 0.37, 2.09, 0.019, 0.53, 0.023)
      if (i === 1) {
        for (let k = -3; k <= 3; k++) {
          const X = u + k * 0.123
          fruit(0x859b9f, X, 0.848, 1.76, 0.056, 0.046, 0.251, 0.11)
          fruit(0xd5e0db, X, 0.864, 1.78, 0.039, 0.038, 0.219, 0.11)
          fruit(0x293039, X + 0.018, 0.881, 1.943, 0.01, 0.009, 0.011)
          for (const s of [-1, 1])
            fruit(0x637277, X - 0.028 + s * 0.024, 0.86, 1.477, 0.024, 0.012, 0.074, -s * 0.47)
        }
      } else {
        const tones = [
          [0x92a73d, 0xbe3920, 0x4c802c],
          [0, 0, 0],
          [0xe0b024, 0x7ea52d, 0xc22b53],
          [0xf09b13, 0xafb027, 0x78a037],
          [0x285320, 0x998730, 0x65983b],
          [0x254d29, 0x497136, 0x306032],
        ][i]
        const N = i === 5 ? 4 : 7
        for (let layer = 0; layer < 2; layer++)
          for (let k = 0; k < N - layer; k++)
            for (let a = 0; a < N - 2 - layer; a++) {
              if (layer && r() < 0.23) continue
              const d = 1.46 + 0.05 * (r() - 0.5) + ((a + layer * 0.5) * 0.53) / (N - 3)
              const X = u + ((k + layer * 0.5) * 0.75) / (N - 1) - 0.395 + r() * 0.061
              const y = 0.855 + (1.73 - d) * 0.13 + layer * (i === 5 ? 0.147 : 0.085) + r() * 0.025
              const R = (i === 5 ? 0.111 : 0.058) * (0.86 + 0.25 * r())
              fruit(
                new T.Color(tones[j + 1]).multiplyScalar(0.71 + r() * 0.42),
                X,
                y,
                d,
                R,
                R,
                i === 4 ? 0.17 : R * 1.14,
                r() * 1.45 - 0.71,
              )
              if (i === 4 || (i === 0 && j !== 0))
                fruit(0x699335, X + 0.022, y + 0.058, d - 0.042, 0.032, 0.016, 0.097, r() * 2)
            }
      }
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
        row(x, z, (-s * side * pi) / 2 - s * slope, 4.09, market ? k + (side > 0 ? 3 : 0) : -1)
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
}
