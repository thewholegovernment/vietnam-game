import { dressLimb, handMesh, footwear } from './anatomy.js'
import { visage } from './portrait.js'
import * as T from 'three'

const V = T.Vector3,
  pi = Math.PI,
  hair = 0x211d1b,
  ivory = 0xe9e6d9
// Section profiles follow the bone between their end points. Rings share
// vertices around the circumference so normals stay continuous at the seam.
export function tools(parent) {
  const simple = parent.userData.simple
  function add(color, geometry, roughness = 0.78) {
    const m = new T.Mesh(geometry, new T.MeshStandardMaterial({ color, roughness }))
    parent.add(m)
    return m
  }
  function oval(color, x, y, z, w, h, d, rough = 0.76) {
    const small = simple || Math.max(w, h, d) < 0.042
    const m = add(color, new T.SphereGeometry(1, small ? 5 : 9, small ? 4 : 6), rough)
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
      (simple ? profile.filter((_, i) => i % 2 === 0 || i === profile.length - 1) : profile).map(([t, r]) => [
        t * len,
        r,
      ]),
      simple ? 6 : n,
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
        points.length * (simple || r < 0.005 ? 1 : 2),
        r,
        simple || r < 0.005 ? 3 : 5,
        false,
      ),
    )
  }
  return { oval, rings, sleeve, cord }
}
function portrait(parent, id, skin, helmet, mask, long, low) {
  const { oval, rings, cord } = tools(parent)
  visage(parent, tools, id, long, skin, low, helmet)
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
export function tailor(root, id, pose, seat, jacket, low = false, rig = null) {
  root.userData.simple = low
  const { rings, cord, oval, sleeve } = tools(root)
  const driver = pose === 'ride',
    passenger = pose === 'passenger',
    bike = driver || passenger,
    vendor = pose === 'vendor' || pose === 'local',
    market = pose !== 'local' && !bike && id >= 9
  const long = passenger || id % 2 === 1
  const skin = [0xb87851, 0xd29a73, 0xbf845d, 0xd69e75][id % 4],
    pants = [0x293448, 0x373239, 0x333733, 0x2c4054, 0x44423c][id % 5]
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
  const size = (long ? 0.935 : 1.015) + 0.05 * Math.cos(id * 3.6)
  const build = 1 + 0.085 * Math.sin(id * 4.2)
  const belly = 0.013 * (1 + Math.cos(id * 2.1))
  const width = (long ? 0.94 : 1) * build * (root.userData.years < 12 ? 0.9 : 1)
  const h = 0.463 * size * (root.userData.years >= 58 ? 0.962 : 1)
  const trim = new T.Color(jacket).multiplyScalar(0.58)
  const bare = root.userData.bare
  if (bare) jacket = skin
  const casual = pose === 'local' && !rig
  const shorts = casual && [0, 8].includes(id)
  const tee = bare || (casual && id % 3 === 2)
  const skirt = casual && id === 3
  const uniform = driver || rig || id === 6
  rings(
    pants,
    [
      [-0.108, 0.08, 0.067],
      [-0.074, 0.152, 0.104],
      [-0.008, 0.172, 0.119],
      [0.043, 0.151, 0.106],
      [0.047, 0.01],
    ],
    low ? 10 : 18,
  ).position.copy(origin)
  if (skirt)
    rings(
      jacket,
      [
        [-0.425, 0.245, 0.211, 0.046],
        [-0.411, 0.245, 0.211, 0.046],
        [-0.22, 0.201, 0.181, 0.028],
        [-0.04, 0.19, 0.16],
        [0.073, 0.166, 0.134],
      ],
      20,
      (v, a) => {
        v.z += 0.009 * Math.sin(a * 9)
      },
    ).position.copy(origin)
  const torso = rings(
    jacket,
    [
      [-0.051, 0.165, 0.126],
      [-0.041, 0.17, 0.131],
      [0.034, 0.167, 0.128],
      [0.062, 0.174, 0.135],
      [0.09, 0.157, 0.124],
      [0.125, 0.163, 0.125],
      [0.187, 0.149, 0.113],
      [0.26, 0.16, 0.121],
      [0.343, 0.18, 0.133],
      [0.394, 0.19, 0.122],
      [0.44, 0.19, 0.104],
      [0.469, 0.138, 0.087],
      [0.494, 0.069, 0.063],
    ],
    low ? 12 : 24,
    (v, a, j) => {
      const fold = 0.005 * Math.sin(a * 8 + j * 0.53 + id) + 0.002 * Math.cos(a * 13 - j)
      v.x = (v.x + fold * Math.sin(a)) * width
      // Let the shirt hem hang over the articulated trouser waistband.
      if (j < 4) {
        v.x *= Math.max(1.12, 1.21 / width)
        v.z *= 1.16
      }
      v.z +=
        fold * Math.cos(a) +
        (lean * v.y) / 0.463 +
        belly * Math.exp(-(((v.y - 0.15) / 0.119) ** 2)) * Math.max(0, Math.cos(a))
      v.y += 0.009 * Math.sin(2 * a + id) + 0.006 * Math.cos(a * 4 + j)
      if (j > 1 && j < 7) v.y += 0.009 * Math.sin(a * 3 + j * 0.5)
      if (j >= 8) v.y -= Math.abs(Math.sin(a)) ** 2 * (j === 10 ? 0.038 : j === 11 ? 0.028 : 0.008)
      if (j === 11) v.z -= 0.008 * Math.cos(a * 2)
      if (j > 1 && j < 8) v.x *= 1 + 0.09 * Math.cos(id * 3.7)
      if (bare && j < 6) {
        v.x *= 0.86
        v.z *= 0.91
      }
      v.y *= size
    },
  )
  torso.position.copy(origin)
  torso.geometry.userData.tint = (i) => {
    const row = Math.floor(i / (low ? 12 : 24))
    return (
      [0.56, 0.73, 0.89, 1, 0.72, 0.94, 0.83, 0.93, 1, 0.98, 0.91, 0.83, 0.58][row] *
      (1 + 0.045 * Math.sin(i * 1.6))
    )
  }
  // Attach seams to sampled shirt vertices, including the fabric folds.
  const shirt = (j, k, lift = 0.003) => {
    const v = new V().fromBufferAttribute(torso.geometry.attributes.position, j * 24 + ((k + 24) % 24))
    return v
      .add(origin)
      .add(new V(0, 0, lift))
      .toArray()
  }
  if (!low && !tee) {
    if (!bike && id % 3 !== 0) {
      cord(trim, 0.002, shirt(8, 1), shirt(8, 2), shirt(8, 3))
      cord(trim, 0.0014, shirt(8, 1), shirt(7, 1), shirt(7, 2), shirt(7, 3), shirt(8, 3))
    }
    for (const s of [-1, 1]) {
      cord(trim, 0.002, shirt(12, s * 2), shirt(11, s * 2), shirt(10, s), shirt(9, 0))
    }
    cord(driver ? ivory : trim, 0.0025, ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((j) => shirt(j, 0)))
    if (!bike) for (const j of [5, 7, 9]) oval(ivory, ...shirt(j, 0, 0.005), 0.004, 0.004, 0.002)
  }
  if (!low && !bare) {
    // Twin stitching follows the trouser side seam and the shirt hem.
    const seam = new T.Color(jacket).multiplyScalar(0.82)
    for (let i = -10; i < 10; i += 5)
      cord(seam, 0.0015, ...Array.from({ length: 6 }, (_, k) => shirt(1, i + k, 0.002)))
  }
  const collar = p(0, h, lean)
  rings(
    skin,
    [
      [-0.052, 0.09, 0.076],
      [-0.019, 0.08, 0.07],
      [0.019, 0.059, 0.062],
      [0.07, 0.05, 0.056, 0.002],
      [0.119, 0.061, 0.069, 0.014],
      [0.142, 0.06, 0.069, 0.019],
    ],
    low ? 9 : 16,
    (v, a) => {
      v.z += 0.003 * Math.cos(4 * a)
    },
  ).position.copy(collar)
  if (uniform && !bare)
    rings(
      trim,
      [
        [-0.036, 0.121, 0.081, -0.056],
        [0.025, 0.145, 0.102, -0.053],
        [0.064, 0.118, 0.083, -0.046],
        [0.041, 0.094, 0.062, -0.033],
      ],
      16,
      (v, a) => {
        v.y -= 0.086 * Math.cos(a)
      },
    ).position.copy(collar)
  if (!bare)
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
        if (tee) v.y *= 0.32
        v.y -= (bike ? 0.026 : 0.033) * Math.cos(a)
      },
    ).position.copy(collar)
  if (pose === 'vendor' && id !== 11 && id < 17) {
    const apron = market ? (id === 10 ? 0x1b574f : 0x812836) : 0x40382d
    rings(
      apron,
      [
        [-0.16, 0.218, 0.18],
        [0.01, 0.214, 0.177],
        [0.17, 0.182, 0.161],
        [0.21, 0.174, 0.151],
      ],
      20,
      (v) => {
        v.z += (lean * v.y) / h
      },
    ).position.copy(origin)
    for (const s of [-1, 1])
      cord(
        apron,
        0.011,
        p(s * 0.117, 0.193, lean * 0.47 + 0.082).toArray(),
        p(s * 0.09, 0.34, lean * 0.75 + 0.123).toArray(),
        p(s * 0.09, h + 0.023, lean + 0.062).toArray(),
        p(s * 0.095, h + 0.028, lean - 0.065).toArray(),
      )
  }
  const head = new T.Group()
  head.position.copy(p(0, h + 0.185, lean + 0.041))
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
  root.userData.eye = head.position.y
  root.userData.depth = head.position.z
  head.userData.years = root.userData.years
  head.userData.simple = low
  if (rig) rig.head = head
  if (root.userData.years && root.userData.years < 12) head.scale.setScalar(1.16)
  root.add(head)
  portrait(head, id, skin, bike && helmet, bike && id % 3 !== 2, long, low)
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
    const limbStart = root.children.length
    const hip = p(0.086 * s, 0, 0),
      knee = p(
        (bike ? 0.194 : 0.137) * s,
        vendor ? -0.396 : bike ? -0.152 : -0.062,
        vendor ? 0.021 + 0.028 * s : passenger ? 0.213 : bike ? 0.344 : 0.365 + 0.024 * s,
      )
    const ankle = p(
      (bike ? 0.19 : 0.147) * s,
      (bike ? (passenger ? 0.343 : 0.246) : 0.077) - origin.y,
      vendor ? 0.082 * s : passenger ? 0.073 : bike ? 0.23 : 0.348 + 0.089 * s,
    )
    dressLimb(tools(root), pants, skin, hip, knee, ankle, true, shorts, low, s)
    const shoe = new T.Group()
    shoe.position.copy(ankle)
    shoe.rotation.y = s * 0.16
    shoe.userData.simple = low
    root.add(shoe)
    const foot = tools(shoe)
    footwear(foot, skin, s, bike ? 3 : id % 5, low)
    const armStart = root.children.length
    const shoulder = p(s * 0.153 * width, h - 0.08 + s * 0.009 * Math.sin(id), lean)
    if (rig && s === -1) {
      Object.assign(rig, { shoulder, skin, sleeve: tools })
      continue
    }
    const elbow = p(
      s * (driver ? 0.227 : 0.217 * width),
      0.155 + 0.016 * s,
      passenger ? 0.011 : driver ? 0.139 : 0.094,
    )
    const hand = driver
      ? new V(s * 0.275, [1.058, 1.009, 1.019, 1.041, 1.033, 0.974][id % 6], 0.369)
      : p(s * (passenger ? 0.18 : 0.122), vendor ? 0.181 : passenger ? 0.124 : 0.119 + 0.04 * s, 0.32)
    if (pose === 'seated') {
      elbow.z += 0.05 + 0.026 * s
      hand.copy(p(s * 0.129, 0.037 + 0.012 * s, 0.329 + 0.026 * s))
    }
    if (rig) hand.set(0.148, 0.467, 0.195)
    if (market && vendor) {
      const reach = s === (id % 2 ? 1 : -1)
      hand.copy(p(s * (reach ? 0.098 : 0.195), reach ? 0.032 : 0.17, reach ? 0.441 : 0.217))
      elbow.z += reach ? 0.107 : 0.014
      elbow.y -= reach ? 0.054 : 0
    }
    if (market && vendor && id >= 17 && s === -1) {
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
      if (inner) hand.copy(p(s * 0.197, 0.077, 0.299))
      else hand.copy(p(s * 0.122, 0.041, 0.244))
    }
    const short = !rig && !bike && id % 2 === 0 && !uniform
    const wrist = hand.clone().add(new V(0.014 * s, driver ? 0.012 : 0, -0.036))
    dressLimb(tools(root), jacket, skin, shoulder, elbow, wrist, false, short, low, s)
    if (casual) (root.userData.bind ??= []).push([shoulder, elbow, wrist, hip, knee, ankle])
    const palm = new T.Group()
    palm.position.copy(hand)
    palm.rotation.set(driver ? 0.31 : 0.16, -s * 0.27, s * 0.23)
    if (market && vendor && id >= 17 && s === -1) palm.rotation.x = 1.32
    palm.userData.simple = low
    root.add(palm)
    const fingers = tools(palm)
    handMesh(fingers, skin, s, low, bike || market || casual)
    if (pose === 'local') {
      for (let n = limbStart; n < root.children.length; n++)
        root.children[n].userData.joint = s * (n < armStart ? 1 : 2)
      head.userData.joint = 3
    }
  }
  root.traverse((m) => {
    if (!m.isMesh) return
    if (m.material.color.getHex() === jacket && !bike && id % 3 !== 0)
      m.geometry.userData.weave = id % 3 === 1 ? -0.6 : -0.25
    if (m.material.color.getHex() === skin) {
      m.material.roughness = 0.69
      if (!m.geometry.userData.tint) m.geometry.userData.tint = (i) => 0.88 + 0.04 * Math.sin(i * 0.71)
    }
    if (m.material.color.getHex() === pants) {
      m.material.roughness = id % 3 === 0 ? 0.79 : 0.93
      m.geometry.userData.tint = (i) => 0.83 + 0.09 * Math.sin(i * 0.68) + 0.08 * Math.cos(i * 0.13)
    }
  })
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
 // Small alternating preparation gestures at standing counters.
 if(residentHip>.8 && position.z>.16){
   float reach=smoothstep(.16,.33,position.z)*(1.-smoothstep(1.15,1.34,position.y));
   float beat=localTime*2.3+modelMatrix[3].x+sign(position.x);
   transformed.y+=.036*reach*sin(beat);
   transformed.x+=.031*reach*cos(beat*.65);
 }
 float phase=modelMatrix[3].z*3.7+modelMatrix[3].x;
 float breath=sin(localTime*1.69+phase);
 float waist=position.y-residentHip;
 float body=smoothstep(.15,.48,waist);
 transformed.y+=body*.004*breath;
 transformed.z+=body*(.004*breath+.009*sin(localTime*.78+phase));
 float shift=sin(localTime*.74+phase)*sin(localTime*.31+phase*1.71);
 transformed.x+=.019*shift*smoothstep(-.34,.32,waist);
 float turn=smoothstep(.48,.56,waist)*(.18*shift+.052*sin(phase+localTime*1.35));
 vec2 pivot=vec2(0.,.102);
 transformed.xz=pivot+mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*(transformed.xz-pivot);
 #include <project_vertex>`,
      )
    shader.vertexShader = 'attribute float residentHip;\n' + shader.vertexShader
  }
  return material
}
