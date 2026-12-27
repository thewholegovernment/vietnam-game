import * as T from 'three'

// Reuse one folded ribbon across all the noodle trays. Y is the height
// above the tray, X and Z are scaled to the width and depth of the case.
const ribbon = new T.TubeGeometry(
  new T.CatmullRomCurve3(
    [
      [-0.88, 0, 0.35],
      [-0.3, 0.2, 0.68],
      [0.8, 0.05, 0.45],
      [0.91, 0.12, -0.2],
      [0.12, 0.4, -0.55],
      [-0.7, 0, -0.2],
      [-0.77, 0.25, 0.22],
      [0.1, 0.38, 0.35],
      [0.64, 0.18, 0],
    ].map((p) => new T.Vector3(...p)),
  ),
  23,
  0.049,
  5,
)
const food = new T.MeshStandardMaterial({ roughness: 0.76 })
const cut = new T.ExtrudeGeometry(
  new T.Shape(
    [
      [-0.36, 0],
      [-0.54, 0.24],
      [-0.4, 0.74],
      [-0.19, 1],
      [0.28, 0.94],
      [0.48, 0.57],
      [0.4, 0.06],
    ].map((p) => new T.Vector2(...p)),
  ),
  { depth: 1, bevelEnabled: false },
)

export function displayCase({ put, bar, rod, orb, steel }, name, x, front, width) {
  const z = front + 0.116
  const rice = name === 'CƠM TẤM',
    hu = name === 'HỦ TIẾU MÌ'
  const grilled = name === 'BÚN THỊT NƯỚNG'
  const herbs = (cx, y, w) => {
    for (let i = 0; i < 19; i++) {
      const a = i * 2.4
      const dx = Math.cos(a) * w * 0.28,
        dz = Math.sin(a) * 0.085
      const top = y + 0.084 + 0.037 * Math.cos(i * 4)
      rod(0x92b83c, [cx, y, z], [cx + dx, top, z + dz], 0.004)
      orb(
        [0x388730, 0x74b53d, 0x24672b][i % 3],
        cx + dx,
        top,
        z + dz,
        w * 0.145,
        0.054,
        0.008,
        0.5,
        -a,
        -0.58,
      )
    }
  }
  for (const y of [0.861, 1.226]) {
    steel(x, y, z, width * 0.91, 0.02, 0.31)
    steel(x, y + 0.013, z + 0.15, width * 0.91, 0.026, 0.01)
  }
  if (rice) {
    // Broken rice, fried eggs and sliced pork loaf.
    orb(0xfff6d6, x, 0.89, z, width * 0.41, 0.088, 0.135)
    for (let i = 0; i < 24; i++)
      orb(
        i % 3 ? 0xfffaed : 0xeadbbb,
        x + Math.sin(i * 7) * width * 0.29,
        0.96 - 0.026 * Math.sin(i) ** 2,
        z + 0.096 * Math.sin(i),
        0.012,
        0.009,
        0.007,
      )
    for (let i = 0; i < 3; i++) {
      const X = x + width * (i - 1) * 0.28
      orb(0xfff6ce, X, 1.254, z + 0.084, width * 0.135, 0.018, 0.06)
      orb(0xffa218, X, 1.276, z + 0.084, 0.026, 0.021, 0.026)
      bar(0xe8b14f, X, 1.283, z - 0.058, width * 0.23, 0.085, 0.108)
      bar(0x9a613c, X, 1.266, z - 0.002, width * 0.22, 0.051, 0.006)
    }
    return
  }
  // Layer loose folds in alternating directions, with a separate herb tray.
  for (let i = 0; i < 23; i++) {
    const side = i % 2 ? 1 : -1
    const tilt = Math.min(1, i / 6)
    put(
      ribbon,
      food,
      hu ? (i % 2 ? 0xf6c549 : 0xffedbf) : i % 3 ? 0xfff8dd : 0xe1d4ae,
      x + side * width * 0.197 + 0.009 * Math.cos(i * 3),
      0.88 + 0.006 * Math.floor(i / 2),
      z + 0.019 * Math.sin(i),
      width * (0.171 + 0.02 * Math.cos(i)),
      0.047,
      0.137,
      0.13 * tilt * Math.cos(i),
      i * 2.45,
      0.13 * tilt * Math.sin(i),
    )
  }
  steel(x + width * 0.21, 0.978, z, width * 0.4, 0.024, 0.263)
  herbs(x + width * 0.21, 0.99, width * 0.43)
  for (let i = 0; i < 3; i++) {
    const X = x + width * (0.08 + i * 0.119)
    rod(0x629128, [X, 1.019, z + 0.083], [X, 1.019, z + 0.115], 0.031)
    rod(0xe0e889, [X, 1.019, z + 0.115], [X, 1.019, z + 0.118], 0.026)
  }
  if (grilled) {
    for (let i = 0; i < 8; i++) {
      const X = x + ((i % 4) - 1.5) * width * 0.2
      const y = i < 4 ? 1.27 : 1.326
      rod(i < 4 ? 0xc7792c : 0xaa4222, [X, y, z - 0.103], [X, y, z + 0.11], 0.031)
      rod(i < 4 ? 0x805120 : 0xefbc78, [X, y, z + 0.11], [X, y, z + 0.114], 0.02)
    }
    return
  }
  if (name === 'BÚN BÒ') {
    // Cross-cut pork hocks with bone centres, crab cakes and lemongrass.
    for (let i = -1; i <= 1; i++) {
      const X = x + i * width * 0.253
      for (let j = 0; j < 2; j++) {
        const y = 1.265 + j * 0.063
        rod(0xb35a34, [X, y, z - 0.043], [X, y, z + 0.095], 0.057)
        rod(0xf0b48b, [X, y, z + 0.095], [X, y, z + 0.102], 0.047)
        rod(0xffebc9, [X, y, z + 0.102], [X, y, z + 0.108], 0.022)
      }
      orb(0xe58334, X, 1.264, z + 0.124, 0.047, 0.03, 0.029)
    }
    for (let i = 0; i < 6; i++)
      rod(
        i % 2 ? 0xa2ba45 : 0xdae089,
        [x - width * 0.4, 1.39, z + 0.02 * i],
        [x + width * 0.38, 1.396, z + 0.02 * i],
        0.009,
      )
    return
  }
  // Hooked brisket or lacquered roast pork above a row of cut slices.
  steel(x, 1.579, z - 0.065, width * 0.97, 0.014, 0.014)
  for (let i = 0; i < 3; i++) {
    const X = x + (i - 1) * width * 0.275
    const y = 1.325 + 0.019 * Math.sin(i * 4)
    rod(0x999996, [X, 1.58, z - 0.065], [X, 1.47, z - 0.065], 0.005)
    put(cut, food, hu ? 0x982d14 : i === 1 ? 0x763729 : 0xa54332, X, y, z - 0.104, width * 0.23, 0.188, 0.08)
    for (let j = 0; j < 3; j++)
      bar(
        hu ? 0xd87931 : 0xf2c5a3,
        X,
        y + 0.038 + j * 0.04,
        z - 0.021,
        width * 0.17,
        0.009,
        0.005,
        0,
        0,
        0.19 * Math.cos(i + j),
      )
  }
  for (let i = 0; i < 8; i++) {
    const X = x + (i - 3.5) * width * 0.096
    orb(hu ? 0xcc6141 : 0xad6950, X, 1.267, z + 0.071, width * 0.078, 0.013, 0.064, 0, 0, 0.55)
  }
}
