// Stable keys use the physical stall or route slot, never the camera, mesh
// cache or the number of background vehicles enabled by a graphics preset.
const names =
  'An Bảo Cường Diễm Dung Giang Hải Hiếu Hòa Hùng Hương Khánh Long Minh Nam Nga Phương Quân Sơn Thảo Trang Tuấn Uyên Vinh'.split(
    ' ',
  )
const family = 'Phạm Nguyễn Đỗ Võ Trần Lê Huỳnh Bùi'.split(' ')
function identity(key, n, occupation) {
  return {
    key,
    name: family[Math.floor(n / names.length) % family.length] + ' ' + names[n % names.length],
    age: 21 + ((n * 17) % 43),
    occupation,
    home: (n % 3 ? '47/' : '182/') + ((n % 37) + 1),
  }
}
export function shifts(s, shops, people, pool, crossing = []) {
  for (const a of crossing) Object.assign(a, s.crosswalks?.[a.x])
  const saved = s.population || {}
  const claimed = new Set()
  const staff = people.map((mesh, i) => {
    const { x, z } = mesh.position
    const seat = mesh.userData.pose === 'seated'
    const shop = !seat && shops.find((b) => Math.hypot(b.counter.x - x, b.counter.z - z) < 2.7)
    const p = identity('stall:' + x.toFixed(2) + ':' + z.toFixed(2), i, seat ? 'regular' : 'shopkeeper')
    if (shop && !claimed.has(shop)) {
      p.name = shop.person
      claimed.add(shop)
    }
    const a = { p, x, z, seat, shop, mesh, ...saved[p.key] }
    mesh.userData.worker = a
    return a
  })
  const riders = pool.map((b, i) => {
    const slot = b.band < 0 ? i : 8 + pool.slice(0, i).filter((v) => v.band >= 0).length
    const p = identity('ride:' + slot, slot + 65, slot % 4 ? 'commuter' : 'courier')
    p.slot = slot
    p.bike = b.variant % 6
    p.route = b.band
    p.workplace = b.band === 2 ? 'Cầu vượt' : b.band === 3 ? 'Quang Trung' : 'Nguyễn Kiệm'
    p.shift = slot % 7 === 0 ? 'night' : slot % 3 === 0 ? 'evening' : 'day'
    if ([1, 4].includes(b.variant)) p.passenger = identity('pillion:' + slot, slot + 142, 'passenger')
    p.speed = 0.93 + 0.014 * (slot % 11)
    const entry = saved[p.key]
    b.profile = p
    if (entry) {
      b.park = entry.park || 0
      b.depart = !!entry.depart
      b.d = entry.progress * b.length
      b.trip = entry.trip
      b.destination = entry.destination
      b.speed = entry.speed
      b.offset = entry.offset
      b.offDuty = entry.offDuty
      b.path.getPointAt(entry.progress, b.p)
    }
    return b
  })
  let previous = s.time
  function update(roster, indoors = false) {
    const elapsed = s.time - previous
    previous = s.time
    for (const b of riders) {
      const p = b.profile
      if (indoors || Math.abs(elapsed) > 45) {
        const t = (s.time + 1440) % 1440
        b.offDuty =
          p.shift === 'night'
            ? t >= 345 && t < 1160
            : p.shift === 'day'
              ? t < 350 || t >= 1160
              : t < 760 || t >= 1330
        if (!b.offDuty) {
          const seconds = Math.max(0, elapsed) / 0.6
          const moving = Math.max(0, seconds - (b.park || 0))
          if (b.park) {
            b.park = Math.max(0, b.park - seconds)
            b.depart = !b.park
          }
          b.d = (b.d + moving * 3.6 * p.speed) % b.length
          b.path.getPointAt(b.d / b.length, b.p)
        }
      }
      if (b.park && !b.offDuty) {
        b.trip = 'parked'
        b.destination = 'shop:' + b.errand.bay
        continue
      }
      b.trip = b.offDuty
        ? 'home'
        : p.occupation === 'courier'
          ? 'delivery'
          : b.d < b.length / 2
            ? 'outbound'
            : 'return'
      b.destination = b.offDuty || b.trip === 'return' ? p.home : p.workplace
    }
    const m = s.time % 1440
    for (let j = 0; j < staff.length; j++) {
      const a = staff[j],
        { shop, seat } = a
      const start = (shop?.open ?? (seat ? 355 : 310)) + Math.round(Math.sin(j * 5 + s.day) * 12)
      const end = shop?.close ?? 1300 + (j % 6) * 9
      const onOrder = shop && s.job && !s.job.picked && shops[s.job.p] === shop
      const here = onOrder || (m >= start && m < end && (!seat || (m + j * 41) % 180 < 85))
      a.action = !here
        ? 'inside'
        : seat
          ? 'eat'
          : m < start + 16
            ? 'setup'
            : m > end - 14
              ? 'closing'
              : m > 780 && m < 920
                ? 'rest'
                : 'work'
      if (
        here &&
        !seat &&
        roster.some((b) => ['buy', 'pickup'].includes(b.action) && Math.hypot(b.x - a.x, b.z - a.z) < 2.7)
      ) {
        if (!a.serving) a.served = (a.served || 0) + 1
        a.action = 'serve'
      }
      a.serving = a.action === 'serve'
      const phase = here ? Math.min(1, Math.max(0, (m - start) / 2), Math.max(0, (end - m) / 2)) : 0
      a.heading ??= a.mesh.rotation.y
      a.mesh.rotation.y = a.heading
      a.mesh.rotation.y +=
        (a.serving ? 0.21 : a.action === 'rest' ? -0.37 : 0) + 0.045 * Math.sin(0.4 * m + j)
      if (!seat) a.mesh.position.z = a.z - (onOrder ? 0 : 1 - phase) * 0.28
      if (here && a.mesh.visible) a.mesh.updateMatrixWorld(true)
    }
  }
  function save() {
    const out = { ...saved }
    for (const { p, served, serving, action } of staff) out[p.key] = { served, serving, action }
    for (const b of riders)
      out[b.profile.key] = {
        progress: b.d / b.length,
        park: b.park,
        depart: b.depart,
        trip: b.trip,
        destination: b.destination,
        speed: b.speed,
        offset: b.offset,
        offDuty: b.offDuty,
      }
    s.crosswalks = Object.fromEntries(
      crossing.map(({ x, z, side, phase, yaw, pause, wait, legs, committed }) => [
        x,
        { z, side, phase, yaw, pause, wait, legs, committed },
      ]),
    )
    s.population = out
  }
  return { staff, riders, update, save }
}
// Final contact projection also covers anchors, time jumps and pairs that
// approached while outside the detailed steering radius. Keep seated people
// fixed and make the arriving pedestrian yield first.
export function separate(roster, staff, blocked) {
  const occupied = []
  for (const a of staff)
    if (a.action !== 'inside') {
      // An occupied seat or stall cannot take a second shift.
      if (occupied.some((b) => Math.abs(b.x - a.x) < 0.44 && Math.hypot(b.x - a.x, b.z - a.z) < 0.44)) {
        a.action = 'inside'
        continue
      }
      occupied.push(a)
    }
  const priority = (a) =>
    a.action === 'travel' ? 2 : ['coffee', 'eat', 'nap', 'chess'].includes(a.action) ? 0 : 1
  for (const a of roster.filter((a) => a.action !== 'inside').sort((a, b) => priority(a) - priority(b))) {
    const clear = (x, z) =>
      occupied.every(
        (b) =>
          Math.abs(x - b.x) > 0.6 ||
          Math.abs(z - b.z) > 0.6 ||
          (x - b.x) ** 2 + (z - b.z) ** 2 >= (a.p.age < 12 || b.p.age < 12 ? 0.42 : 0.52) ** 2,
      )
    if (!clear(a.x, a.z)) {
      outer: for (let j = 0; j < 7; j++)
        for (let k = 0; k < 16; k++) {
          const r = 0.09 + j * 0.105,
            t = (k * Math.PI) / 8
          const x = a.x + r * Math.cos(t),
            z = a.z + r * Math.sin(t)
          if (clear(x, z) && !blocked(x, z, 0.17)) {
            a.x = x
            a.z = z
            break outer
          }
        }
    }
    occupied.push(a)
  }
}
