import { specs } from './garage.mjs'
import { fresh, balance } from './day.mjs'
const key = 'hem47.courier.1'
export function load(ride) {
  let s
  try {
    s = JSON.parse(localStorage.getItem(key))
  } catch {}
  for (const b of ride.garage) {
    const saved = s?.bikes[b.id]
    if (saved) Object.assign(b, saved)
    else b.fuel = balance.fuel * specs[b.name].tank
    ride.park(b)
  }
  return s || fresh()
}
export function save(s, ride, player) {
  s.bikes = {}
  for (const b of ride.garage) {
    const { x, z, yaw } = ride.mounted && b === ride.current ? ride.drive : b
    const moving = ride.mounted && b === ride.current
    s.bikes[b.id] = {
      x,
      z,
      yaw,
      y: moving ? 0 : b.y,
      fresh: !moving && b.fresh,
      fuel: b.fuel,
      owner: b.owner,
      loan: b.loan,
    }
  }
  s.player = { x: player.x, z: player.z, yaw: player.yaw }
  s.mounted = ride.mounted ? ride.current.id : null
  try {
    localStorage.setItem(key, JSON.stringify(s))
    return true
  } catch {
    return false
  }
}
