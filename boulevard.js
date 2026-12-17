import * as T from 'three'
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
  local(0, 0, streetZ, 0, () => {
    put(plane, surface, 0xffffff, 0, 0.006, 0, 110, 10.6, 1, -pi / 2)
    for (let x = -51; x < 52; x += 5.5) if (Math.abs(x - 6) > 2) stripe(x, 0, 2.85, 0.105, 0xe8b04e)
    for (let j = -6; j <= 6; j++) stripe(6, j * 0.73, 2.7, 0.36)
    for (const s of [-1, 1]) {
      stripe(6 + 2.36 * s, 2.55 * s, 0.22, 4.68)
      for (let x = -52; x < 53; x += 2) {
        if (s === 1 && (Math.abs(x) < 3 || Math.abs(Math.abs(x) - 26) < 3)) continue
        box(0xaaa79e, x, 0.057, 6.56 * s, 1.994, 0.13, 2.75)
        box(0x8f9189, x, 0.063, 5.25 * s, 1.99, 0.145, 0.18)
        stripe(x, 5.04 * s, 2, 0.22, 0x484846)
        stripe(x, 4.81 * s, 2, 0.083)
        if (x % 8 === 0) {
          stripe(x, 5.01 * s, 0.7, 0.29, ink, 0.016)
          for (let j = -5; j <= 5; j++) bar(steel, x + j * 0.06, 0.025, 5.01 * s, 0.023, 0.016, 0.26)
        }
      }
      for (let j = -3; j <= 3; j++) {
        const x = j * 13 + (s < 0 ? 1 : -4)
        rod(0x96938a, [x, 0, s * 5.6], [x + 0.09, 8.7, s * 5.6], 0.127)
        for (const y of [4.9, 5.6, 8.15]) bar(steel, x, y, s * 5.6, 0.09, 0.08, 1.26)
        for (let k = 0; k < 10; k++) {
          const y = k < 3 ? 8.2 : 4.93 + (k % 4) * 0.155,
            z = s * (5.45 + (k % 3) * 0.26)
          cable([x, y, z], [x + 13, y, z], r(0.28, 0.83), k % 4 === 0 ? 0.022 : 0.01)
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
      local(35 * s, 0, 0, (-s * pi) / 2, () => {
        for (let k = -2; k <= 2; k++) {
          const x = 2.06 * k
          for (const dx of [-0.7, 0.7]) {
            bar(steel, x + dx, 0.43, 0, 0.055, 0.86, 0.055)
            bar(steel, x + dx, 0.055, 0, 0.08, 0.11, 0.72)
          }
          bar(cream, x, 0.7, 0, 2, 0.31, 0.07)
          for (let i = -2; i <= 2; i++)
            bar(0xc03922, x + i * 0.39, 0.7, 0.039, 0.17, 0.32, 0.015, 0, 0, -0.45)
        }
        sign(0, 1.35, 0.061, 1.9, 0.7, '#efaf38', '#281f11', 'ĐƯỜNG ĐANG THI CÔNG', 'XIN ĐI LỐI KHÁC')
        rod(steel, [0, 0.6, 0], [0, 1.66, 0], 0.036)
      })
    for (let i = 0; i < 6; i++)
      cable([-4, 5.1 + i * 0.12, 5.6], [1, 5.2 + i * 0.12, -5.6], 0.46 + i * 0.023, 0.012)
  })
  function building(id, w, far) {
    const [title, sub, bg, fg, stock] = shops[id % shops.length]
    const H = r(3.85, 4.25),
      n = pick([1, 2, 2, 3, 4]),
      floor = r(2.98, 3.43)
    const wall = pick([0xe0d7bf, 0xe3e1d7, 0xe7b99a, 0xacc3bd, 0xc1c9d0, 0xded097])
    const trim = pick([cream, 0x706962, 0x667b7c, 0xd5d6c8])
    const rail = pick([ink, 0x556362, cream]),
      depth = r(0.56, 1.12)
    box(wall, 0, H * 0.5, -3.72, w, H, 2.48)
    box(wall, 0, H + (n * floor) / 2, -2.45, w, n * floor, 4.9)
    for (const s of [-1, 1]) box(trim, s * (w / 2 - 0.11), H * 0.5, -1.13, 0.22, H, 2.7)
    box(wall, 0, H - 0.56, -1, w, 1.12, 2.48)
    shadow(0, 0, 1.08, w * 1.3, 3.4)
    if (stock && !far) bay(w - 0.46, H, stock, title.split('  ')[0])
    else {
      box(0x383630, 0, 1.42, -1.12, w - 0.25, 2.84, 2.17)
      if (id % 3 === 0) {
        for (let j = 0; j < 34; j++) bar(0x747c76, 0, 0.07 + j * 0.083, 0.013, w - 0.41, 0.082, 0.065, 0.15)
      } else {
        put(cube, glass, 0x7ba1a3, 0, 1.4, 0.023, w - 0.39, 2.8, 0.023)
        for (let k = -2; k <= 2; k++) bar(steel, (k * (w - 0.4)) / 4, 1.42, 0.073, 0.057, 2.83, 0.06)
        for (let k = 0; k < 3; k++) bar(cream, 0, 0.1 + 1.32 * k, 0.07, w - 0.42, 0.047, 0.05)
        if (!far) sign(-w * 0.258, 1.72, 0.111, w * 0.32, 0.53, bg, fg, sub.split(' •')[0])
      }
    }
    const number = String(
      id < 20 ? 101 + 2 * (id < 10 ? -1 - id : id - 10) : 100 + 2 * (id < 30 ? id - 30 : 39 - id),
    )
    const height = [1.19, 1.36, 0.96, 1.12, 1.27][id % 5]
    const center = H - height / 2 - 0.045
    bar(steel, 0, center, 0.3, w, height + 0.04, 0.24)
    sign(0, center, 0.431, w - 0.04, height, bg, fg, title, sub, 0, 0, { number })
    if (id % 4 !== 1) {
      const cloth = pick([0x8a3927, 0x1d5852, 0x213855, 0xa07b48])
      for (let k = 0; k < 16; k++) {
        const x = w * ((k + 0.5) / 16 - 0.5),
          c = k % 2 && id % 3 ? 0xe6dcbe : cloth
        bar(c, x, 2.715, 1, w / 16 + 0.003, 0.038, 1.86, 0.19)
        bar(c, x, 2.45, 1.91, w / 16, 0.205, 0.035)
      }
      for (const s of [-1, 1])
        rod(steel, [s * (w / 2 - 0.14), 1.97, 0.22], [s * (w / 2 - 0.14), 2.5, 1.87], 0.019)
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
      home.rooftop(51 + id, top, w, n > 1)
      bar(steel, w / 2 - 0.17, H * 0.5, 0.28, 0.062, H, 0.066)
      sign(w / 2 - 0.2, 2.05, 0.337, 0.37, 0.22, '#133a83', 'white', number)
      if (id % 3 === 1 || id === 0 || id === 30) {
        for (const y of [1.68, 2.53]) bar(steel, -w * 0.43, y, 0.7, 0.055, 0.055, 1.15)
        bar(steel, -w * 0.43, 2.21, 1.57, 0.13, 1.58, 0.92)
        for (const s of [-1, 1])
          sign(-w * 0.43 + s * 0.07, 2.21, 1.57, 0.88, 1.53, bg, fg, title, sub, (s * pi) / 2, 0, {
            kind: 'blade',
            number,
          })
      }
      if (stock && id % 2 === 0)
        for (let i = 0; i < 3; i++)
          stool(-1.24 + i * 0.48, 1.1 + r(-0.13, 0.15), i === 0 ? 0x305483 : 0xc42822)
      if (id % 3 !== 0) plant(w * 0.39, 0, 0.91, r(0.8, 1.45))
    }
  }
  let id = 0
  for (const s of [-1, 1])
    for (const dir of [-1, 1]) {
      let edge = s === 1 ? 2.15 : 3
      while (edge < 53) {
        let w = r(4.32, 6.13)
        if (s === 1 && edge < 23 && edge + w > 20) w = 23 - edge
        local(dir * (edge + w / 2), 0.122, streetZ + s * r(7.48, 7.76), s === 1 ? pi : 0, () =>
          building(id++, w, edge > 34),
        )
        edge += w
        if (s === 1 && edge === 23) edge = 29
      }
    }
  // Opposite facades at the junctions beyond the construction barriers.
  for (const side of [-1, 1])
    for (let k = -1; k <= 1; k++)
      local(side * 54, 0, streetZ + k * 5.1, (-side * pi) / 2, () => building(id++, 5.1, true))
  // Shop parking stays on the raised apron.
  for (const [i, x] of [-29, -22, -16, -14.9, -7.1, -5.9, 4.5, 10, 17, 18, 26, 32].entries()) {
    const side = i % 3 === 0 ? 1 : -1
    local(x, 0.128, streetZ + side * 6.49, side === 1 ? pi : 0, () => scooter(60 + i, 0, 0))
  }
  for (const [j, x] of [-32, -30, -16, -8, 3.1, 12, 21, 29].entries()) {
    const z = streetZ + (j % 2 ? 5.75 : -5.76)
    shadow(x, 0.123, z, 2.3, 2)
    rod(0x675340, [x, 0, z], [x + 0.13, 3.23, z], 0.155)
    for (let i = 0; i < 16; i++) {
      const a = r(0, 2 * pi),
        length = r(0.7, 2.15),
        X = x + length * Math.sin(a),
        Z = z + length * Math.cos(a),
        Y = r(3.35, 5.41)
      rod(0x63503a, [x + 0.1, 2.33, z], [X, Y, Z], 0.046)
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
}
