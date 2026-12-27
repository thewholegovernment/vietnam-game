import * as T from 'three'
import { sculpture, label } from './street-props.js'
import { household } from './tenant.mjs'

// Porch-local coordinates. Keep the threshold and the public lane free.
function cartons({ box, oval }) {
  for (let i = 0; i < 2; i++) {
    const x = 0.39 + i * 0.035,
      y = 0.282 + i * 0.302
    box(0xbb8854, x, y, 0.202, 0.43, 0.3, 0.29)
    box(0xe2ba81, x, y, 0.202, 0.054, 0.303, 0.293)
    box(0xefe1c0, x - 0.099, y, 0.352, 0.109, 0.062, 0.004)
  }
  for (let i = 0; i < 3; i++)
    oval([0x386351, 0xd6b29c, 0x702f35][i], 0.43, 0.767 + i * 0.065, 0.2, 0.178, 0.043, 0.116)
}
function sewingRoom({ box, oval, cord, rings }) {
  const wood = 0x8b502d,
    ivory = 0xe5d8ad,
    iron = 0x343632
  // Treadle table, machine arm, needle, handwheel and thread behind the grille.
  box(wood, 0.51, 0.96, -0.53, 1.12, 0.061, 0.46)
  for (const x of [0.05, 0.96]) for (const z of [-0.35, -0.69]) box(iron, x, 0.54, z, 0.04, 0.8, 0.04)
  box(iron, 0.601, 1.019, -0.47, 0.49, 0.052, 0.22)
  box(ivory, 0.762, 1.154, -0.47, 0.113, 0.255, 0.14)
  box(ivory, 0.585, 1.27, -0.47, 0.451, 0.094, 0.138)
  box(ivory, 0.402, 1.214, -0.47, 0.094, 0.141, 0.14)

  oval(iron, 0.839, 1.24, -0.47, 0.028, 0.087, 0.087)
  for (let i = 0; i < 3; i++) {
    const spool = rings(
      [0xce4e33, 0xd7ab42, 0x247b6c][i],
      [
        [0, 0.033],
        [0.103, 0.021],
        [0.105, 0.003],
      ],
      10,
    )
    spool.position.set(0.844 + i * 0.074, 0.99, -0.32)
  }
  // Folded fabric on a small slatted rack below the window.
  for (const x of [0.19, 0.86]) for (const z of [0.09, 0.303]) box(wood, x, 0.39, z, 0.032, 0.52, 0.032)
  for (const y of [0.216, 0.617]) box(wood, 0.525, y, 0.194, 0.73, 0.035, 0.284)
  for (let i = 0; i < 6; i++) {
    const x = 0.515 + 0.023 * Math.sin(5 * i),
      y = 0.27 + 0.052 * i
    box([0x944137, 0xe4ba89, 0x3c667d][i % 3], x, y, 0.198, 0.52, 0.049, 0.236)
    box(0xf5d7a5, x + 0.186, y, 0.318, 0.012, 0.045, 0.006)
  }
  // Two basil pots.
  for (const x of [0.35, 0.702]) {
    const pot = rings(
      0xa65033,
      [
        [0, 0.073],
        [0.137, 0.097],
        [0.149, 0.109],
        [0.166, 0.109],
        [0.166, 0.089],
      ],
      14,
    )
    pot.position.set(x, 0.635, 0.2)
    oval(0x38231a, x, 0.79, 0.2, 0.092, 0.014, 0.092)
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        h = 0.849 + (0.094 * (i % 4)) / 3,
        dx = 0.098 * Math.cos(a),
        dz = 0.091 * Math.sin(a)
      cord(0x537937, 0.004, [x, 0.79, 0.2], [x + dx, h, 0.2 + dz])
      const leaf = oval([0x528033, 0x72913b, 0x346134][i % 3], x + dx, h, 0.2 + dz, 0.035, 0.011, 0.067)
      leaf.rotation.set(0.37, a, 0.13)
    }
  }
}
function workpiece(layer) {
  const needle = sculpture(({ box }) => box(0x494343, 0, 0, 0, 0.011, 0.115, 0.011))
  const fabric = sculpture(({ box }) => {
    box(0xffffff, 0, 0, 0, 0.385, 0.021, 0.32)
    box(0x777777, -0.127, 0.011, 0, 0.01, 0.005, 0.29)
  })
  fabric.material = fabric.material.clone()
  layer.add(needle, fabric)
  return { needle, fabric }
}
export function furnish(root, frame, state, worker) {
  const stage = household(state)
  if (root.userData.household !== stage) arrange(root, frame, stage)
  const parts = root.userData.workpiece
  if (stage !== 'settled' || !parts) return
  const { needle, fabric } = parts
  const running = worker?.action === 'stitch'
  needle.position.set(0.402, 1.109 + (running ? 0.022 * (worker.needle || 0) : 0.02), -0.47)
  needle.updateMatrixWorld()
  fabric.visible = running
  if (running) {
    fabric.material.color.set(
      worker.bundle === 'indigo' ? 0x385587 : worker.bundle === 'ochre' ? 0xc67939 : 0xbb5655,
    )
    fabric.position.set(0.392, 1.058, -0.55 + 0.109 * (worker.feed || 0))
    fabric.updateMatrixWorld()
  }
}
function arrange(root, frame, stage) {
  root.userData.household = stage
  for (const key of ['moving', 'settled']) {
    let layer = root.getObjectByName('tenant-' + key)
    if (!layer && key === stage) {
      layer = new T.Group()
      layer.name = 'tenant-' + key
      layer.applyMatrix4(frame)
      layer.add(sculpture(key === 'moving' ? cartons : sewingRoom))
      if (key === 'settled') root.userData.workpiece = workpiece(layer)
      if (key === 'settled')
        label(layer, ['TRÚC • NHẬN MAY', 'Lên lai • Sửa đồ'], 0.61, 0.245, 0.652, 1.89, 0.126, 0, true)
      root.add(layer)
      layer.updateMatrixWorld(true)
    }
    if (layer) layer.visible = key === stage
  }
}
