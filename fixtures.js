import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const rounded = new RoundedBoxGeometry(1, 1, 1, 2, 0.128)
const ring = new T.TorusGeometry(1, 0.052, 6, 24)
const china = new T.MeshStandardMaterial({ roughness: 0.29 })
const cup = new T.CylinderGeometry(0.047, 0.036, 0.126, 20)
const crateRed = 0x9d3020,
  plasticBlue = 0x21618b,
  steel = 0xc5c3b9
const bowl = new T.LatheGeometry(
  [
    [0, 0],
    [0.118, 0],
    [0.159, 0.087],
    [0.17, 0.094],
    [0.17, 0.103],
    [0.153, 0.103],
    [0.109, 0.011],
    [0, 0.011],
  ].map((p) => new T.Vector2(...p)),
  24,
)

export function fixtures({ put, local, rod, bar, orb, sign, shadow, cable, chrome, metal, canvas, plane }) {
  // Only drip sources get long streaks. Semi-transparent feathered ends
  // keep these marks separate from the mineral texture of the substrate.
  const fall = canvas(256, 512, (c, w, h) => {
    for (let j = 0; j < 93; j++) {
      const t = (Math.sin(j * 774.46) + 1) * 0.5
      const x = 8 + (w - 16) * (0.5 + 0.47 * Math.sin(j * 431.66))
      const len = (0.16 + 0.78 * t * t) * h
      const gradient = c.createLinearGradient(0, 0, 0, len)
      gradient.addColorStop(0, '#1b1009a0')
      gradient.addColorStop(0.24, '#2b221327')
      gradient.addColorStop(1, '#24151100')
      c.fillStyle = gradient
      c.fillRect(x, 0, j % 4 ? 1.6 : 6, len)
    }
  })
  const stain = new T.MeshBasicMaterial({ transparent: true, map: fall, depthWrite: false, opacity: 0.59 })
  function drip(x, top, z, w, h) {
    put(plane, stain, 0x928574, x, top - h / 2, z, w, h, 1)
  }
  function crate(x, z, c) {
    shadow(x, 0, z, 0.76, 0.76)
    bar(c, x, 0.035, z, 0.39, 0.057, 0.31)
    for (let s of [-1, 1]) {
      for (let y of [0.073, 0.184, 0.236]) {
        bar(c, x, y, z + s * 0.149, 0.404, 0.027, 0.02)
        bar(c, x + s * 0.194, y, z, 0.021, 0.027, 0.312)
      }
      for (let j = -4; j <= 4; j++) {
        bar(c, x + j * 0.046, 0.144, z + s * 0.149, 0.014, 0.194, 0.015)
        bar(c, x + s * 0.19, 0.144, z + j * 0.035, 0.015, 0.194, 0.015)
      }
    }
    for (let i = -1; i <= 1; i++)
      for (let j of [-1, 1]) {
        const X = x + i * 0.111,
          Z = z + j * 0.056
        rod(0x346342, [X, 0.063, Z], [X, 0.214, Z], 0.046)
        rod(0x2a5535, [X, 0.208, Z], [X, 0.298, Z], 0.019)
        rod(0xbda552, [X, 0.296, Z], [X, 0.309, Z], 0.021)
      }
  }
  function doorstep(id, edge) {
    if ([3, 8, 18, 23, 33, 38].includes(id)) {
      crate(-edge + 0.94, 0.524, id % 2 ? crateRed : plasticBlue)
    }
    if ([4, 11, 24, 32].includes(id)) {
      const x = edge - 1.11
      shadow(x, 0, 0.62, 0.48, 0.48)
      put(bowl, china, id === 4 ? 0xbf5944 : 0x3c8785, x, 0.012, 0.62, 1, 1, 1)
      put(rounded, china, 0xddd4b5, x, 0.081, 0.618, 0.205, 0.083, 0.117, 0.26, 0.139, 0.24)
      for (let i of [-1, 1]) {
        const X = x - 0.41 + i * 0.086
        put(rounded, metal, 0x453132, X, 0.019, 0.53, 0.129, 0.03, 0.256, 0, 0.11 * i)
        for (let s of [-1, 1]) rod(0x98835f, [X, 0.066, 0.602], [X + s * 0.054, 0.029, 0.491], 0.009)
        shadow(X, 0.001, 0.54, 0.211, 0.366)
      }
    }
    if (id === 1 || id === 21 || id === 36) {
      const x = edge - 0.276
      rod(0xa6a597, [x - 0.31, 0.092, 0.62], [x, 1.52, 0.244], 0.013)
      for (let j = 0; j < 19; j++)
        rod(
          j % 2 ? 0x989585 : 0xbab5a8,
          [x - 0.31, 0.129, 0.62],
          [x - 0.31 + 0.09 * Math.sin(j), 0.014, 0.62 + 0.09 * Math.cos(j)],
          0.011,
        )
    }
  }
  function meter(x, H, id) {
    for (let y of [0.32, 1.52, H - 0.25]) {
      bar(0x898273, x, y, 0.197, 0.167, 0.034, 0.027)
      for (let s of [-1, 1]) rod(0x53453d, [x + s * 0.068, y, 0.211], [x + s * 0.068, y, 0.22], 0.008)
    }
    rod(0xbeb9a3, [x, 0.14, 0.249], [x, 0.206, 0.249], 0.057)
    rod(0x928f86, [x, 0.158, 0.249], [x, 0.11, 0.379], 0.046)
    if (id % 3 === 0) return
    bar(0x77756b, x - 0.046, 2.073, 0.272, 0.296, 0.026, 0.188, -0.078)
    bar(0x655f57, x - 0.046, 1.763, 0.337, 0.206, 0.003, 0.012)
    sign(x - 0.046, 1.938, 0.355, 0.141, 0.058, '#c9d2b3', '#131b1a', String(15654 + 119 * id))
    for (let i of [-1, 1]) {
      for (let y of [1.73, 2.027])
        rod(0x6a5945, [x - 0.046 + i * 0.098, y, 0.33], [x - 0.046 + i * 0.098, y, 0.343], 0.008)
      const X = x + i * 0.09
      rod(0x45473c, [X, 2.026, 0.255], [X, H - 0.38, 0.242], 0.011)
      bar(0x454745, X, H - 0.38, 0.224, 0.056, 0.067, 0.11)
    }
    bar(0x633827, x - 0.103, 1.892, 0.35, 0.013, 0.013, 0.012)
    sign(x - 0.052, 1.807, 0.34, 0.163, 0.06, '#dcd7bf', '#365684', 'ĐIỆN LỰC', 'GÒ VẤP')
    cable([x - 0.094, H - 0.38, 0.235], [x - 0.3, H - 0.43, 0.206], 0.18 + 0.08 * Math.sin(id), 0.006)
  }
  function cafe() {
    local(1.61, 0.49, 3.98, 0.12, () => {
      for (let j of [1]) {
        const x = j * 0.103,
          z = j * 0.069
        put(cup, china, j > 0 ? 0xc2874a : 0xebdec5, x, 0.064, z, 1, 1, 1)
        rod(j > 0 ? 0x674228 : 0xa2754e, [x, 0.126, z], [x, 0.129, z], 0.043)
        put(ring, chrome, steel, x, 0.128, z, 0.046, 0.046, 0.046, Math.PI / 2)
        rod(j > 0 ? 0xc9d99d : 0x8cadbd, [x, 0.123, z], [x + j * 0.031, 0.213, z + 0.021], 0.0036)
        shadow(x, 0.001, z, 0.178, 0.174)
      }
      // A black coffee dripping through a stainless Vietnamese phin.
      const px = -0.133,
        pz = -0.105
      put(bowl, china, 0xe8dfd5, px, 0.002, pz, 0.68, 0.106, 0.68)
      rod(0x452519, [px, 0.013, pz], [px, 0.098, pz], 0.038)
      for (const [h, r] of [
        [0.102, 0.062],
        [0.108, 0.049],
        [0.172, 0.053],
        [0.18, 0.015],
      ])
        rod(steel, [px, h - 0.005, pz], [px, h, pz], r)
      rod(steel, [px, 0.108, pz], [px, 0.17, pz], 0.046)
      put(ring, chrome, steel, px - 0.044, 0.145, pz, 0.021, 0.018, 0.045)
      for (let i = 0; i < 3; i++)
        put(rounded, china, 0xe3c59d, 0.082 + i * 0.019, 0.13, 0.056 + 0.018 * (i % 2), 0.017, 0.013, 0.019)
      const X = 0.203,
        Z = -0.083
      put(rounded, china, 0xa54222, X, 0.05, Z, 0.121, 0.092, 0.067)
      for (let j = -3; j < 4; j++)
        bar(0xe5dfcf, X + j * 0.008, 0.103, Z, 0.054, 0.057, 0.02, 0, 0, -0.045 * j)
      rod(steel, [-0.14, 0.011, 0.217], [0.012, 0.011, 0.196], 0.004)
      orb(steel, 0.031, 0.011, 0.192, 0.025, 0.005, 0.014, 0, 0.18)
    })
    for (let t of [3.36, 4.52]) {
      shadow(1.56, 0, t, 0.56, 0.58)
    }
  }
  function cabinet(x, y, z) {
    for (let i of [-1, 1]) {
      bar(0x827c6c, x + i * 0.089, y, z + 0.207, 0.01, 0.58, 0.019)
      for (let j of [-1, 1])
        rod(
          0x544e42,
          [x + i * 0.084, y + j * 0.267, z + 0.193],
          [x + i * 0.084, y + j * 0.267, z + 0.221],
          0.011,
        )
    }
    for (let j = 0; j < 6; j++) bar(0x333632, x, y - 0.197 + 0.022 * j, z + 0.212, 0.129, 0.008, 0.014)
    sign(x, y + 0.103, z + 0.214, 0.142, 0.112, '#efebce', '#433a33', 'ĐIỆN', 'NGUY HIỂM')
  }
  return { drip, doorstep, meter, cafe, cabinet }
}
