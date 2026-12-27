import { furnish } from './tenant-room.js'
import * as T from 'three'
import { label } from './street-props.js'

// The saved day and clock are the source of truth, including a first visit years later.
export function phase(day, minute) {
  if (day === 1) return 'original'
  if (day === 2) return minute < 720 ? 'courses' : 'jambs'
  if (day === 3) return minute < 720 ? 'lintel' : 'render'
  return 'finished'
}

// Build in house-local coordinates. The existing porch slab, columns, rear room
// and upper floors stay in the static batches. Only the changing span lives here.
export function renovation(scene, frame, width, H, { cube, plaster, metal, glass, enamel }) {
  const cache = new Map()
  const clearPane = glass.clone()
  clearPane.opacity = 0.055
  const e = width / 2 - 0.045,
    base = 0.153,
    top = H - 0.49
  const left = -1.16,
    right = -0.19,
    a = 0.125,
    b = 1.16,
    sill = 1.013,
    head = 2.389
  function build(stage) {
    const root = new T.Group(),
      sets = new Map()
    root.name = '47/37 · ' + stage
    const obj = new T.Object3D()
    function box(mat, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
      obj.position.set(x, y, z)
      obj.rotation.set(rx, ry, rz)
      obj.scale.set(w, h, d)
      obj.updateMatrix()
      if (!sets.has(mat)) sets.set(mat, [])
      sets.get(mat).push([new T.Matrix4().multiplyMatrices(frame, obj.matrix), color])
    }
    function span(mat, c, x0, x1, y0, y1, z, d) {
      box(mat, c, (x0 + x1) / 2, (y0 + y1) / 2, z, x1 - x0, y1 - y0, d)
    }
    const piers = [
      [-e, left],
      [right, a],
      [b, e],
    ]
    const finish = stage === 'finished'
    const teal = 0x175450,
      ivory = 0xeee6cc,
      concrete = 0x948b7b
    if (stage === 'original') {
      for (const s of [-1, 1]) {
        const angle = s * 0.9
        for (let j = 0; j < 12; j++) {
          const u = (j - 5.5) * 0.071
          box(
            metal,
            0x405957,
            s * (width / 2 - 0.28) + u * Math.cos(angle),
            1.39,
            -0.34 - u * Math.sin(angle),
            0.068,
            2.48,
            0.054,
            0,
            angle,
          )
        }
        for (const y of [0.21, 0.89, 2.55])
          box(metal, 0x637574, s * (width / 2 - 0.28), y, -0.29, 0.86, 0.069, 0.055, 0, angle)
      }
    } else if (stage === 'courses' || stage === 'jambs' || stage === 'lintel') {
      // Stretcher bond. Clip the last brick at each jamb, leaving real openings.
      const fired = [0xc75d35, 0xb95029, 0xcd6842, 0xb45232, 0xa64a2a, 0xd47649]
      function lay(x0, x1, start, end) {
        span(plaster, 0xc2b49f, x0, x1, base + start * 0.086, base + end * 0.086, 0.011, 0.147)
        for (let row = start; row < end; row++) {
          for (let i = 0; i * 0.213 - (row % 2) * 0.1065 < x1 - x0; i++) {
            const x = x0 + i * 0.213 - (row % 2) * 0.1065
            const l = Math.max(x0, x),
              r = Math.min(x1, x + 0.213)
            if (r - l < 0.014) continue
            const y = base + row * 0.086
            span(
              plaster,
              fired[(row * 13 + i * 7 + row * i * 3) % 6],
              l + 0.004,
              r - 0.004,
              y + 0.004,
              y + 0.081,
              0.012,
              0.169 + 0.005 * Math.sin(row * 5 + i),
            )
          }
        }
      }
      lay(a, b, 0, 10)
      piers.forEach(([l, r], i) => lay(l, r, 0, stage === 'courses' ? [14, 18, 12][i] : 26))
      if (stage === 'lintel') {
        span(plaster, concrete, -e, e, head, head + 0.18, 0.012, 0.209)
        lay(-e, e, 29, 35)
        span(plaster, concrete, -e, e, head + 0.18, base + 29 * 0.086, 0.01, 0.18)
        span(plaster, concrete, -e, e, base + 35 * 0.086, top, 0.01, 0.18)
      }
    } else {
      const wall = finish ? 0xf1dfb6 : 0xb0a899
      for (const [l, r] of piers) span(plaster, wall, l, r, base, head, 0, 0.215)
      span(plaster, wall, a, b, base, sill, 0, 0.215)
      span(plaster, wall, -e, e, head, top, 0, 0.215)
      span(plaster, finish ? ivory : concrete, a - 0.062, b + 0.062, sill - 0.066, sill, 0.06, 0.345)
      if (finish) {
        // Glazed dado and contrasting skirting, with inset grout joints.
        for (const [l, r] of [
          [-e, left],
          [right, e],
        ]) {
          const n = Math.round((r - l) / 0.213)
          span(plaster, ivory, l, r, base, sill - 0.073, 0.11, 0.009)
          for (let i = 0; i < n; i++)
            for (let j = 0; j < 4; j++) {
              const y = base + j * 0.196
              span(
                enamel,
                j === 0 ? 0x225654 : (i + j) % 2 ? 0x78aaa1 : 0x86b6ae,
                l + (i * (r - l)) / n + 0.003,
                l + ((i + 1) * (r - l)) / n - 0.003,
                y + 0.003,
                y + 0.193,
                0.12,
                0.017,
              )
            }
        }
        for (const [l, r, y] of [
          [left, right, base],
          [a, b, sill],
        ]) {
          const mid = (l + r) / 2
          for (const x of [l, r]) box(metal, teal, x, (y + head) / 2, 0.055, 0.068, head - y, 0.122)
          for (const h of [y + 0.028, 2.08, head - 0.025]) box(metal, teal, mid, h, 0.055, r - l, 0.058, 0.12)
          span(
            l === left ? glass : clearPane,
            0xa4c2c3,
            l + 0.035,
            r - 0.035,
            y + 0.04,
            head - 0.04,
            -0.025,
            0.012,
          )
          const bars = l === left ? 10 : 6
          for (let i = 1; i < bars; i++)
            box(metal, teal, l + (i * (r - l)) / bars, (y + head) / 2, 0.071, 0.019, head - y, 0.024)
          for (const h of [l === left ? 1.2 : 1.085, 1.79, 2.227])
            box(metal, teal, mid, h, 0.089, r - l, 0.025, 0.022)
          for (let i = 0; i < 5; i++)
            box(metal, teal, l + ((i + 0.5) * (r - l)) / 5, 2.23, 0.078, 0.018, 0.316, 0.021, 0, 0, 0.64)
          if (l === left) {
            span(metal, teal, l + 0.03, r - 0.03, y + 0.04, 0.89, 0.092, 0.047)
            for (let i = 0; i < 6; i++)
              box(metal, 0x306c65, l + 0.114 + i * 0.148, 0.535, 0.118, 0.127, 0.61, 0.022)
            box(metal, 0xd1b87b, r - 0.086, 1.08, 0.138, 0.036, 0.212, 0.065)
          } else {
            // A gathered curtain set behind the glazing.
            for (let i = 0; i < 5; i++)
              box(
                plaster,
                i % 2 ? 0xd4af87 : 0xffe9be,
                b - 0.075 - i * 0.031,
                1.51,
                -0.19,
                0.045,
                1.065,
                0.044,
                0,
                i % 2 ? 0.43 : -0.43,
              )
          }
        }
        // Deep drip hood with pressed-metal ribs and diagonal brackets.
        box(metal, teal, 0, 2.63, 0.42, width + 0.03, 0.056, 0.83, 0.17)
        for (let i = -13; i <= 13; i++) box(metal, 0x528379, i * 0.105, 2.667, 0.42, 0.021, 0.024, 0.82, 0.17)
        box(metal, teal, 0, 2.53, 0.825, width + 0.04, 0.105, 0.046)
        for (const x of [-1.29, 1.29]) box(metal, teal, x, 2.436, 0.397, 0.033, 0.035, 0.69, -0.47)
        for (let i = -5; i <= 5; i++) {
          const x = i * 0.23
          box(plaster, 0x483c30, x, 2.927, 0.115, 0.202, 0.196, 0.024)
          for (const s of [-1, 1])
            box(plaster, ivory, x, 2.927, 0.145, 0.029, 0.254, 0.05, 0, 0, (s * Math.PI) / 4)
        }
        const notes = new T.Group()
        notes.applyMatrix4(frame)
        root.add(notes)
        const board = (t) => label(notes, t, 0.62, 0.43, (a + b) / 2, 1.55, 0.119, 0, true)
        root.userData.vacancy = board(['CHO THUÊ PHÒNG', 'Có gác • WC riêng', 'Hỏi cô Nga số 47/24'])
        root.userData.taken = board(['ĐÃ CHO THUÊ', 'Cảm ơn!'])
      }
    }
    for (const [mat, list] of sets) {
      const mesh = new T.InstancedMesh(cube, mat, list.length)
      list.forEach(([m, c], i) => {
        mesh.setMatrixAt(i, m)
        mesh.setColorAt(i, new T.Color(c))
      })
      mesh.castShadow = mesh.receiveShadow = mat !== glass && mat !== clearPane
      root.add(mesh)
    }
    root.updateMatrixWorld(true)
    scene.add(root)
    return root
  }
  let active
  function update(state, renderer, worker) {
    const key = phase(state.day, state.time % 1440)
    if (!cache.has(key)) cache.set(key, build(key))
    const next = cache.get(key)
    if (active !== next) {
      if (active) active.visible = false
      active = next
      active.visible = true
      renderer.shadowMap.needsUpdate = true
    }
    if (key === 'finished') furnish(active, frame, state, worker)
    const { vacancy, taken } = active.userData
    if (vacancy) vacancy.visible = state.day < 7
    if (taken) taken.visible = state.day === 7
    return active
  }
  const seat = new T.Vector3(0.39, 0.327, -0.89).applyMatrix4(frame)
  update.station = { x: seat.x, y: seat.y, z: seat.z, yaw: Math.atan2(frame.elements[8], frame.elements[10]) }
  return update
}
