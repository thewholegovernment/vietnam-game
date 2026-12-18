import { roadFinish } from './patina.js'
import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { fleet, motorcycle, pack, packedMaterial } from './fleet.js'
const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
r.setSize(720, 490, false)
document.body.append(r.domElement)
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(20, 720 / 490, 0.1, 30)
scene.environment = new T.PMREMGenerator(r).fromScene(new RoomEnvironment()).texture
scene.background = new T.Color(0xe0e1e2)
const sun = new T.DirectionalLight(0xfff6ed, 2.2)
sun.position.set(3, 5, 3)
sun.castShadow = true
sun.shadow.mapSize.set(1024, 1024)
Object.assign(sun.shadow.camera, { left: -1.6, right: 1.6, bottom: -1.6, top: 1.6 })
sun.shadow.normalBias = 0.002
r.shadowMap.enabled = true
r.shadowMap.type = T.PCFSoftShadowMap
const floor = new T.Mesh(new T.PlaneGeometry(50, 50), new T.ShadowMaterial({ opacity: 0.22 }))
floor.rotation.x = -Math.PI / 2
floor.receiveShadow = true
scene.add(sun, floor)
const [model, view] = document.querySelectorAll('select')
for (const n in fleet) model.add(new Option(n))
const rig = new T.Group(),
  materials = [roadFinish(), packedMaterial(true)]
scene.add(rig)
function render(n, v) {
  if (rig.name !== n) {
    rig.children.forEach((o) => o.geometry.dispose())
    rig.clear()
    rig.name = n
    pack(motorcycle(n, { weathered: true, age: n === 'Dream' ? 0.97 : 0.38 })).forEach((g, i) => {
      if (!g) return
      const o = new T.Mesh(g, materials[i])
      o.castShadow = !i
      o.receiveShadow = true
      rig.add(o)
    })
  }
  cam.position.set(
    ...[
      [4.46, 1.04, 0],
      [0, 1.1, 4.55],
      [0, 1.1, -4.55],
      [3.25, 1.57, 3.37],
    ][v],
  )
  cam.lookAt(0, 0.64, 0)
  r.render(scene, cam)
  return r.domElement.toDataURL('image/jpeg', 0.96)
}
model.onchange = view.onchange = () => render(model.value, view.selectedIndex)
model.onchange()
window.inspectBike = render
