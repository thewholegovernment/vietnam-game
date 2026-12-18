import * as T from 'three'

// For small, distant rigid silhouettes, collapse details inside one world-space
// cell. Use original vertex attributes so a helmet never averages with skin.
const cache = new WeakMap()
export function distantMesh(source, spacing) {
  let levels = cache.get(source)
  if (!levels) cache.set(source, (levels = new Map()))
  if (levels.has(spacing)) return levels.get(spacing)
  const p = source.attributes.position
  const cells = new Map(),
    remap = new Uint32Array(p.count)
  const keep = [],
    indices = []
  for (let i = 0; i < p.count; i++) {
    const key =
      Math.round(p.getX(i) / spacing) +
      1024 * Math.round(p.getY(i) / spacing) +
      1048576 * Math.round(p.getZ(i) / spacing)
    let k = cells.get(key)
    if (k === undefined) {
      k = keep.length
      cells.set(key, k)
      keep.push(i)
    }
    remap[i] = k
  }
  const src = source.index.array
  for (let i = 0; i < src.length; i += 3) {
    const a = remap[src[i]],
      b = remap[src[i + 1]],
      c = remap[src[i + 2]]
    if (a !== b && b !== c && c !== a) indices.push(a, b, c)
  }
  const result = new T.BufferGeometry()
  for (const [name, attr] of Object.entries(source.attributes)) {
    const n = attr.itemSize,
      data = new attr.array.constructor(n * keep.length)
    for (let i = 0; i < keep.length; i++)
      for (let j = 0; j < n; j++) data[n * i + j] = attr.array[n * keep[i] + j]
    result.setAttribute(name, new T.BufferAttribute(data, n, attr.normalized))
  }
  result.setIndex(indices)
  levels.set(spacing, result)
  return result
}
