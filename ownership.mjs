import { catalog, registration } from './catalog.mjs'
import { pay } from './economy.mjs'
export const privateBike = (b) => b.id === 2 || b.owner === 'player'
export const available = (b) => !privateBike(b) && !b.isDealershipDisplay
export function vehicleProfile(name = 'Dream', colorId = 0) {
  if (!Object.hasOwn(catalog, name)) name = 'Dream'
  if (!Number.isInteger(colorId) || colorId < 0 || colorId >= catalog[name].colors.length) colorId = 0
  return { modelId: name, colorId, registration, owner: 'player', vehicleId: 2 }
}
// Prepare a new snapshot before mutating the live record. The durable write
// contains both the debit and the model at its handover pose.
export function purchase(s, ride, player, id, colorId, pose, save) {
  const b = ride.garage.find(privateBike)
  const m = Object.hasOwn(catalog, id) && catalog[id]
  if (
    !b ||
    !m?.price ||
    ride.mounted ||
    ride.transitioning ||
    !pose ||
    !Number.isInteger(colorId) ||
    !m.colors[colorId]
  )
    return 'invalid'
  if (b.name === id && b.colorId === colorId) return 'owned'
  if (!Number.isFinite(s.cash) || s.cash < m.price) return 'funds'
  const owner = vehicleProfile(id, colorId)
  const record = {
    ...b,
    ...pose,
    ...owner,
    name: id,
    fuel: m.handling.tank * 0.42,
    fresh: false,
    hasKey: false,
  }
  const next = {
    ...s,
    vehicle: owner,
    book: { ...s.book },
    purchases: [...(s.purchases || []), { day: s.day, id, colorId, price: m.price }],
  }
  if (!pay(next, 'other', m.price)) return 'funds'
  const commit = ride.prepareVehicle(record)
  if (!save(next, { garage: ride.garage.map((o) => (o === b ? record : o)), mounted: false }, player)) {
    commit.cancel()
    return 'storage'
  }
  Object.assign(s, {
    cash: next.cash,
    vehicle: owner,
    book: next.book,
    purchases: next.purchases,
    bikes: next.bikes,
    mounted: null,
  })
  commit()
  return 'ok'
}
