export const playerBody = { radius: 0.2, skin: 0.005, height: 1.7, step: 0.19, stride: 0.04 }
export const radius = playerBody.radius + playerBody.skin
// Half extents. Three.js positive yaw turns +Z toward +X.
export function shape(x, z, w, d, yaw = 0, bottom = 0, top = 2, round = false) {
  return { x, z, w, d, yaw, bottom, top, round, c: Math.cos(yaw), s: Math.sin(yaw) }
}
export function contact(o, x, z, r, out) {
  const dx = x - o.x,
    dz = z - o.z
  let u = dx * o.c - dz * o.s,
    v = dx * o.s + dz * o.c
  if (o.round) r += o.w
  else {
    const a = Math.abs(u) - o.w,
      b = Math.abs(v) - o.d
    if (a >= r || b >= r) return 0
    if (a <= 0 && b <= 0) {
      if (out) {
        const sign = (a > b ? u : v) < 0 ? -1 : 1
        out.x = sign * (a > b ? o.c : o.s)
        out.z = sign * (a > b ? -o.s : o.c)
      }
      return r - Math.max(a, b)
    }
    u = Math.sign(u) * Math.max(a, 0)
    v = Math.sign(v) * Math.max(b, 0)
  }
  const q = u * u + v * v
  if (q >= r * r) return 0
  const len = Math.sqrt(q)
  if (out) {
    out.x = len ? (u * o.c + v * o.s) / len : 1
    out.z = len ? (v * o.c - u * o.s) / len : 0
  }
  return r - len
}
const key = (x, z) => Math.floor(x / 2) * 65536 + Math.floor(z / 2)
const empty = []
export class Grid {
  solids = []
  cells = new Map()
  dynamic = []
  add(...args) {
    return this.insert(shape(...args))
  }
  insert(o) {
    const w = Math.abs(o.c) * o.w + Math.abs(o.s) * o.d + 0.55,
      d = Math.abs(o.s) * o.w + Math.abs(o.c) * o.d + 0.55
    o.id = this.solids.push(o)
    for (let i = Math.floor((o.x - w) / 2); i <= Math.floor((o.x + w) / 2); i++)
      for (let j = Math.floor((o.z - d) / 2); j <= Math.floor((o.z + d) / 2); j++) {
        const k = i * 65536 + j
        if (!this.cells.has(k)) this.cells.set(k, [])
        this.cells.get(k).push(o)
      }
    return o
  }
  nearby(x, z, r) {
    return r > 0.55 ? this.solids : this.cells.get(key(x, z)) || empty
  }
  free(list, x, z, r, y = 0, h = playerBody.height) {
    for (const o of list)
      if (o.bottom < y + h && o.top > y + playerBody.step && contact(o, x, z, r) > 1e-8) return false
    return true
  }
  clearAt(x, z, r, y = 0, h) {
    return this.free(this.nearby(x, z, r), x, z, r, y, h) && this.free(this.dynamic, x, z, r, y, h)
  }
}
const zero = () => 0,
  yes = () => true
export function walk(grid, p, dx, dz, ground = zero, allowed = yes, extra = empty) {
  const n = Math.ceil(Math.hypot(dx, dz) / playerBody.stride),
    normal = {}
  grid.last = null
  for (let i = 0; i < n; i++) {
    let x = p.x + dx / n,
      z = p.z + dz / n
    const y = ground(x, z)
    const near = grid.nearby(x, z, radius)
    for (let pass = 0; pass < 5; pass++) {
      let changed = false
      for (const list of [near, grid.dynamic, extra])
        for (const o of list) {
          if (o.bottom >= y + playerBody.height || o.top <= y + playerBody.step) continue
          const depth = contact(o, x, z, radius, normal)
          if (depth < 1e-8) continue
          const old = contact(o, p.x, p.z, radius)
          if (depth <= old + 1e-8) continue
          x += normal.x * (depth - old)
          z += normal.z * (depth - old)
          grid.last = {
            o,
            x: x - normal.x * radius,
            z: z - normal.z * radius,
            nx: normal.x,
            nz: normal.z,
            depth,
          }
          changed = true
        }
      if (!changed) break
      if (pass === 4) {
        x = p.x
        z = p.z
      }
    }
    if (allowed(x, z)) {
      p.x = x
      p.z = z
    } else if (
      grid.free(extra, x, p.z, radius, y) &&
      grid.clearAt(x, p.z, radius, ground(x, p.z)) &&
      allowed(x, p.z)
    )
      p.x = x
    else if (
      grid.free(extra, p.x, z, radius, y) &&
      grid.clearAt(p.x, z, radius, ground(p.x, z)) &&
      allowed(p.x, z)
    )
      p.z = z
  }
}
