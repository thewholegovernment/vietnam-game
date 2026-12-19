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
  closure: [
    84,
    -62.5,
    () => {
      const barrier = sculpture(({ box }) => {
        for (const x of [-1.14, 1.14]) {
          box(0x494947, x, 0.55, 0, 0.055, 1.1, 0.055)
          box(0x47433b, x, 0.04, 0, 0.16, 0.08, 0.43)
        }
        for (const y of [0.4, 0.92])
          for (let i = -7; i <= 7; i++) box(i % 2 ? white : red, i * 0.195, y, 0, 0.195, 0.146, 0.06)
        box(0x893620, 0, 0.67, 0.04, 1.31, 0.41, 0.04)
        for (let i = 0; i < 7; i++) box(0x71685b, 0, 0.013, -1 - i * 0.53, 0.85, 0.026, 0.49)
      })
      label(barrier, ['TẠM CẤM XE', 'ĐÀO ĐƯỜNG'], 1.3, 0.4, 0, 0.67, 0.065, 0)
      return barrier
    },
  ],
  plaster: [
    1.3,
    -18.5,
    () =>
      sculpture(({ box, oval }) => {
        box(0xb6aea0, 0.19, 1.15, 0, 0.066, 2.3, 1.57)
        for (let i = 0; i < 4; i++) oval(0xd6c9a3, -0.08, 0.08 + i * 0.145, 0.66, 0.18, 0.092, 0.21)
        box(0x847766, -0.15, 0.49, 0.66, 0.25, 0.032, 0.2)
      }),
  ],
  vacancy: [0.91, -19.65, () => notice(false)],
  taken: [0.91, -19.65, () => notice(true)],
  birthday: [
    0.83,
    -5.74,
    () => {
      const cake = sculpture(({ box, oval, rings, cord }) => {
        rings(
          0xffeed7,
          [
            [0.59, 0.135],
            [0.73, 0.135],
            [0.74, 0.001],
          ],
          18,
        )
        for (let j = 0; j < 9; j++) {
          const x = 0.093 * Math.sin(j * 0.698),
            z = 0.093 * Math.cos(j * 0.698)
          oval(0xea6570, x, 0.742, z, 0.023, 0.02, 0.023)
          box(0x58a0ca, x, 0.794, z, 0.008, 0.085, 0.008)
          oval(0xffbb32, x, 0.852, z, 0.009, 0.019, 0.009)
        }
        for (let j = 0; j < 5; j++) {
          const z = 0.22 * Math.sin(j * 2),
            y = 1.65 + j * 0.135,
            x = 0.34 + 0.096 * Math.cos(j * 2)
          cord(white, 0.003, [0.26, 0.48, 0.22], [x, y, z])
          oval([0xf4b338, 0x56b1b7, 0xdb657e][j % 3], x, y, z, 0.112, 0.142, 0.112)
        }
      })
      return cake
    },
  ],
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

function label(parent, lines, w, h, x, y, z, yaw, paper = false) {
  if (typeof document === 'undefined') return
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = Math.round((512 * h) / w)
  const g = canvas.getContext('2d'),
    row = canvas.height / lines.length
  g.fillStyle = paper ? '#f1e6c6' : '#a22013'
  g.fillRect(0, 0, 512, canvas.height)
  g.strokeStyle = paper ? '#403634' : '#ffe59c'
  g.lineWidth = 4
  g.strokeRect(6, 6, 500, canvas.height - 12)
  g.textAlign = 'center'
  lines.forEach((text, i) => {
    g.fillStyle = paper ? (i ? '#203e72' : '#b31c17') : '#ffe59c'
    g.font = (paper ? 'italic bold ' : 'bold ') + row * 0.6 + 'px ' + (paper ? 'cursive' : 'sans-serif')
    g.save()
    g.translate(256, row * (i + 0.74))
    if (paper) g.rotate(-0.022 * Math.cos(i * 3))
    g.fillText(text, 0, 0, 470)
    g.restore()
  })
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const board = new T.Mesh(
    new T.PlaneGeometry(w, h),
    paper ? new T.MeshStandardMaterial({ map }) : new T.MeshBasicMaterial({ map }),
  )
  board.rotation.y = yaw
  board.position.set(x, y, z)
  parent.add(board)
  return board
}
function notice(taken) {
  const stand = sculpture(({ box }) => {
    box(0x685444, 0, 0.72, 0, 0.044, 1.44, 0.044)
    box(0x564536, 0, 0.04, 0, 0.26, 0.08, 0.49)
    box(0x90765d, -0.02, 1.31, 0, 0.04, 0.52, 0.63)
  })
  label(
    stand,
    taken ? ['ĐÃ CHO THUÊ', 'Cảm ơn!'] : ['CHO THUÊ PHÒNG', 'Có gác • WC riêng', 'Hỏi cô Nga số 47/24'],
    0.59,
    0.47,
    -0.042,
    1.31,
    0,
    -Math.PI / 2,
    true,
  )
  return stand
}
function withSign(cart) {
  if (typeof document === 'undefined') return cart
  const boards = ['BẮP NƯỚNG', 'BẮP NƯỚNG • CÔ HƯỜNG'].map((t) =>
    label(cart, [t], 1.04, 0.26, 0.286, 1.75, 0, Math.PI / 2),
  )
  cart.userData.transfer = (changed) => {
    boards[0].visible = !changed
    boards[1].visible = changed
  }
  return cart
}
