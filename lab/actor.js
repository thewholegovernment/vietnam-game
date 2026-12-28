import { expressions, eyes } from './face.js'
import { shoe } from './shoes.js'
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
  const [skin, shirt, pants] = palette[i].map((c) => new T.Color(c))
  const helmetPaint = new T.Color(0x125d47)
  // Keep the identity per instance. Close-up rigs are lent to different
  // residents, so no vertex buffer or cached geometry is mutated.
  const build = { value: 0 },
    dealer = { value: 0 }
  const patrol = { value: 0 }
  const stripes = { value: 1 }
  mat.userData.dyes = { shirt, pants, helmetPaint, stripes, build, dealer, patrol }
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {
      skin: { value: skin },
      helmetPaint: { value: helmetPaint },
      patrol,
      stripes,
      build,
      dealer,
      shirt: { value: shirt },
      pants: { value: pants },
      style: { value: i },
      sleeve: { value: meta.sleeve },
      hem: { value: meta.hem },
    })
    s.vertexShader =
      'uniform float build;attribute vec3 rest;attribute float cloth;varying vec3 P;varying float fabric;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      P=rest; fabric=cloth;
      float trunk=(1.-smoothstep(.14,.21,abs(P.x)))*smoothstep(-.22,.02,P.y)*(1.-smoothstep(.32,.5,P.y));
      float cheek=exp(-dot((P.yz-vec2(.656,.098))*vec2(27.,21.),(P.yz-vec2(.656,.098))*vec2(27.,21.)));
      transformed.x*=1.+build*(.105*trunk+.048*cheek);
      transformed.z+=.019*build*trunk*smoothstep(.0,.072,P.z);
      if(cloth>.5)transformed.z+=.0027*trunk*sin(91.*P.y+6.*sin(17.*P.x));`,
      )
    s.fragmentShader =
      `varying vec3 P;varying float fabric;uniform vec3 skin,shirt,pants,helmetPaint;uniform float patrol,dealer,stripes,style,sleeve,hem;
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
 float seam=abs(p.x-.131+.017*cos(p.y*11.));
 float fold=sin(96.*p.y+7.*sin(p.x*19.)+p.z*11.);
 tint=top?shirt:pants;
 tint*=1.+.064*fold*exp(-abs(p.y-waist)*9.)+.025*sin(540.*(p.x+p.y*.35));
 if(!top)tint*=1.-.19*(1.-smoothstep(.001,.004,seam));
 if(style==1.){
 vec2 q=mat2(.82,-.57,.57,.82)*P.xy*19.;
 q=fract(q)-.5;
 float r=length(q),a=atan(q.y,q.x);
 tint=mix(tint,vec3(.86,.49,.32),.82*(1.-smoothstep(.12,.17,r+.044*cos(5.*a))));
 if(r<.038)tint=vec3(.94,.73,.4);
 if(length((q-vec2(.18,.16))*vec2(1.,2.))<.095)tint=vec3(.26,.37,.16);
 }
 if(stripes>.5 && style==0. && top && (abs(p.y-.39)<.014||abs(p.y-.345)<.004))tint=vec3(.67,.8,.64);
 if(style==4.&&top)tint*=.76+.24*smoothstep(.09,.14,fract(p.y*48.));
 if(style==2.&&top)tint*=.83+.17*step(.035,fract(p.x*118.));
 if(top && p.z>.052 && p.x<.012 && style!=1.){
 tint*=.7;
 if(style!=0.&&length(vec2(p.x,mod(p.y,.067)-.033))<.005)tint=vec3(.69,.66,.58);}
 if(top && P.x>.047 && P.x<.139 && p.z>.046 && p.y>.258 && p.y<.367 && style!=1.){
 tint*=p.y>.356? .65:1.09;
 if(style==5.&&abs(p.y-.326)<.014)tint=vec3(.11,.32,.52);}
 if(dealer>.5 && top && P.z>.046){
 if(abs(P.y-.285)<.008)tint=vec3(.96,.23,.04);
 if(abs(P.x-.087)<.038&&abs(P.y-.339)<.018)tint=vec3(.93,.88,.71);
 }
 if(fabric>1.5)tint*=.82;
 if(fabric>2.5)tint=shirt*(style==0.? .44:1.14);
 float arm=(p.x-.176)*.66+(.466-p.y)*.751;
 if(p.x>.203&&p.y>.13&&abs(arm-(sleeve-.176)*1.45)<.014)tint*=style==4.?.46:.72;
 if(!top){
 float seam=abs(p.z-.009);
 if(seam<.002)tint*=.65;
 float pocket=abs(p.y-(waist-.041)-.9*(p.x-.1));
 if(pocket<.003&&p.x>.066&&p.z>.042&&p.y>waist-.085)tint*=.55;
 }
 if(style==0.&&top&&p.x<.004&&p.z>.054)tint=vec3(.015,.044,.03)+.13*step(.6,fract(p.y*194.));
 if(patrol>.5){
   if(p.x<.18 && abs(p.y-.088)<.023)tint=p.x<.031&&p.z>.05?vec3(.95,.59,.11):vec3(.045,.028,.015);
   if(top && p.z>.055 && abs(p.y-.329)<.014 && abs(p.x-.081)<.037)
     tint=P.x>0.?vec3(.48,.015,.009):vec3(.018,.052,.11);
   if(p.x>.101 && p.x<.204 && p.y>.444)tint=vec3(.51,.018,.008);
   if(p.x>.245 && abs(arm-(sleeve-.176)*1.45)<.026)tint=vec3(.93,.91,.75);
 }
 if(style==5.&&top&&p.y>.296&&p.y<.31&&P.x>.058&&P.x<.119&&p.z>.08)tint=vec3(.16,.24,.56);
 if(abs(p.y-waist)<.006||p.y-hem<.014)tint*=.56;
 tint*=.96+.105*grain+.035*sin(303.*P.y+21.*P.z+sin(P.x*46.)*3.);
 }else{
 vec3 eye=p-vec3(.03,.702,.132);
 tint*=1.-.34*spot(eye,vec3(.024,.014,.021))-.18*spot(p-vec3(.016,.65,.142),vec3(.016,.005,.009));
 tint=mix(tint,tint*vec3(1.25,.77,.75),.64*spot(p-vec3(.042,.67,.12),vec3(.023,.019,.035)));
 // Soft tapered eyebrow and upper lash shadows follow the facial surface.
 float u=(p.x-.012)/.042;
 float brow=.713+.006*sin(u*2.84)+.002*cos(style*1.9);
 float bw=.001+.0015*(1.-u)+.0005*grain;
 if(u>0.&&u<1.&&p.z>.107){
 float density=smoothstep(0.,.13,u)*(1.-smoothstep(.68,1.,u));
 tint=mix(tint,style==2.?vec3(.083,.068,.05):vec3(.022,.012,.008),density*(1.-smoothstep(.38,1.3,abs(p.y-brow)/bw)));}
 float lidX=(p.x-.031)/.014;
 float lash=.7038-.004*lidX*lidX+.0012*lidX;
 if(p.z>.12&&abs(lidX)<1.)tint*=1.-.68*(1.-smoothstep(.0001,.0016,abs(p.y-lash)));
 float lip=length(vec2(p.x/.024,(p.y-.629-p.x*.08)/.009));
 if(p.z>.134)tint=mix(tint,skin*vec3(.95,.45,.53),1.-smoothstep(.66,1.13,lip));
 if(p.z>.134)tint*=1.-.48*spot(vec3(p.x,p.y-.629-.0012*cos(p.x*228.),0.),vec3(.019,.001,.02));
 if(style==4.) tint*=1.-.54*spot(p-vec3(.009,.645,.144),vec3(.016,.004,.008));
 if(style==2.||style==4.)tint*=1.-.22*spot(p-vec3(.01,.615,.138),vec3(.036,.035,.026));
 if(style==2.||style==1.||style==4.){
 float line=sin(p.y*915.+cos(p.x*78.)*1.7);
 tint*=1.-.15*smoothstep(.78,.99,line)*spot(p-vec3(.015,.739,.14),vec3(.04,.014,.026));
 tint*=1.-.17*step(.959,noiseAt(P*428.))*smoothstep(.5,.67,p.y);}
 tint*=1.+grain*.074;
 }
 diffuseColor.rgb=fabric>4.5?helmetPaint:fabric>3.5?P:tint;
 `,
      )
  }
  return mat
}
const resources = new Map()
export async function load(i, level) {
  const file = level + i
  if (!resources.has(file)) resources.set(file, decode(file, level))
  return resources.get(file)
}
async function decode(i, level) {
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
  // Tuck the open ankle edge inside the shoe instead of leaving the instep exposed.
  const pos = g.attributes.position
  if (!level)
    for (let j = 0; j < pos.count; j++) {
      const y = pos.getY(j)
      if (y > meta.bottom + 0.1 || g.attributes.cloth.getX(j)) continue
      const p = meta.bones[pos.getX(j) > 0 ? 'foot_l' : 'foot_r'][1]
      const f = T.MathUtils.smoothstep(meta.bottom + 0.081 - y, 0, 0.05)
      pos.setX(j, T.MathUtils.lerp(pos.getX(j), p[0], 0.215 * f))
      pos.setZ(j, T.MathUtils.lerp(pos.getZ(j), p[2], 0.59 * f))
      pos.setY(j, y - 0.021 * f)
    }
  if (!level) expressions(g)
  g.computeVertexNormals()
  return { g, meta }
}
export async function actor(i, level = '') {
  return buildActor(i, level, await load(i, level))
}
export function buildActor(i, level, { g, meta }) {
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
  let look
  if (!level) {
    const hair = mat(i === 2 ? 0x66625f : 0x201a18),
      dark = mat(0x211813),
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
    if (helmet) crown.color = mesh.material.userData.dyes.helmetPaint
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
          0.025 * Math.sin(a * 6 + i) * front +
          0.083 * Math.sin(a * 2 + i) * front +
          0.014 * Math.sin(35 * a) * front
      const t = u * edge
      const R = Math.sin(t) * (1 + offset) * (helmet ? 1.17 : 1) * (u > 0.94 ? 1 - (u - 0.94) * 2.95 : 1)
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
    const gloss = mat(i === 2 ? 0x9c9994 : 0x33251e)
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
      // Tapering ribbons pick up the light along each swept lock. Roots overlap,
      // while the tips narrow to break up the silhouette without alpha sorting.
      const strand = (points, width, material) => {
        const curve = new T.CatmullRomCurve3(points.map((p) => V(...p)))
        const verts = [],
          triangles = []
        const centre = V(0, ey, ez - 0.071)
        for (let n = 0; n <= 16; n++) {
          const u = n / 16
          const p = curve.getPoint(u)
          const normal = p.clone().sub(centre).normalize()
          const side = curve.getTangent(u).cross(normal).normalize()
          const w = width * (0.025 + Math.sin(Math.PI * (0.1 + 0.9 * u)) ** 0.8)
          for (const k of [-1, 0, 1]) {
            verts.push(
              ...p
                .clone()
                .addScaledVector(side, k * w)
                .addScaledVector(normal, k ? 0 : w * 0.35)
                .toArray(),
            )
          }
          if (n)
            for (let k = 0; k < 2; k++) {
              const a = 3 * n + k
              triangles.push(a - 3, a, a - 2, a, a + 1, a - 2)
            }
        }
        const geo = new T.BufferGeometry()
        geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
        geo.setIndex(triangles)
        geo.computeVertexNormals()
        material.side = T.DoubleSide
        head.add(new T.Mesh(geo, material))
      }
      const flow = [0, -0.59, 0.8, 0.85, -0.99, 0.34][i]
      for (let k = 0; k < 178; k++) {
        const a = k * 2.4
        const t = Math.sin(k * 36.4)
        const front = Math.max(0, Math.cos(a))
        const length = 0.884 + 0.038 * t + 0.022 * Math.cos(k * 3)
        const row = Array.from({ length: 10 }, (_, j) => {
          const u = j / 9
          const dir = a + flow * (u - 1) + 0.021 * Math.sin(k + u * 7)
          const p = hairPoint(dir, 0.044 + u * length, 0.011 + 0.01 * t)
          p[1] += 0.006 * front * Math.sin(u * pi)
          if (u > 0.79) p[1] -= (u - 0.79) * front * (i === 5 ? 0.028 : i === 3 ? 0.022 : 0.013)
          return p
        })
        strand(row, (0.0026 + 0.0015 * t) * S, k % 7 === 0 ? gloss : hair)
      }
      for (const s of [-1, 1]) {
        for (let j = 0; j < 11; j++) {
          const a = s * (1.04 + j * 0.035)
          strand(
            [
              hairPoint(a, 0.68),
              hairPoint(a, 0.91),
              [s * 0.077 * S, ey + 0.014, ez - 0.025 - j * 0.003],
              [s * 0.071 * S, ey - 0.004 - 0.008 * Math.sin(j * 0.6), ez - 0.022 - j * 0.003],
            ],
            0.0027,
            j % 4 ? hair : gloss,
          )
        }
      }
      if (i === 3 || i === 5 || i === 4) {
        const side = i === 4 ? -1 : 1
        for (let j = 0; j < 36; j++) {
          const t = j / 35
          strand(
            [
              hairPoint(-side * 0.42, 0.46 + t * 0.19),
              hairPoint(-side * 0.19, 0.82 + 0.1 * t),
              [
                side * 0.034,
                ey + S * (0.089 - t * (i === 4 ? 0.019 : i === 3 ? 0.031 : 0.047)),
                ez + 0.031 + t * 0.002,
              ],
              [side * 0.066, ey + S * (0.054 - t * 0.04), ez + 0.006],
              [side * 0.073, ey + S * (0.018 - t * 0.042), ez - 0.022 - t * 0.01],
            ],
            0.0038,
            j % 6 ? hair : gloss,
          )
        }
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

    look = eyes(head, meta, oval)
    for (const s of [-1, 1]) {
      const X = s * ex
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
      const k = s > 0 ? 'l' : 'r',
        key = 'foot_' + k
      shoe(i, s, rest[key], V(...meta.bones['ball_' + k][2]), meta.bottom, scale, attach(key), mat, line)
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
  }
  const aim = (name, x, y, z) => {
    const b = bones[name],
      dir = V(...meta.bones[name][2])
        .sub(rest[name])
        .normalize()
    const q = new T.Quaternion().setFromUnitVectors(dir, V(x, y, z).normalize())
    b.quaternion.copy(b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q))
  }
  function expression(time, mood = 'Natural') {
    if (level) return
    const phase = time + i * 0.89
    const blinkPhase = (time + 1.21 + 0.46 * i) % (4.77 - i * 0.14)
    const blink = Math.exp(-(((blinkPhase - 0.8) / 0.074) ** 2))
    const warmth = [0.33, 0.66, 0.38, 0.49, 0.23, 0.58][i]
    const smile = mood === 'Smile' ? 1 : mood === 'Neutral' ? 0 : warmth + 0.19 * Math.sin(time * 1.44 + i)
    mesh.morphTargetInfluences[0] = smile
    mesh.morphTargetInfluences[1] = blink
    look(phase, blink)
  }
  function pose(sit, time, mood = 'Natural') {
    expression(time, mood)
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
      const foot = bones['foot_' + k]
      foot.quaternion.copy(foot.parent.getWorldQuaternion(new T.Quaternion()).invert())
      foot.rotateY(s * 0.115)
    }
    const ankle = bones.foot_l.getWorldPosition(V()).y
    root.position.y += 0.01 - ankle + (rest.foot_l.y - meta.bottom) * scale
    root.updateMatrixWorld(true)
  }
  root.traverse((o) => {
    if (o.isMesh) o.castShadow = o.receiveShadow = true
  })
  return {
    root,
    meta,
    bones,
    rest,
    scale,
    mesh,
    expression,
    pose,
    eyes: () => head.localToWorld(V(0, ey, ez)),
    seat: () => bones.thigh_l.getWorldPosition(V()).y - 0.087 * scale,
  }
}
