import * as T from 'three'
import { sculpture } from './street-props.js'
const { sin, cos } = Math
function animal(kind, coat, shade) {
  const bird = kind === 'hen' || kind === 'sparrow',
    cat = kind === 'cat',
    root = new T.Group()
  const cream = 0xf0e0c5,
    dark = 0x291f1e
  const body = sculpture(({ oval, cord }) => {
    oval(coat, 0, 0, 0, 0.129, 0.145, bird ? 0.195 : 0.32)
    oval(cream, 0, -0.034, 0.097, 0.119, 0.118, 0.16)
    if (bird) {
      for (let k = -3; k <= 3; k++) oval(dark, k * 0.019, 0.096, -0.16, 0.038, 0.041, 0.187).rotation.x = 0.54
    } else {
      cord(
        coat,
        0.028,
        [0, 0.06, -0.26],
        [0.083, 0.11, -0.44],
        [0.139, cat ? 0.32 : 0.21, -0.49],
        [0.19, 0.32, -0.41],
      )
      for (let j = -1; j <= 1; j++) oval(dark, 0.048, 0.111, j * 0.089, 0.074, 0.026, 0.056)
    }
  })
  const head = sculpture(({ oval, rings }) => {
    oval(coat, 0, -0.046, -0.038, 0.092, 0.14, 0.098)
    oval(coat, 0, 0.036, 0, 0.115, 0.108, 0.106)
    for (const s of [-1, 1]) {
      if (!bird)
        rings(
          coat,
          [
            [0.068, 0.053],
            [0.156, 0.041],
            [0.216, 0.001],
          ],
          8,
        ).position.x = s * 0.064
      oval(dark, s * (bird ? 0.08 : 0.053), 0.058, bird ? 0.068 : 0.095, 0.015, 0.018, 0.013)
    }
    if (bird) {
      rings(
        0xe4a130,
        [
          [0, 0.043],
          [0.107, 0.001],
        ],
        6,
      ).rotation.x = 1.5
      if (kind === 'hen')
        for (let i = 0; i < 4; i++) oval(0xc02f27, 0, 0.146, 0.063 - i * 0.04, 0.026, 0.04, 0.03)
    } else {
      const d = cat ? 0.042 : 0.088
      oval(cream, 0, 0.001, 0.102, 0.067, 0.048, d)
      oval(dark, 0, 0.024, 0.098 + d, 0.032, 0.021, 0.014)
    }
  })
  const limb = sculpture(({ cord, oval }) => {
    cord(bird ? 0xd18c32 : coat, bird ? 0.011 : 0.036, [0, 0, 0], [0, -0.12, -0.022], [0, -0.23, 0.008])
    oval(bird ? 0xda9d36 : cream, 0, -0.223, 0.028, 0.039, 0.023, 0.064)
  })
  const legs = []
  for (const s of [-1, 1])
    for (const k of bird ? [0] : [-1, 1]) {
      const m = limb.clone()
      m.position.set(s * 0.071, -0.044, k * 0.18)
      body.add(m)
      legs.push(m)
    }
  head.position.set(0, 0.126, bird ? 0.14 : 0.282)
  body.add(head)
  const shadow = new T.Mesh(new T.PlaneGeometry(0.57, 0.98), shade)
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.009
  root.add(body, shadow)
  root.scale.setScalar(cat ? 0.66 : kind === 'sparrow' ? 0.25 : bird ? 0.67 : 1)
  return { root, body, head, legs, shadow }
}
export function pets(scene, shade, ride) {
  // Each animal keeps a home range and its own pace.
  const pets = [
    ['Mực', 'dog', -0.84, 6.62, 0x574536],
    ['Vàng', 'dog', 216.9, -81, 0xbf7e41],
    ['Mít', 'cat', 0.9, 12, 0xcd914a],
    ['Mướp', 'cat', 24.88, -10, 0x776352],
    ['Mơ', 'hen', -0.83, 23, 0xa45c2e],
    ['Ớt', 'hen', 0.81, 25, 0x6d4933],
    ['Nâu', 'hen', 215.16, -94, 0x8b5433],
    ...Array.from({ length: 6 }, (_, i) => ['Sẻ ' + i, 'sparrow', -0.84 + i * 0.235, 5.96, 0x816855]),
  ].map(([name, kind, x, z, coat], i) => ({ name, kind, x, z, coat, i, escape: 0 }))
  const line = sculpture(({ cord }) => cord(0x262323, 0.009, [-2, 3.98, 5.96], [0, 3.72, 5.96], [2, 4, 5.96]))
  scene.add(line)
  const flock = []
  return function update(time, dt, minute, eye, wet, roster) {
    for (const m of flock) m.count = 0
    line.visible = Math.abs(eye.z - 6) < 19 && Math.abs(eye.x) < 10
    for (const a of pets) {
      const { kind, x, z, i } = a,
        bird = kind === 'sparrow',
        dog = kind === 'dog',
        cat = kind === 'cat',
        hen = kind === 'hen'
      const day = minute > 315 && minute < 1100
      const show = Math.hypot(x - eye.x, z - eye.z) < (bird ? 10 : 15) && ((!bird && !hen) || (day && !wet))
      if (a.model) a.model.root.visible = show
      if (!show) continue
      if (!a.model) {
        a.model = animal(kind, a.coat, shade)
        if (!bird) scene.add(a.model.root)
        else if (!flock.length) {
          for (const part of [a.model.body, a.model.head, a.model.legs[0]]) {
            const m = new T.InstancedMesh(part.geometry, part.material, part === a.model.legs[0] ? 12 : 6)
            m.frustumCulled = false
            flock.push(m)
            scene.add(m)
          }
        }
      }
      const { root, body, head, legs, shadow } = a.model
      const t = time * (0.78 + 0.052 * i) + i * 3.8
      let X = x,
        Z = z,
        Y = 0.011
      const reach = ride.mounted ? 4.3 : 1.56
      const alert =
        Math.hypot(eye.x - x, eye.z - z) < reach ||
        roster.some((p) => p.visible && Math.hypot(p.x - x, p.z - z) < 1.13)
      a.escape += ((alert || wet ? 1 : 0) - a.escape) * (1 - Math.exp(-dt * 4))
      const away = a.escape
      let step = 0
      if (bird) {
        Y = 3.72 + 0.07 * x * x
        root.rotation.y = i * 4.12
      } else if (cat) {
        const bike = ride.garage.find(
          (b) => b !== (ride.mounted ? ride.current : null) && Math.hypot(b.x - x, b.z - z) < 2.3,
        )
        if (bike && !wet && minute < 960) {
          X = bike.x
          Z = bike.z
          Y = (bike.y || 0) + 0.79
        }
        if (Y < 0.1) {
          const walk = minute >= 960 && !wet
          Z += walk ? 0.68 * sin(t * 0.56) : 0
          step = walk ? Math.abs(cos(t * 0.56)) : 0
          X += away * 0.29
          root.rotation.y = walk ? Math.PI * 0.5 * (1 - Math.tanh(6 * cos(t * 0.56))) : -1.4
        } else root.rotation.y = 1.5 + sin(t * 0.18) * 0.53
      } else if (hen) {
        const u = t * 0.38
        X = x + (0.32 * sin(u) - 0.31) * (1 - away)
        Z = z + 1.12 * cos(u)
        step = Math.abs(sin(u))
        root.rotation.y = Math.atan2(0.32 * cos(u), -1.12 * sin(u))
      } else {
        X = x + (x < 0 ? -1 : 1) * away * 0.36
        Z = z + 0.51 * away
        step = 4 * away * (1 - away)
        root.rotation.y = 0.38 + away * 0.76
      }
      const down = dog ? 1 - away : cat ? 0.74 * (1 - step) * (1 - away) : 0
      body.position.y = 0.286 - 0.14 * down + 0.005 * sin(3 * t)
      head.rotation.y = 0.48 * sin(t * 0.72)
      head.rotation.x = down * 0.61 + (hen ? Math.max(0, cos(t * 3)) ** 6 * 1.55 : 0.08 * sin(t * 3))
      legs.forEach(
        (m, j) => (m.rotation.x = (j === 0 || j === 3 ? 1 : -1) * step * 0.54 * sin(11 * t) + down * 1.19),
      )
      shadow.visible = !bird
      root.position.set(X, Y, Z)
      root.updateMatrixWorld(true)
      if (bird) {
        flock[0].setMatrixAt(flock[0].count++, body.matrixWorld)
        flock[1].setMatrixAt(flock[1].count++, head.matrixWorld)
        for (const leg of legs) flock[2].setMatrixAt(flock[2].count++, leg.matrixWorld)
      }
    }
    for (const m of flock) {
      m.visible = m.count > 0
      if (m.visible) m.instanceMatrix.needsUpdate = true
    }
    return pets
  }
}
