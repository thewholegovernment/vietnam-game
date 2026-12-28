import { catalog } from './catalog.mjs'
import { paintPlate } from './plate.js'
import { cockpit } from './cockpit.js'
import * as T from 'three'
import { motorcycle, pack, fleet } from './fleet.js'

// Each moving part gets a single packed draw per finish. Keep model-space
// pivots in millimetres, then submit metre-scale transforms to the alley shader.
export function vehicleModel(scene, materials, shade, name, options) {
  const source = motorcycle(name, { weathered: true, variant: options.variant, age: options.age })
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
    o.userData.age = options.age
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
  const plate = label(chassis, 180, 133, (c, w, h) => paintPlate(c, w, h, options.id))
  plate.position.set(0, 544, source.userData.plateZ - 15)
  const fy = front.position.y,
    ry = rear.position.y
  const { h } = catalog[name]
  const anchors = lampAnchors(name, steering, chassis, source.userData)
  root.name = name
  steering.name = 'Steering'
  chassis.name = 'Chassis'
  front.name = 'Front wheel'
  rear.name = 'Rear wheel'
  const hands = cockpit(steering, h)
  const gauge = new T.Group()
  steering.add(gauge)
  gauge.position.set(0, h + 37, -347)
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
      if (!(i % 4)) c.fillText(String(i * 6), w / 2 + 129 * x, 190 - 122 * y)
    }
    c.fillStyle = '#eee5cb'
    c.font = '18px Arial'
    c.fillText('km/h', 256, 135)
    // Dust collects around the bezel. Abrasions are fixed in the dial's UV space.
    const haze = c.createRadialGradient(256, 104, 35, 256, 104, 244)
    haze.addColorStop(0, '#b2a0750c')
    haze.addColorStop(1, '#dbc19479')
    c.globalAlpha = options.age
    c.fillStyle = haze
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#efd6af80'
    for (let i = 1; i < 560; i++) {
      const x = (i * 73.8) % w,
        y = (i * i * 11.3) % h
      if (x < 70 || x > 435 || y < 34 || y > 155) c.fillRect(x, y, 2, 2)
    }
    if (options.age > 0.9) {
      c.strokeStyle = '#f0e2c9a6'
      c.lineWidth = 2
      c.stroke(new Path2D('M0 53 L46 71 L58 95 L116 124 M46 71 L78 77 M506 152 L425 125'))
    }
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
    hands(d)
    root.position.set(d.x, (d.ground || 0) - 0.004, d.z)
    root.rotation.set(-(d.grade || 0), d.yaw, 0, 'YXZ')
    chassis.rotation.set(-d.pitch, 0, riding ? -d.lean : 0.13)
    chassis.position.y = d.heave * 1000
    // Offset wheel travel against chassis heave and brake dive.
    front.position.y = fy - 1000 * d.heave - (fleet[name][0] / 2) * d.pitch
    rear.position.y = ry - 1000 * d.heave + (fleet[name][0] / 2) * d.pitch
    steering.rotation.y = riding ? d.steer : initial ? -0.19 : 0
    front.rotation.x = d.travel / (fy * 0.001)
    rear.rotation.x = d.travel / ((ry + arm.position.y) * 0.001)
    needle.rotation.z = -1.4 + Math.abs(d.speed) * 3.6 * (2.8 / 120)
    root.updateMatrixWorld(true)
    for (const { mesh, pivot } of parts) {
      mesh.visible = !(riding && pivot === stand)
      mesh.setMatrixAt(0, transform.copy(pivot.matrixWorld).scale(millimetres))
      mesh.computeBoundingSphere()
      mesh.instanceMatrix.needsUpdate = true
    }
  }
  return {
    sync,
    parts,
    anchors,
    steering,
    chassis,
    front,
    rear,
    wrists: hands.wrists,
    root,
    dispose() {
      scene.remove(root)
      root.traverse((m) => {
        if (m.isMesh) {
          m.geometry.dispose()
          if (m.material !== shade) {
            m.material.map?.dispose()
            m.material.dispose()
          }
        }
      })
      for (const { mesh } of parts) {
        scene.remove(mesh)
        mesh.geometry.dispose()
        mesh.dispose()
      }
    },
    hide() {
      root.visible = false
      for (const { mesh } of parts) mesh.visible = false
    },
    show() {
      root.visible = true
    },
  }
}

export function lampAnchors(name, steering, chassis, { frontLights, rearLight }) {
  const { headlight } = catalog[name]
  function mount(parent, name, x, y, z) {
    const a = new T.Object3D()
    a.name = name
    a.position.set(x, y, z)
    parent.add(a)
    return a
  }
  const parent = headlight === 'Steering' ? steering : chassis
  const head = frontLights.map((point) => mount(parent, 'Lens', ...point))
  const tail = mount(chassis, 'Rear lamp', ...rearLight)
  return { head, tail }
}
