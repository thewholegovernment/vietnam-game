import * as T from 'three'

// Cross sections from heel to toe. The medial edge is straighter than the outside.
const sections = [
  [0, 0.06, 0.26],
  [0.024, 0.5, 0.33],
  [0.08, 0.71, 0.34],
  [0.18, 0.76, 0.35],
  [0.28, 0.74, 0.36],
  [0.38, 0.72, 0.338],
  [0.47, 0.76, 0.291],
  [0.55, 0.85, 0.231],
  [0.66, 0.96, 0.18],
  [0.74, 1, 0.165],
  [0.84, 0.94, 0.155],
  [0.91, 0.79, 0.147],
  [0.962, 0.53, 0.127],
  [0.993, 0.24, 0.094],
  [1, 0.035, 0.08],
]
export function shoe(id, side, p, toe, ground, scale, foot, mat, line) {
  const runner = id === 0 || id === 5
  const flat = id === 1 || id === 3
  const length = (toe.z - p.z) * 1.29
  const width = length * (flat ? 0.179 : 0.191)
  const heel = p.z - 0.235 * length
  const upper = mat([0x263034, 0x622d29, 0x463125, 0x261e22, 0x192935, 0xe1ded4][id])
  const outsole = mat(runner ? 0xc8c4b7 : 0x231e1b),
    trim = mat(runner ? (id === 5 ? 0x213e5a : 0x849696) : 0x94705a)
  const bottom = ground - 0.01 / scale
  const layers = runner ? 0.076 : 0.047
  const at = (s, x, h) => [
    p.x + side * (x * width - 0.011 * length * s),
    bottom + h * length,
    heel + s * length,
  ]
  function loft(material, shape) {
    const points = [],
      faces = [],
      n = 24
    sections.forEach(([t, w, h], j) => {
      for (let k = 0; k < n; k++) {
        const a = (2 * Math.PI * k) / n,
          u = Math.cos(a),
          v = Math.sin(a)
        points.push(...shape(t, w, h, u, v))
        if (j) {
          const b = j * n + k,
            c = j * n + ((k + 1) % n)
          faces.push(b - n, c - n, b, b, c - n, c)
        }
      }
    })
    for (const start of [0, points.length / 3 - n])
      for (let k = 2; k < n; k++) faces.push(start, start + k - 1, start + k)
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    geo.setIndex(faces)
    geo.computeVertexNormals()
    material.side = T.DoubleSide
    foot.add(new T.Mesh(geo, material))
  }
  const curve = (t) => 0.023 * Math.max(0, (t - 0.78) / 0.22) ** 2
  const signed = (x, k) => Math.sign(x) * Math.abs(x) ** k
  loft(outsole, (t, w, h, u, v) =>
    at(t, w * signed(u, 0.49), curve(t) + layers * (0.54 + 0.54 * signed(v, 0.41))),
  )
  loft(upper, (t, w, h, u, v) => {
    const rise = (h - (runner ? 0 : 0.039)) * (flat ? 0.87 : 1)
    return at(
      t,
      w * signed(u, 0.78) * (0.95 - 0.09 * v),
      curve(t) + layers * 0.78 + (0.5 + 0.5 * signed(v, 0.71)) * Math.max(0.02, rise - layers),
    )
  })
  for (const sign of [-1, 1]) {
    line(
      foot,
      outsole,
      sections.map(([t, w]) => at(t, sign * w * 0.955, curve(t) + layers)),
      0.0014,
    )
  }
  if (runner) {
    for (let k = 5; k < 9; k++) {
      const [t, w, h] = sections[k]
      line(
        foot,
        id === 5 ? outsole : trim,
        [at(t, -0.39 * w, h - 0.018), at(t, 0.02, h), at(t, 0.39 * w, h - 0.018)],
        0.00165,
      )
    }
    for (const j of [-1, 1])
      line(
        foot,
        trim,
        [at(0.21, j * 0.68, 0.19), at(0.43, j * 0.68, 0.115), at(0.62, j * 0.84, 0.118)],
        0.003,
      )
  } else {
    line(
      foot,
      trim,
      [
        at(0.53, -0.62, 0.155),
        at(0.68, -0.68, 0.119),
        at(0.85, -0.53, 0.104),
        at(0.912, 0, 0.1),
        at(0.85, 0.53, 0.104),
        at(0.68, 0.68, 0.119),
        at(0.53, 0.62, 0.155),
      ],
      0.0011,
    )
  }
}
