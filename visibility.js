import { bladeMesh } from './botany.js'
import * as T from 'three'

// Keep the baked shadow silhouettes, but avoid drawing unseen side streets and
// full curved geometry at distances where individual leaves span a few pixels.
export function visibility(mobile, blade, round) {
  const cells = []
  const simple = [0, 1, 2, 3].map((row) => bladeMesh(row, 2))
  const pipeLOD = new T.CylinderGeometry(1, 1, 1, 4, 1, true)
  const register = (mesh, nearOnly) => {
    mesh.computeBoundingBox()
    const vegetation = mesh.material === blade
    const hi = mesh.geometry,
      lo = vegetation ? simple[hi.userData.row] : hi === round ? pipeLOD : hi.userData.distant
    cells.push({ mesh, nearOnly, vegetation, hi, lo, n: mesh.count, b: mesh.boundingBox })
  }
  const frustum = new T.Frustum(),
    vp = new T.Matrix4()
  function update(camera) {
    const pos = camera.position
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    for (const { mesh, nearOnly, vegetation, hi, lo, n, b } of cells) {
      mesh.visible = false
      if (!frustum.intersectsBox(b)) continue
      if (Math.abs(pos.z) > 3.6 && (b.min.x > 4.5 || b.max.x < -4.5)) continue
      if (Math.abs(pos.x) > 3.6 && (b.min.z > 4.8 || b.max.z < -4.8)) continue
      const d = b.distanceToPoint(pos)
      if (nearOnly && d > (mobile ? 5 : 9)) continue
      mesh.visible = true
      if (lo) mesh.geometry = d > (mobile ? (vegetation ? 2.45 : 3.2) : 9) ? lo : hi
      if (vegetation) {
        const frac = mobile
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
              : 1
        mesh.count = Math.ceil(n * frac)
      }
    }
  }
  return { register, update }
}
