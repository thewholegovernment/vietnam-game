import * as T from 'three'

// Keep the baked shadow silhouettes, but avoid drawing unseen side streets and
// full curved geometry at distances where individual leaves span a few pixels.
export function visibility(mobile, blade, round) {
  const cells = []
  const leafLOD = new T.PlaneGeometry(2, 2, 2, 2)
  const p = leafLOD.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getY(i)
    p.setXYZ(i, x * (1.16 - 0.99 * Math.abs(z)), 0.38 - z * z + 0.46 * Math.abs(x), z)
  }
  leafLOD.computeVertexNormals()
  const pipeLOD = new T.CylinderGeometry(1, 1, 1, 4, 1, true)
  const register = (mesh, nearOnly) => {
    mesh.computeBoundingBox()
    const vegetation = mesh.material === blade
    const hi = mesh.geometry,
      lo = vegetation ? leafLOD : hi === round ? pipeLOD : null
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
      if (lo) mesh.geometry = d > (mobile ? 3.5 : 9) ? lo : hi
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
