import { Box3, Vector3 } from 'three'
import { shape } from './collision.mjs'
const bounds = new Box3(),
  center = new Vector3(),
  size = new Vector3()
// Project the transformed local bounds onto horizontal axes aligned with
// the mesh. Include tilt and shear, without inflating a yawed rectangle.
export function register(grid, g, m, source = 'Hẻm') {
  if (!g.boundingBox) g.computeBoundingBox()
  bounds.copy(g.boundingBox).applyMatrix4(m)
  const lo = bounds.min.y,
    hi = bounds.max.y
  if (hi <= 0.19 || lo > (source === '201' ? 5 : 1.95)) return
  g.boundingBox.getCenter(center).applyMatrix4(m)
  g.boundingBox.getSize(size)
  const e = m.elements
  const tiltedRod = g.type === 'CylinderGeometry' && Math.hypot(e[4], e[6]) > 0.001
  const yaw = tiltedRod ? Math.atan2(e[4], e[6]) : Math.atan2(-e[2], e[0])
  const s = Math.sin(yaw),
    c = Math.cos(yaw)
  const span = (u, v) =>
    Math.abs(e[0] * u + e[2] * v) * size.x +
    Math.abs(e[4] * u + e[6] * v) * size.y +
    Math.abs(e[8] * u + e[10] * v) * size.z
  const width = span(c, -s),
    depth = span(s, c),
    h = hi - lo
  if (Math.max(width, depth) < 0.125 && h < 0.45) return
  if (h < 0.07 && Math.max(width, depth) < 0.24) return
  if (h < 0.022 && Math.min(width, depth) < 0.09) return
  // Raised thresholds and paved slabs, including boulevard pavements.
  if (hi < 0.36 && h < 0.21 && Math.min(width, depth) > 0.55) return
  const round =
    g.type === 'CylinderGeometry' && Math.hypot(e[4], e[6]) < 0.001 && Math.abs(width - depth) < 0.025
  const o = shape(center.x, center.z, width / 2, depth / 2, yaw, lo, hi, round)
  o.source = source
  o.name = g.type
  o.visible = tiltedRod
    ? null
    : [
        size.x * Math.hypot(e[0], e[1], e[2]),
        size.y * Math.hypot(e[4], e[5], e[6]),
        size.z * Math.hypot(e[8], e[9], e[10]),
      ]
  if (Math.abs(e[1]) + Math.abs(e[9]) > 0.001) o.visible = null
  return grid.insert(o)
}
