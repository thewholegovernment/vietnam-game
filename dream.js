import * as T from 'three'
import { motorcycle, pack } from './fleet.js'

// Each moving part gets a single packed draw per finish. Keep model-space
// pivots in millimetres, then submit metre-scale transforms to the alley shader.
export function dreamModel(scene, materials, shade) {
  const source = motorcycle('Dream', { lean: 0.13, age: 0.52 })
  const root = new T.Group(),
    chassis = new T.Group(),
    parts = []
  root.scale.setScalar(0.001)
  root.add(chassis)
  source.updateMatrixWorld(true)
  const transform = new T.Matrix4()
  const millimetres = new T.Vector3(1000, 1000, 1000)
  function take(name, parent) {
    const o = source.getObjectByName(name)
    const pivot = new T.Group()
    parent.add(pivot)
    pivot.position.copy(o.position)
    o.removeFromParent()
    // pack() evaluates dirt by height in metres. Retain assembled height
    // through packing, then return vertices to their local pivot.
    const height = o.matrixWorld.elements[13]
    o.scale.setScalar(0.001)
    o.position.set(0, height, 0)
    o.userData.age = 0.52
    for (const [i, g] of pack(o).entries()) {
      if (!g) continue
      g.translate(0, -height, 0)
      const mesh = new T.InstancedMesh(g, materials[i], 1)

      mesh.receiveShadow = true
      scene.add(mesh)
      parts.push({ pivot, mesh })
    }
    return pivot
  }
  const front = take('Front wheel', chassis),
    rear = take('Rear wheel', chassis)
  const steering = take('Steering', chassis)
  front.removeFromParent()
  steering.add(front)
  const arm = take('Swingarm', chassis)
  rear.removeFromParent()
  arm.add(rear)
  take('Body', chassis)
  const stand = take('Stands', chassis)

  for (const z of [0, 605, -605]) {
    const mesh = new T.Mesh(new T.PlaneGeometry(z ? 320 : 1050, z ? 550 : 2360), shade)
    mesh.rotation.x = -Math.PI / 2
    mesh.position.set(0, 6, z)
    root.add(mesh)
  }
  function label(parent, w, h, paint) {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = Math.round((c.width * h) / w)
    paint(c.getContext('2d'), c.width, c.height)
    const map = new T.CanvasTexture(c)
    map.colorSpace = T.SRGBColorSpace
    const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map, roughness: 0.47 }))
    parent.add(o)
    o.rotation.y = Math.PI
    return o
  }
  const plate = label(chassis, 180, 133, (c, w, h) => {
    c.fillStyle = '#ece9dd'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#272627'
    c.textAlign = 'center'
    c.font = 'bold 152px Arial'
    c.fillText('59-M2', w / 2, 160, w - 32)
    c.fillText('249.33', w / 2, 335, w - 32)
  })
  plate.position.set(0, 544, source.userData.plateZ - 15)
  const gauge = new T.Group()
  steering.add(gauge)
  gauge.position.set(0, 1011, -347)
  gauge.rotation.x = 0.86
  const dial = label(gauge, 160, 67, (c, w, h) => {
    c.fillStyle = '#161e20'
    c.fillRect(0, 0, w, h)
    c.textAlign = 'center'
    c.font = 'bold 24px Arial'
    for (let i = 0; i <= 20; i++) {
      const a = (i - 10) * 0.14,
        x = Math.sin(a),
        y = Math.cos(a)
      c.strokeStyle = i > 16 ? '#f88255' : '#f7efde'
      c.lineWidth = i % 2 ? 3 : 6
      c.beginPath()
      c.moveTo(w / 2 + 173 * x, 182 - 160 * y)
      c.lineTo(w / 2 + 158 * x, 182 - 145 * y)
      c.stroke()
      c.fillStyle = c.strokeStyle
      if (!(i % 4)) c.fillText(String(i * 2), w / 2 + 129 * x, 190 - 122 * y)
    }
    c.fillStyle = '#eee5cb'
    c.font = '18px Arial'
    c.fillText('km/h', 256, 135)
  })
  dial.position.z = -26
  const needle = new T.Group()
  gauge.add(needle)
  needle.position.set(0, -23, -29)
  const hand = new T.Mesh(
    new T.PlaneGeometry(2.2, 43),
    new T.MeshBasicMaterial({ color: 0xff5429, side: T.DoubleSide }),
  )
  hand.position.y = 21
  needle.add(hand)
  scene.add(root)
  function sync(d, riding, initial) {
    root.position.set(d.x, -0.004, d.z)
    root.rotation.y = d.yaw
    chassis.rotation.set(-d.pitch, 0, riding ? -d.lean : 0.13)
    chassis.position.y = d.heave * 1000
    // Offset wheel travel against chassis heave and brake dive.
    front.position.y = 278.9 - 1000 * d.heave - 605 * d.pitch
    rear.position.y = 15.9 - 1000 * d.heave + 605 * d.pitch
    steering.rotation.y = riding ? d.steer : initial ? -0.19 : 0
    front.rotation.x = d.travel / 0.279
    rear.rotation.x = d.travel / 0.286
    needle.rotation.z = -1.4 + Math.abs(d.speed) * 3.6 * 0.07
    root.updateMatrixWorld(true)
    for (const { mesh, pivot } of parts) {
      mesh.visible = !(riding && pivot === stand)
      mesh.setMatrixAt(0, transform.copy(pivot.matrixWorld).scale(millimetres))
      mesh.computeBoundingSphere()
      mesh.instanceMatrix.needsUpdate = true
    }
  }
  return { sync, root }
}
