import * as T from 'three'

// Keep road and building silhouettes in the shadow bake. Only store a
// recipe for close detail until the player approaches its street block.
export function streaming(scene, mode, batches) {
  const blocks = new Map(),
    radius = mode === 'Mobile' ? 13 : mode === 'High' ? 23 : 17
  const color = new T.Color()
  const stats = { loaded: 0, built: 0, released: 0, instances: 0 }
  function defer(x, z, build) {
    const key = Math.floor(x / 8) + ',' + Math.floor(z / 8)
    if (!blocks.has(key))
      blocks.set(key, { x: 8 * Math.floor(x / 8) + 4, z: 8 * Math.floor(z / 8) + 4, jobs: [], meshes: null })
    blocks.get(key).jobs.push(build)
  }
  function release(block) {
    for (const mesh of block.meshes) {
      scene.remove(mesh)
      mesh.dispose()
      stats.instances -= mesh.count
    }
    block.meshes = null
    stats.loaded--
    stats.released++
  }
  function create(block) {
    for (const job of block.jobs) job()
    const groups = new Map()
    for (const { geo, mat, list } of batches.values()) {
      const key = geo.id + ':' + mat.id
      if (!groups.has(key)) groups.set(key, { geo, mat, items: [] })
      const items = groups.get(key).items
      for (const pair of list) items.push(pair)
    }
    batches.clear()
    block.meshes = []
    for (const { geo, mat, items } of groups.values()) {
      const mesh = new T.InstancedMesh(geo, mat, items.length)
      items.forEach(([m, c], i) => {
        mesh.setMatrixAt(i, m)
        mesh.setColorAt(i, color.set(c))
      })
      mesh.receiveShadow = true
      mesh.computeBoundingSphere()
      scene.add(mesh)
      block.meshes.push(mesh)
      stats.instances += items.length
    }
    stats.loaded++
    stats.built++
  }
  function update({ x, z }) {
    let next = null,
      nearest = Infinity
    for (const block of blocks.values()) {
      const d = Math.hypot(block.x - x, block.z - z)
      const hidden = Math.abs(x) < 10 && Math.abs(z) > 4 && z > -30
      if (block.meshes) {
        if (d > radius + 10) {
          release(block)
          continue
        }
        for (const mesh of block.meshes) mesh.visible = !hidden && d < radius + 4
      } else if (!hidden && d < radius) {
        if (d < 7) create(block)
        else if (d < nearest) {
          next = block
          nearest = d
        }
      }
    }
    if (next) create(next)
  }
  return { defer, update, stats }
}
