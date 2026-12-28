import * as T from 'three'
import { pharmacies } from './services.mjs'
import { streetZ } from './drive.mjs'

// Shop lettering, awning cloth and recessed ground floors are independent
// of the residential lots. Local +Z always faces the carriageway.
const shops = [
  ['CƠM TẤM', 'SƯỜN BÌ CHẢ • BA RỌI NƯỚNG', '#b51e18', '#ffecaa', 13],
  ['NHÀ THUỐC', 'AN KHANG • ĐẠT CHUẨN GPP', '#125d95', '#ffffff'],
  ['CÀ PHÊ MỘC', 'CÀ PHÊ RANG XAY • MANG ĐI', '#224738', '#f6e4b0', 23],
  ['SỬA XE MINH', 'VÁ VỎ • THAY NHỚT', '#ffdf72', '#9f1914'],
  ['BÁNH MÌ  ÚT', 'HEO QUAY • XÍU MẠI', '#981b14', '#fff8ce', 3],
  ['TÓC NAM', 'HỚT TÓC • CẠO MẶT', '#21292a', '#ffdfae'],
  ['HỦ TIẾU MÌ', 'NAM VANG • HẢI SẢN', '#ffe3a1', '#a41b0d', 13],
  ['GẠO  CÔ BA', 'GẠO THƠM MIỀN TÂY', '#11613c', '#fff3c6'],
  ['SINH TỐ', 'RAU MÁ • NƯỚC MÍA', '#e5eb9e', '#265334', 18],
  ['ĐIỆN THOẠI', 'MUA BÁN • SỬA CHỮA', '#193656', '#ffdd37'],
  ['BÚN THỊT NƯỚNG', 'CHẢ GIÒ • NEM NƯỚNG', '#a22b17', '#fff4cc', 13],
  ['MẮT KÍNH', 'ĐO MẮT MIỄN PHÍ', '#fbf2dd', '#152d47'],
  ['TẠP HÓA', 'DÌ SÁU • NƯỚC GIẢI KHÁT', '#1d5e90', '#ffffff', 8],
  ['GIẶT SẤY', 'LẤY LIỀN • GIAO TẬN NHÀ', '#0c857e', '#fffad9'],
  ['PHỞ  GIA ĐỊNH', 'TÁI • NẠM • GẦU', '#f9bc4b', '#891c13', 13],
  ['NHÀ MAY', 'ÁO DÀI • VESTON', '#763751', '#fbeace'],
]
export function boulevard({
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
}) {
  const pi = Math.PI,
    steel = 0x525859,
    cream = 0xeee6d3,
    ink = 0x282c2e
  const asphalt = canvas(1024, 1024, (ctx, w, h) => {
    const pixels = ctx.createImageData(w, h)
    for (let i = 0; i < pixels.data.length; i += 4) {
      const v = r(68, 138) + (r() < 0.035 ? r(-48, 68) : 0)
      pixels.data.set([v, v + 1, v + 2, 255], i)
    }
    ctx.putImageData(pixels, 0, 0)
    for (let i = 0; i < 250; i++) {
      ctx.fillStyle = i % 2 ? '#423b3211' : '#cfcbbe09'
      ctx.beginPath()
      ctx.ellipse(r(0, w), r(0, h), r(4, 122), r(2, 68), r(-1, 1), 0, 2 * pi)
      ctx.fill()
    }
  })
  asphalt.colorSpace = T.SRGBColorSpace
  asphalt.wrapS = asphalt.wrapT = T.RepeatWrapping
  asphalt.repeat.set(15, 1.5)
  const surface = new T.MeshStandardMaterial({ map: asphalt, roughness: 0.9 })
  const paint = new T.MeshStandardMaterial({ roughness: 0.78 })
  function stripe(x, z, w, d, color = 0xe6dfce, y = 0.012) {
    put(plane, paint, color, x, y, z, w, d, 1, -pi / 2)
  }
  // One continuous crossfall from the gutter to the footpath, returning
  // around the ends at alley mouths. Local +Z points away from traffic.
  function kerb(end) {
    const positions = [],
      uv = []
    const section = [
      [0, 0.006],
      [0.036, 0.013],
      [0.306, 0.113],
      [0.35, 0.122],
      [0.405, 0.122],
    ]
    function triangle(...corners) {
      for (const [x, y, z] of corners) {
        positions.push(x, y, z)
        uv.push(x, z)
      }
    }
    for (let j = 1; j < section.length; j++) {
      const [a, h] = section[j - 1],
        [b, k] = section[j]
      const edge = (z) => (end ? end * (0.997 - z) : 0.997)
      const opposite = end ? -0.997 * end : -0.997
      const A = [opposite, h, a],
        B = [edge(a), h, a],
        C = [edge(b), k, b],
        D = [opposite, k, b]
      const quad = (a, b, c, d) => {
        if (end === -1) {
          triangle(a, b, c)
          triangle(a, c, d)
        } else {
          triangle(a, d, c)
          triangle(a, c, b)
        }
      }
      quad(A, B, C, D)
      if (end) quad(B, [edge(a), h, 2.785], [edge(b), k, 2.785], C)
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.computeVertexNormals()
    return geo
  }
  const edges = [kerb(-1), kerb(0), kerb(1)]
  local(0, 0, streetZ, 0, () => {
    put(plane, surface, 0xffffff, 0, 0.006, 0, 110, 10.6, 1, -pi / 2)
    for (let x = -51; x < 52; x += 5.5) if (Math.abs(x - 6) > 2) stripe(x, 0, 2.85, 0.105, 0xe8b04e)
    for (let j = -6; j <= 6; j++) stripe(6, j * 0.73, 2.7, 0.36)
    for (const s of [-1, 1]) {
      stripe(6 + 2.36 * s, 2.55 * s, 0.22, 4.68)
      for (let x = -52; x < 53; x += 2) {
        if (s === 1 && (Math.abs(x) < 3 || Math.abs(Math.abs(x) - 26) < 3)) continue
        const end = s === 1 ? ([-4, 22, -30].includes(x) ? 1 : [4, -22, 30].includes(x) ? -1 : 0) : 0
        box(0xaaa79e, x - end * 0.2025, 0.057, 6.745 * s, 1.994 - Math.abs(end) * 0.405, 0.13, 2.38)
        put(edges[end + 1], plaster, x % 6 ? 0xaaa99e : 0x9c9d94, x, 0, 5.15 * s, 1, 1, 1, 0, s < 0 ? pi : 0)
        stripe(x, 5.04 * s, 2, 0.22, 0x484846)
        stripe(x, 4.81 * s, 2, 0.083)
        if (x % 8 === 0) {
          stripe(x, 5.01 * s, 0.7, 0.29, ink, 0.016)
          for (let j = -5; j <= 5; j++) bar(steel, x + j * 0.06, 0.025, 5.01 * s, 0.023, 0.016, 0.26)
        }
      }
      // Feed adjacent spans from the same pole coordinates, including the
      // offset pole beside the phở shop and its pavement board.
      const poleX = (j) => j * 13 + (s < 0 ? (j === 2 ? 3.37 : 1) : -4)
      for (let j = -3; j <= 3; j++) {
        const x = poleX(j)
        rod(0x96938a, [x, 0, s * 5.6], [x + 0.09, 8.7, s * 5.6], 0.127)
        for (const y of [4.9, 5.6, 8.15]) bar(steel, x, y, s * 5.6, 0.09, 0.08, 1.26)
        for (let k = 0; k < 10; k++) {
          const y = k < 3 ? 8.2 : 4.93 + (k % 4) * 0.155,
            z = s * (5.45 + (k % 3) * 0.26)
          cable([x, y, z], [poleX(j + 1), y, z], r(0.28, 0.83), k % 4 === 0 ? 0.022 : 0.01)
        }
        if (j % 2 === 0) {
          rod(steel, [x, 6.45, s * 5.6], [x, 7.51, s * 4.65], 0.05)
          rod(steel, [x, 7.51, s * 4.65], [x, 7.68, s * 3.2], 0.047)
          bar(steel, x, 7.66, s * 3.26, 0.38, 0.13, 0.87)
          for (const side of [-1, 1]) lights.lamp(x, 7.6, s * 3.26 + side * 0.44, 0.34, 0.055, true)
          bar(cream, x, 7.59, s * 3.26, 0.34, 0.028, 0.72)
        }
      }
    }
    // Gateways at the two ends of the playable block.
    for (const s of [-1, 1])
      local(s > 0 ? 274 : -35, 0, 0, (-s * pi) / 2, () => {
        // The central island marks the playable limit. Through lanes pass
        // either side into a covered continuation beyond the neighbourhood.
        bar(cream, 0, 0.36, 0, 0.46, 0.72, 2.3)
        sign(0, 1.53, 0.061, 1.6, 0.55, '#145b68', 'white', 'HẦM CHUI', 'CẤM XE MÁY')
        rod(steel, [0, 0.6, 0], [0, 1.8, 0], 0.036)
        const width = s > 0 ? 12 : 10.5
        bar(0x827f75, 0, 5.72, -12, width + 16, 2.18, 18)
        for (const side of [-1, 1]) {
          bar(0x959488, side * (width / 2 + 4.1), 2.32, -12, 8.2, 4.64, 18)
          for (let j = 0; j < 4; j++)
            bar(0x797970, side * (width / 2 + 0.4 + j * 1.9), 2.37, -2.95, 0.22, 4.74, 0.28)
        }
        bar(0x383d42, 0, -0.055, -19, width, 0.1, 38)
        bar(0x565b61, 0, 4.56, -21, width + 0.6, 0.36, 35)
        for (const side of [-1, 1]) {
          bar(0x575957, (side * width) / 2, 2.2, -21, 0.3, 4.5, 35)
          for (let j = 0; j < 6; j++) {
            bar(0xe9ddad, side * 2.7, 4.36, -5 - j * 5, 1.1, 0.05, 0.22)
            bar(0xf5f3df, side * (width / 2 - 0.4), 0.014, -3 - j * 6, 0.09, 0.012, 4)
          }
        }
        bar(0x080b10, 0, 2.2, -31, width, 4.5, 0.2)
      })
    for (let i = 0; i < 6; i++)
      cable([-4, 5.1 + i * 0.12, 5.6], [1, 5.2 + i * 0.12, -5.6], 0.46 + i * 0.023, 0.012)
  })
  const tyre = new T.TorusGeometry(0.251, 0.044, 7, 22)
  const sack = new T.LatheGeometry(
    [
      [0.01, 0],
      [0.19, 0],
      [0.236, 0.13],
      [0.21, 0.46],
      [0.23, 0.49],
      [0.226, 0.55],
      [0.194, 0.54],
      [0.19, 0.45],
    ].map((p) => new T.Vector2(...p)),
    14,
  )
  function frontage(id, w, stock) {
    const trade = id % shops.length,
      left = -w * 0.31
    if (trade === 3) {
      for (const x of [left - 0.26, left + 0.53]) {
        bar(steel, x, 1.08, 0.04, 0.047, 2.16, 0.054)
        bar(steel, x, 0.028, 0.24, 0.072, 0.056, 0.69)
      }
      for (let j = 0; j < 3; j++) bar(steel, left + 0.135, 2.03 - j * 0.29, 0.04, 0.83, 0.052, 0.062)
      bar(0x35535a, 0.21, 1.65, 0.029, 1.19, 0.79, 0.049)
      for (let j = 0; j < 8; j++) {
        const x = -0.27 + j * 0.136,
          y = 1.89 - 0.038 * (j % 4)
        rod(0xc7c7ba, [x, 1.42, 0.084], [x, y, 0.084], 0.018)
        for (const side of [-1, 1]) rod(0xc7c7ba, [x, y, 0.084], [x + side * 0.034, y + 0.054, 0.084], 0.014)
        bar(j % 3 ? ink : 0x99271a, x, 1.471, 0.084, 0.05, 0.137, 0.051)
      }
      shadow(0.21, 0, 0.67, 2.35, 1.94)
      for (let j = 0; j < 5; j++) put(tyre, plaster, 0x242628, left, 0.055 + j * 0.092, 0.93, 1, 1, 1, pi / 2)
      for (let j = 0; j < 3; j++) {
        put(tyre, plaster, ink, left + 0.13 * j, 1.78 - 0.29 * j, 0.36 + 0.11 * j, 1, 1, 1, 0, 0.1)
        rod(
          steel,
          [left + 0.13 * j, 2.03 - 0.29 * j, 0.05],
          [left + 0.13 * j, 2.03 - 0.29 * j, 0.46 + 0.11 * j],
          0.017,
        )
      }
      bar(0x8b291b, 0.21, 0.46, 0.35, 1.14, 0.91, 0.6)
      for (let j = 0; j < 5; j++) bar(steel, 0.21, 0.17 + 0.149 * j, 0.666, 0.97, 0.045, 0.04)
      for (let j = 0; j < 6; j++) {
        const x = -0.21 + j * 0.158
        bar(j % 2 ? 0xe6ae32 : 0x771d15, x, 1.04, 0.43, 0.129, 0.26, 0.116)
        bar(cream, x, 1.04, 0.492, 0.121, 0.097, 0.01)
        bar(ink, x + 0.031, 1.19, 0.43, 0.062, 0.045, 0.07)
      }
      rod(0xab2822, [0.72, 0.26, 0.98], [1.33, 0.26, 0.98], 0.176)
      bar(steel, 1, 0.53, 0.98, 0.36, 0.21, 0.22)
      for (const x of [0.8, 1.24]) rod(ink, [x, 0.09, 0.85], [x, 0.09, 1.11], 0.09)
    } else if (trade === 7) {
      for (let j = -2; j <= 2; j++) {
        const x = j * 0.509,
          z = 0.56 + 0.19 * Math.cos(2 * j)
        put(sack, plaster, j % 2 ? 0xd9d2b7 : 0x819d83, x, 0, z, 1, 1, 1)
        orb(j % 2 ? 0xf1e8ce : 0xd5c4a3, x, 0.51, z, 0.202, 0.082, 0.202)
        rod(steel, [x, 0.49, z], [x, 0.71, z], 0.008)
        sign(
          x,
          0.7,
          z + 0.014,
          0.28,
          0.18,
          '#fff1b1',
          '#a52522',
          ['ST25', 'NÀNG HOA', 'TÀI NGUYÊN', 'JAPONICA', 'NẾP'][j + 2],
        )
      }
    } else if (trade === 5) {
      const pole = -(w - 0.4) / 4
      for (let j = 0; j < 15; j++)
        rod(
          [0x194289, cream, 0xb41d12, cream][j % 4],
          [pole, 1.16 + j * 0.061, 0.51],
          [pole, 1.223 + j * 0.061, 0.51],
          0.094,
        )
      for (const y of [1.13, 2.1]) rod(steel, [pole, y, 0.04], [pole, y, 0.52], 0.046)
      stool(0.78, 0.45, 0x343230)
    } else if (trade === 13) {
      for (let j = -1; j <= 1; j++) {
        const x = 0.67 * j
        bar(cream, x, 0.46, 0.39, 0.633, 0.92, 0.66)
        for (const [z, c, r] of [
          [0.73, steel, 0.241],
          [0.754, 0x233742, 0.183],
          [0.769, 0x45636d, 0.134],
        ])
          rod(c, [x, 0.45, z - 0.023], [x, 0.45, z], r)
        bar(ink, x + 0.14, 0.81, 0.726, 0.186, 0.064, 0.038)
      }
    } else if (trade === 1 || trade === 9 || trade === 11) {
      for (let j = 0; j < 4; j++) {
        const y = 0.17 + j * 0.34
        bar(cream, left, y, 0.36, 0.82, 0.032, 0.48)
        for (let k = 0; k < 5; k++) {
          const x = left - 0.31 + k * 0.153
          bar([0xd1ded9, 0x367686, 0xeace88, 0xd1d3c0][(j + k) % 4], x, y + 0.131, 0.41, 0.131, 0.23, 0.139)
          bar(cream, x, y + 0.133, 0.482, 0.111, 0.067, 0.009)
        }
      }
      for (const s of [-1, 1]) bar(steel, left + s * 0.409, 0.69, 0.36, 0.036, 1.38, 0.46)
    } else if (trade === 15) {
      rod(steel, [-1.23, 1.89, 0.6], [0.7, 1.89, 0.6], 0.023)
      for (const x of [-1.22, 0.69]) rod(steel, [x, 0, 0.6], [x, 1.89, 0.6], 0.023)
      for (let j = 0; j < 8; j++)
        box(
          [0x80353c, 0x987165, 0xd9cdb8, 0x3d575e][j % 4],
          -1 + j * 0.21,
          1.17,
          0.6,
          0.135,
          1.39,
          0.39,
          0.035,
          0.29,
        )
    } else if (stock === 8 || stock === 18) {
      for (let j = 0; j < 3; j++) {
        const x = left + j * 0.57,
          y = 0.31 * ((j % 2) + 1)
        bar(j % 2 ? 0x1b563d : 0xb72118, x, y / 2, 0.8, 0.549, y, 0.42)
        for (let k = -2; k <= 2; k++) {
          rod(0x3a5735, [x + k * 0.101, y, 0.91], [x + k * 0.101, y + 0.114, 0.91], 0.037)
          bar(cream, x + k * 0.101, y * 0.52, 1.017, 0.059, 0.076, 0.008)
        }
      }
    }
    if ([0, 2, 4, 6, 8, 10, 14].includes(trade)) {
      local(w * 0.29, 0, 1.46, -0.49 + 0.23 * (id % 4), () => {
        // Tilt the frame, chalk face and atlas label together about the hinge.
        const tilt = 0.24,
          length = 1.06
        const mid = (length * Math.cos(tilt)) / 2 + 0.006,
          spread = (length * Math.sin(tilt)) / 2 + 0.027
        for (const s of [-1, 1]) {
          local(
            0,
            mid,
            s * spread,
            0,
            () => {
              bar(0x754325, 0, 0, 0, 0.59, length, 0.051)
              if (s === 1) {
                bar(ink, 0, 0, 0.029, 0.544, 0.955, 0.012)
                sign(
                  0,
                  0,
                  0.039,
                  0.527,
                  0.932,
                  '#23332d',
                  '#ffe3b1',
                  shops[trade][0].split('  ')[0],
                  stock === 23 ? '18.000đ' : stock === 13 ? '35.000đ' : '20.000đ',
                  '',
                  0,
                  0,
                )
              }
            },
            -s * tilt,
          )
        }
        rod(steel, [-0.299, 2 * mid, 0], [0.299, 2 * mid, 0], 0.03)
        shadow(0, 0, 0, 1, 0.88)
      })
    }
  }
  function building(id, w, far, address, corner = false) {
    const [title, sub, bg, fg, stock] = shops[id % shops.length]
    const H = r(3.85, 4.25),
      n = pick([1, 2, 2, 3, 4]),
      floor = r(2.98, 3.43)
    const wall = pick([0xe0d7bf, 0xe3e1d7, 0xe7b99a, 0xacc3bd, 0xc1c9d0, 0xded097])
    const trim = pick([cream, 0x706962, 0x667b7c, 0xd5d6c8])
    const rail = pick([ink, 0x556362, cream]),
      depth = r(0.56, 1.12)
    // Stop behind the shop bay where the corner lot backs onto 47/17.
    const rear = corner ? 2.68 : 4.96
    if (stock !== 13 || far) box(wall, 0, H * 0.5, -(rear + 2.48) / 2, w, H, rear - 2.48)
    const upper = corner ? rear : 4.9
    box(wall, 0, H + (n * floor) / 2, -upper / 2, w, n * floor, upper)
    for (const s of [-1, 1]) box(trim, s * (w / 2 - 0.11), H * 0.5, -1.13, 0.22, H, 2.7)
    box(wall, 0, H - 0.56, -1, w, 1.12, 2.48)
    shadow(0, 0, 1.08, w * 1.3, 3.4)
    if (stock && !far) bay(w - 0.46, H, stock, title.split('  ')[0])
    else if (!far && [3, 13, 7].includes(id % shops.length)) {
      box(0x6c716c, 0, 1.45, -2.38, w - 0.36, 2.9, 0.15)
      box(0xb4aea3, 0, -0.05, -1.18, w - 0.38, 0.1, 2.44)
      for (let j = 0; j < 8; j++) bar(0x838686, 0, 2.32 + j * 0.078, 0.029, w - 0.42, 0.075, 0.051, 0.11)
      for (const s of [-1, 1])
        for (let j = 0; j < 6; j++)
          bar(steel, s * (w / 2 - 0.23 - 0.072 * j), 1.16, 0.06, 0.076, 2.29, 0.141, 0, j % 2 ? 0.23 : -0.23)
      lights.lamp(0, 2.41, -0.86, 0.71, 0.053)
    } else {
      box(0x383630, 0, 1.42, -1.12, w - 0.25, 2.84, 2.17)
      if (id % 3 === 0) {
        for (let j = 0; j < 34; j++) bar(0x747c76, 0, 0.07 + j * 0.083, 0.013, w - 0.41, 0.082, 0.065, 0.15)
      } else {
        put(cube, glass, 0x7ba1a3, 0, 1.4, 0.023, w - 0.39, 2.8, 0.023)
        for (let k = -2; k <= 2; k++) bar(steel, (k * (w - 0.4)) / 4, 1.42, 0.073, 0.057, 2.83, 0.06)
        for (let k = 0; k < 3; k++) bar(cream, 0, 0.1 + 1.32 * k, 0.07, w - 0.42, 0.047, 0.05)
        if (!far) sign(w * 0.122, 1.79, 0.122, w * 0.218, 0.472, bg, fg, sub.split(' •')[0], '', 0, 0)
      }
    }
    const number =
      address ||
      String(id < 20 ? 101 + 2 * (id < 10 ? -1 - id : id - 10) : 100 + 2 * (id < 30 ? id - 30 : 39 - id))
    const covered = id % 4 !== 1
    const bladeSign = !far && (id % 3 === 1 || id === 0 || id === 30)
    const reach = covered ? [1.04, 0.89, 1.12, 0.81, 0.97][id % 5] : 0.19
    const face = 0.24 + reach
    const fasciaTop = H - 0.13
    const height = Math.min(fasciaTop - 2.66, [1.19, 1.36, 0.96, 1.12, 1.27][id % 5])
    const bottom = fasciaTop - height
    const center = (fasciaTop + bottom) / 2
    // Put the fascia on the front beam. All canvas stays behind its face.
    bar(steel, 0, center, face - 0.087, w - 0.035, height, 0.146)
    sign(0, center, face, w - 0.074, height - 0.039, bg, fg, title, sub, 0, 0, {
      number,
      street: address ? 'NGUYỄN KIỆM' : undefined,
    })
    if (covered) {
      const cloth = pick([0x8a3927, 0x1d5852, 0x213855, 0xa07b48])
      const drop = 0.174,
        panels = [16, 8, 13, 18][id % 4]
      const width = w - 0.108
      for (let k = 0; k < panels; k++) {
        const x = width * ((k + 0.5) / panels - 0.5),
          c = k % 2 && id % 3 ? 0xe6dcbe : cloth
        bar(
          c,
          x,
          bottom + drop / 2 - 0.025,
          0.24 + reach / 2,
          width / panels,
          0.038,
          Math.hypot(reach, drop),
          Math.atan2(drop, reach),
        )
        bar(c, x, bottom - 0.089, face - 0.044, width / panels, 0.159, 0.039)
      }
      for (const s of [-1, 1]) {
        const x = s * (w / 2 - 0.127)
        bar(steel, x, fasciaTop - 0.075, 0.24 + reach / 2, 0.048, 0.061, reach)
        rod(steel, [x, 2.31, 0.22], [x, bottom - 0.031, face - 0.084], 0.02)
      }
    }
    for (let k = 0; k < n; k++) {
      const y = H + k * floor
      box(trim, 0, y, 0.29, w, 0.175, depth * 1.52)
      const inset = id % 3 === 0 ? 0.26 : depth
      for (const s of [-1, 1]) {
        const x = s * w * 0.207
        bar(ink, x, y + 1.33, 0.026, w * 0.35, 2.19, 0.11)
        lights.windowPane(x, y + 1.34, 0.108, w * 0.33, 2.08, id * 13 + k)
        put(cube, glass, 0x93b6c4, x, y + 1.34, 0.091, w * 0.33, 2.08, 0.028)
        bar(trim, x, y + 1.34, 0.117, 0.053, 2.11, 0.04)
        bar(trim, x, y + 2.02, 0.12, w * 0.35, 0.05, 0.05)
        box(trim, s * (w / 2 - 0.115), y + floor / 2, 0.13, 0.23, floor, 0.34)
      }
      for (const h of [0.15, 0.88]) bar(rail, 0, y + h, inset, w, 0.052, 0.054)
      if (id % 3 === 2) put(cube, glass, 0x75abae, 0, y + 0.51, inset, w, 0.73, 0.035)
      else for (let j = -9; j <= 9; j++) bar(rail, (w * j) / 19, y + 0.52, inset, 0.026, 0.73, 0.026)
      if (!far && k === 0 && id % 3 === 1) plant(w * 0.31, y + 0.09, 0.32, 0.83)
    }
    const top = H + n * floor
    box(trim, 0, top, 0.05, w + 0.11, 0.23, 1.21)
    box(wall, 0, top + 0.34, -0.17, w, 0.64, 0.2)
    if (!far) {
      const inset = [3, 13, 7].includes(id % shops.length) ? -0.89 : 0
      local(0, 0, inset, 0, () => frontage(id, w, stock))
      home.rooftop(51 + id, top, w, n > 1)
      bar(steel, w / 2 - 0.17, H * 0.5, 0.28, 0.062, H, 0.066)
      sign(w / 2 - 0.2, 2.05, 0.337, 0.37, 0.22, '#133a83', 'white', number)
      if (bladeSign) {
        for (const y of [1.76, 2.24]) bar(steel, -w * 0.43, y, 0.7, 0.055, 0.055, 1.15)
        bar(steel, -w * 0.43, 1.95, 1.57, 0.13, 1.024, 0.92)
        for (const s of [-1, 1])
          sign(-w * 0.43 + s * 0.07, 1.95, 1.57, 0.88, 0.99, bg, fg, title, sub, (s * pi) / 2, 0, {
            kind: 'blade',
            number,
          })
      }
      if (stock && id % 2 === 0)
        for (let i = 0; i < 3; i++) {
          const offset = r(-0.13, 0.15)
          if (stock !== 13 && stock !== 8 && stock !== 18 && i < 1 + (id % 3))
            stool(-1.24 + i * 0.48, 1.1 + offset, i === 0 ? 0x305483 : 0xc42822)
        }
      if (id % 3 !== 0) plant(w * 0.409, 0, stock ? 0.47 : 0.81, r(0.8, 1.45) * (stock === 13 ? 0.63 : 1))
    }
  }
  let id = 0
  for (const s of [-1, 1])
    for (const dir of [-1, 1]) {
      let edge = s === 1 ? 2.15 : 3
      while (edge < 53) {
        let w = r(4.32, 6.13)
        if (s === 1 && edge < 23 && edge + w > 20) w = 23 - edge
        if (id % shops.length === 1 && edge < 30)
          pharmacies.push({
            x: dir * (edge + w / 2),
            z: streetZ + s * 5,
            name: 'Nhà thuốc An Khang',
            person: 'Dược sĩ',
          })
        local(dir * (edge + w / 2), 0.122, streetZ + s * r(7.48, 7.76), s === 1 ? pi : 0, () =>
          building(id++, w, edge > 34, undefined, s === 1 && dir === -1 && edge === 2.15),
        )
        edge += w
        if (s === 1 && edge === 23) edge = 29
      }
    }
  // Shop parking stays on the raised apron.
  for (const [i, x] of [-29, -22, -17.28, -16.4, -7.1, -3.48, 4.5, 10, 17, 18, 25.41, 32].entries()) {
    const side = i % 3 === 0 ? 1 : -1
    local(x, 0.128, streetZ + side * 6.49, side === 1 ? pi : 0, () => scooter(60 + i, 0, 0))
  }
  for (const [j, x] of [-33.32, -33.68, -16, -8, 3.1, 12, 21, 30.6].entries()) {
    const z = streetZ + (j % 2 ? 5.75 : -5.76)
    shadow(x, 0.123, z, 2.3, 2)
    rod(0x675340, [x, 0, z], [x + 0.13, 3.73, z], 0.155)
    for (let i = 0; i < 16; i++) {
      const a = r(0, 2 * pi),
        length = r(0.7, 2.15),
        X = x + length * Math.sin(a),
        Z = z - Math.sign(z - streetZ) * Math.abs(length * Math.cos(a)),
        Y = r(4.14, 5.87)
      rod(0x63503a, [x + 0.1, 3.21, z], [X, Y, Z], 0.046)
      for (let k = 0; k < 65; k++) {
        put(
          leaf,
          blade,
          pick([0x375420, 0x526921, 0x617d30, 0x324d18]),
          X + r(-0.65, 0.65),
          Y + r(-0.44, 0.44),
          Z + r(-0.6, 0.6),
          0.105,
          0.053,
          r(0.19, 0.34),
          r(-1, 1),
          r(0, 6.28),
          r(-1, 1),
        )
      }
    }
  }
  for (const s of [-1, 1]) {
    box(0xbeb5a2, s * 2.25, 2.5, -32.38, 0.26, 5, 2.8)
    rod(steel, [s * 2.05, 0, -34.6], [s * 2.05, 3.35, -34.6], 0.049)
  }
  sign(-2.05, 3.02, -34.54, 1.3, 0.58, '#124586', '#ffffff', 'ĐƯỜNG SỐ 8', 'P. 11 • GÒ VẤP')
  sign(2.05, 3, -34.66, 1.28, 0.58, '#124586', 'white', 'HẺM 47', 'ĐƯỜNG SỐ 8', pi)
  return { building, surface, edges, stripe }
}
