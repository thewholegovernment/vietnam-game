// Apply both animation blending and IK reach corrections in actor space.
// Split the translation evenly between two palms to keep loads level.
const left = ['bag', 'cup', 'bowl', 'broom', 'hose', 'phone']
const right = [
  'pen',
  'spanner',
  'sticks',
  'upperStick',
  'mouthful',
  'cigarette',
  'racket',
  'tickets',
  'baton',
]
const paired = ['crate', 'movingBox', 'indigo', 'ochre', 'teaTray']
export function followPalm(parts, action, side, delta) {
  for (const key of side < 0 ? left : right) {
    const item = parts[key]
    if (!item?.visible || (key === 'bowl' && action !== 'eat' && action !== 'rice')) continue
    item.position.add(delta)
  }
  for (const key of paired) {
    const load = parts[key]
    if (load?.visible) load.position.addScaledVector(delta, 0.5)
  }
  if (side < 0 && action === 'fan') parts.sheet.position.add(delta)
}
export const trayGrip = { halfSpan: 0.149, reach: 0.32, height: 1.016 }
