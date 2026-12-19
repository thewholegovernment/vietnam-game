import * as T from 'three'
export const V = (...args) => new T.Vector3(...args)
export function material(color, roughness = 0.75, metalness = 0) {
  return new T.MeshStandardMaterial({ color, roughness, metalness })
}
export function add(parent, g, m, x = 0, y = 0, z = 0) {
  const mesh = new T.Mesh(g, m)
  mesh.position.set(x, y, z)
  parent.add(mesh)
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}
export function oval(parent, m, pos, r) {
  const mesh = add(parent, new T.SphereGeometry(1, 32, 22), m, ...pos)
  mesh.scale.set(...r)
  return mesh
}
export function tube(parent, m, path, r) {
  return add(parent, new T.TubeGeometry(new T.CatmullRomCurve3(path.map((p) => V(...p))), 20, r, 8), m)
}
function grid(parent, m, N, M, sample) {
  const g = new T.BufferGeometry(),
    p = [],
    f = []
  for (let i = 0; i <= N; i++)
    for (let j = 0; j <= M; j++) {
      p.push(...sample(i / N, j / M))
      const k = i * (M + 1) + j
      if (i && j) f.push(k - M - 2, k - 1, k, k - M - 2, k, k - M - 1)
    }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setIndex(f)
  g.computeVertexNormals()
  m.side = T.DoubleSide
  return add(parent, g, m)
}

function finish() {
  const m = material(0xffffff)
  m.side = T.DoubleSide
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      'attribute float panel;varying vec3 pattern;varying float piece;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\npattern=position;piece=panel;',
      )
    s.fragmentShader =
      `
 varying vec3 pattern;
 varying float piece;
 float wash(vec3 d,vec3 r){d/=r;return exp(-dot(d,d));}
 float stripe(float v,float w){return 1.-smoothstep(w,w+max(.0002,fwidth(v)),abs(v));}
 ` +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
 vec3 p=pattern;p.x=abs(p.x);
 float grain=fract(52.982*fract(dot(floor(pattern*1680.),vec3(.06711,.00584,.0287))))-.5;
 vec3 c=vec3(.49,.218,.117);
 if(piece<.5){
 c*=.79+.21*smoothstep(1.46,1.55,p.y);
 // Short, graduated hair at the temples and nape.
 if(p.y>1.535 && p.z<.126){
 float hairline=1.615+.046*smoothstep(.087,.122,p.z)-.065*(1.-smoothstep(-.043,.019,p.z));
 float fade=smoothstep(hairline-.024,hairline+.018,p.y+.009*grain);
 float ear=smoothstep(.07,.085,p.x)*(1.-smoothstep(1.598,1.625,p.y));
 c=mix(c,vec3(.017,.012,.009),fade*(1.-ear)*.96);
 }
 c*=1.-.35*wash(p-vec3(.031,1.604,.14),vec3(.026,.013,.021))-.16*wash(p-vec3(.014,1.552,.152),vec3(.013,.005,.01));
 c=mix(c,vec3(.53,.17,.09),.43*wash(p-vec3(.043,1.571,.134),vec3(.033,.023,.014)));
 float u=(p.x-.012)/.044;
 if(p.z>.1 && u>0. && u<1.){
 float by=1.621+.005*sin(u*3.3)-.005*u;
 float hairs=.00030*sin(1620.*p.x+460.*p.y)+.00048*grain;
 c=mix(c,vec3(.028,.016,.013),.87*stripe(p.y-by+hairs,.0032-.0023*u)*smoothstep(.0,.17,u)*(1.-smoothstep(.83,1.,u)));
 float dx=(p.x-.031)/.016;
 c*=1.-.67*stripe(p.y-1.605+.004*dx*dx,.0005)*step(abs(dx),.94);
 }
 if(p.z>.136 && p.x<.034){
 float t=p.x/.026;
 float seam=1.526+.0015*t*t;
 float lip=1.-smoothstep(.7,1.1,length(vec2(t,(p.y-seam)/.009)));
 c=mix(c,vec3(.335,.087,.064),lip*.93);
 c*=1.-.7*lip*stripe(p.y-seam,.00065);
 }
 c*=1.-.19*wash(p-vec3(.031,1.596,.141),vec3(.013,.003,.009));
 float beard=wash(p-vec3(.023,1.502,.132),vec3(.042,.018,.029))+.55*wash(p-vec3(.012,1.542,.155),vec3(.017,.006,.014));
 c*=1.-beard*(.17+.22*step(.35,grain));
 c*=1.-.32*wash(p-vec3(.086,1.59,.026),vec3(.011,.016,.017));
 }else if(piece<1.5){
 c=vec3(.036,.154,.163);
 float sleeve=(p.x-.185)*.68+(1.354-p.y)*.735;
 if(p.x>.22)c*=1.-.44*stripe(sleeve-.181,.004);
 float hem=.938+.007*sin(21.*pattern.x+p.z*17.);
 c*=1.-.3*stripe(p.y-hem-.011,.0008);
 if(p.z>.05&&p.x<.013&&p.y>1.292){
 c*=.76+.3*stripe(p.x-.010,.0008);
 if(p.y<1.389)c=mix(c,vec3(.65,.61,.51),stripe(length(vec2(p.x,mod(p.y-.012,.039)-.0195)),.004));
 }
 if(pattern.x>.042&&p.x<.135&&p.z>.055&&p.y>1.213+abs(p.x-.088)*.4&&p.y<1.327){
 c*=1.09-.45*stripe(p.y-1.323,.001)-.28*stripe(abs(p.x-.088)-.044,.001);
 if(p.y>1.304&&p.y<1.316&&p.x>.111)c=vec3(.67,.34,.092);
 }
 c*=.97+.03*sin(288.*p.y+sin(350.*p.x))+.035*sin(1400.*p.x);
 }else{
 c=vec3(.037,.048,.073);
 float outer=p.x-(.16+.108*(.9-p.y));
 c*=1.-.4*stripe(p.y-.139,.002)-.35*stripe(p.z-.007,.003)*smoothstep(-.025,-.006,outer);
 c*=.92+.14*sin(1180.*(p.x+p.y)+p.z*332.)+.21*wash(p-vec3(.143,.5,.06),vec3(.11,.14,.09));
 }
 diffuseColor.rgb=c*(1.+grain*.095);
 `,
      )
  }
  return m
}

function headDetail(head) {
  const hair = material(0x241e1b, 0.89)
  const point = (a, u, delta = 0) => {
    const f = Math.cos(a),
      x = Math.sin(a),
      front = Math.max(f, 0)
    const edge = 1.49 - 0.72 * f + 0.16 * front + 0.057 * Math.sin(3 * a) * front + 0.026 * Math.cos(6 * a)
    const t = u * edge
    const r =
      Math.sin(t) *
      (1 + 0.065 * Math.sin(2 * a) * front) *
      (1 - 0.109 * T.MathUtils.smoothstep(u, 0.82, 1.08))
    return [
      x * r * 0.083,
      0.041 + (0.137 + delta) * Math.cos(t) + 0.019 * front * (1 - u),
      -0.007 + f * r * 0.116,
    ]
  }
  grid(head, hair, 96, 36, (a, u) => point(a * 2 * Math.PI, u))
  // Comb overlapping tapered locks outwards from the offset part.
  for (let i = 0; i < 186; i++) {
    const a = i * 2.39996,
      phase = Math.sin(i * 123.45),
      bend = Math.cos(a) > 0.08 ? -0.59 : 0.22
    grid(head, material([0x161110, 0x211a16, 0x251e1c, 0x181414][i % 4]), 15, 4, (t, w) => {
      const dist = 0.07 + t * (0.90 + 0.021 * phase)
      const az = a + bend * (1 - t) + 0.101 * (w - 0.5) * (1 - t ** 3)
      const q = point(az, dist, 0.003)
      q[1] += (0.009 + 0.006 * phase) * Math.sin(t * Math.PI)
      q[2] += 0.006 * Math.cos(az) * Math.sin(w * Math.PI)
      q[0] += 0.005 * Math.sin(az) * Math.sin(w * Math.PI)
      return q
    })
  }
  // Close sideburns and the short temple layer leave the ears exposed.
  for (const side of [-1, 1]) {
    grid(head, hair, 40, 18, (u, v) => {
      const a = (1.0 + u * 1.31) * side
      const edge = 1.43 + 0.175 * Math.exp(-(((u - 0.22) / 0.088) ** 2)) + 0.72 * u ** 2
      const t = 0.93 + v * (edge - 0.93)
      return [
        Math.sin(a) * (0.079 - 0.006*v*v) * Math.sin(t),
        0.046 + 0.118 * Math.cos(t),
        -0.008 + Math.cos(a) * 0.112 * Math.sin(t),
      ]
    })
  }
  const eyes = []
  for (const side of [-1, 1]) {
    const pivot = new T.Group()
    head.add(pivot)
    pivot.position.set(0.031 * side, 0.045, 0.082)
    oval(pivot, material(0xa89a8f, 0.39), [0, 0, 0], [0.015, 0.012, 0.013])
    oval(pivot, material(0x391f10, 0.32), [0, 0, 0.0117], [0.0062, 0.0062, 0.0017])
    oval(pivot, material(0x110d0c, 0.24), [0, 0, 0.0129], [0.0035, 0.0035, 0.001])
    oval(pivot, material(0xfff3de), [0.001, 0.002, 0.0139], [0.00074, 0.00078, 0.00032])
    eyes.push(pivot)
  }
  return eyes
}
function sneaker(joint, side) {
  oval(joint, material(0x2a3134), [0, 0.012, 0], [0.041, 0.082, 0.047])
  const sole = material(0xb5ab94),
    canvas = material(0x252a30),
    lace = material(0xaba28f)
  const rows = [
    [-0.072, 0.01, 0.089],
    [-0.06, 0.034, 0.104],
    [-0.027, 0.044, 0.108],
    [0.012, 0.045, 0.107],
    [0.066, 0.046, 0.086],
    [0.119, 0.052, 0.061],
    [0.159, 0.048, 0.052],
    [0.183, 0.033, 0.049],
    [0.192, 0.006, 0.033],
  ]
  const at = (u, k) => {
    const j = Math.min(rows.length - 2, Math.floor(u * 8))
    return T.MathUtils.lerp(rows[j][k], rows[j + 1][k], 8 * u - j)
  }
  for (const upper of [true, false])
    grid(joint, upper ? canvas : sole, 40, 48, (u, v) => {
      const angle = v * Math.PI * 2,
        sy = Math.sin(angle)
      const height = upper
        ? 0.022 + (at(u, 2) - 0.022) * Math.max(0, sy) ** 0.78
        : 0.013 + 0.012 * Math.sign(sy) * Math.abs(sy) ** 0.31
      return [at(u, 1) * Math.cos(angle) * (upper ? 1 : 1.05) - side * 0.013 * u, height - 0.093, at(u, 0)]
    })
  for (let j = 0; j < 5; j++) {
    const u = 0.435 + j * 0.041,
      z = at(u, 0),
      h = at(u, 2) - 0.092
    tube(
      joint,
      lace,
      [
        [-0.027, h - 0.007, z],
        [0, h, z + 0.002],
        [0.018, h - 0.006, z + 0.006],
      ],
      0.0025,
    )
  }
}
export async function createMan() {
  const file = await fetch(new URL('./minh.bin', import.meta.url))
  const raw = await file.arrayBuffer(),
    size = new DataView(raw).getUint32(0, true)
  const { count, joints } = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, size)))
  const g = new T.BufferGeometry(),
    data = new T.InterleavedBuffer(new Float32Array(raw, size + 4, count * 12), 12)
  for (const [key, n, k] of [
    ['position', 3, 0],
    ['skinIndex', 4, 3],
    ['skinWeight', 4, 7],
    ['panel', 1, 11],
  ])
    g.setAttribute(key, new T.InterleavedBufferAttribute(data, n, k))
  g.setIndex(new T.BufferAttribute(new Uint32Array(raw, size + 4 + count * 48), 1))
  g.computeVertexNormals()
  const closed = g.attributes.position.clone()
  for (let i = 0; i < count; i++) {
    const x = Math.abs(closed.getX(i)),
      y = closed.getY(i),
      z = closed.getZ(i)
    if (y < 1.587 || y > 1.618 || z < 0.131 || x < 0.014 || x > 0.048) continue
    const influence = Math.exp(-(((x - 0.031) / 0.015) ** 4 + ((y - 1.604) / 0.008) ** 2))
    closed.setY(i, y - (y > 1.601 ? 0.0076 : -0.002) * influence)
    closed.setZ(i, z + 0.002 * influence)
  }
  g.morphAttributes.position = [closed]
  const mesh = new T.SkinnedMesh(g, finish()),
    bones = {},
    bind = {}
  mesh.castShadow = mesh.receiveShadow = true
  mesh.frustumCulled = false
  for (const [key, [, pt]] of Object.entries(joints)) {
    bones[key] = new T.Bone()
    bones[key].name = key
    bind[key] = V(...pt)
  }
  for (const [key, [parent]] of Object.entries(joints)) {
    const b = bones[key]
    b.position.copy(bind[key])
    if (parent) b.position.sub(bind[parent])
    ;(bones[parent] || mesh).add(b)
  }
  mesh.bind(new T.Skeleton(Object.values(bones)))
  for (const s of [-1, 1]) sneaker(bones[s === 1 ? 'foot_l' : 'foot_r'], s)
  const eyes = headDetail(bones.head)
  // The collar folds over the placket along the top of the shirt.
  const rib = material(0x26585b)
  for (const side of [-1, 1]) {
    grid(bones.spine_03, rib, 50, 7, (u, w) => {
      const angle = u * Math.PI
      const front = Math.max(0, Math.cos(angle)),
        wing = Math.pow(front, 6)
      return [
        side * (0.009 * front + Math.sin(angle) * (0.077 + 0.033 * w) + wing * 0.022 * w),
        0.354 - 0.054 * front - 0.031 * w - 0.024 * wing * w,
        0.041 + Math.cos(angle) * (0.070 + 0.016 * w + 0.013 * wing - .016*Math.max(0,-Math.cos(angle))),
      ]
    })
  }

  return { mesh, bones, bind, eyes, helmet: cityHelmet(bones.head) }
}

// Half-shell city helmet with a short sun peak and two chin strap stays.
function cityHelmet(head) {
  const root = new T.Group()
  head.add(root)
  const shell = material(0x2a4542, 0.29, 0.21),
    rubber = material(0x211d1a, 0.65)
  const rim = (a, u) => {
    const f = Math.cos(a),
      t = (1.45 - 0.33 * f) * u
    return [
      0.099 * Math.sin(a) * Math.sin(t),
      0.047 + 0.161 * Math.cos(t),
      -0.009 + 0.138 * f * Math.sin(t),
    ]
  }
  grid(root, shell, 96, 28, (a, u) => rim(a * Math.PI * 2, u))
  for (const [u, m, r] of [
    [1, rubber, 0.005],
    [0.902, material(0xe1d1a0), 0.0024],
  ]) {
    const line = Array.from({ length: 81 }, (_, i) => V(...rim((i * Math.PI) / 40, u)))
    add(root, new T.TubeGeometry(new T.CatmullRomCurve3(line), 128, r, 10), m)
  }
  grid(root, rubber, 42, 6, (u, v) => {
    const a = (u - 0.5) * 2.08
    const [x, y, z] = rim(a, 0.994)
    return [x * (1 + 0.145 * v), y - 0.009 * v, z + (0.063 - 0.17 * a * a * 0.31) * v]
  })
  for (const s of [-1, 1]) {
    const anchor = [0.069 * s, -0.042, 0.041]
    for (const z of [-0.062, 0.061])
      tube(root, rubber, [[0.087 * s, 0.113, z], [0.086 * s, 0.017, z], anchor], 0.0048)
    tube(
      root,
      rubber,
      [anchor, [s * 0.052, -0.066, 0.042], [s * 0.022, -0.084, 0.046], [0, -0.086, 0.046]],
      0.0055,
    )
  }
  return root
}
