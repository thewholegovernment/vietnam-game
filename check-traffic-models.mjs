import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'

const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/model-test.html', (r) =>
    r.fulfill({ contentType: 'text/html', body: '<!doctype html>' }),
  )
  await page.goto('http://localhost:5173/model-test.html')
  const result = await page.evaluate(async () => {
    const { trafficModels, vehicle } = await import('/people.js')
    const { distantMesh } = await import('/street-lod.js')
    const T = await import('/node_modules/three/build/three.module.js')
    const mat = new T.MeshBasicMaterial()
    const get = trafficModels(mat)
    const cases = [
      [1, false],
      [3, true],
      [4, false],
      [5, false],
    ]
    for (const [id, empty] of cases) if (get(id, empty)) throw Error('Unexpected synchronous build')
    const deadline = performance.now() + 20000
    for (const [id, empty] of cases) {
      let mesh
      while (!(mesh = get(id, empty))) {
        if (performance.now() > deadline) throw Error('Worker timeout')
        await new Promise((r) => setTimeout(r, 20))
      }
      const again = get(id, empty)
      if (again === mesh || again.geometry !== mesh.geometry) throw Error('Cache mismatch')
      const expected = vehicle(id, false, mat, empty)
      if (mesh.children.length !== expected.children.length) throw Error('Missing parts')
      const refs = [expected, ...expected.children]
      for (const [i, part] of [mesh, ...mesh.children].entries()) {
        const ref = refs[i]
        if (ref.name !== part.name || !ref.position.equals(part.position)) throw Error('Misplaced part')
        if (ref.geometry.index.count !== part.geometry.index.count) throw Error('Indices')
        for (const [name, a] of Object.entries(ref.geometry.attributes)) {
          const b = part.geometry.attributes[name]
          if (a.itemSize !== b.itemSize || a.count !== b.count || !a.array.every((v, j) => v === b.array[j]))
            throw Error(name)
        }
      }
      const far = distantMesh(mesh.geometry, 0.043)
      if (
        far.index.count >= mesh.geometry.index.count ||
        !far.index.array.every((i) => i < far.attributes.position.count)
      )
        throw Error('Invalid LOD')
    }
    return cases.length
  })
  assert.deepEqual(errors, [])
  console.log(result, 'worker models match the synchronous meshes and reuse geometry')
} finally {
  await browser.close()
}
