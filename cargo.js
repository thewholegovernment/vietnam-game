import * as T from 'three'
import { tailor } from './tailoring.js'
import { pack } from './fleet.js'

export function cargo(scene, ride, s) {
  let passenger, parcel
  return () => {
    const j = s.job
    const active = j?.picked && ride.mounted
    if (active && j.work === 'taxi' && !passenger) {
      const model = new T.Group()
      model.userData.age=0
      tailor(model, 4, 'passenger', 0.76, 0xba5135)
      const [geometry] = pack(model)
      passenger = new T.Mesh(geometry, new T.MeshStandardMaterial({ vertexColors: true }))
      scene.add(passenger)
    }
    if (active && j.work === 'goods' && !parcel) {
      parcel = new T.Group()
      for (const [w, h, d, color] of [
        [0.49, 0.36, 0.39, 0xc28f50],
        [0.064, 0.362, 0.393, 0xf1d497],
        [0.492, 0.056, 0.392, 0x403331],
      ]) {
        const part = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color }))
        part.position.set(0, 0.98, -0.55)
        parcel.add(part)
      }
      scene.add(parcel)
    }
    const drive = ride.drive
    for (const [mesh, work] of [
      [passenger, 'taxi'],
      [parcel, 'goods'],
    ]) {
      if (!mesh) continue
      mesh.visible = !!active && j.work === work
      if (mesh.visible) {
        mesh.position.set(drive.x, drive.ground, drive.z)
        mesh.rotation.set(0, drive.yaw, 0)
        mesh.updateMatrixWorld(true)
      }
    }
  }
}
