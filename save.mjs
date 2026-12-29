import { session } from './worlds.mjs'
import { vehicleProfile } from './ownership.mjs'
import { unlocked } from './bike-keys.mjs'
import { specs } from './garage.mjs'
import { fresh, balance } from './day.mjs'
const key = 'hem47.courier.1'
export function load(ride) {
  let s
  try {
    s = session.enabled ? structuredClone(session.world?.state) : JSON.parse(localStorage.getItem(key))
  } catch {}
  s ??= fresh()
  s.vehicle = vehicleProfile(s.vehicle?.modelId, s.vehicle?.colorId)
  if (s.lostKey?.id === 2) s.lostKey = null
  for (const b of ride.garage) {
    if (b.id === 2) {
      if (b.name !== s.vehicle.modelId || b.colorId !== s.vehicle.colorId)
        ride.prepareVehicle({ ...b, ...s.vehicle, name: s.vehicle.modelId, fresh: false })()
      Object.assign(b, s.vehicle)
    }
    const saved = s?.bikes?.[b.id]
    b.fuel = balance.fuel * specs[b.name].tank
    if (b.id === 6) Object.assign(b, { x: 4.08, z: 8.49, yaw: -Math.PI / 2, y: 0, fresh: false })
    b.home = { x: b.x, y: b.y, z: b.z, yaw: b.yaw, fresh: b.fresh, fuel: b.fuel }
    // Legacy loans end on migration. Never import an ownership flag.
    if (saved && (b.owner === 'player' || saved.hasKey || saved.spent)) {
      const { x, y, z, yaw, fresh, fuel } = saved
      Object.assign(b, { x, y, z, yaw, fresh, fuel, hasKey: !!saved.hasKey && fuel > 0 })
    } else if (s?.mounted === b.id) s.mounted = null
    ride.park(b)
  }
  return s || fresh()
}
export function save(s, ride, player, image) {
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
      hasKey: !!b.hasKey,
      spent: b.owner !== 'player' && !b.fuel,
    }
  }
  const stranded = ride.mounted && !unlocked(ride.current)
  const { x, z, yaw } = stranded ? ride.drive : player
  s.player = { x, z, yaw }
  s.mounted = ride.mounted && !stranded ? ride.current.id : null
  try {
    if (session.enabled) return session.save(s, image)
    localStorage.setItem(key, JSON.stringify(s))
    return true
  } catch {
    return false
  }
}

export function snapshot(restore = false) {
  if (session.enabled) return false
  try {
    const from = localStorage.getItem(restore ? key + '.manual' : key)
    if (!from) return false
    localStorage.setItem(restore ? key : key + '.manual', from)
    return true
  } catch {
    return false
  }
}
