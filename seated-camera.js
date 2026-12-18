import * as T from 'three'
import { ease } from './motion.js'

const V = T.Vector3
// Table-local shots stay in the open aisle. Reject blocked sightlines at
// setup, rather than ray-testing the whole static neighborhood every frame.
export function seatedCamera(scene, camera, anchor, seat, first) {
  const start = camera.position.clone(),
    rotation = camera.quaternion.clone()
  const world = (x, y, z) => new V(x, y, z).applyMatrix4(anchor.matrixWorld)
  const side = seat.aisle,
    outside = !seat.matrix
  const options = outside
    ? [
        [-0.94, 1.085, 1.11],
        [-1.44, 0.96, 0.28],
        [-2.86, 1.29, 1.6],
        [0.52, 1.19, 0.98],
      ]
    : [
        [side * 0.86, 1.14, 1.04],
        [side * 1.09, 1.07, 0.19],
        [side * 0.6, 1.29, 1.64],
      ]
  const focus = world(0, 0.98, 0.09),
    ray = new T.Raycaster()
  const candidates = []
  scene.traverseVisible((m) => {
    if (!m.isMesh || m === anchor || m.material?.transparent || m.material?.depthWrite === false) return
    if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere()
    if (m.geometry.boundingSphere.clone().applyMatrix4(m.matrixWorld).distanceToPoint(focus) < 3.6)
      candidates.push(m)
  })
  const shots = options
    .map((a) => world(...a))
    .filter((end) => {
      ray.far = focus.distanceTo(end) + 0.12
      ray.near = 0.15
      ray.set(focus, end.clone().sub(focus).normalize())
      return !ray.intersectObjects(candidates, false).length
    })
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const eye = world(0, 1.072, 0.133),
    table = world(0, 0.57, 0.64)
  let index = first || !shots.length ? -1 : 0
  const dest = new V(),
    target = new V(),
    q = new T.Quaternion(),
    mat = new T.Matrix4()
  const seatedQ = new T.Quaternion().setFromRotationMatrix(mat.lookAt(eye, table, camera.up))
  let previous,
    previousQ,
    change = 1
  function next() {
    previous = camera.position.clone()
    previousQ = camera.quaternion.clone()
    change = 0
    index = index + 1 >= shots.length ? -1 : index + 1
    return index < 0
  }
  function frame(t, blend, dt) {
    const pov = index < 0
    const wobble = reduced ? 0 : Math.sin(t * 0.35)
    dest.copy(pov ? eye : shots[index])
    dest.y += wobble * (pov ? 0.006 : 0.035)
    target.copy(pov ? table : focus)
    target.y += pov ? -0.04 * Math.cos(t * 0.75) : -0.135
    target.z += 0.03 * wobble
    change = Math.min(1, change + dt * 1.8)
    q.setFromRotationMatrix(mat.lookAt(dest, target, camera.up))
    if (change < 1) {
      dest.lerp(previous, 1 - ease(change))
      q.slerp(previousQ, 1 - ease(change))
    }
    // Settle at seated eye height before pulling out to the chosen shot.
    const sit = ease(blend, 0, 0.5),
      reveal = ease(blend, 0.5, 1)
    camera.position.lerpVectors(start, eye, sit).lerp(dest, reveal)
    camera.position.y += 0.12 * Math.sin(sit * Math.PI)
    camera.quaternion.slerpQuaternions(rotation, seatedQ, sit).slerp(q, reveal)
    return camera.position.distanceToSquared(focus) < 0.14
  }
  return { next, frame }
}
