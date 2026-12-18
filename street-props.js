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
