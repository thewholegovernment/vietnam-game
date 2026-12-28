import { followPalm, trayGrip } from './grips.mjs'
import { look } from './wardrobe.mjs'
import { skeleton } from './anatomy.js'
import * as T from 'three'
import { tools, tailor, rainCape } from './tailoring.js'
import { pack, motorcycle } from './fleet.js'
import { characterMaterial } from './portrait.js'
import { litMaterial } from './evening.js'

const models = new Map()
function body(a, low) {
  const outfit = look(a)
  const riding = (a.ownChassis && a.action !== 'buy') || (a.p.bike !== null && a.action === 'travel')
  const key = a.i + ':' + low + ':' + outfit + ':' + !!riding
  if (!models.has(key)) {
    const group = new T.Group()
    group.userData.age = 0
    group.userData.years = a.p.age
    group.userData.outfit = outfit
    group.userData.riding = riding
    group.userData.feminine = a.p.woman || [1, 2, 4, 7, 8, 12, 15, 20, 22, 24, 35].includes(a.i)
    group.userData.full = [6, 7, 9].includes(a.i)
    tailor(group, [8, 5, 1, 6, 3, 0, 2, 7, 3, 4, 8, 2, 5, 0, 6, 7][a.i % 16], 'local', 0.79, a.p.shirt, low)
    for (const part of group.children)
      part.traverse((m) => {
        if (m.isMesh) {
          const station = part === m ? m.geometry.userData.station : null
          m.geometry.setAttribute(
            'chain',
            new T.Float32BufferAttribute(
              station || new Float32Array(m.geometry.attributes.position.count).fill(3),
              1,
            ),
          )
          m.geometry.setAttribute(
            'joint',
            new T.BufferAttribute(
              new Float32Array(m.geometry.attributes.position.count).fill(part.userData.joint || 0),
              1,
            ),
          )
        }
      })
    const geo = pack(group)[0]
    geo.userData.bind = group.userData.bind
    models.set(key, geo)
  }
  return models.get(key)
}
// One draw per clothed figure. Joint labels keep moving hands, shoes and
// hair separate even where they touch the torso in the source pose.
function clothes(u) {
  const mat = litMaterial(characterMaterial()),
    before = mat.onBeforeCompile
  mat.customProgramCacheKey = () => 'local-motion-v1'
  mat.onBeforeCompile = (s, r) => {
    before.call(mat, s, r)
    Object.assign(s.uniforms, u)
    s.vertexShader =
      'attribute float chain,joint;uniform float lift;uniform mat4 links[12];uniform vec4 gait,posture;uniform vec3 reachL,reachR;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
 float side=sign(joint), t=gait.x, pace=gait.y, sit=gait.z, ride=gait.w;
 float twist=.095*pace*sin(t);
 float pelvis=-.445*sit-.04*ride;
 float bob=.014*pace*cos(t*2.)+posture.x;
 float scaleBody=smoothstep(.84,1.4,position.y);
 transformed.y+=pelvis+bob*scaleBody;
 transformed.z+=scaleBody*posture.z;
 // Shoulder counter-rotation fades out at the neck and waist.
 float chest=scaleBody*(1.-smoothstep(1.37,1.49,position.y));
 transformed.z-=position.x*twist*chest;
 transformed.x-=.014*pace*cos(t)*scaleBody;
 if(abs(joint)==1.||abs(joint)==2.){
   int i=(joint<0.?0:6)+(abs(joint)==1.?3:0);
   float distal=smoothstep(.72,1.28,chain);
   mat4 frame=(1.-distal)*links[i]+distal*links[i+1];
   if(chain>2.5)frame=links[i+2];
   transformed=(frame*vec4(position,1.)).xyz;
   vNormal=normalize(normalMatrix*mat3(frame)*normal);
 }else if(joint==4.){
   float u=position.y-.875;
   float hem=1.-smoothstep(-.047,.295,u);
   float roll=.271+.009*sin(position.x*38.)+.008*cos(position.z*42.);
   float raised=1.-smoothstep(.264,.338,u);
   transformed.y+=lift*raised*(roll-u+u*.106);
   transformed.z+=lift*raised*(.012*sin(76.*u)+.013)*smoothstep(.02,.17,position.z);
   transformed.x*=1.-lift*hem*.068;
 }else if(joint==3.){
   vec3 v=transformed-vec3(0.,1.47+pelvis,.09);
   float c=cos(posture.y),h=sin(posture.y);
   transformed.xz+=mat2(c,-h,h,c)*v.xz-v.xz;
   float pitch=posture.w*.62;
   vec2 yz=transformed.yz-vec2(1.42+pelvis,.086+posture.z);
   transformed.yz+=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch))*yz-yz;
 }
 #include <project_vertex>`,
      )
  }
  return mat
}

const cache = new Map()
const propMat = litMaterial(characterMaterial())
function accessory(kind) {
  if (!cache.has(kind)) {
    const g = new T.Group()
    g.userData.age = 0
    const { oval, cord, rings } = tools(g)
    const bamboo = 0xa57747,
      metal = 0x94999a,
      leaf = 0x519341
    if (kind === 'bike0' || kind === 'bike2') {
      const bike = motorcycle(kind === 'bike0' ? 'Vision' : 'AirBlade', { low: true, variant: 1 })
      bike.getObjectByName('Stands')?.removeFromParent()
      g.add(bike)
    }
    if (kind === 'toddler') {
      tailor(g, 1, 'seated', 0.345, 0xd3a054, true)
      for (const part of g.children) {
        part.position.multiplyScalar(0.49)
        part.scale.multiplyScalar(0.49)
      }
    }
    if (kind === 'baton') {
      cord(0x222328, 0.017, [0, -0.087, 0], [0, 0.065, 0])
      cord(0xfff6e3, 0.015, [0, 0.065, 0], [0, 0.399, 0])
      for (const y of [0.08, 0.33]) cord(0xbc3020, 0.016, [0, y, 0], [0, y + 0.034, 0])
    }
    if (kind === 'racket') {
      cord(0x2c437b, 0.009, [0, 0, 0], [0, 0.31, 0])
      const edge = Array.from({ length: 25 }, (_, j) => [
        0.107 * Math.sin((j * Math.PI) / 12),
        0.46 + 0.15 * Math.cos((j * Math.PI) / 12),
        0,
      ])
      cord(0xd44522, 0.009, ...edge)
      for (let j = -4; j <= 4; j++) {
        const r = Math.sqrt(1 - (j / 5) ** 2)
        cord(0xffefcd, 0.002, [j * 0.021, 0.46 - 0.15 * r, 0], [j * 0.021, 0.46 + 0.15 * r, 0])
        cord(0xffefcd, 0.002, [-0.107 * r, 0.46 + j * 0.03, 0], [0.107 * r, 0.46 + j * 0.03, 0])
      }
    }
    if (kind === 'indigo' || kind === 'ochre') {
      const color = kind === 'indigo' ? 0x385587 : 0xc67939
      for (const y of [0.0, 0.045]) for (const z of [-0.122, 0.122]) oval(color, 0, y, z, 0.176, 0.028, 0.027)
      for (const [w, h, d, y, c] of [
        [0.338, 0.055, 0.26, 0, color],
        [0.323, 0.048, 0.25, 0.05, color],
        [0.305, 0.016, 0.25, 0.027, 0xead6af],
        [0.04, 0.108, 0.265, 0.025, 0xf2e2c6],
      ]) {
        const panel = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color: c }))
        panel.position.set(w < 0.1 ? 0.09 : 0, y, 0)
        g.add(panel)
      }
    }
    if (kind === 'movingBox') {
      for (const [color, w, h, d, y] of [
        [0xb78350, 0.39, 0.29, 0.315, 0],
        [0xe0bb7b, 0.052, 0.293, 0.318, 0],
        [0xf0e4cb, 0.116, 0.066, 0.319, -0.056],
      ]) {
        const panel = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color }))
        panel.position.y = y
        g.add(panel)
      }
    }
    if (kind === 'crate') {
      const m = new T.Mesh(
        new T.BoxGeometry(0.39, 0.22, 0.31),
        new T.MeshStandardMaterial({ color: 0x286e4b }),
      )
      g.add(m)
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) oval(0xe69228, j * 0.116, 0.13, i * 0.093, 0.052, 0.056, 0.053)
    }
    if (kind === 'tickets') {
      for (let i = -4; i <= 4; i++) {
        const m = new T.Mesh(
          new T.BoxGeometry(0.081, 0.16, 0.003),
          new T.MeshStandardMaterial({ color: [0xe0a336, 0xc94340, 0x91bbac][(i + 4) % 3] }),
        )
        m.position.set(i * 0.018, 0.05, 0.004 * i)
        m.rotation.z = -i * 0.16
        g.add(m)
      }
    }
    if (kind === 'cat') {
      const fur = 0xaa7145
      oval(fur, 0, 0.16, 0, 0.081, 0.084, 0.165)
      oval(fur, 0, 0.13, -0.151, 0.065, 0.061, 0.067)
      for (const s of [-1, 1]) {
        for (const z of [-0.086, 0.104])
          cord(fur, 0.019, [0.046 * s, 0.012, z], [0.048 * s, 0.11, z + 0.018], [0.05 * s, 0.165, z])
        rings(
          fur,
          [
            [0.16, 0.028],
            [0.21, 0.002],
          ],
          6,
        ).position.set(0.038 * s, 0, -0.155)
        oval(0x242019, 0.026 * s, 0.134, -0.21, 0.006, 0.008, 0.004)
      }
      cord(fur, 0.014, [0, 0.15, 0.098], [0.036, 0.2, 0.185], [0.052, 0.35, 0.232], [0.014, 0.38, 0.237])
    }
    if (kind === 'cigarette') {
      cord(0xe9e5d7, 0.004, [0, 0, 0], [0, 0.003, 0.03], [0, 0.005, 0.062])
      oval(0xc04d29, 0, 0.005, 0.063, 0.004, 0.004, 0.004)
    }
    if (kind === 'notebook') {
      for (const side of [-1, 1]) {
        const page = new T.Mesh(
          new T.BoxGeometry(0.132, 0.014, 0.19),
          new T.MeshStandardMaterial({ color: 0xfbf2d7 }),
        )
        page.position.set(side * 0.068, 0, 0)
        g.add(page)
        for (let j = -4; j < 5; j++)
          cord(0x93a6bc, 0.0016, [side * 0.016, 0.008, 0.018 * j], [side * 0.119, 0.008, 0.018 * j])
      }
    }
    if (kind === 'pen') {
      cord(0x245784, 0.005, [0, -0.055, 0.025], [0.019, 0.074, -0.018])
      cord(0xf8cda6, 0.004, [0, -0.063, 0.026], [0, -0.055, 0.025])
    }
    if (kind === 'deskFan') {
      oval(0x478283, 0, 0.021, 0, 0.124, 0.023, 0.116)
      cord(0x548688, 0.021, [0, 0, 0], [0, 0.259, 0])
      oval(0x52888a, 0, 0.262, 0, 0.079, 0.067, 0.089)
      for (let i = 0; i < 3; i++) {
        const t = (i * 2 * Math.PI) / 3
        oval(
          0x78b7ae,
          0.084 * Math.sin(t),
          0.262 + 0.084 * Math.cos(t),
          0.086,
          0.054,
          0.081,
          0.014,
        ).rotation.z = -t
      }
      for (const radius of [0.08, 0.176]) {
        cord(
          0x949c96,
          0.005,
          ...Array.from({ length: 23 }, (_, i) => [
            radius * Math.sin((i * Math.PI) / 11),
            0.262 + radius * Math.cos((i * Math.PI) / 11),
            0.112,
          ]),
        )
      }
      for (let i = 0; i < 12; i++)
        cord(
          0xbec8c4,
          0.003,
          [0, 0.262, 0.143],
          [0.176 * Math.sin((i * Math.PI) / 6), 0.262 + 0.176 * Math.cos((i * Math.PI) / 6), 0.112],
        )
      oval(0x426665, 0, 0.262, 0.137, 0.039, 0.039, 0.017)
    }
    if (kind === 'herbs') {
      oval(0x9f3626, 0, 0.034, 0, 0.145, 0.045, 0.134)
      for (let i = 0; i < 13; i++)
        oval(
          i % 2 ? 0x467f32 : 0x749e3b,
          0.08 * Math.cos(i * 2),
          0.069 + 0.025 * Math.sin(i),
          0.081 * Math.sin(i * 2),
          0.042,
          0.026,
          0.062,
        ).rotation.y = i
    }
    if (kind === 'spanner') {
      cord(0x858983, 0.009, [0, 0, 0], [0, -0.05, 0.06], [0, -0.104, 0.12])
      for (const s of [-1, 1])
        cord(0x868b88, 0.006, [0, -0.104, 0.12], [0.014 * s, -0.12, 0.128], [0.013 * s, -0.129, 0.145])
    }
    if (kind === 'table') {
      rings(
        0x44769a,
        [
          [-0.032, 0.32],
          [0, 0.32],
          [0, 0.001],
        ],
        8,
      )
      for (const x of [-0.15, 0.15])
        for (const z of [-0.15, 0.15]) cord(metal, 0.013, [x, -0.39, z], [x, -0.16, z], [x, 0, z])
    }
    if (kind === 'chair' || kind === 'sling') {
      const sling = kind === 'sling'
      const geo = new T.PlaneGeometry(sling ? 0.57 : 0.43, sling ? 1.94 : 1.22, 12, 24)
      const p = geo.attributes.position
      for (let j = 0; j < p.count; j++) {
        const x = p.getX(j),
          v = p.getY(j)
        p.setXYZ(
          j,
          x,
          sling ? 0.336 + 0.5 * v * v + 1.7 * x * x : 0.337 + Math.max(0, v) * 0.964,
          v < 0 ? -v * 0.76 : -v * 0.46,
        )
      }
      geo.computeVertexNormals()
      const fabric = new T.Mesh(geo, new T.MeshStandardMaterial({ color: sling ? 0x3c644e : 0x33516b }))
      g.add(fabric)
      for (const s of [-1, 1]) {
        const x = s * (sling ? 0.28 : 0.214)
        cord(
          metal,
          0.015,
          [x, sling ? 0.94 : 0.923, sling ? -0.45 : -0.28],
          [x, 0.35, 0],
          [x, sling ? 0.94 : 0.34, sling ? 0.73 : 0.46],
        )
        cord(metal, 0.017, [x, 0.01, -0.33], [x, 0.19, 0.04], [x, 0.34, 0.39])
        cord(metal, 0.017, [x, 0.01, 0.37], [x, 0.19, 0.04], [x, 0.46, -0.095])
      }
    }
    if (kind === 'cloth' || kind === 'sheet') {
      const plane = new T.PlaneGeometry(0.38, 0.53, 12, 6)
      const v = plane.attributes.position
      for (let j = 0; j < v.count; j++) v.setZ(j, 0.017 * Math.sin(v.getX(j) * 62) + 0.06 * v.getY(j))
      plane.computeVertexNormals()
      const m = new T.Mesh(plane, new T.MeshStandardMaterial({ color: 0xd1ba97 }))
      m.rotation.y = kind === 'sheet' ? 0 : Math.PI
      g.add(m)
      if (kind === 'cloth') cord(metal, 0.005, [-0.64, 0.26, 0], [0, 0.25, 0], [0.64, 0.26, 0])
    }
    if (kind === 'sticks' || kind === 'upperStick') {
      cord(bamboo, 0.004, [0, -0.072, 0], [0, 0, 0], [0, 0.157, 0])
      cord(0x862a1b, 0.0045, [0, -0.065, 0], [0, -0.052, 0])
    }
    if (kind === 'mouthful') {
      for (let j = -1; j <= 1; j++) oval(j === 0 ? leaf : 0xf1d9a8, j * 0.009, 0, 0, 0.011, 0.008, 0.015)
    }
    if (kind === 'broom') {
      cord(bamboo, 0.014, [0, -0.53, 0], [0, 0, 0], [0, 0.32, 0])
      for (let j = -8; j <= 8; j++)
        cord(
          j % 2 ? 0xb18648 : 0xc19b59,
          0.019,
          [0, -0.47, 0],
          [0.009 * j, -0.65, 0],
          [0.022 * j, -0.89, 0.065],
        )
      for (let j = 0; j < 3; j++) oval(0x713529, 0, -0.51 - 0.022 * j, 0, 0.046, 0.013, 0.032)
    }
    if (kind === 'phone') {
      oval(0x151820, 0, 0.025, 0.026, 0.042, 0.083, 0.011)
      oval(0x759ba1, 0, 0.023, 0.015, 0.037, 0.067, 0.004)
    }
    if (kind === 'bag') {
      for (const j of [-1, 1])
        cord(0xe1bc65, 0.009, [-0.067, -0.14, j * 0.042], [0, 0, 0], [0.069, -0.14, j * 0.042])
      oval(0xd49f3f, 0, -0.22, 0, 0.113, 0.135, 0.099)
      for (let j = -2; j <= 2; j++)
        oval(leaf, j * 0.026, -0.105, 0.026 * j, 0.031, 0.101, 0.034).rotation.z = -j * 0.28
    }
    if (kind === 'teaTray') {
      rings(
        metal,
        [
          [0, 0.001],
          [0, 0.174],
          [0.018, 0.187],
          [0.022, 0.182],
          [0.006, 0.171],
          [0.006, 0.001],
        ],
        24,
      )
      for (const side of [-1, 1]) {
        const x = side * 0.076
        cord(side < 0 ? 0x81452b : 0xd0923e, 0.042, [x, 0.008, 0], [x, 0.121, 0])
        cord(0xf4e9cc, 0.044, [x, 0.12, 0], [x, 0.126, 0])
        cord(leaf, 0.003, [x, 0.125, 0], [x + 0.023 * side, 0.186, 0.018])
      }
    }
    if (kind === 'cup') {
      rings(
        0x9f5a2c,
        [
          [0, 0.027],
          [0.124, 0.045],
          [0.126, 0.041],
          [0.117, 0.041],
        ],
        14,
      )
      oval(0x66351d, 0, 0.12, 0, 0.04, 0.003, 0.04)
      cord(0xe4dec1, 0.003, [0, 0.1, 0], [0, 0.185, -0.021], [0, 0.216, -0.045])
    }
    if (kind === 'pail' || kind === 'bowl') {
      const bowl = kind === 'bowl'
      rings(
        bowl ? 0xe9ede2 : 0x205284,
        [
          [0, 0.065],
          [bowl ? 0.07 : 0.19, 0.114],
          [bowl ? 0.074 : 0.197, 0.107],
          [0.01, 0.055],
        ],
        22,
      )
      oval(bowl ? 0x92421f : 0x779498, 0, bowl ? 0.059 : 0.14, 0, 0.096, 0.009, 0.096)
      if (bowl)
        for (let i = -3; i <= 3; i++)
          oval(leaf, i * 0.021, 0.069, 0.046 * Math.sin(i * 4), 0.014, 0.009, 0.025)
    }
    if (kind === 'stool') {
      rings(
        0xb42f21,
        [
          [0.296, 0.174],
          [0.34, 0.17],
          [0.34, 0.001],
        ],
        8,
      )
      for (const j of [-1, 1])
        for (const k of [-1, 1])
          cord(
            0xba3724,
            0.021,
            [j * 0.132, 0, k * 0.132],
            [j * 0.11, 0.15, k * 0.11],
            [j * 0.096, 0.315, k * 0.096],
          )
    }
    if (kind === 'hose') {
      cord(
        0x34835b,
        0.012,
        [0, 0, 0],
        [0.17, -0.38, 0],
        [0.3, -0.86, 0.17],
        [0.54, -0.87, 0.36],
        [0.74, -0.87, 0.014],
      )
      for (let j = -1; j <= 1; j++)
        cord(0x9cbfc2, 0.003, [0, 0, 0], [j * 0.045, -0.23, 0.28], [j * 0.1, -0.85, 0.55])
    }
    if (kind === 'poncho' || kind === 'slicker') rainCape(g, kind === 'slicker')
    if (kind === 'chess') {
      rings(
        bamboo,
        [
          [0.17, 0.18],
          [0.185, 0.18],
          [0.185, 0.001],
        ],
        4,
      )
      for (let i = -2; i <= 2; i++)
        for (let j = -2; j <= 2; j++)
          if (i + j !== 0) oval(j < 0 ? 0xb6291e : 0x2d1a14, i * 0.038, 0.192, j * 0.037, 0.014, 0.006, 0.014)
    }
    cache.set(kind, pack(g)[0])
  }
  return new T.Mesh(cache.get(kind), propMat)
}
export function localModel(a, shade, motionOnly = false) {
  const actor = new T.Group()
  const rig = motionOnly ? { palette: null } : skeleton()
  const u = {
    lift: { value: 0 },
    links: { value: rig.palette },
    gait: { value: new T.Vector4() },
    posture: { value: new T.Vector4() },
    reachL: { value: new T.Vector3() },
    reachR: { value: new T.Vector3() },
  }
  const mesh = motionOnly ? null : new T.Mesh(body(a, true), clothes(u))
  if (mesh) mesh.receiveShadow = true
  if (mesh) actor.add(mesh)
  const shadow = new T.Mesh(new T.PlaneGeometry(0.83, 0.94), shade)
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.01
  actor.add(shadow)
  const parts = {}
  function put(k, x, y, z, rx = 0, rz = 0) {
    if (!parts[k]) actor.add((parts[k] = accessory(k)))
    const m = parts[k]
    m.name = k
    m.visible = true
    m.scale.setScalar(1)
    m.position.set(x, y, z)
    m.rotation.set(rx, 0, rz)
    return m
  }
  let sit = 0,
    pace = 0,
    ride = 0,
    yaw = a.yaw
  const sticksAxis = new T.Vector3(),
    up = new T.Vector3(0, 1, 0)
  const handRTarget = new T.Vector3()
  const handL = new T.Vector3(),
    handR = new T.Vector3()
  const L = u.reachL.value,
    R = u.reachR.value
  function display(time, dt, dist, viewer) {
    const child = a.p.age < 12,
      scale = child ? 0.73 : 0.96 + 0.043 * Math.cos(a.i * 4)
    actor.scale.setScalar(scale)
    if (mesh) mesh.geometry = body(a, dist > 3.3)
    actor.position.set(a.x, a.floor || (Math.abs(a.z + 41) < 7 ? 0.022 : 0.003), a.z)
    const blend = 1 - Math.exp(-dt * 8)
    yaw += blend * Math.atan2(Math.sin(a.yaw - yaw), Math.cos(a.yaw - yaw))
    if (a.ownChassis && a.seat === 1) yaw = a.yaw
    actor.rotation.y = yaw
    const k = a.action,
      t = time * (0.9 + 0.032 * (a.i % 6)) + a.i * 3.3
    const sitDown = [
      'stitch',
      'write',
      'teach',
      'read',
      'rice',
      'mend',
      'prep',
      'teaVisit',
      'coffee',
      'eat',
      'nap',
      'chess',
      'greens',
      'hammock',
      'fan',
      'feed',
      'repair',
    ].includes(k)
    const onBike = a.p.bike !== null && k === 'travel'
    sit += blend * (Number(sitDown) - sit)
    ride = a.seat ?? ride + blend * (Number(onBike) - ride)
    pace += blend * (Number(!!a.moving && !onBike) - pace)
    for (const m of Object.values(parts)) m.visible = false
    if (k === 'nap' || k === 'hammock')
      put(k === 'nap' ? 'chair' : 'sling', 0, 0, 0, 0, k === 'hammock' ? Math.sin(t) * 0.033 : 0)
    else if (sitDown && a.place !== 'tea' && a.place !== 'noodles') put('stool', 0, 0, 0)
    if ((!a.ownChassis && a.p.bike !== null) || k === 'repair' || k === 'wash') {
      const bike = put('bike' + (a.p.bike ?? 0), -0.24 * (1 - ride), 0, 0.61 * (1 - ride) + 0.025)
      bike.rotation.y = (1 - ride) * Math.PI * 0.5
      if (a.p.ride) {
        bike.position.set(1.24 * (1 - ride), 0, 0.025)
        bike.rotation.y = -a.yaw * (1 - ride)
      }
    }

    if (a.wet && !a.stop && (onBike || a.moving)) put(onBike ? 'poncho' : 'slicker', 0, 0, 0)
    const swing = 0.135 * Math.sin(a.phase) * pace
    const idle = 0.025 * Math.sin(t * 1.7) * (1 - pace)
    const left = handL.set(-0.199, 0.78 + idle - 0.25 * sit, 0.145 + swing + 0.122 * sit),
      right = handR.set(0.199, 0.78 - idle - 0.25 * sit, 0.145 - swing + 0.122 * sit)
    let nod = 0,
      turn = 0.23 * Math.sin(t * 0.67),
      lean = 0.012 * Math.sin(t)
    // Shared timing lets one resident pause and respond to the other.
    const attention = a.partner == null ? 0 : T.MathUtils.smoothstep(Math.sin(time * 0.91), 0.08, 0.86)
    if (['write', 'read', 'teach'].includes(k)) {
      const point = k === 'teach',
        reading = k === 'read'
      const stroke = Math.sin(t * 7.3)
      if (!point) put('notebook', 0, reading ? 0.747 : 0.56, 0.389, reading ? -0.79 : 0)
      left.set(-0.117, reading ? 0.75 : 0.588, 0.376)
      if (point) {
        right.set(0.046, 0.59 + 0.06 * attention, 0.286 + 0.288 * attention)
        turn = 0.15
      } else if (reading) right.set(0.12, 0.75, 0.371)
      else {
        right.set(
          0.052 + 0.04 * Math.sin(t * 1.52) * (1 - attention),
          0.641 + 0.082 * attention,
          0.35 + 0.013 * stroke * (1 - attention),
        )
        put('pen', right.x, right.y, right.z)
      }
      nod = reading ? 0.31 : 0.56
      lean = point ? 0.116 : 0.069
    } else if (k === 'mend') {
      put('deskFan', 0.025, 0.549, 0.464, 0, 0).rotation.y = -0.89
      const twist = Math.sin(t * 5) * (1 - attention)
      left.set(-0.091, 0.827, 0.437)
      right.set(0.128, 0.864 + 0.022 * twist, 0.294)
      put('spanner', right.x, right.y, right.z, 0, 0.31 * twist)
      nod = 0.365
      lean = 0.084
    } else if (k === 'prep') {
      put('herbs', 0, 0.552, 0.372)
      left.set(-0.09, 0.665, 0.362)
      right.set(0.087, 0.681 + 0.069 * Math.sin(t * 3), 0.342 + 0.038 * Math.cos(t * 3))
      nod = 0.49
    } else if (k === 'rice' || k === 'eat') {
      const cycle = (t * 0.265) % 1
      const ramp = (lo, hi) => T.MathUtils.smoothstep(cycle, lo, hi)
      const bite = (ramp(0.18, 0.47) - ramp(0.64, 0.95)) * (1 - attention)
      const pinch = ramp(0.07, 0.17) - ramp(0.54, 0.64)
      if (k === 'rice' && a.place?.endsWith('L')) put('herbs', 0.113, 0.552, 0.587).scale.setScalar(0.7)
      left.set(-0.108, 0.599 + 0.061 * bite, 0.341 - 0.027 * bite)
      put('bowl', left.x + 0.091, left.y - 0.05, left.z)
      const sticks = put('sticks', 0, 0, 0)
      const top = put('upperStick', 0, 0, 0)
      // A shared tip target makes the wrist describe an arc from bowl to lips.
      const tip = handRTarget.set(-0.014 + 0.014 * bite, 0.613 + 0.383 * bite, 0.344 - 0.195 * bite)
      const axis = sticksAxis.set(-0.49 - 0.39 * bite, -0.82 + 0.91 * bite, 0.28 - 0.69 * bite).normalize()
      right.copy(tip).addScaledVector(axis, -0.157)
      sticks.position.copy(right)
      sticks.quaternion.setFromUnitVectors(up, axis)
      top.position.copy(right)
      top.quaternion.copy(sticks.quaternion)
      top.translateX(0.014)
      top.rotateZ(-0.09 + 0.164 * pinch)
      if (cycle > 0.155 && cycle < 0.55 && attention < 0.5) put('mouthful', tip.x, tip.y, tip.z)
      nod = 0.36 - 0.19 * bite + 0.025 * Math.sin(42 * cycle) * ramp(0.56, 0.64)
      turn *= 0.12
    } else if (k === 'stitch') {
      // The operator pauses between seams to turn the work.
      const phase = time % 5.4
      const feed = Math.min(1, phase / 4)
      const reset = Math.sin((Math.PI * (phase - 4)) / 1.4)
      a.feed = phase < 4 ? feed : 1 - (phase - 4) / 1.4
      a.needle = phase < 4 ? Math.sin(phase * Math.PI * 12) : 0
      const lift = phase < 4 ? 0 : 0.065 * reset
      left.set(-0.112, 0.746 + lift, 0.29 + 0.112 * a.feed)
      right.set(0.125, 0.745 + lift * 0.5, 0.27 + 0.1 * a.feed)
      nod = 0.36 - lift * 3
      turn = 0.01 + 0.034 * Math.sin(t * 2)
      lean = 0.076 + 0.019 * a.feed
    } else if (a.bundle || ['receive', 'dropoff', 'pickupClothes', 'returnClothes'].includes(k)) {
      const reach = 0.31 + (a.exchange || 0) * 0.173
      if (a.bundle || a.exchange) {
        left.set(-0.161, 1.01 + idle, reach)
        right.set(0.161, 1.01 + idle, reach)
        if (a.bundle) put(a.bundle, 0, 0.956 + idle, reach)
      }
      nod = 0.14
    } else if (onBike) {
      left.set(-0.27, 1.035, 0.36)
      right.set(0.27, 1.035, 0.36)
      lean = 0.074
      if (a.wet && a.stop > 0) {
        left.set(-0.15, 1.31, 0.22)
        right.set(0.16, 1.38, 0.19)
        nod = 0.38
      }
    } else if (k === 'feed') {
      put('cat', 0.05, 0, 0.72, 0, 0.04 * Math.cos(t * 2))
      put('bowl', 0.05, 0, 0.475)
      lean = 0.17
      nod = 0.57
      right.set(0.067, 0.32 + 0.11 * Math.sin(t * 2), 0.42)
    } else if (k === 'fan') {
      const w = 0.32 + 0.067 * Math.sin(5 * t)
      left.set(-0.227, 0.78, w)
      put('sheet', -0.227, 0.765, w, -0.44, -0.27).scale.setScalar(0.49)
    } else if (k === 'smoke') {
      const puff = Math.max(0, Math.sin(t * 0.8))
      right.set(0.19 - 0.15 * puff, 1 + 0.41 * puff, 0.25 - 0.054 * puff)
      put('cigarette', right.x, right.y, right.z)
    } else if (k === 'crate' || (a.p.address === '47/37' && a.goal === 'crate' && k === 'travel')) {
      const y = 0.94 + 0.014 * Math.sin(a.phase * 2) * pace + idle * 0.24
      left.set(-0.2, y, 0.33)
      right.set(0.2, y, 0.33)
      put(a.p.address === '47/37' ? 'movingBox' : 'crate', 0, y, 0.33)
    } else if (k === 'carry') {
      left.set(-0.17, 1, 0.27)
      right.set(0.073, 1.17, 0.232)
      put('toddler', -0.145, 0.82 + idle * 0.4, 0.24).rotation.y = 2.4
    } else if (k === 'move' || k === 'setup') {
      const y = 0.396 + 0.278 * Math.max(0, Math.cos(t * 0.61))
      lean = 0.15
      nod = 0.4
      left.set(-0.19, y, 0.37)
      right.set(0.19, y, 0.37)
      if (k === 'move') put('table', 0, y, 0.47)
      else put('stool', 0, y - 0.34, 0.4)
    } else if (k === 'cover') {
      left.set(-0.24, 0.91, 0.35)
      right.set(0.24, 0.91, 0.35)
      put('sheet', 0, 0.88, 0.43, -1.24).scale.set(1.92, 1.3, 1)
    } else if (k === 'repair') {
      lean = 0.11
      nod = 0.6
      right.set(0.105, 0.374 + 0.035 * Math.sin(t * 4), 0.39)
      put('spanner', right.x, right.y, right.z, 0, 0.5 * Math.sin(4 * t))
    } else if (a.carry || k === 'pickup' || k === 'buy') {
      left.set(-0.238, 0.79, 0.15 + swing)
      put('bag', left.x, left.y, left.z, 0, idle * 3)
    } else if (k === 'sweep') {
      const sw = Math.sin(3.8 * t + 0.6 * Math.sin(t * 0.93))
      left.set(-0.084, 0.87, 0.36)
      right.set(0.026, 1.12, 0.32)
      put('broom', -0.084, 0.87, 0.36, -0.14, sw * 0.38)
      nod = 0.38
      lean = 0.113
    } else if (k === 'water' || k === 'wash') {
      left.set(-0.13, 0.88, 0.34)
      put('hose', -0.13, 0.88, 0.34)
      put('pail', -0.38, 0, 0.16)
      nod = 0.33
    } else if (k === 'rally') {
      right.set(0.18, 1.14 + 0.33 * a.stroke, 0.28 + 0.21 * a.stroke)
      nod = -0.32 * (1 - a.stroke)
      put('racket', right.x, right.y, right.z, 0.17 + 0.45 * a.stroke)
    } else if (k === 'tickets') {
      right.set(0.13, 1.16 + 0.06 * Math.sin(t * 3), 0.34)
      put('tickets', right.x, right.y, right.z)
    } else if (k === 'patrol') {
      turn = 0.56 * Math.sin(t * 0.72)
      right.set(0.228, 0.953 + idle, 0.217)
      put('baton', right.x, right.y, right.z, 2.54 + idle, -0.28)
    } else if (k === 'watch') {
      left.set(0.036, 1.02, 0.21)
      right.set(-0.073, 1.08, 0.23)
      nod = 0.29
    } else if (k === 'phone') {
      left.set(-0.075, 1.24, 0.326)
      right.set(0.045, 1.214 + idle, 0.318)
      put('phone', -0.061, 1.24, 0.35, 0.36)
      nod = 0.51
      turn = 0
    } else if (k === 'coffee' || k === 'teaVisit') {
      const sip = Math.max(0, Math.sin(0.87 * t + 0.68 * Math.sin(0.41 * t))) ** 3
      left.set(-0.13 + 0.09 * sip, 0.594 + 0.28 * sip, 0.336 - 0.127 * sip)
      put('cup', left.x + 0.03, left.y - 0.056, left.z, -0.12 * sip)
    } else if (k === 'greens') {
      left.set(-0.114, 0.59, 0.3)
      right.set(0.062, 0.671 + 0.234 * Math.max(0, Math.sin(t * 2)), 0.29)
      put('bowl', -0.025, 0.546, 0.335)
      nod = 0.35
    } else if (k === 'nap' || k === 'hammock') {
      nod = 0.85
      turn = 0.13
      lean = -0.115
      left.y = right.y = 0.55
    } else if (k === 'chess') {
      if (a.i === 0) put('chess', 0, 0, 0.4)
      right.set(0.063, 0.35 + 0.075 * Math.cos(t), 0.36)
    } else if (k === 'shelter') {
      left.set(-0.07, 1.12, 0.23)
      right.set(0.09, 1.06, 0.25)
      nod = 0.25
    } else if (k === 'work' && a.place === 'eastCafe') {
      const offer = 0.5 - 0.5 * Math.cos(0.92 * t)
      const y = trayGrip.height + 0.012 * offer + idle * 0.19
      const z = trayGrip.reach + 0.1 * offer
      left.set(-trayGrip.halfSpan, y, z)
      right.set(trayGrip.halfSpan, y, z)
      put('teaTray', 0, y + 0.023, z)
      lean = 0.034 * offer
      nod = 0.18 - 0.12 * offer
    } else if (k === 'chat' || k === 'work') {
      const speaking =
        k === 'chat' && a.partner !== null && Math.sin(time * 1.21) * (a.i < a.partner ? 1 : -1) > 0
      if (speaking || (k === 'work' && Math.sin(t * 0.39) > 0.42))
        right.set(0.21, 0.99 + 0.15 * Math.sin(2 * t), 0.39)
      else if (Math.cos(0.36 * t) > 0.97) right.set(0.12, 1.46, 0.155)
      turn = 0.12 * Math.sin(t * 2)
      nod = speaking ? 0 : 0.22 * Math.max(0, Math.sin(3 * t))
    } else if (k === 'stretch') {
      lean = 0.11 * (1 + Math.sin(t))
      nod = lean * 2
      left.z = right.z = 0.23
      left.y = right.y = 1.55 + 0.24 * Math.sin(t)
    } else if (k === 'laundry' || k === 'collect') {
      put('cloth', 0, k === 'collect' ? 1.2 + idle : 1.45, 0.39)
      left.set(-0.2, 1.66 + idle, 0.33)
      right.set(0.21, 1.51 - idle, 0.3)
    }
    if (a.partner != null && ['mend', 'rice', 'teaVisit', 'write', 'teach'].includes(k)) {
      const speaking = Math.sin(time * 1.38) * (a.i < a.partner ? 1 : -1)

      turn += attention * (a.place.endsWith('L') ? 0.24 : -0.24)
      nod = nod * (1 - attention) + attention * 0.116 * speaking
      if (k === 'teaVisit') right.set(0.146, 0.59 + 0.241 * attention, 0.264 + 0.17 * attention)
    }
    if (k === 'move' || k === 'setup') {
      lean = 0.18
      nod = 0.38
    }
    if (k !== 'stitch' && viewer && (a.greeting || a.reaction || (dist < 2.8 && Math.sin(t * 0.41) > 0.76))) {
      const delta = Math.atan2(viewer.x - a.x, viewer.z - a.z) - yaw
      turn = Math.max(-0.89, Math.min(0.89, Math.atan2(Math.sin(delta), Math.cos(delta))))
      if (a.greeting && k === 'chat') right.set(0.28 + 0.035 * Math.sin(time * 14), 1.42, 0.24)
      if (a.reaction && !onBike) right.set(0.22, 1.32, 0.28)
    }
    // The right hand follows the lifting hem, leaving the fan hand free.
    const cycle = (time + a.i * 7.19) % 28
    const lift = look(a) === 'roll'
    u.lift.value = lift
      ? T.MathUtils.smoothstep(cycle, 0.7, 1.55) * (1 - T.MathUtils.smoothstep(cycle, 25, 26))
      : 0
    if (lift && cycle < 2.4 && cycle > 0.12) {
      right.lerp(
        handRTarget.set(0.101, 0.813 - 0.445 * sit + 0.265 * u.lift.value, 0.219),
        T.MathUtils.smoothstep(cycle, 0.12, 0.65) * (1 - T.MathUtils.smoothstep(cycle, 1.56, 2.4)),
      )
    }
    if (!onBike && !a.greeting && !a.reaction && ['chat', 'fan', 'stretch', 'work', 'chess'].includes(k)) {
      const wipe =
        T.MathUtils.smoothstep(cycle, 12, 12.52) * (1 - T.MathUtils.smoothstep(cycle, 13.16, 13.72))
      const tug = T.MathUtils.smoothstep(cycle, 21, 21.45) * (1 - T.MathUtils.smoothstep(cycle, 21.68, 22.1))
      if (wipe) {
        right.lerp(handRTarget.set(0.09 - 0.117 * (cycle - 12.5), 1.498 - 0.445 * sit, 0.211), wipe)
        nod += 0.12 * wipe
      }
      if (tug && !lift) right.lerp(handRTarget.set(0.148, 0.81 - 0.445 * sit - 0.034 * tug, 0.115), tug)
    }
    // Keep the contact point on a hand-held prop during a pose blend.
    L.lerp(left, blend)
    R.lerp(right, blend)
    followPalm(parts, k, -1, handRTarget.subVectors(L, left))
    followPalm(parts, k, 1, handRTarget.subVectors(R, right))
    const posture = u.posture.value
    const follow = 1 - Math.exp(-dt * 12)
    posture.x = idle * 0.23
    posture.y += (turn - posture.y) * follow
    posture.z += (lean - posture.z) * blend
    posture.w += (nod - posture.w) * follow
    if (mesh)
      rig.pose(
        mesh.geometry.userData.bind,
        L,
        R,
        a.phase,
        pace,
        sit,
        ride,
        posture.z,
        Math.sin(ride * Math.PI),
      )
    u.gait.value.set(a.phase, pace, sit, ride)
    if (!motionOnly) actor.updateMatrixWorld(true)
  }
  return { actor, display, signals: u, parts }
}
