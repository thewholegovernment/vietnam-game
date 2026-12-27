import { floor } from './building.mjs'
import { staffedPerson } from './cast.js'
import { resident } from './people.js'
import { characterMaterial } from './portrait.js'
import { litMaterial } from './evening.js'
import { customers } from './missions.mjs'
export const pump = { x: 14, z: -45, person: 'Chú Ba', name: 'Xăng lẻ' }
export const home = { x: 2.25, z: 7.37, name: '47/24' }
export function seller({ local, bar, rod, sign, shadow }) {
  local(14, 0.125, -46.85, 0, () => {
    bar(0xcd4523, 0, 0.47, 0, 0.56, 0.94, 0.49)
    bar(0xf1ebd2, 0, 1.15, 0, 0.63, 0.49, 0.54)
    sign(0, 1.19, 0.28, 0.61, 0.29, '#103643', '#fffede', 'XĂNG LẺ', 'RON 95')
    for (let i = 0; i < 5; i++)
      rod(
        0x232325,
        [0.28 + 0.18 * Math.sin(i * 0.78), 1.24 - 0.21 * i, 0],
        [0.28 + 0.18 * Math.sin((i + 1) * 0.78), 1.24 - 0.21 * (i + 1), 0],
        0.018,
      )
    shadow(0, 0, 0, 1.2, 1.2)
  })
}
export function neighbors(scene) {
  const material = litMaterial(characterMaterial())
  function add(id, x, z, y, yaw) {
    const m = staffedPerson(resident, id, 'vendor', material)
    m.position.set(x, y, z)
    m.rotation.y = yaw
    m.updateMatrixWorld(true)
    m.visible = false
    scene.add(m)
    return m
  }
  const attendant = add(11, 13.25, -46.82, 0.13, 0)
  const waiting = customers.map((c, i) =>
    add(17 + (i % 2), c.counter.x, c.counter.z, c.room ? floor : 0, c.room ? 0 : i % 2 ? -1.57 : 1.57),
  )
  const residents = [attendant, ...waiting]
  return (player, s) => {
    for (const [i, m] of residents.entries()) {
      const d = m.position.distanceTo(player)
      // Keep the customer in the doorway after the exchange until we leave.
      m.visible = d < 17 && (i <= 1 || (s.job?.picked && s.job.c === i - 1) || (m.visible && d < 12))
      if (m.visible) m.userData.select(d)
    }
  }
}
