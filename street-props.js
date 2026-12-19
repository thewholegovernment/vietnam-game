import * as T from 'three'
import { tools } from './tailoring.js'
import { pack, packedMaterial } from './fleet.js'
import { litMaterial } from './evening.js'

const paint = litMaterial(packedMaterial(false))
export function sculpture(build) {
  const group = new T.Group()
  group.userData.age = 0
  group.userData.simple = true
  function box(color, x, y, z, w, h, d, angle = 0) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color }))
    m.position.set(x, y, z)
    m.rotation.z = angle
    group.add(m)
  }
  build({ ...tools(group), box })
  const mesh = new T.Mesh(pack(group)[0], paint)
  mesh.receiveShadow = true
  return mesh
}
const white = 0xf9eddb,
  red = 0xa5212b
export const occasions = {
  wedding: [
    1.61,
    -18.42,
    () =>
      sculpture(({ box, oval, cord }) => {
        for (const s of [-1, 1]) {
          box(white, s * 0.61, 2.76, 0, 1.31, 0.08, 4.1, -s * 0.3)
          box(red, s * 1.19, 2.48, 0, 0.05, 0.21, 4)
          for (const k of [-1, 1]) {
            box(white, s * 1.18, 1.24, k * 1.94, 0.056, 2.48, 0.056)
            for (let j = 0; j < 6; j++)
              cord(
                j % 2 ? red : white,
                0.045,
                [s * 1.18, 0, k * (1.9 - j * 0.04)],
                [s * 1.18, 1.1, k * 1.9],
                [s * 1.18, 2.55, k * (1.94 - j * 0.12)],
              )
            for (let j = 0; j < 18; j++)
              oval(
                [white, 0xe28892, 0xb93249, 0x498048][j % 4],
                s * 1.18,
                1.21 + 0.16 * Math.sin(j * 7),
                k * 1.9 + 0.128 * Math.cos(j * 4),
                0.078,
                0.074,
                0.07,
              )
          }
          for (let j = 0; j < 12; j++) oval(red, s * 1.19, 2.4, j * 0.33 - 1.84, 0.06, 0.13, 0.18)
        }
        for (let j = -5; j <= 5; j++)
          oval(0xffdf85, 0, 2.69 - 0.25 * Math.cos(j * 0.27), j * 0.37, 0.04, 0.067, 0.04)
      }),
  ],
  works: [
    1.3,
    -18.5,
    () =>
      sculpture(({ box, cord }) => {
        for (let j = 0; j < 7; j++)
          for (let k = 0; k < 5; k++)
            box(
              j % 2 ? 0xba633d : 0xa25738,
              0,
              j * 0.086 + 0.05,
              k * 0.22 - 0.45 + 0.02 * Math.sin(j),
              0.46,
              0.082,
              0.21,
            )
        for (let j = -2; j <= 2; j++) cord(0xb4b0a4, 0.02, [-0.1, 0, j * 0.25], [0.22, 2.35, j * 0.25])
        for (let j = 1; j < 6; j++) box(0x957451, j * 0.05 - 0.1, j * 0.38, 0, 0.1, 0.05, 1.62)
      }),
  ],
  fruit: [
    35,
    -34.63,
    () =>
      sculpture(({ box, oval, rings }) => {
        box(0x313336, 0, 0.42, 0, 4.1, 0.23, 1.56)
        box(0x427697, 1.45, 0.92, 0, 1.26, 0.85, 1.6)
        box(0x273c45, 1.44, 1.65, 0, 1.2, 0.68, 1.55)
        box(0x427697, 1.43, 2.03, 0, 1.3, 0.12, 1.61)
        for (const s of [-1, 1]) {
          for (const k of [1, -1]) {
            const m = rings(
              0x272626,
              [
                [-0.11, 0.3],
                [-0.09, 0.35],
                [0.09, 0.35],
                [0.11, 0.3],
                [0.11, 0.01],
              ],
              16,
            )
            m.position.set(k * 1.36, 0.36, s * 0.74)
            m.rotation.x = s * 1.57
            oval(0x96958d, k * 1.36, 0.36, s * 0.86, 0.17, 0.17, 0.04)
            box(0x427697, 1.45 + 0.55 * k, 1.62, s * 0.78, 0.081, 0.78, 0.06)
          }
          box(white, 2.09, 0.97, s * 0.53, 0.04, 0.16, 0.27)
          box(0x949992, -0.61, 0.75, s * 0.78, 2.8, 0.52, 0.07)
        }
        for (let i = 0; i < 5; i++)
          for (let j = 0; j < 3; j++) {
            const x = i * 0.54 - 1.7,
              z = (j - 1) * 0.49,
              y = 0.98 + (i % 2) * 0.24
            box(i % 2 ? 0x26704b : 0xcb6237, x, y - 0.175, z, 0.52, 0.38, 0.47)
            for (let k = 0; k < 9; k++)
              oval(
                [0xf2a336, 0x92a43b, 0xde7141][(i + j) % 3],
                x + ((k % 3) - 1) * 0.15,
                y + 0.038,
                z + (Math.floor(k / 3) - 1) * 0.14,
                0.081,
                0.094,
                0.076,
              )
          }
      }),
  ],
  supper: [
    0.83,
    -5.74,
    () =>
      sculpture(({ box, rings, oval }) => {
        box(0x8f9490, 0, 0.48, 0, 0.61, 0.036, 0.72)
        for (const s of [-1, 1])
          for (const k of [-1, 1]) box(0x787c79, s * 0.23, 0.24, k * 0.27, 0.03, 0.48, 0.03)
        for (const s of [-1, 1]) {
          rings(
            0xd59b43,
            [
              [0.5, 0.045],
              [0.64, 0.053],
              [0.65, 0.001],
            ],
            12,
          ).position.z = s * 0.23
          oval(white, 0, 0.641, 0.23 * s, 0.053, 0.016, 0.053)
        }
        oval(white, 0, 0.51, 0, 0.15, 0.029, 0.143)
        for (let j = 0; j < 17; j++)
          oval(
            j % 2 ? 0x708940 : 0xc77e44,
            0.1 * Math.sin(j),
            0.55,
            0.088 * Math.cos(3 * j),
            0.027,
            0.023,
            0.026,
          )
      }),
  ],
}

// Stock and hot coals pack independently so the vendor can set up and pack down.
export function curbProp(key) {
  if (key === 'market')
    return sculpture(({ box }) => {
      for (const s of [-1, 1]) {
        const z = s * 0.314,
          color = s === 1 ? 0x176250 : 0xab3423
        for (let i = 0; i < 2; i++) {
          const y = i * 0.246
          box(color, 0, y + 0.018, z, 0.54, 0.035, 0.58)
          for (const a of [-1, 1]) {
            for (let k = 0; k < 4; k++) {
              box(color, a * 0.26, y + 0.048 + k * 0.06, z, 0.023, 0.033, 0.58)
              box(color, 0, y + 0.048 + k * 0.06, z + a * 0.28, 0.52, 0.033, 0.022)
            }
            for (const b of [-1, 1]) box(color, a * 0.246, y + 0.122, z + b * 0.265, 0.046, 0.244, 0.045)
          }
        }
      }
    })
  if (key === 'stock')
    return sculpture(({ oval }) => {
      for (const s of [-1, 1])
        for (let i = 0; i < 29; i++) {
          const r = i < 20 ? 0.21 : 0.13,
            a = i * 2.4
          const x = r * Math.sin(a),
            z = s * 0.314 + r * Math.cos(a),
            y = 0.46 + (i >= 20 ? 0.08 : 0) + 0.025 * Math.sin(5 * i)
          oval(
            s === 1 ? [0xcc4922, 0xdf7429, 0xb9391c][i % 3] : [0x7a9b3c, 0x98ad50, 0x558036][i % 3],
            x,
            y,
            z,
            0.063,
            s === 1 ? 0.061 : 0.091,
            0.062,
          )
          oval(0x50602c, x, y + (s === 1 ? 0.061 : 0.091), z, 0.022, 0.009, 0.016)
        }
    })
  if (key === 'grill')
    return withSign(
      sculpture(({ box, oval, cord }) => {
        const steel = 0x90928a
        box(0x24776d, 0, 0.49, 0, 0.44, 0.51, 0.96)
        box(steel, 0, 0.76, 0, 0.49, 0.046, 1.04)
        box(0x40332a, 0, 0.805, -0.09, 0.374, 0.064, 0.65)
        for (const s of [-1, 1]) {
          box(steel, 0.224, 0.49, s * 0.225, 0.013, 0.46, 0.012)
          box(steel, s * 0.18, 0.19, -0.37, 0.033, 0.38, 0.033)
          oval(0x282724, s * 0.212, 0.151, 0.29, 0.032, 0.15, 0.15)
          oval(steel, s * 0.236, 0.151, 0.29, 0.014, 0.1, 0.1)
          box(steel, -0.197, 1.29, s * 0.45, 0.024, 1.1, 0.024)
          cord(steel, 0.014, [-0.19, 1.69, s * 0.45], [0.125, 1.84, s * 0.45])
          box(0xa4291e, 0, 1.82, s * 0.49, 0.54, 0.093, 0.033)
        }
        box(0xa4291e, 0, 1.86, 0, 0.57, 0.045, 1.04)
        for (let i = 0; i < 15; i++) box(steel, 0, 0.858, i * 0.043 - 0.392, 0.394, 0.008, 0.008)
        for (let i = 0; i < 3; i++) {
          oval(i === 0 ? 0x912c16 : 0xdebb74, 0.115 * i - 0.12, 0.848, 0.37, 0.047, 0.086, 0.047)
          oval(white, 0.115 * i - 0.12, 0.95, 0.37, 0.018, 0.035, 0.018)
        }
      }),
    )
  return sculpture(({ box, oval }) => {
    for (let i = 0; i < 24; i++)
      oval(
        [0xdb4812, 0x4d322a, 0xf08028][i % 3],
        (i % 4) * 0.085 - 0.13,
        0.84,
        Math.floor(i / 4) * 0.1 - 0.34,
        0.041,
        0.012,
        0.042,
      )
    for (let i = 0; i < 5; i++) {
      const z = i * 0.12 - 0.33
      box(0xd3aa69, 0.13, 0.904, z, 0.23, 0.009, 0.01)
      for (let j = 0; j < 9; j++)
        oval((j + i) % 4 ? 0xffc649 : 0xab681c, j * 0.029 - 0.14, 0.907, z, 0.021, 0.044, 0.044)
    }
  })
}

function withSign(cart) {
  if (typeof document === 'undefined') return cart
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 128
  const g = c.getContext('2d')
  g.fillStyle = '#a22013'
  g.fillRect(0, 0, 512, 128)
  g.strokeStyle = g.fillStyle = '#ffe59c'
  g.lineWidth = 4
  g.strokeRect(6, 6, 500, 116)
  g.font = 'bold 75px sans-serif'
  g.textAlign = 'center'
  g.fillText('BẮP NƯỚNG', 256, 94, 470)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  const board = new T.Mesh(new T.PlaneGeometry(1.04, 0.26), new T.MeshBasicMaterial({ map }))
  board.rotation.y = Math.PI / 2
  board.position.set(0.286, 1.75, 0)
  cart.add(board)
  return cart
}
