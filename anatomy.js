import * as T from 'three'
const V = T.Vector3
// Sweep a cross section in a parallel-transport frame. Stations 0,1,2
// correspond to proximal joint, hinge and distal joint. Radius in mm.
export function loft(tool, color, start, hinge, end, profile, n = 10, cloth = false, side = 1) {
  const upper = hinge.clone().sub(start).normalize(),
    lower = end.clone().sub(hinge).normalize()
  const lateral = new V(1, 0, 0)
  if (Math.abs(upper.x) > 0.85) lateral.set(0, 0, 1)
  const frames = profile.map(([u, w, d = w, offset = 0]) => {
    const centre = u <= 1 ? start.clone().lerp(hinge, u) : hinge.clone().lerp(end, u - 1)
    const axis = upper
      .clone()
      .lerp(lower, T.MathUtils.smoothstep(u, 0.72, 1.28))
      .normalize()
    lateral.addScaledVector(axis, -axis.dot(lateral)).normalize()
    // x cross axis points towards the local section's +Z direction.
    const depth = new V().crossVectors(lateral, axis)
    return [
      centre.addScaledVector(depth, offset * 0.001),
      lateral.clone().multiplyScalar(w * 0.001),
      depth.multiplyScalar(d * 0.001),
    ]
  })
  const m = tool.rings(
    color,
    profile,
    n,
    (v, a, j) => {
      const [c, x, z] = frames[j],
        u = profile[j][0]
      const crease = cloth
        ? (0.021 + 0.061 * Math.exp(-((u - 1) ** 2) / 0.055)) * Math.cos(4 * a + u * 19 + side)
        : 0
      const shape = (q) => Math.sign(q) * Math.abs(q) ** (cloth ? 0.85 : 0.94)
      v.copy(c)
        .addScaledVector(x, shape(Math.sin(a)) * (1 + crease))
        .addScaledVector(z, shape(Math.cos(a)) * (1 + crease))
    },
    cloth ? 0.84 : 0.65,
  )
  m.geometry.userData.station = profile.flatMap(([t]) => Array(n).fill(t))
  return m
}
const leg = [
  [-0.12, 54, 62],
  [0, 83, 102],
  [0.16, 87, 103],
  [0.37, 82, 91],
  [0.65, 70, 78],
  [0.83, 66, 70],
  [0.92, 64, 64],
  [1, 62, 68, -4],
  [1.08, 59, 61],
  [1.19, 62, 67, 5],
  [1.34, 61, 69, 8],
  [1.56, 53, 57, 6],
  [1.81, 49, 49],
  [1.88, 53, 52],
  [1.93, 49, 50],
  [2, 50, 50],
  [2.01, 34, 34],
]
const arm = [
  [-0.23, 9],
  [-0.18, 41],
  [-0.08, 62],
  [0.08, 70, 65],
  [0.27, 65, 60],
  [0.52, 56, 54],
  [0.78, 50, 47],
  [0.93, 48, 46],
  [1, 45, 46, 3],
  [1.08, 46, 45],
  [1.22, 48, 44],
  [1.46, 43, 39],
  [1.7, 37, 33],
  [1.83, 39, 35],
  [1.88, 34, 32],
  [1.99, 34, 31],
  [2, 23, 21],
]
export function dressLimb(tool, base, skin, start, hinge, end, isLeg, short, low, side, fit = 1) {
  const profile = (isLeg ? leg : arm).filter((row, j) => !low || j % 2 === 0 || row[0] === 1)
  if (fit !== 1)
    for (let j = 0; j < profile.length; j++) {
      const [t, w, d = w, z] = profile[j]
      const ease = 1 + (fit - 1) * (isLeg ? Math.min(1, 0.32 + 0.6 * t) : 0.92)
      profile[j] = [t, w * ease, d * ease, z]
    }
  const n = low ? 6 : 10
  if (!short) return loft(tool, base, start, hinge, end, profile, n, true, side)
  const cut = isLeg ? 0.74 : 0.59
  loft(
    tool,
    base,
    start,
    hinge,
    end,
    [
      ...profile.filter((r) => r[0] < cut - 0.06),
      [cut - 0.045, (isLeg ? 84 : 65) * fit],
      [cut, (isLeg ? 85 : 63) * fit],
      [cut, isLeg ? 56 : 44],
    ],
    n,
    true,
    side,
  )
  loft(
    tool,
    skin,
    start,
    hinge,
    end,
    isLeg
      ? [
          [0.58, 61],
          [0.87, 51],
          [1, 49, 54, -4],
          [1.1, 45],
          [1.33, 52, 58, 8],
          [1.47, 50, 53, 7],
          [1.74, 35, 39],
          [1.94, 29, 35],
          [2.06, 30, 37],
        ]
      : [
          [0.45, 49],
          [0.78, 43],
          [1, 36, 38],
          [1.16, 41, 40],
          [1.31, 41, 39],
          [1.68, 31, 30],
          [1.93, 26, 22],
          [2.08, 25, 21],
        ],
    n,
    false,
    side,
  )
}
export function handMesh(tool, skin, s, low, grip = false) {
  // Palm along +Z. The thumb opposes the finger arc around a grip.
  const p = (x, y, z) => new V(x * s, y, z).multiplyScalar(0.001)
  loft(
    tool,
    skin,
    p(0, 0, -53),
    p(0, 0, -6),
    p(0, -2, 37),
    [
      [-0.25, 24, 20],
      [0, 27, 19],
      [0.7, 38, 19],
      [1.4, 40, 17],
      [1.85, 38, 15],
      [2.2, 30, 8],
      [2.26, 1],
    ],
    low ? 6 : 10,
  )
  for (let j = 0; j < (low ? 1 : 4); j++) {
    const x = low ? 0 : (j - 1.5) * 17.6,
      len = low ? 63 : [72, 77, 69, 56][j],
      r = low ? 34 : 9 - j * 0.32
    loft(
      tool,
      skin,
      p(x, 0, 26),
      p(x * 1.04, -(grip ? 18 : 9), 27 + 0.52 * len),
      p(x * 0.97, grip ? -51 : -22 - j * 2, grip ? 37 : 23 + len),
      [
        [0, r, 12],
        [0.55, r, 10],
        [1, r, 10],
        [1.66, r * 0.84, 8],
        [1.94, r * 0.72, 7],
        [2.05, 0.6],
      ],
      low ? 5 : 6,
    )
  }
  loft(
    tool,
    skin,
    p(-19, -4, -26),
    p(-38, -17, 1),
    p(-40, grip ? -39 : -25, 33),
    [
      [0, 14],
      [0.51, 17],
      [1, 13],
      [1.72, 11],
      [1.94, 9],
      [2.08, 1],
    ],
    7,
  )
}
export function footwear(tool, skin, s, style, low) {
  const point = (x, y, z) => new V(x * s, y, z).multiplyScalar(0.001)
  const closed = style === 3 || style === 4
  const sole = style === 3 ? 0xceccc1 : 0x282628
  const strap = style === 1 ? 0x23465b : style === 3 ? 0x414b58 : 0x42352f
  const outline = [
    [-63, 24],
    [-47, 41],
    [0, 43],
    [43, 42],
    [99, 54],
    [145, 52],
    [176, 38],
    [187, 0.2],
  ]
  function last(color, bottom, heights) {
    tool.rings(color, outline, low ? 7 : 10, (v, a, j) => {
      const [z, r] = outline[j],
        c = Math.cos(a)
      v.set(
        0.001 * (r * Math.sin(a) - s * Math.max(0, z - 108) * 0.16),
        0.001 * (bottom + (heights[j] - bottom) * (0.5 - 0.5 * Math.sign(c) * Math.abs(c) ** 0.52)),
        z * 0.001,
      )
    }) // rings run along +Z, section depth points down
  }
  if (style !== -1) last(sole, style === 5 ? -88 : -76, [-50, -54, -55, -54, -55, -55, -50, -47])
  last(
    closed ? strap : skin,
    style === -1 ? -76 : -59,
    closed ? [12, 28, 34, 25, -3, -13, -22, -40] : [-13, 6, 21, 0, -20, -27, -45, -50],
  )
  if (!closed && !low)
    for (let j = 0; j < 5; j++) {
      const x = -40 + 18 * j
      loft(
        tool,
        skin,
        point(x, -40, 132),
        point(x, -40, 154),
        point(x - 3, -43, 180 - 4 * j),
        [
          [0, 9],
          [1, 10 - j * 0.7],
          [1.8, 9 - j * 0.65],
          [2, 1],
        ],
        6,
      )
    }
  if (!low && style !== -1) {
    if (!style)
      for (const k of [-1, 1])
        tool.cord(
          strap,
          0.007,
          point(48 * k, -49, 62).toArray(),
          point(30 * k, -11, 87).toArray(),
          point(-22, -25, 139).toArray(),
        )
    else
      for (let j = 0; j < (closed ? 4 : style === 2 ? 2 : 1); j++) {
        const z = closed ? 48 + 12 * j : 80 + 30 * j
        tool.cord(
          closed ? 0xc1bbb1 : strap,
          closed ? 0.003 : style === 1 ? 0.024 : 0.012,
          [-0.044, -0.035, z * 0.001],
          [0, closed ? 0.026 - j * 0.007 : -0.004, z * 0.001],
          [0.044, -0.036, z * 0.001],
        )
      }
  }
}

// The ankle travels forward during positive cosine. Flatten the support
// stroke toward constant speed and land with zero vertical velocity.
export function footTravel(sine) {
  return sine * (0.83 + 0.17 * sine * sine)
}
export function footLift(cosine) {
  return Math.max(0, cosine) ** 2
}

// Four two-link chains. Bind frames are shared by both mesh resolutions.
// Include longitudinal stretch only, so an extended reach preserves girth.
export function skeleton() {
  const palette = Array.from({ length: 12 }, () => new T.Matrix4())
  const x = new V(),
    y = new V(),
    z = new V(),
    a = new V(),
    b = new V(),
    c = new V(),
    dir = new V(),
    shift = new V()
  const q = new T.Quaternion(),
    rot = new T.Matrix4()
  function bone(i, p, r, start, end) {
    x.subVectors(r, p)
    y.subVectors(end, start)
    const length = y.length() / x.length()
    x.normalize()
    y.normalize()
    q.setFromUnitVectors(x, y)
    const m = palette[i],
      k = length - 1
    m.set(
      1 + k * x.x * x.x,
      k * x.x * x.y,
      k * x.x * x.z,
      0,
      k * x.y * x.x,
      1 + k * x.y * x.y,
      k * x.y * x.z,
      0,
      k * x.z * x.x,
      k * x.z * x.y,
      1 + k * x.z * x.z,
      0,
      0,
      0,
      0,
      1,
    )
    m.premultiply(rot.makeRotationFromQuaternion(q))
    m.setPosition(shift.copy(p).applyMatrix4(m).negate().add(start))
  }
  function solve(i, p, h, f, span) {
    dir.subVectors(c, a)
    const len = dir.length()
    dir.normalize()
    b.addScaledVector(dir, -b.dot(dir))
      .setLength(Math.sqrt(Math.max(0.0003, span * span - len * len * 0.25)))
      .add(a)
      .addScaledVector(dir, len * 0.5)
    bone(i, p, h, a, b)
    bone(i + 1, h, f, b, c)
    palette[i + 2].makeTranslation(z.subVectors(c, f))
  }
  function pose(bind, L, R, phase, pace, sit, ride, lean, swing) {
    for (let j = 0; j < 2; j++) {
      const side = j * 2 - 1,
        [shoulder, elbow, wrist, hip, knee, ankle] = bind[j]
      const drop = 0.445 * sit + 0.04 * ride
      a.copy(shoulder)
      a.y -= drop
      a.z += lean * 0.88 - side * 0.018 * pace * Math.sin(phase)
      b.set(0.3 * side, -1, -0.45)
      c.copy(j ? R : L)
      c.z -= 0.034
      solve(j * 6, shoulder, elbow, wrist, 0.276)
      a.copy(hip)
      a.y -= drop
      b.set(0.16 * side, 0.03, 1)
      c.copy(ankle)
      c.x += side * 0.07 * ride + (j ? swing * 0.34 : 0)
      c.z += pace * (0.26 * footTravel(Math.sin(phase)) * side - 0.082 * side) + (sit + ride) * (0.35 - 0.082 * side)
      c.y += pace * 0.095 * footLift(Math.cos(phase) * side) + ride * 0.17 + (j ? swing * 0.76 : 0)
      solve(j * 6 + 3, hip, knee, ankle, 0.402)
    }
  }
  return { palette, pose }
}
