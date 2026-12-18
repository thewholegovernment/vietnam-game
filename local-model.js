import * as T from 'three'
import { tools, tailor } from './tailoring.js'
import { pack, motorcycle } from './fleet.js'
import { characterMaterial } from './portrait.js'
import { litMaterial } from './evening.js'

const models = new Map()
function body(a, low) {
  const key = a.i + ':' + low
  if (!models.has(key)) {
    const group = new T.Group()
    group.userData.age = 0
    tailor(group, [8, 5, 1, 6, 3, 0, 2, 7, 3, 4, 8, 2, 5, 0, 6, 7][a.i], 'local', 0.79, a.p.shirt, low)
    for (const part of group.children)
      part.traverse((m) => {
        if (m.isMesh)
          m.geometry.setAttribute(
            'joint',
            new T.BufferAttribute(
              new Float32Array(m.geometry.attributes.position.count).fill(part.userData.joint || 0),
              1,
            ),
          )
      })
    models.set(key, pack(group)[0])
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
      'attribute float joint;uniform vec4 gait,posture;uniform vec3 reachL,reachR;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
 float side=sign(joint), t=gait.x, pace=gait.y, sit=gait.z, ride=gait.w;
 float bend=sin(t)*side;
 float pelvis=-.445*sit-.04*ride;
 float bob=.014*pace*cos(t*2.)+posture.x;
 float scaleBody=smoothstep(.84,1.4,position.y);
 transformed.y+=pelvis+bob*scaleBody;
 transformed.z+=scaleBody*posture.z;
 if(abs(joint)==1.){
   float leg=clamp((.875-position.y)/.79,0.,1.);
   float knee=1.-abs(leg*2.-1.);
   float swing=max(0.,cos(t)*side);
   transformed.z+=pace*(leg*(.272*bend-.082*side)+knee*.13*swing);
   transformed.y+=leg*(pace*.089*swing-pelvis+ride*.14);
   transformed.z+=(sit+ride)*(.35*smoothstep(0.,.5,leg)-leg*.082*side);
   transformed.y+=knee*(.108*sit+.172*ride);
   transformed.x+=ride*.055*side;
 }else if(abs(joint)==2.){
   // Interpolate displacement along the sleeve, with the palm rigid.
   float wt=smoothstep(.11,.30,position.z);
   vec3 wrist=joint<0.?reachL:reachR;
   transformed+=wt*(wrist-vec3(.122*side,1.056+pelvis,.32));
   transformed.y-=.102*(1.-wt)*smoothstep(1.22,1.04+0.36,2.4-position.y);
 }else if(joint==3.){
   vec3 v=transformed-vec3(0.,1.47+pelvis,.09);
   float c=cos(posture.y),h=sin(posture.y);
   transformed.xz+=mat2(c,-h,h,c)*v.xz-v.xz;
   transformed.y-=v.z*posture.w;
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
    if (kind === 'bike0' || kind === 'bike2')
      g.add(motorcycle(kind === 'bike0' ? 'Vision' : 'AirBlade', { low: true, variant: 1 }))
    if (kind === 'helmet') {
      rings(
        0x284457,
        [
          [-0.023, 0.116, 0.14],
          [0.07, 0.118, 0.136],
          [0.124, 0.09, 0.104],
          [0.149, 0.03, 0.04],
          [0.15, 0, 0],
        ],
        16,
      )
      oval(0x22272e, 0, 0.01, 0.107, 0.107, 0.009, 0.083)
    }
    if (kind === 'cloth') {
      const plane = new T.PlaneGeometry(0.38, 0.53, 12, 6)
      const v = plane.attributes.position
      for (let j = 0; j < v.count; j++) v.setZ(j, 0.017 * Math.sin(v.getX(j) * 62) + 0.06 * v.getY(j))
      plane.computeVertexNormals()
      const m = new T.Mesh(plane, new T.MeshStandardMaterial({ color: 0xd1ba97 }))
      m.rotation.y = Math.PI
      g.add(m)
      cord(metal, 0.005, [-0.64, 0.26, 0], [0, 0.25, 0], [0.64, 0.26, 0])
    }
    if (kind === 'sticks')
      for (const j of [-1, 1])
        cord(bamboo, 0.004, [j * 0.013, -0.05, 0], [j * 0.01, 0.03, 0.025], [j * 0.005, 0.15, 0.04])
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
    if (kind === 'poncho')
      rings(
        0x295e83,
        [
          [0.52, 0.29, 0.46, 0.07],
          [1.1, 0.27, 0.24, 0.06],
          [1.28, 0.244, 0.215, 0.07],
          [1.38, 0.088, 0.086, 0.054],
        ],
        16,
      )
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
export function localModel(a, shade) {
  const actor = new T.Group()
  const u = {
    gait: { value: new T.Vector4() },
    posture: { value: new T.Vector4() },
    reachL: { value: new T.Vector3() },
    reachR: { value: new T.Vector3() },
  }
  const mesh = new T.Mesh(body(a, true), clothes(u))
  mesh.receiveShadow = true
  actor.add(mesh)
  const shadow = new T.Mesh(new T.PlaneGeometry(0.83, 0.94), shade)
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.01
  actor.add(shadow)
  const parts = {}
  function put(k, x, y, z, rx = 0, rz = 0) {
    if (!parts[k]) actor.add((parts[k] = accessory(k)))
    const m = parts[k]
    m.visible = true
    m.position.set(x, y, z)
    m.rotation.set(rx, 0, rz)
    return m
  }
  let sit = 0,
    pace = 0,
    ride = 0,
    yaw = a.yaw
  const handL = new T.Vector3(),
    handR = new T.Vector3()
  const L = u.reachL.value,
    R = u.reachR.value
  function display(time, dt, dist, viewer) {
    const child = a.p.age < 12,
      scale = child ? 0.73 : 0.96 + 0.043 * Math.cos(a.i * 4)
    actor.scale.setScalar(scale)
    mesh.geometry = body(a, dist > 4.2)
    actor.position.set(a.x, a.floor || (Math.abs(a.z + 41) < 7 ? 0.022 : 0.003), a.z)
    const blend = 1 - Math.exp(-dt * 8)
    yaw += blend * Math.atan2(Math.sin(a.yaw - yaw), Math.cos(a.yaw - yaw))
    actor.rotation.y = yaw
    const k = a.action,
      t = time * (0.9 + 0.032 * (a.i % 6)) + a.i * 3.3
    const sitDown = ['coffee', 'eat', 'nap', 'chess', 'greens'].includes(k)
    const onBike = a.p.bike !== null && k === 'travel'
    sit += blend * (Number(sitDown) - sit)
    ride += blend * (Number(onBike) - ride)
    pace += blend * (Number(a.moving && !onBike) - pace)
    for (const m of Object.values(parts)) m.visible = false
    if (sitDown && a.place !== 'tea' && a.place !== 'noodles') put('stool', 0, 0, 0)
    if (a.p.bike !== null || k === 'repair' || k === 'wash') {
      const bike = put('bike' + (a.p.bike ?? 0), -0.49 * (1 - ride), 0, 0.08)
      bike.rotation.y = (1 - ride) * Math.PI * 0.5
    }
    if (onBike) put('helmet', 0, 1.48 + 0.023 * Math.cos(a.i), 0.16)
    if (a.wet && onBike && !a.stop) put('poncho', 0, 0, 0)
    const swing = 0.135 * Math.sin(a.phase) * pace
    const idle = 0.025 * Math.sin(t * 1.7)
    const left = handL.set(-0.178, 0.78 + idle, 0.145 + swing),
      right = handR.set(0.178, 0.78 - idle, 0.145 - swing)
    let nod = 0,
      turn = 0.23 * Math.sin(t * 0.67),
      lean = 0.012 * Math.sin(t)
    if (onBike) {
      left.set(-0.27, 1.035, 0.36)
      right.set(0.27, 1.035, 0.36)
      lean = 0.074
      if (a.stop > 0) {
        left.set(-0.15, 1.31, 0.22)
        right.set(0.16, 1.38, 0.19)
        nod = 0.38
      }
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
    } else if (k === 'phone') {
      left.set(-0.075, 1.24, 0.326)
      right.set(0.045, 1.214 + idle, 0.318)
      put('phone', -0.061, 1.24, 0.35, 0.36)
      nod = 0.51
      turn = 0
    } else if (k === 'coffee') {
      const sip = Math.max(0, Math.sin(0.87 * t + 0.68 * Math.sin(0.41 * t))) ** 3
      left.set(-0.13 + 0.09 * sip, 0.594 + 0.28 * sip, 0.336 - 0.127 * sip)
      put('cup', left.x, left.y - 0.056, left.z)
    } else if (k === 'eat' || k === 'greens') {
      left.set(-0.114, 0.59, 0.3)
      right.set(0.062, 0.671 + 0.234 * Math.max(0, Math.sin(t * 2)), 0.29)
      put('bowl', -0.025, 0.546, 0.335)
      if (k === 'eat') put('sticks', right.x, right.y, right.z, -0.81)
      nod = 0.35
    } else if (k === 'nap') {
      nod = 0.85
      turn = 0.13
      lean = 0.12
    } else if (k === 'chess') {
      if (a.i === 0) put('chess', 0, 0, 0.4)
      right.set(0.063, 0.35 + 0.075 * Math.cos(t), 0.36)
    } else if (k === 'shelter') {
      left.set(-0.07, 1.12, 0.23)
      right.set(0.09, 1.06, 0.25)
      nod = 0.25
    } else if (k === 'chat' || k === 'work') {
      const speaking =
        k === 'chat' && a.partner !== null && Math.sin(time * 1.21) * (a.i < a.partner ? 1 : -1) > 0
      if (speaking || (k === 'work' && Math.sin(t * 0.39) > 0.42))
        right.set(0.21, 0.99 + 0.15 * Math.sin(2 * t), 0.39)
      else if (Math.cos(0.36 * t) > 0.97) right.set(0.12, 1.46, 0.155)
      turn = 0.12 * Math.sin(t * 2)
      nod = speaking ? 0 : 0.22 * Math.max(0, Math.sin(3 * t))
    } else if (k === 'repair' || k === 'stretch' || k === 'setup') {
      lean = 0.21 * (1 + Math.sin(t))
      nod = lean * 2
      left.z = right.z = 0.37
    } else if (k === 'laundry' || k === 'collect') {
      put('cloth', 0, k === 'collect' ? 1.2 + idle : 1.45, 0.39)
      left.set(-0.2, 1.66 + idle, 0.33)
      right.set(0.21, 1.51 - idle, 0.3)
    }
    if (a.reaction || (dist < 2.8 && Math.sin(t * 0.41) > 0.76)) {
      const delta = Math.atan2(viewer.x - a.x, viewer.z - a.z) - yaw
      turn = Math.max(-0.89, Math.min(0.89, Math.atan2(Math.sin(delta), Math.cos(delta))))
      if (a.reaction && !onBike) right.set(0.22, 1.32, 0.28)
    }
    L.lerp(left, blend)
    R.lerp(right, blend)
    u.gait.value.set(a.phase, pace, sit, ride)
    u.posture.value.set(idle * 0.23, turn, lean, nod)
    actor.updateMatrixWorld(true)
  }
  return { actor, display }
}
