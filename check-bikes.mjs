import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { motorcycle, pack } from './fleet.js'

const dimensions = {
  Vision: [1277, 1925],
  Wave: [1224, 1913],
  AirBlade: [1286, 1887],
  SHMode: [1304, 1950],
  Exciter: [1290, 1970],
  Future: [1258, 1931],
  SH160: [1353, 2026],
  SH350: [1450, 2160],
  Dream: [1210, 1890],
}

for (const [name, [base, length]] of Object.entries(dimensions)) {
  const counts = []
  for (const low of [false, true]) {
    for (const lean of [0, 0.14]) {
      const root = motorcycle(name, { low, lean, turn: lean * 1.5 })
      root.updateMatrixWorld()
      const wheels = ['Front wheel', 'Rear wheel'].map((n) => root.getObjectByName(n))
      for (const wheel of wheels) {
        const tire = wheel.children[0]
        const p = tire.geometry.attributes.position
        let lowest = Infinity
        const v = new Vector3()
        for (let i = 0; i < p.count; i++)
          lowest = Math.min(lowest, v.fromBufferAttribute(p, i).applyMatrix4(tire.matrixWorld).y)
        assert(Math.abs(lowest) < 0.009, name + ' tire clearance ' + lowest)
      }
      const [front, rear] = wheels.map((o) => o.getWorldPosition(new Vector3()))
      assert(Math.abs((front.z - rear.z) * 1000 - base) < 0.1)
      const meshes = pack(root).filter(Boolean)
      const geometry = meshes[0]
      geometry.computeBoundingBox()
      const { min, max } = geometry.boundingBox
      if (!lean) assert(Math.abs((max.z - min.z) * 1000 - length) < 12, name + ' length')
      assert(min.y > -0.005 && min.y < 0.005, name + ' stand')
      if (!lean) counts.push(meshes.reduce((n, g) => n + g.index.count / 3, 0))
    }
  }
  assert(counts[1] < counts[0] / 3)
  console.log(name, ...counts)
}
