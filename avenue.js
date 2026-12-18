import { mouths } from './network.mjs'
import * as T from 'three'

// Street space has X running east and Z running south. Keep the outer
// shop walls clear of the returns at the two residential junctions.
export function avenue({
  scooter,
  building,
  surface,
  edges,
  stripe,
  row,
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
  leaf,
  blade,
}) {
  const pi = Math.PI,
    steel = 0x727c7a,
    white = 0xe6e4d9,
    teal = 0x16555d
  const asphalt = (x, z, w, h, y = 0.006) => put(plane, surface, 0xf8f7f3, x, y, z, w, h, 1, -pi / 2)
  const disk = new T.CircleGeometry(0.34, 32)
  const enamel = new T.MeshStandardMaterial({ roughness: 0.42 })
  function streetlight(x, z, s, y = 0) {
    let prev = [x, y, z]
    for (let i = 0; i <= 6; i++) {
      const a = (i * pi) / 12,
        next = [x, y + 6.7 + 1.52 * Math.sin(a), z + s * 1.52 * (1 - Math.cos(a))]
      rod(steel, prev, next, i ? 0.044 : 0.077)
      prev = next
    }
    bar(steel, x, y + 8.24, z + s * 1.84, 0.29, 0.13, 0.83)
    lights.lamp(x, y + 8.16, z + s * 1.84, 0.32, 0.06, true)
  }
  function tree(x, z) {
    rod(0x685343, [x, 0, z], [x + 0.09, 3.65, z], 0.14)
    for (let j = 0; j < 10; j++) {
      const a = j * 2.4,
        u = x + 1.45 * Math.sin(a),
        v = z + 1.24 * Math.cos(a),
        y = r(3.65, 5.6)
      rod(0x715844, [x + 0.06, 2.55, z], [u, y, v], 0.048)
      for (let i = 0; i < 42; i++)
        put(
          leaf,
          blade,
          pick([0x3d6325, 0x689334, 0x446723, 0x86a447]),
          u + r(-0.94, 0.94),
          y + r(-0.62, 0.55),
          v + r(-0.91, 0.91),
          0.18,
          0.079,
          0.43,
          r(-1, 1),
          r(0, 6),
          r(-0.6, 0.6),
        )
    }
  }
  function lots(a, b, fn) {
    const n = Math.max(1, Math.round((b - a) / 5.1))
    for (let i = 0; i < n; i++) {
      const end = i === n - 1 ? b : a + (b - a) / (n - i) + r(-0.52, 0.52)
      fn((a + end) / 2, end - a, i)
      a = end
    }
  }
  for (let x = 55; x < 280; x += 45) asphalt(x + 22.5, -41, 45, 15.4)
  for (let x = 56; x <= 278; x += 2) {
    const near = Math.abs(x - 135) < 16
    if (!near && x % 6 === 0) stripe(x, -41, 3, 0.12, 0xeabd53)
    for (const s of [-1, 1]) {
      if (!near && x % 6 === 2) stripe(x, -41 + s * 3.68, 2.34, 0.11)
      if (near || (s < 0 && mouths.some((m) => Math.abs(x - m) < 3))) continue
      const z = -41 + s * 7.54
      put(edges[1], plaster, 0xbfbcb3, x, 0, z, 1, 1, 1, 0, s < 0 ? pi : 0)
      box(0xb6b4aa, x, 0.052, z + s * 1.82, 1.994, 0.14, 2.86)
      stripe(x, z - 0.25 * s, 2, 0.092)
      if (x % 12 === 0) stripe(x, z - 0.1 * s, 0.75, 0.17, 0x3b3c38)
    }
  }
  let trade = 0
  for (const side of [-1, 1]) {
    const spans =
      side < 0
        ? [
            [56, 81],
            [87, 119],
            [151, 213],
            [219, 249],
            [255, 280],
          ]
        : [
            [56, 119],
            [151, 280],
          ]
    for (const [a, b] of spans)
      lots(a, b, (x, w, i) => {
        const id = (trade++ * 7 + 3) % 16,
          z = -41 + side * r(10.36, 10.68)
        local(x, 0.122, z, side < 0 ? 0 : pi, () =>
          building(
            id,
            w,
            ![1, 3, 5, 7, 9, 11, 13, 15].includes(id) && i % 4 !== 2,
            String(Math.round(x) * 2 + (side > 0 ? 1 : 0)),
          ),
        )
        if (i % 3 === 0) {
          const pole = z - side * 1.14
          rod(steel, [x, 0.1, pole], [x, 7.56, pole], 0.104)
          const span = Math.min(15.2, b - x)
          for (let j = 0; j < 7; j++)
            cable([x, 5 + j * 0.21, pole], [x + span, 5 + j * 0.21, pole], 0.29 + 0.07 * j, 0.013)
          streetlight(x, pole, -side)
        }
        if (i % 5 === 1) tree(x, z - side * 1.14)
      })
  }
  // Quang Trung-inspired open junction. The cross road carries a flyover.
  asphalt(135, -41, 32, 104, 0.004)
  for (const s of [-1, 1]) {
    for (let j = -8; j <= 8; j++) stripe(135 + s * 17, -41 + j * 0.81, 2.8, 0.38)
    stripe(135 + s * 19, -41 - s * 3.7, 0.23, 7.25)
    for (const dir of [-1, 1]) {
      lots(9, 51, (d, w, i) => {
        const x = 135 + dir * 16,
          z = -41 + s * d
        local(x, 0, z, (-dir * pi) / 2, () =>
          building((i * 3 + (s + 1) * 2 + dir + 1) % 16, w, true, String(128 + i * 2)),
        )
      })
    }
    for (let j = -2; j <= 2; j++)
      local(135 + j * 6.2, 0, -41 + s * 51, s < 0 ? 0 : pi, () => building(7 + j, 6.2, true))
    const z = -41 + s * 15
    box(0xa5a291, 135, 0.071, z, 6.6, 0.155, 10.8)
    for (let j = 0; j < 17; j++)
      bar(j % 2 ? 0xcb492e : white, 131.7 + j * 0.41, 0.114, z - s * 5.39, 0.41, 0.21, 0.11)
    for (let j = 0; j < 122; j++) {
      const x = 135 + r(-3.13, 3.13),
        v = z + r(-5.1, 5.1)
      orb(pick([0x526b24, 0x77882e, 0x4d7224]), x, 0.32, v, 0.52, r(0.21, 0.43), 0.51)
      if (j % 3 === 1) orb(0xed8278, x, 0.66, v, 0.1, 0.07, 0.095)
    }
    // Paired lamps and red pedestrian signals on the approach.
    const x = 135 + s * 19.1,
      shoulder = -41 - s * 8.16
    rod(steel, [x, 0, shoulder], [x, 5.95, shoulder], 0.091)
    rod(steel, [x, 5.61, shoulder], [x, 5.61, shoulder + s * 5.4], 0.068)
    for (const vertical of [0, 1]) {
      const Y = vertical ? 3.28 : 5.58,
        Z = vertical ? shoulder : shoulder + s * 4.87
      bar(0x212425, x, Y, Z, 0.29, vertical ? 1.04 : 0.42, vertical ? 0.42 : 1.04)
      for (let i = -1; i <= 1; i++)
        orb(
          i === 1 ? (vertical ? 0xea3b25 : 0x44ed91) : 0x353b37,
          x + s * 0.157,
          Y + i * 0.302 * vertical,
          Z + i * 0.302 * (1 - vertical),
          0.067,
          0.121,
          0.121,
        )
    }
    for (const side of [-1, 1]) {
      const u = 135 + side * 2.9,
        v = -41 + s * 10.67
      rod(steel, [u, 0, v], [u, 3.15, v], 0.048)
      put(disk, enamel, 0xcf281e, u, 2.85, v, 1, 1, 1, 0, s > 0 ? pi : 0)
      bar(white, u, 2.85, v - s * 0.012, 0.54, 0.112, 0.022)
    }
    for (let j = 0; j < 3; j++) {
      const v = -41 + s * (12 + j * 18)
      box(0xb5b4ae, 135, 2.48, v, 2.4, 4.96, 1.38)
      box(0xbdbbb5, 135, 4.84, v, 7.9, 0.65, 1.67)
      for (const dx of [-1, 1]) box(0xacaead, 135 + dx * 1.87, 4.16, v, 2.34, 0.59, 1.32, 0, 0, dx * 0.49)
    }
    for (let i = 0; i < 7; i++) {
      const X = 135 + s * 5.27,
        V = -83 + i * 14
      rod(steel, [X, 6.3, V], [X, 10.6, V], 0.052)
      rod(steel, [X, 10.6, V], [X - s, 11, V], 0.04)
      bar(white, X - s, 11, V, 0.66, 0.08, 0.18)
    }
    for (let k = -50; k <= 50; k += 2) bar(steel, 135 + s * 5.38, 6.54, -41 + k, 0.064, 1.06, 0.064)
    for (const y of [6.48, 6.77, 7.05]) bar(steel, 135 + s * 5.38, y, -41, 0.075, 0.075, 102)
    box(0xd5d5cf, 135 + s * 5.38, 6, -41, 0.38, 0.63, 102)
    for (let j = -2; j <= 2; j++) {
      const v = -41 + j * 21
      for (let k = 0; k < 5; k++) bar(0x828882, 135 + s * 4.78, 5.39, v + k * 0.32, 0.24, 0.81, 0.095)
    }
    const u = 135 + s * 22
    for (let k of [-2, 2]) bar(steel, u + k, 14.5, -54, 0.09, 8, 0.09)
    bar(steel, u, 17, -54, 7.3, 3.5, 0.19)
    sign(
      u,
      17,
      -53.89,
      7.22,
      3.44,
      s < 0 ? '#9b2120' : '#14457a',
      'white',
      s < 0 ? 'NHA KHOA' : 'ĐIỆN MÁY',
      s < 0 ? 'NỤ CƯỜI VIỆT' : 'TRẢ GÓP 0%',
    )
  }
  box(0xc1c2be, 135, 5.8, -41, 11.1, 0.43, 102)
  for (let j = -2; j <= 2; j++) box(0x8c918e, 135 + j * 2.36, 5.39, -41, 0.5, 0.88, 102)
  shadow(135, 0.01, -41, 18, 68)
  bar(0xa12215, 129.34, 5.18, -51, 0.1, 1.08, 10.48)
  sign(
    129.28,
    5.18,
    -51,
    10.42,
    1.05,
    '#bd2016',
    '#ffe38b',
    'VÌ MỘT THÀNH PHỐ XANH – SẠCH – ĐẸP',
    '',
    -pi / 2,
    0,
  )
  // Sedans waiting on the outer approaches. Model in local metres, nose along +Z.
  function sedan(color) {
    const glass = 0x293743
    shadow(0, 0, 0, 3.16, 6.35)
    bar(color, 0, 0.61, 0, 1.73, 0.58, 4.34)
    orb(color, 0, 0.89, 0, 0.89, 0.21, 2.25)
    bar(glass, 0, 1.086, -0.14, 1.55, 0.5, 1.77)
    for (const s of [-1, 1]) {
      bar(glass, 0, 1.099, s * 1.047 - 0.105, 1.53, 0.074, 0.86, s * 0.66)
      bar(color, 0, 0.46, s * 2.15, 1.71, 0.2, 0.16)
      bar(0x252727, 0, 0.645, s * 2.18, 0.75, 0.265, 0.04)
      bar(white, 0, 0.612, s * 2.212, 0.47, 0.16, 0.034)
      bar(steel, s * 0.871, 0.843, 0, 0.023, 0.048, 3.52)
      bar(color, s * 0.782, 1.1, -0.23, 0.062, 0.49, 0.087)
      orb(color, s * 0.93, 0.991, 0.77, 0.138, 0.075, 0.082)
      for (const e of [-1, 1]) {
        bar(color, e * 0.766, 1.11, s * 1.054 - 0.11, 0.062, 0.077, 0.82, s * 0.66)
        bar(s > 0 ? 0xf9f2d4 : 0xb02821, e * 0.6, 0.771, s * 2.18, 0.441, 0.14, 0.066)
        rod(0x1d1e21, [e * 0.684, 0.306, s * 1.363], [e * 0.906, 0.306, s * 1.363], 0.307)
        rod(0xacb0ad, [e * 0.91, 0.306, s * 1.363], [e * 0.922, 0.306, s * 1.363], 0.206)
        for (let j = 0; j < 4; j++) bar(0x535351, e * 0.93, 0.306, s * 1.363, 0.016, 0.036, 0.37, j * 0.785)
      }
    }
    orb(color, 0, 1.347, -0.13, 0.826, 0.079, 1.19)
    bar(color, 0, 1.334, -0.14, 1.55, 0.06, 1.74)
  }
  for (const s of [-1, 1]) {
    local(135 + 10.65 * s, 0.002, -41 + s * 13, (-(s + 1) * pi) / 2, () => sedan(s > 0 ? 0x353c43 : 0xd8d7d2))
    local(135 + 11.09 * s, 0.002, -41 + s * 20, (-(s + 1) * pi) / 2, () => sedan(s > 0 ? 0xbeb78e : 0x7f1e19))
  }
  // Double-height advertisements on the far approaches.
  for (const s of [-1, 1]) {
    const X = 135 + 16 * s
    local(X, 0, -27, (-s * pi) / 2, () => {
      bar(steel, 0, 8.75, 0.57, 5.81, 5.87, 0.16)
      sign(
        0,
        8.75,
        0.67,
        5.74,
        5.79,
        s > 0 ? '#164783' : '#b12620',
        'white',
        s > 0 ? 'NHA KHOA' : 'TRẢ GÓP',
        'GÒ VẤP • 24/7',
      )
    })
    for (const z of [-63, -19]) {
      tree(X - 1.91 * s, z)
      streetlight(X - 2 * s, z + 4, s)
    }
    // Backdrop along the road on both sides of the flyover.
    for (let i = -3; i <= 3; i++) {
      const u = 135 + i * 5.9
      box(i % 2 ? 0x92aeac : 0xe9d9b9, u, 8, -41 + s * 58, 5.94, 16 + 6 * Math.sin(i * 4), 6)
    }
  }
  // Garden alleys. Short concrete pours, open drains, narrow domestic lots.
  function lane(x, z, len, angle, width) {
    local(x, 0, z, angle, () => {
      box(0xbab3a5, 0, -0.057, 0, width, 0.11, len)
      for (let j = -len / 2 + 2; j < len / 2; j += 3.8) {
        bar(0x817c70, 0, 0.001, j, width, 0.003, 0.013, 0, 0.011 * Math.sin(j))
        if (j % 3 < 1) bar(0xa19f94, 0.31, 0.001, j - 0.52, 0.73, 0.006, 0.54)
      }
      for (const s of [-1, 1]) {
        bar(0x736d62, s * (width / 2 - 0.36), -0.002, 0, 0.167, 0.012, len)
        for (let j = -len / 2 + 3; j < len / 2; j += 12) {
          const u = s * (width / 2 - 0.43)
          rod(0x99958a, [u, 0, j], [u, 7, j], 0.086)
          for (let k = 0; k < 9; k++)
            cable([u, 4.6 + k * 0.14, j], [u, 4.6 + k * 0.14, j + 12], 0.36 + 0.065 * k, 0.012)
          if (s === 1) cable([u, 5.72, j], [-u, 5.24, j + 4], 0.34, 0.021)
        }
      }
    })
  }
  for (const x of mouths) {
    const end = x === 84 ? -69 : -116
    lane(x, (end - 48) / 2, -48 - end, 0, 5.7)
    for (const side of [-1, 1]) {
      const u = x + side * 2.38
      rod(steel, [u, 0, -50.2], [u, 4.34, -50.2], 0.095)
      bar(teal, u, 3.96, -50.2, 0.16, 0.58, 0.17)
      for (let j = 0; j < 4; j++) bar(0xd1c7ab, u, 0.25 + j * 0.32, -50.2, 0.21, 0.13, 0.22)
    }
    bar(teal, x, 4.09, -50.2, 5.12, 0.17, 0.25)
    bar(steel, x, 3.79, -50.2, 3.35, 1, 0.145)
    for (const s of [-1, 1])
      sign(
        x,
        3.79,
        -50.2 + s * 0.082,
        3.32,
        0.98,
        '#124981',
        'white',
        x === 84 ? 'HẺM 86' : x === 216 ? 'HẺM 182' : 'HẺM 196',
        'ĐƯỜNG NGUYỄN KIỆM • GÒ VẤP',
        s < 0 ? pi : 0,
        0,
      )
  }
  lane(243, -78, 58, pi / 2, 5.55)
  lane(234, -114, 41, pi / 2, 5.55)
  lane(234, -96, 36, 0, 4.96)
  let lot = 0
  function houses(x, z, yaw, w, food) {
    const id = lot++
    if (food !== undefined) {
      local(x, 0, z, yaw, () => building(food, w, false, (x > 234 ? '196/' : '182/') + id))
      return
    }
    row(x, z, yaw, w)
    local(x, 0, z, yaw, () => {
      if (id % 4 === 0 && id % 7 !== 5)
        home.balcony(200 + id, 0, 3.46 + 0.19 * Math.sin(id), w, 0.83, 0x315047)
      if (id % 5 === 0) plant(0.26 * w, 0, 0.65, 1.47)
      if (id % 6 === 2) {
        bar(0x37624f, 0, 3.48, 0.51, w - 0.12, 0.22, 1.25)
        for (const q of [-0.31, 0.02, 0.33]) plant(q * w, 3.59, 0.69, r(0.87, 1.54))
      }
      if (id % 4 === 2) {
        const side = id % 8 === 2 ? 1 : -1
        bar(0x256b64, side * 0.33 * w, 2.39, 0.24, 0.8, 0.39, 0.05)
        sign(
          side * 0.33 * w,
          2.39,
          0.27,
          0.77,
          0.37,
          '#18655b',
          '#fff6be',
          id % 8 === 2 ? 'NHẬN MAY' : 'PHÒNG TRỌ',
          id % 8 === 2 ? 'SỬA QUẦN ÁO' : 'CHO THUÊ',
        )
      }
      if (id % 7 === 1) {
        rod(steel, [-1.55, 2.59, 0.48], [1.55, 2.45, 0.56], 0.011)
        for (let j = 0; j < 5; j++)
          bar(
            pick([white, teal, 0x9d5237, 0x41629b]),
            j * 0.54 - 1.22,
            2.12,
            0.56,
            0.47,
            0.73,
            0.026,
            0,
            0.12,
            0.035,
          )
      }
    })
    if (id % 4 !== 1) return
    stream.defer(x, z, () =>
      local(x, 0, z, yaw, () => {
        stool(-0.6, 0.71, 0xb33924)
        bar(teal, 0.12, 0.22, 0.64, 0.65, 0.44, 0.48)
        bar(0xddddcc, 0.12, 0.46, 0.64, 0.69, 0.054, 0.51)
        for (let i = -1; i <= 1; i++)
          rod(0x49797b, [0.12 + i * 0.14, 0.48, 0.64], [0.12 + i * 0.14, 0.68, 0.64], 0.05)
      }),
    )
  }
  for (const x of mouths)
    for (const s of [-1, 1]) {
      for (const [a, b] of x === 84
        ? [[-69, -51]]
        : [
            [-75.5, -51],
            [-111.5, -80.5],
          ]) {
        lots(a, b, (z, w, i) =>
          houses(
            x + s * r(2.48, 2.72),
            z,
            (-s * pi) / 2,
            w,
            x === 216 && s === 1 && a === -75.5 && i === 2
              ? 0
              : x === 252 && s === -1 && a === -111.5 && i === 2
                ? 6
                : undefined,
          ),
        )
      }
    }
  for (const s of [-1, 1]) {
    lots(-108, -84, (z, w) => houses(234 + s * 2.39, z, (-s * pi) / 2, w))
    for (const [a, b] of [
      [218.5, 231.6],
      [236.4, 249.5],
      [254.5, 272],
    ]) {
      for (const z of [-78, -114]) {
        if (z === -114 && a > 252) continue
        lots(a, b, (x, w) => houses(x, z + s * 2.48, s > 0 ? pi : 0, w))
      }
    }
  }
  for (const [x, z, yaw] of [
    [84, -69.8, 0],
    [216, -116.6, 0],
    [252, -116.6, 0],
    [272, -78, -pi / 2],
    [213.4, -78, pi / 2],
    [213.4, -114, pi / 2],
    [254.6, -114, -pi / 2],
  ]) {
    houses(x, z, yaw, 5.12)
  }
  for (const [i, [x, z]] of [
    [214.47, -60],
    [217.49, -70],
    [250.42, -64],
    [253.53, -90],
    [214.5, -103],
  ].entries())
    local(x, 0, z, 0, () => scooter(80 + i, 0, 0))
  for (const [x, z] of [
    [216, -78],
    [252, -78],
    [234, -114],
  ]) {
    tree(x + 1.98, z + 1.89)
    local(x - 1.97, 0, z - 1.86, 0.83, () => {
      stool(0, 0, 0xae3030)
      places.push({
        id: 4,
        pose: 'seated',
        matrix: new T.Matrix4().makeRotationY(0.83).setPosition(x - 1.97, 0, z - 1.86),
      })
    })
  }
}
