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
    else {
      b.fuel = balance.fuel * specs[b.name].tank
      if (b.id === 6) Object.assign(b, { x: 4.08, z: 8.49, yaw: -Math.PI / 2, y: 0, fresh: false })
    }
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
      y: moving ? ride.drive.ground : b.y,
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

export function snapshot(restore = false) {
  try {
    const from = localStorage.getItem(restore ? key + '.manual' : key)
    if (!from) return false
    localStorage.setItem(restore ? key : key + '.manual', from)
    return true
  } catch {
    return false
  }
}
