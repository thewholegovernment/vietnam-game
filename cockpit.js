import { pack } from './fleet.js'
import { tools } from './tailoring.js'
import { handMesh } from './anatomy.js'
import * as T from 'three'
export function cockpit(steering, h) {
  const arms = new T.Group()
  steering.add(arms)
  function part(color, x, y, z, w, l, d) {
    const m = new T.Mesh(new T.SphereGeometry(1, 10, 7), new T.MeshStandardMaterial({ color }))
    m.position.set(x, y, z)
    m.scale.set(w, l, d)
    arms.add(m)
    return m
  }
  const hands = []
  for (const s of [-1, 1]) {
    const hand = new T.Group()
    const pieces = new T.Group()
    pieces.userData.age = 0
    handMesh(tools(pieces), 0xbb7951, s, false, true)
    const grip = new T.Mesh(
      pack(pieces)[0],
      new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.68 }),
    )
    grip.scale.setScalar(1000)
    grip.position.set(s * 275, 23, -15)
    const wrist = new T.Object3D()
    wrist.position.set(s * 275, 6, -67)
    hand.add(wrist, grip)
    arms.add(hand)
    hands.push(hand)
  }
  part(0x999993, 69, h - 21, -399, 17, 15, 7)
  const key = part(0x191919, 69, h - 21, -410, 21, 10, 8)
  part(0x101918, -52, h + 8, -412, 42, 12, 6)
  const fuel = part(0xffc244, -52, h + 8, -419, 35, 4, 3)
  fuel.material.emissive.setHex(0xf29310)
  const signals = [-1, 1].map((s) => part(0x1d271c, s * 84, h + 55, -374, 7, 7, 4))
  function update(d) {
    arms.visible = d.mounted
    hands.forEach((hand, i) => {
      const away = 1 - Math.min(1, (d.reach ?? 1) * (i === 0 ? 1.16 : 1))
      hand.visible = away < 0.995
      hand.rotation.x = i === 0 ? -0.26 * (d.throttle || 0) : 0
      hand.position.set(
        (i ? 1 : -1) * 78 * away,
        h - 246 * away + 98 * Math.sin(Math.PI * away),
        -270 - 426 * away,
      )
    })
    // Right wrist reaches from the throttle to the ignition barrel.
    const reach = Math.sin(Math.PI * (d.ignition || 0) / 0.48) ** 2
    hands[0].position.x += 344 * reach
    hands[0].position.y -= 44 * reach
    hands[0].position.z -= 115 * reach
    hands[0].rotation.z = -0.23 * reach
    fuel.scale.x = Math.max(0.001, d.fraction * 35)
    fuel.position.x = -87 + fuel.scale.x
    signals.forEach((m, i) =>
      m.material.emissive.setHex(d.signal === i * 2 - 1 && performance.now() % 760 < 380 ? 0xff8300 : 0),
    )
    hands[0].children[1].rotation.x = d.braking ? 0.12 * (d.pressure || 0) : 0
    hands[1].children[1].rotation.x = d.clutch ? 0.13 : 0
    key.visible = d.key
    key.rotation.z = d.engine ? 1.45 : 0.1
  }
  update.wrists = hands.map((hand) => hand.children[0])
  return update
}
