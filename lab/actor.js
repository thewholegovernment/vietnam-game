import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import * as T from 'three'
const V = (...v) => new T.Vector3(...v),
  pi = Math.PI
const palette = [
  [0xb97550, 0x18765b, 0x28313a],
  [0xc3825f, 0x82394e, 0x472336],
  [0xa36d4c, 0xd1c8ad, 0x494e49],
  [0xd89a79, 0xeedfd6, 0x292836],
  [0x99593d, 0x426789, 0x343137],
  [0xcc8966, 0xf0f3ee, 0x192e51],
]
function surface(i, meta) {
  const mat = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.83 })
  mat.onBeforeCompile = (s) => {
    const [skin, shirt, pants] = palette[i].map((c) => new T.Color(c))
    Object.assign(s.uniforms, {
      skin: { value: skin },
      shirt: { value: shirt },
      pants: { value: pants },
      style: { value: i },
      sleeve: { value: meta.sleeve },
      hem: { value: meta.hem },
    })
    s.vertexShader =
      'attribute vec3 rest;attribute float cloth;varying vec3 P;varying float fabric;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nP=rest; fabric=cloth;')
    s.fragmentShader =
      `varying vec3 P;varying float fabric;uniform vec3 skin,shirt,pants;uniform float style,sleeve,hem;
 float noiseAt(vec3 p){return fract(52.982*fract(dot(floor(p),vec3(.06711,.00584,.0971))));}
 float spot(vec3 p,vec3 r){return exp(-dot(p/r,p/r));}
 ` +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
 vec3 p=vec3(abs(P.x),P.yz);
 vec3 tint=skin;
 float grain=noiseAt(P*1220.)-.5;
 if(fabric>.5){
 float waist=style==3.||style==5.?.114:.047;
 bool top=p.y>waist;
 tint=top?shirt:pants;
 if(style==1.){
 vec2 q=mat2(.82,-.57,.57,.82)*P.xy*19.;
 q=fract(q)-.5;
 float r=length(q),a=atan(q.y,q.x);
 tint=mix(tint,vec3(.86,.49,.32),.82*(1.-smoothstep(.12,.17,r+.044*cos(5.*a))));
 if(r<.038)tint=vec3(.94,.73,.4);
 if(length((q-vec2(.18,.16))*vec2(1.,2.))<.095)tint=vec3(.26,.37,.16);
 }
 if(style==0. && top && (abs(p.y-.39)<.014||abs(p.y-.345)<.004))tint=vec3(.67,.8,.64);
 if(style==4.&&top)tint*=.76+.24*smoothstep(.09,.14,fract(p.y*48.));
 if(style==2.&&top)tint*=.83+.17*step(.035,fract(p.x*118.));
 if(top && p.z>.052 && p.x<.012 && style!=1.){
 tint*=.7;
 if(style!=0.&&length(vec2(p.x,mod(p.y,.067)-.033))<.005)tint=vec3(.69,.66,.58);}
 if(top && P.x>.047 && P.x<.139 && p.z>.046 && p.y>.258 && p.y<.367 && style!=1.){
 tint*=p.y>.356? .65:1.09;
 if(style==5.&&abs(p.y-.326)<.014)tint=vec3(.11,.32,.52);}
 if(fabric>1.5)tint*=.77;
 if(abs(p.y-waist)<.006||p.y-hem<.014)tint*=.56;
 tint*=.96+.105*grain+.035*sin(303.*P.y+21.*P.z+sin(P.x*46.)*3.);
 }else{
 vec3 eye=p-vec3(.03,.702,.132);
 tint*=1.-.34*spot(eye,vec3(.024,.014,.021))-.18*spot(p-vec3(.016,.65,.142),vec3(.016,.005,.009));
 tint=mix(tint,tint*vec3(1.25,.77,.75),.64*spot(p-vec3(.042,.67,.12),vec3(.023,.019,.035)));
 float lip=length(vec2(p.x/.024,(p.y-.629-p.x*.08)/.009));
 if(p.z>.134)tint=mix(tint,skin*vec3(.88,.39,.49),1.-smoothstep(.66,1.13,lip));
 if(style==4.) tint*=1.-.54*spot(p-vec3(.009,.645,.144),vec3(.016,.004,.008));
 if(style==2.||style==4.)tint*=1.-.22*spot(p-vec3(.01,.615,.138),vec3(.036,.035,.026));
 if(style==2.||style==1.||style==4.){
 float line=sin(p.y*915.+cos(p.x*78.)*1.7);
 tint*=1.-.15*smoothstep(.78,.99,line)*spot(p-vec3(.015,.739,.14),vec3(.04,.014,.026));
 tint*=1.-.17*step(.959,noiseAt(P*428.))*smoothstep(.5,.67,p.y);}
 tint*=1.+grain*.074;
 }
 diffuseColor.rgb=tint;
 `,
      )
  }
  return mat
}
export async function actor(i) {
  const bytes = await (await fetch(new URL(`./${i}.bin`, import.meta.url))).arrayBuffer()
  const n = new DataView(bytes).getUint32(0, true)
  const meta = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 4, n)))
  const data = new T.InterleavedBuffer(new Float32Array(bytes, 4 + n, 15 * meta.count), 15)
  const g = new T.BufferGeometry()
  for (const [key, k, off] of [
    ['position', 3, 0],
    ['rest', 3, 3],
    ['skinIndex', 4, 6],
    ['skinWeight', 4, 10],
    ['cloth', 1, 14],
  ])
    g.setAttribute(key, new T.InterleavedBufferAttribute(data, k, off))
  g.setIndex(new T.BufferAttribute(new Uint16Array(bytes, 4 + n + 60 * meta.count), 1))
  g.computeVertexNormals()
  const mesh = new T.SkinnedMesh(g, surface(i, meta)),
    root = new T.Group(),
    bones = {},
    rest = {}
  mesh.frustumCulled = false
  root.add(mesh)
  for (const [name, [parent, p]] of Object.entries(meta.bones)) {
    bones[name] = new T.Bone()
    rest[name] = V(...p)
  }
  for (const [name, [parent]] of Object.entries(meta.bones)) {
    const bone = bones[name]
    bone.position.copy(rest[name])
    if (parent) bone.position.sub(rest[parent])
    ;(bones[parent] || mesh).add(bone)
  }
  mesh.bind(new T.Skeleton(Object.values(bones)))
  const scale = meta.height / (meta.top - meta.bottom)
  root.scale.setScalar(scale)
  function attach(key) {
    const group = new T.Group()
    group.position.copy(rest[key]).negate()
    bones[key].add(group)
    return group
  }
  const head = attach('head'),
    [ex, ey, ez] = meta.eye,
    S = (meta.top - ey) / 0.117
  const mat = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.73 })
  const hair = mat(i === 2 ? 0x76716a : 0x211914),
    dark = mat(0x211813),
    white = mat(0xc5b6a4),
    sole = mat(0x232222)
  function oval(parent, m, x, y, z, a, b, c) {
    const o = new T.Mesh(new T.SphereGeometry(1, 20, 14), m)
    o.position.set(x, y, z)
    o.scale.set(a, b, c)
    parent.add(o)
    return o
  }
  function line(parent, m, points, r) {
    const curve = new T.CatmullRomCurve3(points.map((p) => V(...p)))
    const tube = new T.Mesh(new T.TubeGeometry(curve, 14, r, 6, false), m)
    parent.add(tube)
    return tube
  }
  const female = [1, 3, 5].includes(i)
  const helmet = i === 0
  const crown = helmet ? mat(0x125d47) : hair
  crown.side = T.DoubleSide
  crown.roughness = helmet ? 0.32 : 0.72
  const hairPoint = (a, u, offset = 0) => {
    const f = Math.cos(a),
      front = Math.max(0, f),
      side = Math.sin(a)
    const edge = helmet
      ? 1.69 - 0.51 * f
      : (female ? 1.74 : 1.65) -
        0.67 * f -
        0.11 * front +
        0.22 * Math.exp(-((Math.abs(f) - 0.25) ** 2) / 0.02) * front +
        (i === 2 ? -0.17 : i === 4 ? 0.09 : i === 5 ? 0.12 : 0) * front +
        0.06 * Math.sin(a * 6 + i) * front +
        0.12 * Math.sin(a * 2 + i) * front
    const t = u * edge
    const R = Math.sin(t) * (1 + offset) * (helmet ? 1.17 : 1) * (u > 0.94 ? 1 - (u - 0.94) * 1.97 : 1)
    return [
      0.083 * R * side * (female ? 1 : S) + (i === 1 ? 0.006 : 0) * side,
      ey + S * ((helmet ? 0.15 : 0.13) * Math.cos(t) + 0.003),
      ez + (female ? 0.109 : 0.119) * R * f - (female ? 0.068 : 0.081),
    ]
  }
  const P = [],
    F = []
  for (let j = 0; j <= 26; j++)
    for (let k = 0; k <= 96; k++) {
      P.push(...hairPoint((k * pi) / 48, j / 26))
      if (j && k) {
        const a = j * 97 + k
        F.push(a - 98, a - 1, a, a - 98, a, a - 97)
      }
    }
  const cap = new T.BufferGeometry()
  cap.setAttribute('position', new T.Float32BufferAttribute(P, 3))
  cap.setIndex(F)
  cap.computeVertexNormals()
  head.add(new T.Mesh(cap, crown))
  const gloss = mat(i === 2 ? 0x9c9994 : 0x30221d)
  function band(u, m, r) {
    for (let j = 0; j < 4; j++)
      line(
        head,
        m,
        Array.from({ length: 17 }, (_, k) => hairPoint((j * pi) / 2 + (k * pi) / 32, u, 0.006)),
        r,
      )
  }
  if (helmet) {
    band(0.99, dark, 0.005)
    band(0.87, mat(0xe1e5d5), 0.006)
    oval(head, crown, 0, ey + 0.057, ez + 0.042, 0.087, 0.005, 0.062)
    for (const s of [-1, 1]) {
      line(
        head,
        dark,
        [
          [s * 0.076, ey + 0.005, ez - 0.052],
          [s * 0.059, ey - 0.044, ez - 0.03],
          [s * 0.037, ey - 0.115, ez - 0.009],
          [0, ey - 0.123, ez - 0.011],
        ],
        0.005,
      )
      oval(head, sole, s * 0.094, ey + 0.006, ez - 0.06, 0.005, 0.013, 0.013)
    }
  } else {
    for (let k = 0; k < 124; k++) {
      const a = (k * 2 * pi) / 124
      line(
        head,
        k % 5 ? hair : gloss,
        Array.from({ length: 10 }, (_, j) =>
          hairPoint(
            a + (i === 1 ? -0.9 : 0.74) * (j / 9 - 1) + 0.02 * Math.sin(k + j * 0.75),
            0.09 + (0.923 * j) / 9 + (0.021 * Math.sin(k * 15) * j) / 9,
            0.002,
          ),
        ),
        0.00087 * S,
      )
    }
    // Feather the sideburns and draw the temple locks back into the bun.
    for (const s of [-1, 1])
      for (let j = 0; j < 7; j++) {
        const a = s * (1.06 + j * 0.054)
        line(
          head,
          j % 3 ? hair : gloss,
          [
            hairPoint(a, 0.84),
            hairPoint(a, 1),
            [s * (female ? 0.076 : 0.074 * S), ey + (0.01 - j * 0.003), ez - 0.027 - j * 0.004],
          ],
          0.0021,
        )
      }
  }
  if (female) {
    for (const s of i === 5 ? [-1, 1] : [1]) {
      const x = i === 5 ? s * 0.041 : 0
      oval(head, hair, x, ey + (i === 1 ? 0.064 : 0.013), ez - 0.164, 0.041, 0.04, 0.04)
      if (i !== 1) {
        oval(head, hair, x, ey - 0.078, ez - 0.166, 0.029, 0.108, 0.033).rotation.x = 0.28
        oval(head, mat(i === 5 ? 0x233452 : 0x973d32), x, ey - 0.025, ez - 0.178, 0.039, 0.01, 0.04)
      }
    }
  }

  for (const s of [-1, 1]) {
    const X = s * ex
    oval(head, white, X, ey, ez, 0.015, 0.014, 0.0158)
    oval(head, dark, X, ey + 0.0003, ez + 0.015, 0.0054, 0.0056, 0.0019)
    oval(
      head,
      new T.MeshBasicMaterial({ color: 0xfff1db }),
      X - 0.0014,
      ey + 0.002,
      ez + 0.0168,
      0.00084,
      0.0008,
      0.00045,
    )

    for (let j = 0; j < 3; j++)
      line(
        head,
        i === 2 ? hair : dark,
        [
          [X - s * 0.017, ey + 0.011 + j * 0.001, ez + 0.024],
          [X, ey + 0.015 + j * 0.001, ez + 0.022],
          [X + s * 0.013, ey + 0.016 + j * 0.0007, ez + 0.016],
          [X + s * 0.024, ey + 0.011, ez + 0.006],
        ],
        0.00064,
      )
    if (i === 2 || i === 3) {
      const rim = new T.Mesh(new T.TorusGeometry(1, 0.041, 6, 42), dark)
      rim.position.set(X, ey, ez + 0.032)
      rim.scale.set(0.026, 0.019, 0.026)
      head.add(rim)
      line(
        head,
        dark,
        [
          [0, ey + 0.003, ez + 0.034],
          [s * 0.006, ey + 0.003, ez + 0.032],
        ],
        0.0012,
      )
      line(
        head,
        dark,
        [
          [X + s * 0.026, ey, ez + 0.032],
          [s * 0.068, ey, ez],
          [s * 0.072, ey - 0.003, ez - 0.065],
        ],
        0.0013,
      )
    }
    const key = 'foot_' + (s > 0 ? 'l' : 'r'),
      foot = attach(key),
      p = rest[key],
      z = p.z + 0.065
    oval(foot, sole, p.x, meta.bottom + 0.059, p.z, 0.052, 0.045, 0.059)
    oval(foot, sole, p.x, meta.bottom, z, 0.056, 0.018, 0.132)
    oval(foot, mat(i === 5 ? 0xd4d2c3 : 0x342d28), p.x, meta.bottom + 0.038, z, 0.056, 0.055, 0.13)
  }
  for (const s of [-1, 1]) {
    const p = rest['foot_' + (s > 0 ? 'l' : 'r')],
      foot = attach('foot_' + (s > 0 ? 'l' : 'r'))
    for (let j = 0; j < 4; j++)
      line(
        foot,
        mat(i === 5 ? 0xa39f95 : 0x675f54),
        [
          [p.x - 0.032, meta.bottom + 0.079, p.z + j * 0.018 + 0.032],
          [p.x, meta.bottom + 0.094, p.z + j * 0.018 + 0.033],
          [p.x + 0.032, meta.bottom + 0.079, p.z + j * 0.018 + 0.035],
        ],
        0.0024,
      )
  }
  // Merge fine strands, brows, spectacles and footwear by material and bone.
  for (const parent of [
    head,
    ...Object.values(bones).flatMap((b) => b.children.filter((c) => c.isGroup && c !== head)),
  ]) {
    const batches = new Map()
    for (const part of parent.children) {
      if (!part.isMesh) continue
      const key = part.material.type + part.material.color.getHexString()
      if (!batches.has(key)) batches.set(key, [])
      batches.get(key).push(part)
    }
    for (const parts of batches.values())
      if (parts.length > 1) {
        const chunks = parts.map((m) => {
          m.updateMatrix()
          m.geometry.deleteAttribute('uv')
          return m.geometry.applyMatrix4(m.matrix)
        })
        const combined = mergeGeometries(chunks)
        parent.remove(...parts)
        parent.add(new T.Mesh(combined, parts[0].material))
        chunks.forEach((g) => g.dispose())
      }
  }
  const aim = (name, x, y, z) => {
    const b = bones[name],
      dir = V(...meta.bones[name][2])
        .sub(rest[name])
        .normalize()
    const q = new T.Quaternion().setFromUnitVectors(dir, V(x, y, z).normalize())
    b.quaternion.copy(b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q))
  }
  function pose(sit, time) {
    const wave = Math.sin(time * 1.45 + i)
    root.position.y = 0.018 - meta.bottom * scale
    bones.spine_02.rotation.x = (sit ? 0.115 : 0.014) + wave * 0.009
    bones.head.rotation.set(
      0.018 + 0.025 * Math.sin(time * 1.2),
      0.14 * Math.sin(time * 0.77 + i),
      0.018 * wave,
    )
    for (const s of [-1, 1]) {
      const k = s > 0 ? 'l' : 'r'
      aim('upperarm_' + k, s * (0.22 + 0.045 * Math.cos(i * 7 + s)), -1, sit ? 0.36 : -0.09 + s * 0.046)
      aim(
        'lowerarm_' + k,
        sit ? -s * 0.25 : s * 0.063,
        sit ? -0.51 + 0.09 * s : -1,
        sit ? 1 : 0.21 + 0.12 * Math.cos(i * 7 + s),
      )
      aim('hand_' + k, -s * 0.11, sit ? -0.32 : -1, sit ? 1 : 0.18)
      aim('thigh_' + k, s * 0.094, sit ? 0.025 : -1, sit ? 1 : 0.048 + s * 0.065)
      aim('calf_' + k, s * 0.02, -1, sit ? 0.15 : -0.044)
      aim('foot_' + k, s * 0.11, -0.51, 1)
    }
    if (sit)
      root.position.y += 0.02 - bones.foot_l.getWorldPosition(V()).y + (rest.foot_l.y - meta.bottom) * scale
    root.updateMatrixWorld(true)
  }
  root.traverse((o) => {
    if (o.isMesh) o.castShadow = o.receiveShadow = true
  })
  return {
    root,
    pose,
    eyes: () => head.localToWorld(V(0, ey, ez)),
    seat: () => bones.thigh_l.getWorldPosition(V()).y - 0.087 * scale,
  }
}
