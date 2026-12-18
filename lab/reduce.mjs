// Offline only. npm install --prefix /tmp/hem-opt meshoptimizer@0.24.0
import { readFileSync, writeFileSync } from 'node:fs'
import { actor } from './actor.js'
import * as T from 'three'
const { MeshoptSimplifier: opt } = await import(
  process.env.SIMPLIFIER || '/tmp/hem-opt/node_modules/meshoptimizer/meshopt_simplifier.module.js'
)
await opt.ready
globalThis.fetch = async (url) => new Response(readFileSync(url))
for (let i = 0; i < 6; i++) {
  const { root, meta } = await actor(i)
  const skin = root.children[0]
  root.scale.setScalar(1)
  root.updateMatrixWorld(true)
  for (const detail of ['street', 'far']) {
    const far = detail === 'far'
    const vertices = [],
      indices = []
    root.traverse((m) => {
      if (!m.isMesh) return
      const g = m.geometry,
        body = m === skin
      const pos = g.attributes.position
      let bone = m
      while (!body && !bone.isBone) bone = bone.parent
      const joint = skin.skeleton.bones.indexOf(bone)
      const face = !body && bone === skin.skeleton.bones[Object.keys(meta.bones).indexOf('head')]
      // Keep the scalp surface and omit individual hair ribbons beyond portrait range.
      const raw = new Float32Array(pos.count * 3)
      for (let j = 0; j < pos.count; j++)
        new T.Vector3()
          .fromBufferAttribute(pos, j)
          .applyMatrix4(m.matrixWorld)
          .toArray(raw, j * 3)
      const source = g.index.array
      const size = body ? (far ? 900 : 2990) : face ? (far ? 78 : 196) : far ? 32 : 78
      let selected = source
      if (!body && source.length > 30000) {
        // The cap precedes the disconnected flyaway locks in the merged mesh.
        selected = source.slice(0, 26 * 96 * 6)
      }
      const [reduced] = opt.simplify(new Uint32Array(selected), raw, 3, size * 3, 0.25, ['Prune'])
      const map = new Map()
      for (const j of reduced) {
        if (!map.has(j)) {
          map.set(j, vertices.length / 15)
          if (body) vertices.push(...pos.data.array.subarray(j * 15, j * 15 + 15))
          else {
            const tint = m.material.color.toArray()
            if (m.material.onBeforeCompile !== T.Material.prototype.onBeforeCompile) tint.fill(0.034)
            vertices.push(...raw.subarray(3 * j, 3 * j + 3), ...tint, joint, 0, 0, 0, 1, 0, 0, 0, 4)
          }
        }
        indices.push(map.get(j))
      }
    })
    const header = Buffer.from(JSON.stringify({ ...meta, count: vertices.length / 15 }))
    const prefix = Buffer.alloc(4 + Math.ceil(header.length / 4) * 4, 32)
    prefix.writeUInt32LE(prefix.length - 4)
    header.copy(prefix, 4)
    console.log(i, detail, vertices.length / 15, indices.length / 3)
    writeFileSync(
      new URL('./' + detail + i + '.bin', import.meta.url),
      Buffer.concat([
        prefix,
        Buffer.from(new Float32Array(vertices).buffer),
        Buffer.from(new Uint16Array(indices).buffer),
      ]),
    )
  }
}
