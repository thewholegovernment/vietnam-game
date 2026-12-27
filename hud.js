import { streets, customers, open } from './missions.mjs'
import { pathTo } from './network.mjs'
import { pumps } from './services.mjs'
import { home } from './neighborhood.js'
const paths = {
  home: 'M3 11L12 3L21 11V21H15V14H9V21H3Z',
  meal: 'M4 3V9Q7 12 10 9V3M7 3V21M19 21V3Q14 4 15 13H19',
  coffee: 'M3 8H17V14Q17 18 13 18H7Q3 18 3 14ZM17 9H21V13H17M2 21H19M7 3V5M12 3V5',
  bread: 'M3 10L5 3H19L21 10Q19 14 15 10Q12 14 9 10Q5 14 3 10M5 13V21H19V13M10 21V16H14V21',
  fuel: 'M4 21V3H15V21M2 21H17M5 10H14M15 13H18V18Q21 21 21 17V8L18 5',
  user: 'M16 7A4 4 0 1 1 8 7A4 4 0 1 1 16 7M4 21Q4 13 12 13Q20 13 20 21Z',
  bag: 'M4 7H20L21 21H3ZM9 9V5Q12 0 15 5V9',
  phone: 'M6 2H18V22H6ZM11 19H13',
  map: 'M2 5L9 2L15 5L22 2V19L15 22L9 19L2 22ZM9 2V19M15 5V22',
  wallet: 'M3 7L17 2V7M3 7H21V21H3ZM21 12H15V16H21',
  settings: 'M3 7H9M13 7H21M3 17H13M17 17H21M9 4V10H13V4ZM13 14V20H17V14Z',
  pause: 'M8 4V20M16 4V20',
  close: 'M5 5L19 19M19 5L5 19',
  lights: 'M13 5Q26 12 13 19ZM3 8H9M3 12H9M3 16H9',
  left: 'M10 5L3 12L10 19M3 12H21',
  right: 'M14 5L21 12L14 19M21 12H3',
  turn: 'M6 20V9C6 1 18 1 18 9V17M14 13L18 17L22 13',
  horn: 'M3 10H8L16 4V20L8 14H3ZM20 8Q23 12 20 16',
  clock: 'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 6V12L16 14',
}
export const icon = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" class="symbol"><path d="' + paths[k] + '"/></svg>'
export const footprints = []
const vectors = Object.fromEntries(Object.entries(paths).map(([k, d]) => [k, new Path2D(d)]))
const gold = '#ffca72',
  blue = '#8acbff'
export function radar(canvas, shops) {
  const base = document.createElement('canvas')
  base.width = 2048
  base.height = 1400
  const b = base.getContext('2d')
  b.scale(5, 5)
  b.translate(65, 167)
  b.fillStyle = '#39434a'
  b.strokeStyle = '#20292e'
  b.lineWidth = 0.32
  for (const rect of footprints) {
    b.fillRect(...rect)
    b.strokeRect(...rect)
  }
  b.lineCap = b.lineJoin = 'round'
  const streetsPlus = [
    ...streets,
    [
      [0, 7.37],
      [11, 7.37],
    ],
    [
      [135, -91],
      [135, 9],
    ],
  ]
  for (const border of [true, false])
    for (const line of streetsPlus) {
      const [[x, z], [u, v]] = line
      b.strokeStyle = border ? '#121a20' : '#788288'
      b.lineWidth = (z === -41 && z === v ? 10 : x === 135 ? 8 : 3) + (border ? 0.75 : 0)
      b.beginPath()
      for (const p of line) b.lineTo(...p)
      b.stroke()
    }
  b.fillStyle = '#788288'
  b.fillRect(55, -48.5, 218, 15)
  b.fillStyle = '#a1abae'
  b.fillRect(131, -91, 8, 100)
  const c = canvas.getContext('2d')
  let last = -100,
    yaw,
    zoom = 7,
    lastX,
    lastZ,
    lastMinute,
    lastDest
  return (p, angle, speed, s, dest) => {
    const now = performance.now(),
      dt = now - last
    if (dt < 32) return
    last = now
    const mix = 1 - Math.exp(-dt / 102)
    yaw ??= angle
    const turn = Math.atan2(Math.sin(angle - yaw), Math.cos(angle - yaw))
    const change = 7.6 / (1 + speed * 0.17) - zoom
    // Keep the existing canvas until a marker, opening time or view changes.
    // Let the heading and zoom settle before suspending idle redraws.
    const minute = Math.floor(s.time)
    if (
      lastX === p.x &&
      lastZ === p.z &&
      lastMinute === minute &&
      dest === lastDest &&
      Math.abs(turn) < 0.0005 &&
      Math.abs(change) < 0.003
    )
      return
    lastX = p.x
    lastZ = p.z
    lastMinute = minute
    lastDest = dest
    yaw += turn * mix
    zoom += change * mix
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.clearRect(0, 0, 320, 320)
    c.translate(160, 160)
    c.rotate(yaw)
    c.scale(zoom, zoom)
    c.translate(-p.x, -p.z)
    // Map moves beneath the fixed heading chevron.
    c.drawImage(base, -65, -167, 409.6, 280)
    if (dest) {
      c.beginPath()
      for (const q of pathTo(p, dest)) c.lineTo(q.x, q.z)
      c.strokeStyle = '#251c15'
      c.lineWidth = 11 / zoom
      c.stroke()
      c.strokeStyle = gold
      c.lineWidth = 6 / zoom
      c.stroke()
    }
    c.setTransform(1, 0, 0, 1, 160, 160)
    const glyph = (q, k, col, active = false) => {
      let x = (q.x - p.x) * zoom,
        y = (q.z - p.z) * zoom
      const r = Math.hypot(x, y)
      if (!active && (r > 140 || r < 23)) return
      const a = Math.atan2(y, x) + yaw,
        R = Math.min(136, Math.max(27, r))
      c.save()
      c.translate(R * Math.cos(a), R * Math.sin(a))
      c.scale(1.2, 1.2)
      c.beginPath()
      c.arc(0, 0, active ? 20 : 16, 0, Math.PI * 2)
      c.fillStyle = active ? gold : '#121b21'
      c.fill()
      c.strokeStyle = active ? '#251c15' : col
      c.lineWidth = 2.4
      c.translate(-12, -12)
      c.stroke(vectors[k])
      c.restore()
    }
    glyph(home, 'home', blue)
    for(const pump of pumps) glyph(pump, 'fuel', '#aff1cb')
    for (const shop of shops) if (shop !== dest && open(shop, s)) glyph(shop, shop.type, 'white')
    if (dest)
      glyph(
        dest,
        dest === home
          ? 'home'
          : pumps.includes(dest)
            ? 'fuel'
            : customers.includes(dest)
              ? 'user'
              : dest.type
                ? 'bag'
                : 'map',
        gold,
        true,
      )
    c.fillStyle = 'white'
    c.strokeStyle = '#0d2029'
    c.lineWidth = 4
    c.beginPath()
    c.moveTo(0, -21)
    c.lineTo(15, 15)
    c.lineTo(0, 9)
    c.lineTo(-15, 15)
    c.closePath()
    c.stroke()
    c.fill()
    c.font = 'bold 19px Arial'
    c.textAlign = 'center'
    const nx = 144 * Math.sin(yaw),
      ny = 6 - 144 * Math.cos(yaw)
    c.strokeText('N', nx, ny)
    c.fillText('N', nx, ny)
  }
}
