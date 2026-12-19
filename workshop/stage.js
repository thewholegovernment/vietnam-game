import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { motorcycle } from '../fleet.js'
import { material, add, tube } from './model.js'
export function stage(renderer) {
  const scene = new T.Scene()
  const env = new T.PMREMGenerator(renderer)
  scene.environment = env.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.39
  scene.background = new T.Color(0xb2b0a3)
  const key = new T.DirectionalLight(0xffeccf, 2.35)
  key.position.set(-3, 5, 4)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  Object.assign(key.shadow.camera, { left: -1.8, right: 1.8, bottom: -1.8, top: 1.8, near: 0.1, far: 15 })
  key.shadow.normalBias = 0.003
  key.shadow.bias = -0.00015
  key.shadow.radius = 3
  const fill = new T.DirectionalLight(0xe2f6ff, 1.6)
  fill.position.set(2, 3, -4)
  scene.add(key, fill, new T.HemisphereLight(0xf2f7ff, 0xe2c2a5, 1.08))
  const box = (p, m, x, y, z, w, h, d, r = 0.006) =>
    add(p, new RoundedBoxGeometry(w, h, d, 3, r), m, x, y, z)
  const scroll = { value: 0 }
  const floor = material(0xb7b3a5)
  floor.onBeforeCompile = (s) => {
    s.uniforms.travel = scroll
    s.fragmentShader =
      'uniform float travel;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
 vec2 pos=(vec4(-vViewPosition,0.)*viewMatrix).xz+cameraPosition.xz;
 pos.y+=travel;
 vec2 seam=abs(fract(pos/vec2(.64,.5305)+.5)-.5);
 diffuseColor.rgb*=1.-.17*(1.-smoothstep(.0006,.002+fwidth(pos.x),min(seam.x,seam.y)));
 float g=fract(52.982*fract(dot(floor(pos*753.),vec2(.06711,.00584))));
 diffuseColor.rgb*=.956+.092*g;
 `,
      )
  }
  const ground = add(scene, new T.PlaneGeometry(55, 55), floor)
  ground.rotation.x = -Math.PI / 2
  const wall = material(0xa8a99d),
    trim = material(0x7b857c)
  for (let i = 0; i < 4; i++) {
    const bay = new T.Group()
    bay.rotation.y = (i * Math.PI) / 2
    scene.add(bay)
    box(bay, wall, 0, 3, -9, 18, 6, 0.1)
    box(bay, trim, 0, 0.14, -8.93, 18, 0.28, 0.05)
  }
  const stool = new T.Group(),
    table = new T.Group(),
    cup = new T.Group()
  scene.add(stool, table, cup)
  stool.position.z = -0.285
  const red = material(0x922f22, 0.38),
    steel = material(0xbac4c3, 0.28, 0.81)
  box(stool, red, 0, 0.426, 0, 0.355, 0.047, 0.35, 0.021)
  for (const s of [-1, 1])
    for (const k of [-1, 1]) {
      const leg = box(stool, red, s * 0.149, 0.208, k * 0.149, 0.041, 0.417, 0.041)
      leg.rotation.set(-k * 0.11, 0, s * 0.11)
      box(stool, red, s * 0.159, 0.147, 0, 0.024, 0.034, 0.32)
      box(stool, red, 0, 0.147, s * 0.159, 0.32, 0.034, 0.024)
    }
  table.position.set(-0.48, 0, 0.48)
  const drum = (p, m, r, h, y) => add(p, new T.CylinderGeometry(r, r, h, 64), m, 0, y)
  drum(table, steel, 0.272, 0.032, 0.796)
  drum(table, steel, 0.024, 0.78, 0.39)
  drum(table, steel, 0.167, 0.024, 0.012)
  const glaze = material(0x29685e, 0.19)
  drum(cup, glaze, 0.037, 0.128, 0)
  drum(cup, material(0x432419), 0.033, 0.001, 0.064)
  const rim = add(cup, new T.TorusGeometry(0.035, 0.002, 12, 56), material(0xffeace), 0, 0.064)
  rim.rotation.x = 1.571
  const bike = motorcycle('Vision', { variant: 0 })
  bike.getObjectByName('Stands').visible = false
  scene.add(bike)
  return {
    scene,
    scroll,
    stool,
    cup,
    table,
    bike,
    steer: bike.getObjectByName('Steering'),
    wheels: ['Rear wheel', 'Front wheel'].map((k) => bike.getObjectByName(k)),
  }
}
