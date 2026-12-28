import { menus } from './tickets.mjs'
import { displayCase } from './ingredients.js'
import * as T from 'three'

// Metres from the tiled threshold. The clear central aisle leads to the service wall.
export function kitchen({
  bar,
  rod,
  box,
  put,
  sign,
  local,
  stool,
  shadow,
  detail,
  cube,
  chrome,
  glass,
  orb,
  tube,
  seat,
  tile,
}) {
  const white = 0xefe9d9,
    inox = 0xbac1be,
    dark = 0x353834,
    red = 0xad271b,
    green = 0x236656
  const bowl = new T.LatheGeometry(
    [
      [0, 0],
      [0.053, 0],
      [0.055, 0.014],
      [0.084, 0.037],
      [0.111, 0.085],
      [0.114, 0.093],
      [0.106, 0.093],
      [0.081, 0.046],
      [0, 0.018],
    ].map((p) => new T.Vector2(...p)),
    16,
  )
  const ring = new T.TorusGeometry(1, 0.028, 5, 22)
  const steel = (...args) => put(cube, chrome, inox, ...args)
  function dish(x, y, z, plate = false) {
    put(
      ring,
      chrome,
      0x245c81,
      x,
      y + (plate ? 0.031 : 0.09),
      z,
      plate ? 0.14 : 0.112,
      plate ? 0.14 : 0.112,
      0.085,
      Math.PI / 2,
    )
    put(bowl, chrome, white, x, y, z, plate ? 1.25 : 1, plate ? 0.34 : 1, plate ? 1.25 : 1)
  }
  function jar(x, y, z, c, h = 0.16) {
    rod(c, [x, y, z], [x, y + h, z], 0.039)
    rod(white, [x, y + 0.038, z], [x, y + 0.089, z], 0.04)
    rod(red, [x, y + h, z], [x, y + h + 0.024, z], 0.034)
  }
  function settings(x, y, z) {
    bar(red, x, y + 0.019, z, 0.364, 0.038, 0.157)
    for (let j = -1; j < 1; j++) jar(x + 0.1 * j, y + 0.038, z, j ? 0x622513 : 0xce4720)
    rod(inox, [x + 0.113, y + 0.028, z], [x + 0.113, y + 0.198, z], 0.055)
    for (let j = 0; j < 9; j++)
      rod(
        j % 2 ? 0xa97441 : 0x5c3420,
        [x + 0.113, y + 0.14, z],
        [
          x + 0.113 + 0.056 * Math.cos(7 * j),
          y + 0.316 + 0.023 * Math.sin(4 * j),
          z + 0.048 * Math.sin(7 * j),
        ],
        0.005,
      )
  }
  function table(x, z, w, d, h) {
    steel(x, h - 0.024, z, w, 0.048, d)
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        bar(inox, x + a * (w / 2 - 0.054), h / 2, z + b * (d / 2 - 0.054), 0.033, h, 0.033)
    shadow(x, 0.008, z, w + 0.49, d + 0.57)
  }
  const bottle = new T.LatheGeometry(
    [
      [0, 0],
      [0.032, 0],
      [0.039, 0.009],
      [0.039, 0.162],
      [0.037, 0.18],
      [0.021, 0.199],
      [0.018, 0.224],
      [0, 0.224],
    ].map((p) => new T.Vector2(...p)),
    10,
  )
  function fan(x, y, z) {
    rod(inox, [x, y, z + 0.028], [x, y, z + 0.09], 0.041)
    rod(dark, [x, y, z - 0.18], [x, y, z + 0.04], 0.048)
    put(ring, chrome, dark, x, y, z - 0.026, 0.222, 0.222, 0.18)
    for (let j = 0; j < 4; j++) {
      const a = (j * Math.PI) / 2
      const X = x + 0.221 * Math.sin(a),
        Y = y + 0.221 * Math.cos(a)
      rod(inox, [X, Y, z - 0.028], [X, Y, z + 0.073], 0.005)
    }
    for (const radius of [0.061, 0.116, 0.169, 0.207, 0.222])
      put(ring, chrome, inox, x, y, z + 0.071, radius, radius, radius)
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6
      rod(dark, [x, y, z + 0.076], [x + 0.22 * Math.cos(a), y + 0.22 * Math.sin(a), z + 0.076], 0.004)
      if (j % 4 === 0)
        orb(green, x + 0.116 * Math.cos(a), y + 0.116 * Math.sin(a), z, 0.108, 0.053, 0.017, 0, 0, a)
    }
  }
  return function dining(name, w, street, index, reserve) {
    const rice = name === 'CƠM TẤM',
      grill = rice || name === 'BÚN THỊT NƯỚNG',
      pho = name === 'PHỞ',
      hu = name === 'HỦ TIẾU MÌ'
    const depth = street ? 4.37 : 2.25,
      half = w / 2,
      side = index % 3 === 1 ? -1 : 1
    const color = rice ? 0xa6391b : hu ? 0x1c6659 : pho ? 0x175189 : grill ? 0x8b2720 : 0x974314
    const paper = rice ? '#ffdc77' : hu ? '#ffefd1' : '#f7f5df'
    const ink = pho ? '#154385' : hu ? '#245b4b' : '#a51b15'
    const items = menus[name]
    const z = -depth + 0.04
    tile(index % 2 ? 0xb9b5a4 : 0xb6bcad, 0, -0.015, -depth / 2, w - 0.11, 0.04, depth)
    box(index % 2 ? 0xdec9a4 : 0xd4e0d0, 0, 1.48, z, w - 0.12, 2.96, 0.07)
    for (const s of [-1, 1]) {
      tile(index % 2 ? 0xb1cfc2 : 0xddd7c5, s * (half - 0.072), 0.69, -depth / 2, 0.047, 1.38, depth - 0.05)
      bar(color, s * (half - 0.092), 1.4, -depth / 2, 0.028, 0.05, depth)
    }
    tile(0xccc9b9, 0, 0.7, z + 0.05, w - 0.14, 1.4, 0.035)
    bar(color, 0, 1.4, z + 0.08, w - 0.17, 0.06, 0.04)
    if (!street) {
      const x = -side * 0.072
      sign(x, 1.056, z + 0.088, 0.38, 0.48, '#fcedcf', '#a22718', index ? '18' : '23', 'THÁNG 5', 0, 0.017)
    }
    const menuX = -side * half * 0.43
    bar(color, menuX, 1.94, z + 0.075, 1.34, 0.939, 0.055)
    for (let k = 0; k < 4; k++)
      sign(
        menuX,
        2.27 - k * 0.222,
        z + 0.108,
        1.295,
        0.21,
        k ? paper : ink,
        k ? ink : paper,
        k ? items[k - 1] + '    ' + (k === 2 ? '55' : '40') + '.000' : name,
        '',
        0,
        0,
      )
    fan(side * (half - 0.47), 2.18, z + 0.189)
    put(cube, tube, white, 0, 2.56, z + 0.18, 1.08, 0.034, 0.04)
    bar(dark, 0, 2.58, z + 0.11, 1.17, 0.063, 0.126)
    // A bank of dining tables against one wall, perpendicular to the aisle.
    const tx = -side * (half - 0.646)
    for (let j = 0; j < (street ? 2 : 1); j++) {
      const Z = -1.12 - j * 1.91 + (index % 2 ? 0.074 : 0)
      table(tx, Z, 0.855, 0.624, 0.623)
      for (const s of [-1, 1]) {
        local(tx + s * 0.047, 0, Z + s * 0.569, s > 0 ? Math.PI : 0, () => {
          stool(0, 0, (index + j) % 3 === 0 ? 0x17549c : red)
          if (j === 0 && s === 1) reserve()
          if (s === -1 && j === 0 && index !== 0 && index !== 3 && index !== 8)
            seat([2, 5, 3, 6, 1, 4][index % 6], 'seated')
          if (s > 0 && j === 1 && index === 2) seat(4, 'seated')
        })
      }
      settings(tx - side * 0.229, 0.65, Z)
      detail(() => {
        for (const s of [-1, 1]) {
          if (j ? s < 0 : s > 0) continue
          const x = tx + side * 0.093,
            d = Z + s * 0.15
          dish(x, 0.623, d, rice)
          const y = rice ? 0.66 : 0.698
          orb(rice ? white : 0xa76834, x, y, d, 0.102, 0.024, 0.092)
          if (grill) {
            for (let m = -2; m <= 2; m++) {
              const X = x - 0.034 + m * 0.014
              rod(0x462314, [X, y + 0.032, d - 0.022], [X + 0.009, y + 0.032, d + 0.023], 0.0025)
            }
          } else {
            for (let m = 0; m < 3; m++)
              put(
                ring,
                chrome,
                0xffe1a9,
                x + 0.018 * m,
                y + 0.019,
                d - 0.027,
                0.036,
                0.029,
                0.055,
                Math.PI / 2,
                0.7 * m,
              )
          }
          orb(grill ? 0x89401e : 0x805039, x - 0.032, y + 0.02, d, 0.054, 0.013, 0.041)
          for (let k = 0; k < 6; k++)
            orb(
              k % 2 ? 0x599437 : 0x44873b,
              x + 0.032 + 0.027 * Math.cos(3 * k),
              y + 0.02,
              d + 0.048 * Math.sin(k),
              0.019,
              0.009,
              0.026,
            )
          for (const t of [-1, 1])
            rod(
              0x7d4620,
              [x + 0.13, y + 0.032, d + t * 0.007],
              [x - 0.083, y + 0.037, d - 0.047 + t * 0.008],
              0.004,
            )
        }
      })
    }
    const cx = side * (half * 0.5 + 0.121),
      W = half - 0.49
    local(cx, 0.005, -1.214, -side * 0.24, () => seat([3, 6, 5, 1, 4, 7, 2, 0, 6][index % 9], 'vendor'))
    shadow(cx, 0.009, -1.22, 0.85, 0.82)
    const front = street ? -0.392 : -0.507
    table(cx, front, W, 0.74, 0.808)
    bar(color, cx, 0.395, front, W - 0.052, 0.76, 0.69)
    sign(
      cx,
      0.504,
      front + 0.351,
      W - 0.09,
      0.38,
      paper,
      ink,
      name,
      rice ? 'SƯỜN • BÌ • CHẢ' : hu ? 'KHÔ • NƯỚC' : pho ? 'TÁI • NẠM • GẦU' : items[0],
      0,
      0,
    )
    const A = cx - side * W * 0.21,
      B = cx + side * W * 0.284
    if (hu) {
      for (const t of [-1, 1])
        bar(0x883415, cx + t * (W / 2 - 0.027), 1.327, front + 0.32, 0.049, 1.045, 0.052)
      bar(0x68251a, cx, 1.938, front + 0.312, W, 0.219, 0.065)
      sign(
        cx,
        1.938,
        front + 0.351,
        W - 0.042,
        0.197,
        '#762415',
        '#ffda6d',
        'HỦ TIẾU • MÌ • HOÀNH THÁNH',
        '',
        0,
        0,
      )
    }
    if (grill) {
      const span = W * 0.516
      bar(dark, A, 0.858, front, span, 0.103, 0.52)
      for (let k = 0; k < 11; k++) {
        const x = A + (k - 5) * span * 0.085
        bar(k % 3 ? 0x4e2d20 : 0xc35021, x, 0.917, front, 0.027, 0.017, 0.462)
        bar(inox, x, 0.93, front, 0.011, 0.013, 0.493)
      }
      for (let k = 0; k < 6; k++) {
        const x = A + ((k % 3) - 1) * span * 0.284,
          d = front + (k < 3 ? -0.122 : 0.112)
        orb(k % 2 ? 0xa95321 : 0x813719, x, 0.957, d, span * 0.121, 0.027, 0.089, 0, k * 0.76)
        for (let n = -1; n <= 1; n++) bar(0x542719, x + n * 0.032, 0.982, d, 0.009, 0.005, 0.121, 0, 0.19)
      }
      bar(0x7b837f, A, 2.07, front, span + 0.12, 0.16, 0.699)
      bar(inox, A, 2.63, front, 0.312, 1.19, 0.292)
    } else {
      const radius = Math.min(0.265, W * 0.215)
      rod(inox, [A, 0.81, front], [A, 1.067, front], radius)
      rod(white, [A, 1.067, front], [A, 1.082, front], radius + 0.009)
      rod(0x704122, [A, 1.082, front], [A, 1.086, front], radius - 0.014)
      // Scallion greens and slices of onion in the stock.
      for (let j = 0; j < 12; j++)
        bar(
          j % 3 ? 0x6e932a : white,
          A + radius * 0.51 * Math.sin(j * 5),
          1.089,
          front + radius * 0.57 * Math.cos(j * 3),
          0.041,
          0.005,
          0.009,
          0,
          j * 2.2,
        )
      for (let j = 0; j < 6; j++)
        orb(
          hu ? 0xd4af70 : pho ? 0x926754 : 0xbb6834,
          A + 0.132 * Math.sin(j * 4),
          1.088,
          front + 0.13 * Math.cos(j),
          0.033,
          0.024,
          0.032,
        )
      rod(inox, [A, 1.067, front], [A + 0.104, 1.451, front - 0.129], 0.011)
      for (const s of [-1, 1]) bar(dark, A + s * radius, 1.012, front, 0.102, 0.028, 0.097)
    }
    const span = W * 0.384
    for (const s of [-1, 1])
      for (const t of [-1, 1]) bar(inox, B + s * span * 0.49, 1.224, front + t * 0.291, 0.021, 0.824, 0.021)
    for (const y of [0.837, 1.202, 1.639]) steel(B, y, front, span, 0.025, 0.599)
    put(cube, glass, white, B, 1.23, front + 0.292, span, 0.799, 0.008)
    for (let j = 0; j < 5; j++) dish(B, 1.652 + j * 0.033, front)
    detail(() => displayCase({ put, bar, rod, orb, steel }, name, B, front, span))
    table(cx, z + 0.39, W, 0.54, 0.81)
    // The rinsing station and drying rack share the water line at the rear.
    const sink = cx - side * W * 0.205
    bar(0x606865, cx, 0.403, z + 0.38, W - 0.05, 0.752, 0.49)
    for (const s of [-1, 1]) {
      bar(0x99a09b, cx + s * W * 0.231, 0.427, z + 0.633, W * 0.451, 0.661, 0.027)
      bar(dark, cx + s * 0.065, 0.535, z + 0.655, 0.024, 0.146, 0.021)
    }
    bar(dark, sink, 0.818, z + 0.39, W * 0.435, 0.018, 0.367)
    for (const s of [-1, 1]) steel(sink, 0.835, z + 0.39 + s * 0.176, W * 0.432, 0.025, 0.023)
    rod(inox, [sink, 0.81, z + 0.172], [sink, 1.126, z + 0.172], 0.021)
    rod(inox, [sink, 1.126, z + 0.172], [sink, 1.126, z + 0.38], 0.019)
    rod(inox, [sink, 1.126, z + 0.38], [sink, 1.057, z + 0.38], 0.02)
    for (const s of [-1, 1]) bar(dark, cx + s * W * 0.42, 1.45, z + 0.107, 0.032, 0.89, 0.039)
    for (let k = 0; k < 2; k++) {
      const y = 1.285 + k * 0.423
      steel(cx, y, z + 0.208, W, 0.03, 0.323)
      for (let j = -2; j <= 2; j++) {
        const x = cx + j * W * 0.177
        if (j < 0 && k === 0) {
          for (let a = 0; a < 4 + (j % 2); a++) dish(x, y + 0.018 + a * 0.034, z + 0.238)
        } else {
          const h = 0.132 + 0.067 * ((index + j + k + 2) % 3)
          bar(
            [0x8a311f, 0xd6b763, 0x316e56, 0xc07f3a][(index + j + k + 2) % 4],
            x,
            y + h / 2 + 0.022,
            z + 0.216,
            0.172,
            h,
            0.152,
          )
          bar(white, x, y + h * 0.56, z + 0.296, 0.127, 0.058, 0.009)
          bar(red, x, y + h + 0.023, z + 0.216, 0.182, 0.034, 0.161)
        }
      }
    }
    for (let k = 0; k < 3; k++) jar(cx + side * (0.1 + k * 0.116), 0.81, z + 0.43, k ? 0x602d19 : 0xac2815)
    if (street && [2, 6, 7].includes(index)) {
      // Tall drink cabinets at the closed end of the aisle. Leave space to approach.
      const f = side * 0.014
      const tint = grill ? red : green
      bar(tint, f, 0.93, z + 0.363, 0.678, 1.846, 0.544)
      bar(dark, f, 0.86, z + 0.645, 0.615, 1.558, 0.027)
      sign(
        f,
        1.729,
        z + 0.648,
        0.598,
        0.174,
        grill ? '#b01916' : '#075446',
        'white',
        pho ? 'TRÀ ĐÁ' : 'NƯỚC NGỌT',
        '',
        0,
        0,
      )
      for (let k = 0; k < 5; k++) {
        const y = 0.153 + k * 0.298
        bar(white, f, y, z + 0.697, 0.587, 0.028, 0.101)
        for (let j = -2; j <= 2; j++) {
          const X = f + j * 0.107,
            c = [0x3d7c46, 0xa82a18, 0xe19824, 0x286692][(k + Math.floor((j + 2) / 3)) % 4]
          put(bottle, chrome, c, X, y + 0.016, z + 0.686, 1, 1, 1)
          bar(white, X, y + 0.116, z + 0.725, 0.067, 0.061, 0.007)
          rod(c, [X, y + 0.235, z + 0.686], [X, y + 0.25, z + 0.686], 0.021)
        }
      }
      put(cube, glass, white, f, 0.859, z + 0.754, 0.609, 1.512, 0.013)
      bar(inox, f + 0.254, 0.9, z + 0.791, 0.023, 0.417, 0.029)
      shadow(f, 0.008, z + 0.55, 1.04, 1.16)
    } else if (street) {
      // A low tea station with an insulated cooler instead of a display fridge.
      table(0, z + 0.377, 0.653, 0.473, 0.605)
      const tint = pho ? 0x296789 : 0xb92d21
      rod(tint, [0, 0.605, z + 0.39], [0, 1.033, z + 0.39], 0.199)
      for (const y of [0.628, 0.99]) rod(white, [0, y, z + 0.39], [0, y + 0.044, z + 0.39], 0.207)
      rod(tint, [0, 1.038, z + 0.39], [0, 1.087, z + 0.39], 0.064)
      rod(white, [0, 0.731, z + 0.56], [0, 0.731, z + 0.646], 0.022)
      bar(white, 0, 0.437, z + 0.39, 0.526, 0.032, 0.409)
      for (let i = -2; i <= 2; i++)
        rod(0xa9c9be, [i * 0.093, 0.453, z + 0.47], [i * 0.093, 0.56, z + 0.47], 0.036)
      sign(0, 1.52, z + 0.09, 0.492, 0.258, '#fff3cc', '#9c2211', 'TRÀ ĐÁ', '2.000đ')
    }
    if (street) {
      for (const s of [-1, 1]) {
        const u = s * (half - 0.12)
        local(u, 0, -1.88, (-s * Math.PI) / 2, () => {
          const title = rice ? 'CƠM TRƯA' : grill ? 'BÚN THỊT NƯỚNG' : pho ? 'PHỞ BÒ' : 'MÌ KHÔ'
          bar(color, 0, 1.898, 0, 0.866, 0.592, 0.042)
          sign(
            0,
            1.898,
            0.025,
            0.828,
            0.563,
            paper,
            ink,
            title,
            grill ? 'GIAO TẬN NƠI' : 'ĐẶC BIỆT 55.000',
            0,
            0,
          )
        })
      }
      bar(0x434c49, cx, 0.36, -2.579, W - 0.09, 0.637, 0.511)
      settings(cx + side * 0.207, 0.751, -2.765)
      table(cx, -2.579, W, 0.62, 0.764)
      if (pho) {
        for (const s of [-1, 1]) {
          const x = cx + s * 0.32
          rod(inox, [x, 0.768, -2.49], [x, 1.148, -2.49], 0.211)
          rod(white, [x, 1.149, -2.49], [x, 1.181, -2.49], 0.223)
          bar(dark, x, 1.206, -2.49, 0.13, 0.044, 0.043)
          for (const t of [-1, 1]) bar(dark, x + t * 0.216, 1.046, -2.49, 0.071, 0.038, 0.118)
        }
      } else if (grill) {
        const x = cx - side * 0.21
        rod(0x995833, [x, 0.767, -2.53], [x, 0.84, -2.53], 0.234)
        bar(inox, x, 0.908, -2.49, 0.196, 0.124, 0.009, 0, 0.14, -0.13)
        bar(dark, x + 0.156, 0.958, -2.515, 0.152, 0.034, 0.026, 0, 0.14, 0.19)
        const tray = cx + side * 0.278
        bar(inox, tray, 0.794, -2.46, 0.408, 0.067, 0.302)
        for (let k = 0; k < 9; k++)
          orb(
            k % 2 ? 0xad5328 : 0x77371e,
            tray + ((k % 3) - 1) * 0.103,
            0.84 + Math.floor(k / 3) * 0.019,
            -2.53 + Math.floor(k / 3) * 0.076,
            0.08,
            0.025,
            0.062,
            0,
            k * 0.21,
          )
      } else {
        for (let j = -1; j <= 1; j++) {
          const x = cx + j * W * 0.272
          dish(x, 0.766, -2.55)
          orb(j === 1 ? 0x5d923d : 0xdecb87, x, 0.851, -2.55, 0.098, 0.054, 0.092)
        }
      }
    }
  }
}
