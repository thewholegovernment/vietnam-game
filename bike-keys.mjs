import { available as npcEligible } from './ownership.mjs'
// A key belongs to one physical plate, never every instance of a model.
export const tag = (b) => b.name + ' · ' + (231 + b.id * 9) + '.' + String(31 + b.id).slice(-2)
export const unlocked = (b) => !b.isDealershipDisplay && (b.owner === 'player' || (b.hasKey && b.fuel > 0))

export function returnBikes(ride) {
  for (const b of ride.garage) {
    if (!npcEligible(b)) continue
    Object.assign(b, b.home, { hasKey: false })
    ride.park(b)
  }
}

// One roll per workday. Use street coordinates away from interiors.
export function scatter(s, garage, random = Math.random) {
  if (s.keyDay === s.day) return
  s.keyDay = s.day
  s.lostKey = null
  const bikes = garage.filter((b) => npcEligible(b) && b.fuel > 0)
  if (!bikes.length || random() >= 0.1) return
  const spots = [
    [0, 17],
    [0, -9],
    [0, -24],
    [8, 0],
    [-9, 0],
    [216, -63],
    [252, -68],
  ]
  const [x, z] = spots[Math.floor(random() * spots.length)]
  s.lostKey = { x, z, id: bikes[Math.floor(random() * bikes.length)].id }
}

// Keep the owner assignment stable when other patrons leave or a bike moves.
export function assignOwners(garage, staff, roster) {
  const available = garage.filter((b) => npcEligible(b))
  const regulars = roster.filter((a) => a.p.events.some((e) => e.place === 'tea' || e.place === 'noodles'))
  for (const a of [...staff, ...regulars]) {
    if (!available.length) break
    const z = a.seat ? a.z : a.p.events.some((e) => e.place === 'tea') ? 5 : -13
    const dist = (b) => Math.hypot(b.home.x - (a.seat ? a.x : 0), b.home.z - z)
    available.sort((a, b) => dist(a) - dist(b))
    a.parkedBike = available.shift()
  }
  return available.sort((a, b) => Math.hypot(a.home.x, a.home.z - 4) - Math.hypot(b.home.x, b.home.z - 4))
}

export function keyTarget(s, ride, street, player) {
  const near = (a) => Math.hypot(a.x - player.x, a.z - player.z) < 1.45
  const drop = s.lostKey
  if (drop && near(drop)) {
    const bike = ride.garage.find((b) => b.id === drop.id)
    if (bike && npcEligible(bike) && !bike.hasKey && bike.fuel) return { ...drop, bike, dropped: true }
  }
  for (const group of [street.visitors, street.patrons, street.roster]) {
    if (!group) continue
    for (const a of group) {
      const bike = a.parkedBike
      if (!bike || !npcEligible(bike) || bike.hasKey || !bike.fuel || bike.id === drop?.id || !near(a))
        continue
      if (a.mesh) {
        if (a.action !== 'eat' || !a.mesh.visible) continue
      } else {
        if (a.moving || !a.model?.actor.visible || !['coffee', 'eat'].includes(a.action)) continue
        if (!a.p.ride && !['tea', 'noodles'].includes(a.place)) continue
      }
      return { x: a.x, z: a.z, bike, name: a.p.name }
    }
  }
}
