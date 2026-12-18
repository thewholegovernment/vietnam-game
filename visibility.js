import { bladeMesh } from './botany.js'
import * as T from 'three'

// Share LOD meshes across all houses. Keep the original profile in reach.
function simplified(g) {
  const p = g.parameters
  if (g.userData.distant) return g.userData.distant
  if (g.userData.row != null) return bladeMesh(g.userData.row, 2)
  if (g.type === 'TorusGeometry')
    return new T.TorusGeometry(p.radius, p.tube, 4, Math.min(12, p.tubularSegments), p.arc)
  if (g.type === 'SphereGeometry') return new T.SphereGeometry(p.radius, 7, 5)
  if (g.type === 'CylinderGeometry') {
    const thin = p.radialSegments === 8
    return new T.CylinderGeometry(
      p.radiusTop,
      p.radiusBottom,
      p.height,
      thin ? 4 : 10,
      1,
      thin || p.openEnded,
    )
  }
}

// Spatial chunks are independent of draw boundaries. Copy contiguous runs only
// when their visibility/LOD changes. Static wind frames reuse the GPU buffers.
export function visibility(scene, blade, shade) {
  const buckets = new Map(),
    pending = [],
    pieces = [],
    pools = [],
    cache = new Map(),
    lod = new Map()
  const box = new T.Box3(),
    color = new T.Color()
  function pool(geo, mat, near) {
    const key = geo.id + '_' + mat.id + '_' + near
    if (cache.has(key)) return cache.get(key)
    const p = { geo, mat, near, size: 0, count: 0, changed: false, begin: Infinity, end: 0 }
    cache.set(key, p)
    pools.push(p)
    return p
  }
  let generation = 0
  function register({ geo, mat, nearOnly, list }) {
    if (!lod.has(geo)) lod.set(geo, simplified(geo))
    const lo = lod.get(geo),
      leaf = mat === blade
    const full = pool(geo, mat, nearOnly),
      far = lo ? pool(lo, mat, nearOnly) : full
    const chunks = new Map()
    if (!geo.boundingBox) geo.computeBoundingBox()
    for (const [m, c] of list) {
      const e = m.elements
      // Partition the shuffled foliage by crown. Separate fine metalwork
      // from poles so a single nearby support cannot promote an entire block.
      const rod = geo.type === 'CylinderGeometry' && geo.parameters.radialSegments === 8
      let extent = Infinity
      if (rod) {
        const diameter = 2 * Math.hypot(e[0], e[1], e[2])
        const length = Math.hypot(e[4], e[5], e[6])
        // Long cables remain readable beyond the nominal pixel limit.
        extent = Math.max(diameter, length * 0.012)
      }
      const band = extent < 0.009 ? 1 : extent < 0.016 ? 2 : extent < 0.026 ? 3 : 0
      const key =
        (Math.floor(e[12] / 2.5) * 10000 + Math.floor(e[14] / 3) * 100 + Math.floor(e[13] / 3)) * 4 + band
      let a = chunks.get(key)
      if (!a) {
        a = { full, far, leaf, b: new T.Box3(), n: 0, last: null, start: -1, num: 0, entries: [] }
        chunks.set(key, a)
        pieces.push(a)
      }
      a.extent = Math.max(a.extent || 0, extent)
      a.b.union(box.copy(geo.boundingBox).applyMatrix4(m))
      a.entries.push(m, c)
      a.n++
    }
    for (const a of chunks.values()) {
      full.size += a.n
      if (full !== far) far.size += a.n
      if (leaf) a.b.expandByScalar(0.06)
      const key = Math.floor(a.b.min.x / 8) * 1000 + Math.floor(a.b.min.z / 8)
      let block = buckets.get(key)
      if (!block) {
        block = { bounds: new T.Box3(), items: [], request: false }
        buckets.set(key, block)
      }
      block.bounds.union(a.b)
      block.items.push(a)
      if (geo.userData.request) block.request = true
    }
  }
  function allocate(p) {
    const mesh = (p.mesh = new T.InstancedMesh(p.initial || p.geo, p.mat, p.size))
    mesh.setColorAt(0, color)
    mesh.matrixAutoUpdate = false
    mesh.frustumCulled = false
    mesh.receiveShadow = p.mat !== shade
    mesh.castShadow = !p.near && !p.mat.transparent
    scene.add(mesh)
  }
  function select(a, p, n) {
    a.copy = a.seen !== generation - 1 || a.last !== p || a.start !== p.count || a.num !== n
    a.seen = generation
    if (a.copy) {
      pending.push(a)
      p.begin = Math.min(p.begin, p.count)
      p.end = p.count + n
      p.changed = true
    }
    a.last = p
    a.start = p.count
    a.num = n
    p.count += n
  }
  function flush() {
    for (const p of pools) {
      if (!p.mesh && p.count) allocate(p)
      if (!p.mesh) continue
      p.mesh.visible = p.count > 0
      p.mesh.count = p.count
      if (!p.changed || !p.count) continue
      const m = p.mesh.instanceMatrix,
        c = p.mesh.instanceColor
      m.clearUpdateRanges()
      c.clearUpdateRanges()
      m.addUpdateRange(p.begin * 16, (p.end - p.begin) * 16)
      c.addUpdateRange(p.begin * 3, (p.end - p.begin) * 3)
      m.needsUpdate = c.needsUpdate = true
    }
    for (const a of pending) {
      const p = a.last
      const mesh = p.mesh
      mesh.instanceMatrix.array.set(a.matrices[a.num], a.start * 16)
      mesh.instanceColor.array.set(a.colors[a.num], a.start * 3)
    }
  }
  function shadows(renderer, camera) {
    generation++
    pending.length = 0
    for (const p of pools) {
      p.count = 0
      p.changed = false
      p.begin = Infinity
      p.end = 0
    }
    for (const a of pieces) {
      if (!a.entries) {
        if (!a.full.near && !a.full.mat.transparent) select(a, a.far, a.n)
        else a.last = null
        continue
      }
      const m = new Float32Array(a.n * 16),
        c = new Float32Array(a.n * 3)
      for (let i = 0; i < a.n; i++) {
        a.entries[2 * i].toArray(m, i * 16)
        color.set(a.entries[2 * i + 1]).toArray(c, i * 3)
      }
      a.entries = null
      a.matrices = {}
      a.colors = {}
      for (const f of a.leaf ? [1, 0.77, 0.47, 0.31, 0.14, 0.61, 0.3] : [1]) {
        const n = Math.ceil(a.n * f)
        a.matrices[n] = m.subarray(0, n * 16)
        a.colors[n] = c.subarray(0, n * 3)
      }
      if (!a.full.near && !a.full.mat.transparent) select(a, a.far, a.n)
    }
    previous = ''
    renderer.shadowMap.needsUpdate = true
    flush()
    // Look away from the map for the colour pass. The light's independent
    // frustum still sees every caster, including those behind the player.
    const eye = camera.clone()
    eye.position.set(0, 300, 0)
    eye.lookAt(0, 301, 0)
    const t = performance.now()
    for (const p of pools) if (p.mesh) p.mesh.frustumCulled = true
    renderer.render(scene, eye)
    // Three r180 increments frame between colour collection and shadow uploads.
    // Give the repacked camera instances a fresh WebGLObjects cache key.
    renderer.info.render.frame++
    for (const p of pools) if (p.mesh) p.mesh.frustumCulled = false
    return { ms: performance.now() - t, ...renderer.info.render }
  }
  const frustum = new T.Frustum(),
    vp = new T.Matrix4(),
    last = new T.Matrix4()
  let previous = ''
  addEventListener('bike-ready', () => {
    previous = ''
  })
  function update(camera, mode, enclosed = false) {
    const key = enclosed ? 'enclosed' : mode
    camera.updateMatrixWorld()
    vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    if (previous === key && vp.equals(last)) return
    previous = key
    last.copy(vp)
    frustum.setFromProjectionMatrix(vp)
    const pos = camera.position,
      mobile = mode === 'Mobile' || mode === 'Laptop',
      high = mode === 'High'
    generation++
    pending.length = 0
    for (const p of pools) {
      p.count = 0
      p.changed = false
      p.begin = Infinity
      p.end = 0
    }
    for (const block of buckets.values()) {
      if (!block.request && (enclosed || !frustum.intersectsBox(block.bounds))) continue
      for (const a of block.items) {
        const b = a.b
        const data = a.full.geo.userData
        const d = b.distanceToPoint(pos)
        if (data.request && d < (mobile ? 9 : 15)) data.request()
        if (
          enclosed ||
          (!high && d > 6 && a.extent < d * (mobile ? 0.0015 : 0.00095)) ||
          !frustum.intersectsBox(b) ||
          (b.min.x > 48 && d > (mobile ? 82 : 116)) ||
          (pos.x > 180 && pos.z < -58 && d > 49 && b.max.z < -55) ||
          (pos.x > 55 && pos.z >= -55 && b.max.z < -60 && d > 70) ||
          // Cross-street occlusion is only conservative beyond a room's depth.
          (d > 7 &&
            ((Math.abs(pos.x) > 18 &&
              pos.z > -30 &&
              pos.z < 3 &&
              (pos.x > 0 ? b.max.x < 16 : b.min.x > -16) &&
              (b.max.z < -5 || b.min.z > 5 || pos.z < -4)) ||
              (pos.x < 52 && Math.abs(pos.x) > 14 && d > 36 && b.min.z > -32) ||
              (Math.abs(pos.x) < 14 &&
                ((pos.z > -23 && b.max.z < -33 && (b.min.x > 3.4 || b.max.x < -3.4)) ||
                  (Math.abs(pos.z) > 3.6 &&
                    (b.min.x > Math.max(4.5, pos.x + 3.8) || b.max.x < Math.min(-4.5, pos.x - 3.8)) &&
                    (b.min.z > -27 || (pos.z > -28 && (b.min.x > 8 || b.max.x < -8)))) ||
                  (Math.abs(pos.x) > 3.6 &&
                    (Math.abs(pos.z) < 3 || pos.z < -30) &&
                    (pos.z < -30 ? b.min.z > -27 : b.min.z > 4.8 || b.max.z < -4.8))))))
        ) {
          a.last = null
          continue
        }
        if (a.full.near && d > (mobile ? 5 : 9)) {
          a.last = null
          continue
        }
        const range = mode === 'Laptop' ? (a.leaf ? 3.2 : 4.5) : mobile ? (a.leaf ? 2.45 : 3.2) : high ? 9 : 6
        if (data.detail) {
          const g = (d <= range && data.detail()) || a.full.geo
          if (a.full.mesh) a.full.mesh.geometry = g
          else a.full.initial = g
        }
        let n = a.n
        if (a.leaf)
          n = Math.ceil(
            n *
              (mobile
                ? d > 16
                  ? 0.14
                  : d > 8
                    ? 0.31
                    : d > 3
                      ? 0.47
                      : 0.77
                : d > 18
                  ? 0.3
                  : d > 10
                    ? 0.61
                    : 1),
          )
        select(a, d > range ? a.far : a.full, n)
      }
    }
    flush()
  }
  return { register, shadows, update }
}
