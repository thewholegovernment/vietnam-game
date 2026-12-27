import * as T from 'three'
import { tools } from './tailoring.js'
import { pack } from './fleet.js'

export function serving(kind, shop = '') {
  if (kind === 'meal') return shop.includes('CƠM') ? 'rice' : 'noodles'
  return kind === 'drink' ? 'water' : kind
}
export function foodModel(kind) {
  const group = new T.Group()
  group.userData.age = 0
  const { rings, cord, oval } = tools(group)
  const china = 0xf8f3dd
  if (kind === 'water') {
    rings(
      0x98d9eb,
      [
        [0, 0.001],
        [0.003, 0.031],
        [0.01, 0.036],
        [0.052, 0.036],
        [0.056, 0.033],
        [0.063, 0.036],
        [0.139, 0.036],
        [0.146, 0.033],
        [0.15, 0.036],
        [0.17, 0.034],
        [0.193, 0.015],
        [0.207, 0.015],
        [0.207, 0.011],
        [0.195, 0.011],
        [0.193, 0.001],
      ],
      24,
    )
    rings(
      0x1260a5,
      [
        [0.063, 0.0365],
        [0.13, 0.0365],
      ],
      24,
    )
    rings(
      china,
      [
        [0.08, 0.037],
        [0.108, 0.037],
      ],
      24,
    )
    rings(
      0x146aca,
      [
        [0.191, 0.016],
        [0.197, 0.017],
      ],
      20,
    )
    for (let j = 0; j < 3; j++)
      rings(
        0xdaf6ff,
        [
          [0.017 + j * 0.012, 0.036],
          [0.021 + j * 0.012, 0.037],
          [0.024 + j * 0.012, 0.036],
        ],
        24,
      )
    for (const side of [-1, 1]) oval(0x16a0bf, 0, 0.095, side * 0.037, 0.009, 0.012, 0.002)
  } else if (kind === 'bread') {
    for (const side of [-1, 1]) {
      oval(0xb55c1e, 0, 0.026 * side, 0, 0.142, 0.034, 0.049)
      oval(0xfad895, 0, 0.014 * side, 0, 0.14, 0.023, 0.051)
    }
    oval(0xe6a042, 0, 0.033, 0, 0.141, 0.033, 0.05)
    for (let i = -3; i <= 3; i++) {
      oval(0x4b872d, 0.031 * i, 0.001, 0.033, 0.026, 0.012, 0.025).rotation.z = i * 0.39
      oval(0x964129, 0.031 * i, 0.009, 0.039, 0.023, 0.009, 0.019)
      cord(
        0xff9634,
        0.003,
        [i * 0.031, 0, 0.057],
        [i * 0.031 + 0.018, 0.008, 0.06],
        [i * 0.031 + 0.024, 0.004, 0.055],
      )
      if (i % 2) oval(0xfbd58a, i * 0.026, 0.057 - 0.001 * i * i, 0, 0.007, 0.008, 0.035).rotation.y = 0.45
    }
  } else if (kind === 'rice') {
    rings(
      china,
      [
        [0, 0.001],
        [0.001, 0.079],
        [0.027, 0.139],
        [0.032, 0.138],
        [0.012, 0.084],
        [0.013, 0.001],
      ],
      32,
    )
    oval(china, 0, 0.014, 0, 0.088, 0.002, 0.088)
    oval(0xfff6df, -0.031, 0.029, -0.015, 0.077, 0.032, 0.069)
    for (let i = 0; i < 68; i++) {
      const r = 0.066 * Math.sqrt(i / 68)
      oval(
        china,
        -0.031 + r * Math.cos(i * 2.4),
        0.061 - (0.019 * i) / 68,
        -0.015 + r * Math.sin(i * 2.4),
        0.005,
        0.003,
        0.002,
      ).rotation.y = i
    }
    oval(0x92411e, 0.036, 0.049, 0.038, 0.066, 0.014, 0.043)
    for (let i = -2; i < 3; i++)
      oval(0x562c1d, 0.039 + 0.017 * i, 0.062, 0.034, 0.003, 0.002, 0.03).rotation.y = 0.31
    oval(0xfffbee, 0.049, 0.05, -0.047, 0.047, 0.01, 0.041)
    oval(0xffaa18, 0.045, 0.062, -0.047, 0.022, 0.014, 0.022)
    for (let i = 0; i < 3; i++)
      oval(0x639843, -0.082 + 0.017 * i, 0.037, 0.044 + 0.015 * i, 0.02, 0.005, 0.021)
  } else if (kind === 'noodles') {
    rings(
      china,
      [
        [0, 0.001],
        [0.003, 0.059],
        [0.031, 0.095],
        [0.082, 0.118],
        [0.086, 0.116],
        [0.086, 0.11],
        [0.063, 0.099],
        [0.062, 0.001],
      ],
      32,
    )
    rings(
      0x337285,
      [
        [0.071, 0.114],
        [0.076, 0.116],
      ],
      32,
    )
    oval(0x9d5028, 0, 0.074, 0, 0.108, 0.009, 0.108)
    for (let i = 0; i < 12; i++) {
      const z = i * 0.011 - 0.064
      cord(0xffedcd, 0.004, [-0.069, 0.084, z], [-0.017, 0.092, z + 0.025], [0.063, 0.085, z - 0.002])
    }
    for (let i = 0; i < 19; i++) {
      oval(
        i < 6 ? 0xb76c52 : 0x45872b,
        0.074 * Math.sin(i * 2.4),
        0.092,
        0.067 * Math.cos(i * 2.4),
        i < 6 ? 0.034 : 0.019,
        0.006,
        0.013,
      ).rotation.y = i
    }
  }
  const mesh = new T.Mesh(
    pack(group)[0],
    new T.MeshStandardMaterial({ vertexColors: true, roughness: kind === 'water' ? 0.22 : 0.64 }),
  )
  return mesh
}
