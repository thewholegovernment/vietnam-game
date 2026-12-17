import * as T from 'three'

// Four families, four different outlines each. The atlas controls silhouette
// and fine detail while the mesh carries the longitudinal curl and midrib.
export function leafAtlas(canvas) {
  return canvas(1024, 1536, (c) => {
    let seed = 3813
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 4; col++) {
        c.save()
        c.translate(col * 256, (3 - row) * 384)
        const phase = rand() * 6.28,
          flower = row === 3
        const rib = (y) => 128 + Math.sin(y * 0.014 + phase) * 6
        const width = (y, s) => {
          const t = Math.max(0, Math.min(1, (y - 6) / 372))
          const f = Math.pow(Math.sin(Math.PI * t), [0.77, 0.35, 0.71, 0.64][row])
          return (
            f *
            (1 +
              0.035 * Math.sin(y * 0.074 + phase + s) +
              0.009 * Math.sin(y * 0.52 + phase) +
              0.014 * Math.cos(y * 0.28 + s)) *
            (row === 2 ? 72 + 65 * t : row === 3 ? 148 - 79 * t : 109)
          )
        }
        const path = new Path2D()
        for (const s of [-1, 1])
          for (let i = 0; i <= 186; i++) {
            const y = s === 1 ? 378 - 2 * i : 6 + 2 * i
            let x = width(y, s)
            if (row === 2) x *= 1 + 0.105 * Math.sin(y * 0.023)
            const notch = row === 2 ? 32 * Math.pow(Math.max(0, (y - 334) / 44), 4) : 0
            path.lineTo(rib(y) + s * x, y - notch)
          }
        path.closePath()
        const wash = c.createLinearGradient(0, 0, 45, 380)
        wash.addColorStop(0, '#e1ddaa')
        wash.addColorStop(0.38, '#dadfca')
        wash.addColorStop(1, '#919779')
        c.fillStyle = wash
        c.fill(path)
        c.save()
        c.clip(path)
        c.lineJoin = 'round'
        c.lineWidth = col === 2 ? 6 : 2
        c.strokeStyle = col === 2 ? '#b4774299' : '#f6ea9d9c'
        c.stroke(path)
        for (let i = 0; i < 260; i++) {
          c.fillStyle = rand() < 0.52 ? '#bdd08421' : '#2734130d'
          c.beginPath()
          c.ellipse(rand() * 256, rand() * 384, rand() * 13, rand() * 9, phase, 0, Math.PI * 2)
          c.fill()
        }
        for (let s of [-1, 1]) {
          const interval = row === 1 ? 4 : flower ? 48 : 30
          for (let y = 21; y < 405; y += interval) {
            const end = y - (row === 1 ? 26 : 56) - rand() * 19,
              x = rib(end) + s * width(end, s)
            c.lineWidth = row === 1 ? 0.93 : 1.75
            c.strokeStyle = '#36412e92'
            c.beginPath()
            c.moveTo(rib(y), y)
            c.quadraticCurveTo(x, y - 22, x, end)
            c.stroke()
            c.strokeStyle = '#fffcc5bc'
            c.lineWidth = row === 1 ? 0.52 : 1.23
            c.translate(0, -1.45)
            c.stroke()
            c.translate(0, 1.45)
            if (row !== 1)
              for (let k = 0; k < 6; k++) {
                const u = k / 7
                c.strokeStyle = '#fef8cc55'
                c.lineWidth = 0.85
                c.beginPath()
                c.moveTo(rib(y) + (x - rib(y)) * u, y - 34 * u)
                c.lineTo(rib(y) + (x - rib(y)) * u + s * 17, y - 34 * u - 22)
                c.stroke()
              }
          }
        }
        for (let y = 10; y < 375; y += 3) {
          c.strokeStyle = '#fff6b8'
          c.lineWidth = 1 + y * (row === 1 ? 0.029 : 0.013)
          c.beginPath()
          c.moveTo(rib(y), y)
          c.lineTo(rib(y + 4), y + 4)
          c.stroke()
        }
        if (col > 0 && !flower) {
          for (let j = 0; j < col * 2; j++) {
            const y = rand() * 301 + 40,
              s = rand() < 0.5 ? 1 : -1,
              x = rib(y) + s * width(y, s) * (0.72 + rand() * 0.32)
            c.beginPath()
            if (row === 1) {
              c.moveTo(x + s * 40, y)
              c.lineTo(x - s * rand() * 67, y + 17)
              c.lineTo(x + s * 40, y + 5)
              c.closePath()
            } else c.ellipse(x, y, rand() * 4 + 1, rand() * 6 + 1, phase, 0, Math.PI * 2)
            c.strokeStyle = '#8c5a27bb'
            c.lineWidth = 2
            c.stroke()
            c.globalCompositeOperation = 'destination-out'
            c.fillStyle = 'black'
            c.fill()
            c.globalCompositeOperation = 'source-over'
          }
        }
        c.restore()
        c.restore()
      }
  })
}

export function bladeMesh(row, segments = 7, cross = 2) {
  const g = new T.PlaneGeometry(2, 2, cross, segments)
  const { position: p, uv } = g.attributes
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getY(i)
    const curl = [1, 1.29, 0.92, 0.72][row]
    const fold = 0.59 * Math.abs(x) + 0.18 * x * Math.cos(z * 5) + 0.07 * Math.sin(13 * z) * x * x
    p.setXYZ(i, x * 1.12, curl * (0.51 - 1.42 * z * z) + fold, z)
    uv.setXY(i, uv.getX(i) * 0.25, (uv.getY(i) + row) * 0.25)
  }
  g.computeVertexNormals()
  g.userData.row = row
  return g
}
