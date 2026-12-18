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
  const hands = [],
    fingers = []
  const skin = 0xbb7951
  for (const s of [-1, 1]) {
    const start = arms.children.length
    const x = s * 275
    part(skin, x, h - 27, -339, 34, 34, 90).rotation.x = -0.4
    part(skin, x, h + 14, -270, 49, 24, 43)
    for (let i = -2; i < 2; i++) fingers.push(part(skin, x + i * 19, h, -245, 11, 30, 14))
    part(skin, x - s * 43, h - 4, -286, 14, 15, 39)
    const hand = new T.Group()
    hand.add(...arms.children.slice(start))
    for (const child of hand.children) {
      child.position.y -= h
      child.position.z += 270
    }
    hands.push(hand)
    arms.add(hand)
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
    fuel.scale.x = Math.max(0.001, d.fraction * 35)
    fuel.position.x = -87 + fuel.scale.x
    signals.forEach((m, i) =>
      m.material.emissive.setHex(d.signal === i * 2 - 1 && performance.now() % 760 < 380 ? 0xff8300 : 0),
    )
    fingers.forEach(
      (f, i) =>
        (f.rotation.x =
          0.39 +
          (i < 4 ? (d.braking ? 0.55 * (d.pressure || 0) : -(d.throttle || 0) * 0.2) : d.clutch ? 0.55 : 0)),
    )
    key.visible = d.key
    key.rotation.z = d.engine ? 1.45 : 0.1
  }
  update.wrists = hands.map((hand) => hand.children[0])
  return update
}
