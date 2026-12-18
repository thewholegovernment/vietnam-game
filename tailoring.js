import * as T from 'three'

const V = T.Vector3,
  pi = Math.PI,
  hair = 0x211d1b,
  ivory = 0xe9e6d9
// Section profiles follow the bone between their end points. Rings share
// vertices around the circumference so normals stay continuous at the seam.
function tools(parent) {
  function add(color, geometry, roughness = 0.78) {
    const m = new T.Mesh(geometry, new T.MeshStandardMaterial({ color, roughness }))
    parent.add(m)
    return m
  }
  function oval(color, x, y, z, w, h, d, rough = 0.76) {
    const m = add(color, new T.SphereGeometry(1, 8, 6), rough)
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    return m
  }
  function rings(color, rows, n = 14, shape, rough = 0.8) {
    const pos = [],
      idx = []
    rows.forEach(([y, w, d = w, z = 0], j) => {
      for (let k = 0; k < n; k++) {
        const a = (2 * pi * k) / n,
          i = j * n + k,
          l = j * n + ((k + 1) % n)
        const v = new V(w * Math.sin(a), y, z + d * Math.cos(a))
        if (shape) shape(v, a, j)
        pos.push(v.x, v.y, v.z)
        if (j) idx.push(i - n, l - n, i, i, l - n, l)
      }
    })
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    return add(color, g, rough)
  }
  function sleeve(c, a, b, profile, n = 9) {
    const dir = b.clone().sub(a),
      len = dir.length()
    const m = rings(
      c,
      profile.map(([t, r]) => [t * len, r]),
      n,
      (v, u, j) => {
        const wrinkle = Math.sin(3 * u + j * 0.8) * 0.031
        v.x *= 1 + wrinkle
        v.z *= 1 + wrinkle
        if (j > 1 && j < profile.length - 2) v.y += 0.09 * v.x
      },
    )
    m.position.copy(a)
    m.quaternion.setFromUnitVectors(new V(0, 1, 0), dir.normalize())
    return m
  }
  function cord(c, r, ...points) {
    add(
      c,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map((p) => new V(...p))),
        points.length * 2,
        r,
        5,
        false,
      ),
    )
  }
  return { oval, rings, sleeve, cord }
}
function portrait(parent, id, skin, helmet, mask, long) {
  const { oval, rings, cord } = tools(parent)
  const tone = new T.Color(skin)
  const brown = tone.clone().multiplyScalar(0.48)
  const width = 0.965 + 0.047 * Math.sin(id * 8)
  const head = rings(
    skin,
    [
      [-0.112, 0.014, 0.023, 0.047],
      [-0.104, 0.036, 0.043, 0.032],
      [-0.085, 0.057, 0.062, 0.021],
      [-0.062, 0.068, 0.078, 0.009],
      [-0.044, 0.073, 0.09, 0.001],
      [-0.025, 0.079, 0.095, -0.004],
      [-0.012, 0.081, 0.092, -0.005],
      [0.004, 0.08, 0.091, -0.006],
      [0.018, 0.081, 0.097, -0.007],
      [0.048, 0.083, 0.098, -0.008],
      [0.077, 0.078, 0.091, -0.012],
      [0.103, 0.058, 0.072, -0.016],
      [0.119, 0.023, 0.032, -0.015],
      [0.12, 0.001, 0.001],
    ],
    32,
    (v, a) => {
      const x = Math.abs(v.x)
      if (Math.cos(a) > 0) {
        v.z +=
          0.01 * Math.exp(-(((x - 0.039) / 0.026) ** 2)) -
          0.007 * Math.exp(-(((v.y - 0.002) / 0.012) ** 2)) * Math.exp(-(((x - 0.033) / 0.021) ** 2))
      }
      v.x *= width
    },
  )
  head.material.roughness = 0.63
  // Sample the exact triangulated cheek and brow surfaces in head space.
  const ray = new T.Raycaster(new V(), new V(0, 0, -1))
  function face(x, y, lift = 0) {
    ray.ray.origin.set(x, y, 0.2)
    return [x, y, ray.intersectObject(head, false)[0].point.z + lift]
  }
  head.geometry.userData.tint = (i) => {
    const pos = head.geometry.attributes.position
    const x = Math.abs(pos.getX(i)),
      y = pos.getY(i)
    const socket = Math.exp(-(((x - 0.034) / 0.024) ** 2 + ((y - 0.004) / 0.016) ** 2))
    return 0.98 - 0.32 * socket - 0.15 * Math.max(0, -y / 0.112)
  }

  // Bridge, tip, nostrils and lips
  rings(
    skin,
    [
      [-0.044, 0.006, 0.007, 0.091],
      [-0.036, 0.013, 0.014, 0.096],
      [-0.029, 0.012, 0.016, 0.098],
      [0.006, 0.008, 0.011, 0.085],
      [0.022, 0.008, 0.005, 0.085],
    ],
    12,
  )
  for (const s of [-1, 1]) {
    oval(skin, s * 0.013, -0.034, 0.092, 0.009, 0.006, 0.01)
    oval(brown, s * 0.011, -0.038, 0.101, 0.004, 0.002, 0.003)
    oval(skin, s * 0.079, -0.013, -0.008, 0.014, 0.028, 0.019)
    oval(brown, s * 0.09, -0.012, -0.003, 0.004, 0.016, 0.01)
    const x = s * 0.033
    oval(0xb5a18d, ...face(x, 0, -0.002), 0.013, 0.0045, 0.005).rotation.y = s * 0.37
    oval(0x241b17, ...face(x, 0, 0.0025), 0.0046, 0.0041, 0.0018)
    cord(hair, 0.00135, face(s * 0.019, -0.001), face(x, 0.004, 0.0016), face(s * 0.048, 0.003))
    cord(
      0x412c23,
      long ? 0.0022 : 0.0028,
      face(s * 0.015, 0.016),
      face(x, 0.02),
      face(s * 0.045, 0.021),
      face(s * 0.057, 0.015),
    )
  }
  oval(long ? 0x9c5145 : 0x99594b, ...face(0, -0.061), 0.021, 0.005, 0.004)
  cord(0x67382e, 0.0015, face(-0.021, -0.054), face(0, -0.059, 0.004), face(0.021, -0.054))
  // Wrap a swept hairline around the ears and down the nape.
  rings(
    hair,
    [
      [0, 0.081, 0.093, -0.009],
      [0.02, 0.089, 0.106, -0.012],
      [0.065, 0.088, 0.108, -0.014],
      [0.099, 0.075, 0.092, -0.016],
      [0.121, 0.055, 0.068, -0.02],
      [0.132, 0.001, 0.001],
    ],
    26,
    (v, a, j) => {
      const front = Math.cos(a)
      const cut =
        (long ? 0.071 : 0.061) * Math.tanh(4 * (front - 0.22)) +
        0.009 * Math.sin(3 * a + id) +
        0.003 * Math.sin(a * 11)
      if (j < 3) v.y += cut * [1, 0.8, 0.31][j]
      if (j === 0 && front > 0.42) v.z += 0.009
      v.x += 0.006 * Math.sin(a * 8 + id) * Math.sin(j * 0.7)
    },
  )
  if (long) {
    oval(hair, 0, -0.036, -0.106, 0.057, 0.058, 0.063)
    if (helmet) oval(hair, 0, -0.114, -0.141, 0.039, 0.103, 0.035).rotation.x = 0.31
  }
  if (helmet) {
    rings(
      helmet,
      [
        [0, 0.105, 0.124],
        [0.013, 0.109, 0.13],
        [0.079, 0.106, 0.123],
        [0.114, 0.088, 0.103],
        [0.141, 0.049, 0.06],
        [0.15, 0.001, 0.001],
      ],
      22,
      (v, a, j) => {
        if (j < 3) v.y += (0.045 * Math.cos(a) - 0.008) * (1 - j * 0.38)
      },
      0.28,
    )
    oval(helmet, 0, 0.047, 0.112, 0.106, 0.011, 0.068, 0.29).rotation.x = 0.095
    for (const s of [-1, 1]) {
      cord(
        hair,
        0.006,
        [s * 0.102, 0.023, 0.04],
        [s * 0.08, -0.045, 0.026],
        [s * 0.044, -0.104, 0.047],
        [0, -0.111, 0.046],
      )
      oval(0x575654, s * 0.107, 0.041, 0.007, 0.005, 0.011, 0.011)
    }
  }
  if (mask) {
    rings(
      id % 2 ? 0xe2e2df : 0x8ebfc5,
      [
        [-0.103, 0.039, 0.022, 0.049],
        [-0.081, 0.068, 0.043, 0.066],
        [-0.047, 0.079, 0.056, 0.066],
        [-0.021, 0.073, 0.048, 0.065],
      ],
      20,
      (v, a, j) => {
        if (j === 3) v.y += 0.013 * Math.cos(a)
        if (Math.cos(a) < 0) v.z = 0.061
      },
    )
    for (const s of [-1, 1])
      cord(ivory, 0.0018, [s * 0.068, -0.068, 0.072], [s * 0.088, 0.006, -0.011], [s * 0.069, -0.021, 0.072])
  }
}
export function tailor(root, id, pose, seat, jacket) {
  const { rings, cord, oval, sleeve } = tools(root)
  const driver = pose === 'ride',
    passenger = pose === 'passenger',
    bike = driver || passenger,
    vendor = pose === 'vendor',
    market = !bike && id >= 9
  const long = passenger || id % 2 === 1
  const skin = [0xb87851, 0xd29a73, 0xbf845d, 0xd69e75][id % 4],
    pants = id % 2 ? 0x343039 : 0x303948
  const helmet = [0x159457, 0xf0e6dd, 0x243354, 0xb82726, 0x373538][id % 5]
  const origin = new V(0, seat + 0.085, passenger ? -0.489 : driver ? -0.117 : 0)
  const p = (x, y, z) => new V(x, y, z).add(origin)
  const lean = market
    ? [0.04, 0.136, 0.08, 0.154][id % 4]
    : driver
      ? 0.106
      : passenger
        ? 0.02
        : vendor
          ? 0.048
          : id === 2
            ? 0.128
            : 0.081
  const size = long ? 0.927 : 1.02
  const h = 0.448 * size
  const trim = new T.Color(jacket).multiplyScalar(0.58)
  oval(pants, 0, origin.y, origin.z, 0.158, 0.094, 0.132)
  const torso = rings(
    jacket,
    [
      [-0.026, 0.135, 0.112],
      [0.002, 0.164, 0.127],
      [0.044, 0.157, 0.128],
      [0.076, 0.168, 0.135],
      [0.09, 0.157, 0.124],
      [0.125, 0.163, 0.125],
      [0.187, 0.149, 0.113],
      [0.26, 0.16, 0.121],
      [0.343, 0.18, 0.133],
      [0.394, 0.19, 0.122],
      [0.44, 0.182, 0.104],
      [0.469, 0.138, 0.087],
      [0.494, 0.069, 0.063],
    ],
    24,
    (v, a, j) => {
      const fold = 0.006 * Math.sin(a * 7 + j * 0.35) + 0.002 * Math.cos(a * 13 - j)
      v.x = (v.x + fold * Math.sin(a)) * size
      v.z += fold * Math.cos(a) + (lean * v.y) / 0.448
      if (j > 1 && j < 7) v.y += 0.009 * Math.sin(a * 3 + j * 0.5)
      v.y *= size
    },
  )
  torso.position.copy(origin)
  torso.geometry.userData.tint = (i) => {
    const row = Math.floor(i / 24)
    return (
      [0.56, 0.73, 0.89, 1, 0.72, 0.94, 0.83, 0.93, 1, 0.98, 0.91, 0.83, 0.58][row] *
      (1 + 0.045 * Math.sin(i * 1.6))
    )
  }
  const collar = p(0, h, lean)
  sleeve(
    skin,
    collar,
    p(0, h + 0.138, lean + 0.017),
    [
      [0, 0.061],
      [0.62, 0.052],
      [1, 0.06],
    ],
    12,
  )
  rings(
    trim,
    [
      [0.023, 0.08, 0.077],
      [0.04, 0.079, 0.075],
      [0.071, 0.066, 0.069],
      [0.072, 0.054, 0.058],
    ],
    18,
    (v, a) => {
      v.y -= 0.026 * Math.cos(a)
    },
  ).position.copy(collar)
  if (vendor && id !== 11 && id < 17) {
    const apron = market ? (id === 10 ? 0x1b574f : 0x812836) : 0x40382d
    rings(
      apron,
      [
        [0.01, 0.177, 0.143],
        [0.17, 0.158, 0.127],
        [0.21, 0.157, 0.124],
      ],
      20,
      (v) => {
        v.z += (lean * v.y) / h
      },
    ).position.copy(origin)
    for (const s of [-1, 1])
      cord(
        apron,
        0.017,
        p(s * 0.117, 0.193, lean * 0.47 + 0.082).toArray(),
        p(s * 0.09, 0.34, lean * 0.75 + 0.123).toArray(),
        p(s * 0.09, h + 0.023, lean + 0.062).toArray(),
        p(s * 0.095, h + 0.028, lean - 0.065).toArray(),
      )
  }
  const head = new T.Group()
  head.position.copy(p(0, h + 0.181, lean + 0.041))
  head.rotation.set(
    market ? 0.16 + 0.14 * Math.cos(id) : driver ? 0.045 : vendor ? 0.21 : 0.099,
    market
      ? 0.49 * Math.sin(id * 2)
      : bike
        ? passenger
          ? -0.21
          : 0.015
        : vendor
          ? 0.18
          : id === 2
            ? 0.71
            : id === 5
              ? -0.68
              : 0.18,
    0.026 * Math.sin(id),
  )
  root.add(head)
  portrait(head, id, skin, bike && helmet, bike && id % 3 !== 2, long)
  if (market && (id === 9 || id === 15)) {
    const hat = tools(head)
    hat.rings(
      0xdab983,
      [
        [0.057, 0.252],
        [0.066, 0.254],
        [0.23, 0.014],
        [0.234, 0.001],
      ],
      32,
    )
    hat.rings(
      0xb39567,
      [
        [0.056, 0.252],
        [0.23, 0.012],
      ].reverse(),
      32,
    )
    for (let j = 0; j < 5; j++)
      hat.rings(
        0x9b764b,
        [
          [0.057 + j * 0.031, 0.255 - j * 0.045],
          [0.062 + j * 0.031, 0.251 - j * 0.045],
        ],
        32,
      )
    for (const s of [-1, 1])
      hat.cord(0x753246, 0.008, [s * 0.174, 0.061, 0.01], [s * 0.066, -0.114, 0.059], [0, -0.128, 0.056])
  }
  if (!bike && id === 2) {
    for (const s of [-1, 1]) {
      cord(
        trim,
        0.011,
        p(s * 0.013, h - 0.045, lean + 0.13).toArray(),
        p(s * 0.069, h + 0.002, lean + 0.091).toArray(),
        p(s * 0.06, h + 0.046, lean + 0.056).toArray(),
      )
    }
    for (let j = 0; j < 3; j++)
      oval(
        ivory,
        0.004,
        origin.y + h - 0.042 - j * 0.038,
        origin.z + lean + 0.121 - j * 0.008,
        0.005,
        0.005,
        0.004,
      )
    cord(
      trim,
      0.004,
      p(0.049, h - 0.103, lean + 0.118).toArray(),
      p(0.086, h - 0.105, lean + 0.105).toArray(),
      p(0.124, h - 0.105, lean + 0.082).toArray(),
    )
  }
  const zip = driver ? ivory : trim
  cord(
    zip,
    0.003,
    ...[
      [0.065, 0.135],
      [0.18, 0.119],
      [0.34, 0.136],
      [0.4, 0.122],
      [0.47, 0.085],
    ].map(([t, d]) => p(0, t * size, d + (lean * t) / 0.448).toArray()),
  )
  if (driver && (id === 0 || id === 6)) {
    for (const s of [-1, 1])
      cord(
        ivory,
        0.01,
        p(0, h - 0.084, lean + 0.12).toArray(),
        p(0.132 * s, h - 0.084, lean + 0.077).toArray(),
        p(0.186 * s, h - 0.084, lean).toArray(),
        p(0.136 * s, h - 0.084, lean - 0.097).toArray(),
        p(0, h - 0.084, lean - 0.14).toArray(),
      )
  }
  for (const s of [-1, 1]) {
    const hip = p(0.086 * s, 0, 0),
      knee = p(
        (bike ? 0.194 : 0.137) * s,
        vendor ? -0.396 : bike ? -0.152 : -0.062,
        vendor ? 0.023 : passenger ? 0.213 : 0.344,
      )
    const ankle = p(
      (bike ? 0.19 : 0.147) * s,
      (bike ? (passenger ? 0.343 : 0.246) : 0.077) - origin.y,
      vendor ? 0.06 * s : passenger ? 0.073 : bike ? 0.23 : 0.325 + 0.066 * s,
    )
    sleeve(pants, hip, knee, [
      [-0.1, 0.055],
      [0, 0.093],
      [0.28, 0.098],
      [0.68, 0.081],
      [0.94, 0.074],
      [1.06, 0.064],
      [1.15, 0.026],
      [1.16, 0.001],
    ])
    sleeve(pants, knee, ankle, [
      [-0.14, 0.014],
      [-0.08, 0.063],
      [0.1, 0.074],
      [0.25, 0.067],
      [0.44, 0.069],
      [0.77, 0.051],
      [0.84, 0.058],
      [0.88, 0.051],
      [0.96, 0.057],
      [1, 0.055],
      [1, 0.028],
    ])
    const shoe = new T.Group()
    shoe.position.copy(ankle)
    shoe.rotation.y = s * 0.16
    root.add(shoe)
    const foot = tools(shoe)
    foot.rings(
      0x242123,
      [
        [-0.076, 0.05, 0.116, 0.048],
        [-0.057, 0.055, 0.125, 0.048],
        [-0.041, 0.054, 0.12, 0.047],
        [-0.039, 0.001, 0.001],
      ],
      14,
    )
    foot.oval(skin, 0, -0.032, 0.045, 0.049, 0.034, 0.111)
    foot.oval(bike ? hair : 0x382c25, 0, -0.024, 0.076, 0.055, 0.04, 0.052)
    const shoulder = p(s * 0.148 * size, h - 0.05, lean)
    const elbow = p(s * (driver ? 0.227 : 0.19), 0.192, passenger ? 0.011 : driver ? 0.139 : 0.094)
    const hand = driver
      ? new V(s * 0.275, [1.058, 1.009, 1.019, 1.041, 1.033, 0.974][id % 6], 0.369)
      : p(s * (passenger ? 0.18 : 0.122), vendor ? 0.181 : passenger ? 0.124 : 0.119 + 0.04 * s, 0.32)
    if (market) {
      const reach = s === (id % 2 ? 1 : -1)
      hand.copy(p(s * (reach ? 0.098 : 0.195), reach ? 0.032 : 0.17, reach ? 0.441 : 0.217))
      elbow.z += reach ? 0.107 : 0.014
      elbow.y -= reach ? 0.054 : 0
    }
    if (market && id >= 17 && s === -1) {
      hand.copy(p(-0.235, -0.062, 0.083))
      elbow.copy(p(-0.203, 0.152, 0.009))
      const color = id === 17 ? 0x8e3945 : 0x3f714d
      for (const t of [-1, 1])
        cord(
          color,
          0.011,
          hand.toArray(),
          hand
            .clone()
            .add(new V(0, -0.14, t * 0.084))
            .toArray(),
        )
      oval(color, hand.x, hand.y - 0.238, hand.z, 0.119, 0.164, 0.136)
    }
    if (pose === 'seated' && (id === 2 || id === 5)) {
      const inner = id === 2 ? s === 1 : s === -1
      if (inner) hand.copy(p(s * 0.197, 0.102, 0.299))
      else hand.copy(p(s * 0.122, 0.041, 0.244))
    }
    const short = !bike && id % 2 === 0
    sleeve(jacket, shoulder, elbow, [
      [-0.25, 0.021],
      [-0.17, 0.054],
      [-0.04, 0.069],
      [0.1, 0.072],
      [0.26, 0.065],
      [0.51, 0.061],
      [0.56, 0.066],
      [0.59, 0.06],
      [short ? 0.61 : 0.98, 0.057],
      [short ? 0.63 : 1.13, 0.042],
      [short ? 0.63 : 1.17, 0.002],
    ])
    if (short)
      sleeve(skin, shoulder, elbow, [
        [0.52, 0.043],
        [0.82, 0.047],
        [1, 0.044],
        [1.12, 0.026],
      ])
    sleeve(short ? skin : jacket, elbow, hand, [
      [-0.13, 0.015],
      [0, 0.052],
      [0.18, 0.052],
      [0.52, 0.043],
      [0.72, 0.039],
      [0.78, short ? 0.033 : 0.043],
      [0.86, 0.034],
      [0.9, 0.034],
      [0.91, 0.02],
    ])
    const palm = new T.Group()
    palm.position.copy(hand)
    palm.rotation.set(driver ? 0.31 : 0.11, -s * 0.35, s * 0.18)
    root.add(palm)
    const fingers = tools(palm)
    fingers.oval(skin, 0, 0.009, 0, 0.039, 0.023, 0.061)
    for (let k = 0; k < 4; k++)
      fingers.oval(
        skin,
        (k - 1.5) * 0.016,
        -0.004,
        0.041,
        0.009,
        0.012,
        0.037 - 0.004 * Math.abs(k - 1),
      ).rotation.x = driver ? 1.04 : 0.48
    fingers.oval(skin, -s * 0.034, -0.004, 0.007, 0.014, 0.014, 0.039).rotation.y = -s * 0.38
  }
}

// Sway around the seated or standing pelvis. Blend only above the waist
// so the feet and hands on the café table stay planted.
export function idleMotion(material, clock) {
  const compile = material.onBeforeCompile
  material.customProgramCacheKey = () => 'resident-motion'
  material.onBeforeCompile = (shader) => {
    compile(shader)
    shader.uniforms.localTime = clock
    shader.vertexShader =
      'uniform float localTime;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
 float phase=modelMatrix[3].z*3.7+modelMatrix[3].x;
 float breath=sin(localTime*1.69+phase);
 float waist=position.y-residentHip;
 float body=smoothstep(.15,.48,waist);
 transformed.y+=body*.004*breath;
 transformed.z+=body*(.004*breath+.009*sin(localTime*.78+phase));
 float turn=smoothstep(.48,.56,waist)*.083*sin(phase+localTime*.95);
 vec2 pivot=vec2(0.,.102);
 transformed.xz=pivot+mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*(transformed.xz-pivot);
 #include <project_vertex>`,
      )
    shader.vertexShader = 'attribute float residentHip;\n' + shader.vertexShader
  }
  return material
}
