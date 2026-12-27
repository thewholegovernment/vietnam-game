import { pathTo, lengthOf } from './network.mjs'
export const pharmacies = []
export const pumps = [
  { x: 14, z: -45, person: 'Chú Ba', name: 'Xăng lẻ · Đường số 8' },
  { x: 252, z: -99, person: 'Chị Kim', name: 'Xăng lẻ · Hẻm 196' },
]
export function nearestPump(pos) {
  return pumps.reduce((a, b) => (lengthOf(pathTo(pos, a)) <= lengthOf(pathTo(pos, b)) ? a : b))
}
