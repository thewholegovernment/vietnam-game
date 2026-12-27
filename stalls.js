import * as T from 'three'

const jug = new T.LatheGeometry(
  [
    [0, 0],
    [0.125, 0],
    [0.137, 0.034],
    [0.139, 0.058],
    [0.131, 0.075],
    [0.131, 0.273],
    [0.138, 0.283],
    [0.138, 0.306],
    [0.122, 0.317],
    [0.109, 0.362],
    [0.044, 0.406],
    [0.042, 0.449],
    [0, 0.45],
  ].map((p) => new T.Vector2(...p)),
  20,
)
const kettle = new T.CylinderGeometry(0.151, 0.14, 0.262, 24)
const vessel = new T.CylinderGeometry(0.043, 0.029, 0.121, 12)
const water = new T.MeshStandardMaterial({ roughness: 0.17, metalness: 0.18 })
const plastic = new T.MeshStandardMaterial({ roughness: 0.41 })
const bread = new T.SphereGeometry(1, 14, 9)
export const business = {
  3: ['BÁNH MÌ', 'THỊT NƯỚNG  •  XÍU MẠI', '#b72115', '#fff4c2'],
  8: ['TẠP HÓA', 'CÔ HẠNH', '#f7e8ba', '#bf1813'],
  13: ['BÚN BÒ', 'CÔ TƯ', '#f8c430', '#9b2215'],
  18: ['NƯỚC ÉP', 'TRÁI CÂY TƯƠI', '#184f3c', '#f5eeca'],
  23: ['CÀ PHÊ', 'ĐEN ĐÁ  •  SỮA ĐÁ', '#20493c', '#ffe6ab'],
  28: ['BÁNH MÌ', 'CHẢ LỤA  •  TRỨNG', '#b62717', '#ffec93'],
  33: ['TẠP HÓA', 'MINH ANH', '#205194', '#ffffff'],
  38: ['CÀ PHÊ', 'RANG XAY', '#66381d', '#ffefc9'],
  43: ['CƠM TẤM', 'SƯỜN BÌ CHẢ', '#af2219', '#fff1bb'],
}
export function supply({ put, bar, rod, orb, sign, chrome, cube, shadow, detail }) {
  return function inventory(id, w, counter) {
    const [name] = business[id]
    const x = w * 0.323
    put(jug, water, 0x2965a4, x, 0.155, -0.073, 1, 1, 1)
    bar(0xebe4de, x, 0.37, 0.056, 0.117, 0.086, 0.009)
    rod(0xe6e1d9, [x, 0.574, -0.073], [x, 0.618, -0.073], 0.048)
    shadow(x, 0.155, -0.073, 0.59, 0.65)
    if (name === 'TẠP HÓA') {
      for (let j = 0; j < 5; j++)
        for (let k = 0; k < 4; k++) {
          const X = x + (k - 1.6) * 0.165,
            Y = 2.46 - j * 0.199
          bar([0xe5ae18, 0xb32f12, 0x235289, 0x5d923c][k], X, Y, -0.048, 0.149, 0.192, 0.042, 0.08, 0, 0.03)
          bar(0xfdeac3, X, Y, -0.019, 0.113, 0.059, 0.009)
        }
    } else {
      put(cube, chrome, 0xcdcdcb, x, 0.796, -0.994, 0.68, 0.054, 0.62)
      for (let i of [-1, 1])
        for (let j of [-1, 1])
          rod(
            0x797977,
            [x + i * 0.26, 0.147, -0.994 + j * 0.25],
            [x + i * 0.26, 0.78, -0.994 + j * 0.25],
            0.019,
          )
      put(kettle, chrome, 0xcecdcb, x, 0.969, -0.979, 1, 1, 1)
      put(kettle, chrome, 0xefefef, x, 1.103, -0.979, 1.04, 0.061, 1.04)
      orb(0x191818, x, 1.138, -0.979, 0.041, 0.028, 0.041)
      for (let i of [-1, 1]) bar(0x272324, x + i * 0.17, 1.044, -0.979, 0.095, 0.028, 0.062)
    }
    detail(() => {
      for (let j = 0; j < 12; j++) {
        const X = -w * 0.1 + ((j % 6) - 2.5) * 0.216 + 0.04 * Math.sin(j * 23),
          Y = 0.967 + Math.floor(j / 6) * 0.344
        if (name === 'BÁNH MÌ') {
          if (j >= 6) {
            const y = Y + 0.016
            bar(0xaaa99c, X, Y, -0.52, 0.192, 0.022, 0.38)
            if (j < 8) {
              for (let k = 0; k < 6; k++) {
                orb(
                  j === 6 ? 0x893e20 : 0xae582b,
                  X + ((k % 2) - 0.5) * 0.078,
                  y + 0.034,
                  -0.64 + Math.floor(k / 2) * 0.116,
                  0.042,
                  0.038,
                  0.051,
                )
              }
            } else if (j === 8) {
              for (const d of [-0.6, -0.43]) {
                orb(0xfff5d3, X, y + 0.015, d, 0.08, 0.02, 0.076)
                orb(0xffa31c, X, y + 0.039, d, 0.032, 0.021, 0.032)
              }
            } else {
              for (let k = 0; k < 10; k++)
                bar(
                  j === 9 ? 0x468932 : k % 2 ? 0xff8b2b : 0xfff1cd,
                  X + 0.056 * Math.sin(k * 4),
                  y + 0.008 * k,
                  -0.53,
                  0.021,
                  0.018,
                  0.26,
                  0,
                  0.25 * Math.sin(k),
                )
            }
            continue
          }
          put(bread, plastic, 0xda9847, X, Y + 0.025, -0.53, 0.069, 0.061, 0.189, 0.03, 0.24, 0.051)
          for (let k = -1; k <= 1; k++)
            bar(0xf4cb8a, X + 0.015 * k, Y + 0.082, -0.53 + 0.066 * k, 0.067, 0.006, 0.014, 0.04, 0.56)
        } else if (name === 'CÀ PHÊ') {
          if (j === 3 || j === 11) {
            bar(0x563925, X, Y, -0.51, 0.19, 0.035, 0.32)
            for (let k = 0; k < 24; k++)
              orb(
                k % 2 ? 0x472418 : 0x673822,
                X + ((k % 4) - 1.5) * 0.04,
                Y + 0.029,
                -0.636 + Math.floor(k / 4) * 0.05,
                0.017,
                0.011,
                0.023,
                0,
                k * 3.7,
              )
            continue
          }
          if (j > 6) {
            const color = j % 2 ? 0x61362a : 0xdfbd8b
            bar(color, X, Y + 0.086, -0.493, 0.158, 0.205, 0.117, 0.07, 0.22 * Math.sin(j))
            bar(0xede8c5, X, Y + 0.084, -0.419, 0.106, 0.069, 0.009)
            bar(0x704433, X, Y + 0.091, -0.408, 0.067, 0.021, 0.004)
            continue
          }
          put(vessel, plastic, j % 2 ? 0xd4b898 : 0xf0f0d7, X, Y + 0.04, -0.43, 1, 1, 1)
          rod(0x503327, [X, Y + 0.099, -0.43], [X, Y + 0.103, -0.43], 0.04)
          rod(0xeedda8, [X, Y + 0.096, -0.43], [X + 0.028, Y + 0.179, -0.43], 0.004)
        } else {
          bar([0xd19827, 0xd64623, 0x42886b][j % 3], X, Y + 0.086, -0.43, 0.144, 0.186, 0.101)
          bar(0xffe6c6, X, Y + 0.102, -0.377, 0.094, 0.084, 0.013)
        }
      }
    })
    sign(-w * 0.1, 0.57, -0.204, 1.12, 0.409, '#f5de93', '#8f2919', counter || name, 'MANG ĐI')
  }
}
