import * as T from 'three'
// A small mipmapped print library shared by every character. All pattern
// coordinates are evaluated in the bind pose, so the fabric moves with skin.
let map
export function textiles() {
  if (map) return map
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const c = canvas.getContext('2d')
  let seed = 2026
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function spot(x, y, w, h, angle, color) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, w, h, angle, 0, Math.PI * 2)
    c.fill()
  }
  for (let n = 0; n < 16; n++) {
    c.save()
    c.translate(256 * (n % 4), 256 * Math.floor(n / 4))
    c.beginPath()
    c.rect(0, 0, 256, 256)
    c.clip()
    if (n <= 5) {
      const step = [64, 42.67, 85.33, 32, 42.67, 51.2][n]
      for (let j = -1; j <= 256 / step + 1; j++)
        for (let i = -1; i <= 256 / step + 1; i++) {
          const x = (i + 0.27 * (j % 2) + 0.2) * step,
            y = (j + 0.18) * step
          if (n === 3) {
            spot(x, y, 4, 4, 0, '#f9daaf')
            continue
          }
          if (n === 4) {
            c.save()
            c.translate(x, y)
            c.rotate(0.785)
            c.strokeStyle = '#ffe2af'
            c.lineWidth = 2
            c.strokeRect(-9, -9, 18, 18)
            c.fillStyle = '#442443'
            c.fillRect(-4, -4, 8, 8)
            c.restore()
            continue
          }
          const r = step * (0.08 + 0.075 * rand()),
            a = rand() * 6.28
          for (let k = 0; k < 3; k++) {
            const b = a + k * 0.73
            spot(
              x + Math.sin(b) * r * 2.48,
              y + Math.cos(b) * r * 2.48,
              r * 0.5,
              r * 1.6,
              -b,
              k % 2 ? '#273e32' : '#b1b579',
            )
          }
          for (let k = 0; k < 5; k++) {
            const b = a + k * 1.257
            spot(
              x + Math.sin(b) * r,
              y + Math.cos(b) * r,
              r * 0.78,
              r,
              -b,
              ['#ffe3b2', '#ffc4a5', '#ee8f9a', '#e59964', '#fdf0cc', '#afceed'][n],
            )
          }
          spot(x, y, r * 0.54, r * 0.54, 0, '#cc823c')
          spot(x + step * 0.47, y + step * 0.38, r * 0.54, r * 0.54, 0, '#fff3db')
        }
    } else if (n <= 7) {
      for (let i = 0; i < 256; i += 32) {
        c.fillStyle = n === 6 ? '#405b794f' : '#fff4cc92'
        if (n === 6) c.fillRect(i, 0, 2, 256)
        c.fillRect(0, i, 256, n === 6 ? 1 : 6)
      }
    } else if (n <= 10) {
      c.textAlign = 'center'
      c.fillStyle = n === 8 ? '#344c44' : '#f7eed8'
      c.font = 'bold 34px sans-serif'
      c.fillText(['SÀI GÒN', 'GÒ VẤP', 'CLB 47'][n - 8], 128, 71)
      if (n === 9) {
        c.font = 'bold 118px sans-serif'
        c.fillText('10', 128, 185)
      } else {
        spot(128, 131, 46, 46, 0, n === 8 ? '#ba663c' : '#cdb888')
        for (let j = 0; j < 5; j++) {
          c.fillStyle = n === 8 ? '#e1dac6' : '#555958'
          c.fillRect(72, 133 + j * 10, 112, 3 + j)
        }
        c.fillStyle = n === 8 ? '#344c44' : '#ffeaca'
        c.font = 'bold 15px sans-serif'
        c.fillText('THÀNH PHỐ HỒ CHÍ MINH', 128, 205)
      }
    } else if (n <= 12) {
      for (let j = 0; j < 55; j++)
        spot(
          rand() * 256,
          rand() * 256,
          rand() * 17,
          rand() * 10,
          rand() * 3,
          n === 11 ? '#281c1666' : '#e3cdab23',
        )
    } else if (n === 13) {
      c.textAlign = 'center'
      c.font = 'bold italic 19px sans-serif'
      c.fillStyle = '#f4f2ce'
      for (const x of [64, 192]) c.fillText('Giao47', x, 126)
    }
    c.restore()
  }
  map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}
