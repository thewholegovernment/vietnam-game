import { assignTrade } from './career.mjs'
import { quote, settle } from './courier-trust.mjs'
import { eastStreets, lengthOf, pathTo } from './network.mjs'
import { carry, unpack } from './inventory.mjs'
import { balance } from './day.mjs'
import { streetZ } from './drive.mjs'
import { laneX } from './lanes.mjs'
export const streets = [
  ...eastStreets,
  [
    [0, 30],
    [0, streetZ],
  ],
  [
    [-25, 0],
    [40, 0],
  ],
  [
    [-35, streetZ],
    [274, streetZ],
  ],
  ...[-1, 1].map((s) => [s === -1 ? 12 : 0, -12, -20, streetZ].map((z) => [s * laneX(z), z])),
  [
    [26, -18],
    [36, -18],
    [36, 0],
  ],
]
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export function locations(restaurants) {
  const shops = restaurants
    .filter((r) => r.reachable)
    .map(({ matrix, name, seat }, i) => {
      const [x, , z] = matrix.elements.slice(12)
      return {
        name,
        seat: seat && {
          matrix: seat,
          height: 0.623,
          aisle: Math.sign(
            (seat.elements[12] - x) * matrix.elements[0] + (seat.elements[14] - z) * matrix.elements[2],
          ),
        },
        counter: { x, z },
        x: x > 200 ? (x < 234 ? 216 : 252) : Math.abs(x) < 5 ? 0 : x,
        z: x > 200 ? z : z > 29 ? 28 : z < -30 ? streetZ + Math.sign(z - streetZ) * 4 : z,
        person:
          ['Hạnh', 'Tài', 'Mai', 'Dũng', 'Lý', 'Hòa', 'Tâm', 'Sơn'][i] || (x < 234 ? 'Cô Tú' : 'Anh Khoa'),
        type: 'meal',
        open: i % 2 ? 540 : 360,
        close: i % 2 ? 1320 : 1200,
      }
    })
  shops.unshift(
    {
      name: 'Cà phê • Hẻm 47',
      person: 'Liên',
      seat: { height: 0.49, aisle: -1 },
      counter: { x: 1.56, z: 4 },
      x: 0.5,
      z: 4,
      type: 'coffee',
      open: 330,
      close: 1320,
    },
    {
      name: 'Bánh mì 47/3',
      person: 'Nga',
      counter: { x: -1.6, z: 12 },
      x: -0.6,
      z: 12,
      type: 'bread',
      open: 360,
      close: 1350,
    },
  )
  return shops
}
export const customers = [
  ['Minh', 16],
  ['Thảo', -4],
  ['Bình', 7],
  ['Lan', 23],
  ['Phúc', -20],
  ['Trang', -28],
].map(([person, z]) => ({ person, z, x: 0, name: person + ' · Hẻm 47' }))
for (const [person, x, z] of [
  ['Thư', 216, -71],
  ['Phương', 252, -87],
  ['Huy', 234, -94],
  ['Hà', 216, -106],
  ['Nga', 252, -107],
])
  customers.push({ person, x, z, name: person + ' · Hẻm ' + (x === 252 ? 196 : 182) })
// Keep arrival radii in the lane, but guide the player's gaze to the person.
customers.forEach((c, i) => (c.counter = { x: c.x + (i % 2 ? 1.09 : -1.09), z: c.z }))
// Append only: saved jobs use the existing integer customer IDs.
customers.push({
  person: 'Yến',
  name: 'Yến · 47/24 · 202',
  room: 202,
  x: 8.86,
  z: 6.45,
  counter: { x: 8.86, z: 6.02 },
})
export function atDoor(pos, c) {
  return c.room ? pos.x >= 8.29 && pos.x < 9.39 && distance(pos, c) < 1.15 : distance(pos, c) <= 2.4
}
export const open = (shop, s) => s.time % 1440 >= shop.open && s.time % 1440 < shop.close
export function offer(s, shops) {
  for (let i = 0; i < shops.length; i++) {
    const n = s.serial + i,
      p = n % shops.length,
      r = shops[p]
    if (!open(r, s)) continue
    const c = (n * 5 + s.day) % customers.length,
      d = Math.round(lengthOf(pathTo(r, customers[c])))
    if (d < 5 || (s.work === 'taxi' && customers[c].room)) continue
    return {
      serial: n,
      p,
      c,
      d,
      ...quote(s, r, customers[c], n, d, rush(s)),
    }
  }
}
export function accept(s, o) {
  if (!s.job && o) {
    s.job = { ...o, ready: s.time + o.delay }
    s.serial = o.serial + 1
    s.inbox = []
  }
}
export function deliver(s, shops, position) {
  const j = s.job
  if (!j || s.time < j.ready || !atDoor(position, j.picked ? customers[j.c] : shops[j.p])) return false
  if (!j.picked) {
    j.picked = true
    if (j.window) j.by = s.time + j.window
    carry(
      s,
      j.work === 'taxi'
        ? 'Khách · ' + customers[j.c].person
        : j.work === 'goods'
          ? 'Kiện hàng'
          : shops[j.p].name,
    )
    if (j.shady) j.inspectAt = Math.random() < 0.2 ? j.d * (0.25 + 0.45 * Math.random()) : null
    return 'pickup'
  }
  const amount = settle(s, j, shops[j.p], customers[j.c])
  s.xp = (s.xp || 0) + 25
  s.cash += amount
  s.book.gross += amount
  s.book.done.push(j)
  s.job = null
  unpack(s)
  waitForDispatch(s)
  return 'paid'
}

// Dispatch runs on the shift clock. Menus pause both the wait and offer expiry.
export function rush(s) {
  const h = (s.time % 1440) / 60
  return (h >= 7 && h < 9) || (h >= 11 && h < 13) || (h >= 17 && h < 20)
}
export function waitForDispatch(s) {
  s.inbox = []
  s.nextDispatch = s.time + balance.minutesPerSecond * ((rush(s) ? 12 : 25) + Math.floor(Math.random() * 9))
}
export function dispatch(s, shops, pos) {
  if (s.job) return false
  if (s.inbox?.length) {
    if (s.time >= s.expires) {
      s.serial = Math.max(...s.inbox.map((o) => o.serial)) + 1
      waitForDispatch(s)
    } else if (s.inbox.some((o) => !open(shops[o.p], s))) {
      s.inbox = s.inbox.filter((o) => open(shops[o.p], s))
      if (!s.inbox.length) waitForDispatch(s)
    }
    return false
  }
  if (s.time < s.nextDispatch) return false
  const pool = []
  // Scan successive kitchen rotations for both short and cross-district jobs.
  for (let serial = s.serial; serial < s.serial + shops.length * 4; ) {
    const o = offer({ ...s, serial }, shops)
    if (!o) break
    pool.push(o)
    serial = o.serial + 1
  }
  s.inbox = []
  const east = pos.x > 135
  for (let slot = 0; slot < (rush(s) ? 3 : 2); slot++) {
    const across = slot === 0 ? null : slot === 1 ? customers[s.inbox[0].c].x > 135 === east : false
    const candidates = pool.filter((o) => !s.inbox.some((j) => j.c === o.c || j.p === o.p))
    const local = candidates.filter((o) => shops[o.p].x > 135 === east)
    const from = local.length ? local : candidates
    const next = from.find((o) => across === null || (customers[o.c].x > 135 !== east) === across) || from[0]
    if (!next) break
    s.inbox.push(assignTrade(s, next))
  }
  if (!s.inbox.length) {
    s.nextDispatch = s.time + 1
    return false
  }
  s.expires = s.time + 60
  return true
}
