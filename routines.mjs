import { crossing } from './signals.mjs'
import { inhabitedResident, rooms, domesticAgenda, roomPath } from './domestic.mjs'
import {
  outsideFitting,
  client,
  fittings,
  alterations,
  tailor,
  newTenant,
  tenantDay,
  visit,
  moveDay,
} from './tenant.mjs'
import { meeting, chessFriends } from './ties.mjs'
import { balance } from './economy.mjs'
import { pathTo } from './network.mjs'
import { clearOf } from './garage.mjs'

// Coordinates are public thresholds and queue positions, in metres. Home is
// private beyond the threshold. No new streets or walkable areas are implied.
const stops = {
  arrival: [0.83, -27.5, 0],
  trucWindow: [0.81, -19.62, Math.PI],
  sewing: [0.86, -6.88, 1.57],
  lien: [0.9, 3.96, 1.57],
  queue: [0.94, 5.02, 1.9],
  bread: [-0.9, 12, -1.57],
  tea: [1.56, 4.52, -2.29],
  corner: [-0.89, 1.92, 1.5],
  meet: [-0.88, 2.76, 3.1],
  shop: [0.88, -6, 1.57],
  exercise: [0.73, 22, -1.5],
  grocer: [22.99, -4.3, -1.57],
  fruit: [25, -8.1, 1.57],
  veg: [23.1, -11.6, -1.57],
  customer: [24.84, -3.35, 3.1],
  office: [-11.55, 0.5, 3.14],
  stall: [24.96, -4.3, 1.57],
  stove: [23.17, -8.2, -1.57],
  stall2: [24.96, -5, 1.57],
  breakfast: [-0.88, -12, -1.57],
  noodles: [-0.9, -12.85, -1.57],
  guard: [25.02, -23, 1.57],
  east: [216.96, -70, 1.57],
  eastCafe: [215, -87, -1.57],
  eastWait: [215, -85.5, -1.57],
  child: [0.9, 6, 0],
  parent: [0.91, 6.82, 3.14],
  school: [-10, 0.58, 3.14],
  class: [-10.6, 0.6, 3.14],
  marketHome: [36.93, -8, 1.57],
  road: [26.94, -34, 1.57],
  counter: [-0.94, -24, -1.57],
}
const profile = (name, age, occupation, address, x, z, speed, shirt, day, bike = null) => ({
  name,
  age,
  occupation,
  address,
  home: [x, z, x < 0 ? -1.57 : 1.57],
  speed,
  shirt,
  bike,
  events: day.split(' ').map((part) => {
    const [minute, place, action] = part.split(':')
    return { minute: +minute, place, action: action || 'inside' }
  }),
})
// Each appointment is a departure, not an instant change of position.
// Pairs share a small time window, while individuals vary with the day.
export const locals = [
  profile(
    'Bác Sáu',
    64,
    'retired',
    '47/10',
    -0.92,
    8,
    0.96,
    0x797d72,
    '319:h:sweep 350:exercise:stretch 387:bread:buy 411:corner:phone 429:lien:buy 438:meet:chat 493:h 569:h:water 622:shop:buy 673:h 777:h:fan 810:h:hammock 845:h:laundry 865:h 985:corner:chat 1054:h 1140:h:chess 1230:h',
  ),
  profile(
    'Cô Vân',
    49,
    'tailor',
    '47/15',
    -0.91,
    -20.36,
    1.12,
    0x964650,
    '337:h:water 373:fruit:buy 403:h:greens 426:bread:buy 447:corner:chat 487:shop:work 623:veg:buy 651:h:greens 700:h:eat 752:h 784:h:feed 809:h 960:shop:work 1070:bread:buy 1100:h 1156:lien:buy 1198:h',
  ),
  profile(
    'Huyền',
    29,
    'accountant',
    '47/17',
    -0.91,
    -28,
    1.37,
    0x55769b,
    '385:h:laundry 413:queue:phone 425:lien:buy 432:marketHome:work 677:customer:buy 703:h:eat 755:marketHome:work 840:queue:buy 929:marketHome:work 1024:fruit:buy 1050:h:collect 1111:breakfast:eat 1170:h',
  ),
  profile(
    'Anh Phúc',
    37,
    'courier',
    '47/21',
    0.93,
    21,
    1.32,
    0x1b8761,
    '371:h:wash 416:bread:pickup 434:east:phone 492:breakfast:pickup 550:eastWait:phone 612:customer:pickup 678:east:phone 724:counter:pickup 770:h 821:bread:pickup 848:east:phone 915:h 953:bread:pickup 1005:eastWait:phone 1080:customer:pickup 1150:h:repair 1202:h 1317:bread:pickup 1333:corner:phone 1356:h',
    0,
  ),
  profile(
    'Chị Hà',
    35,
    'teacher',
    '47/25',
    0.91,
    11.04,
    1.15,
    0xc28658,
    '394:h:phone 418:school:chat 470:school:work 672:bread:buy 700:h 772:school:work 999:h:phone 1038:grocer:buy 1072:h 1130:parent:chat 1180:h',
  ),
  profile(
    'Bé An',
    8,
    'pupil',
    '47/25',
    0.9,
    12.47,
    1.15,
    0xf1e8d6,
    '418:class:chat 470:class 672:h 772:class 999:h 1130:child:chat 1180:h',
  ),
  profile(
    'Chú Lâm',
    55,
    'mechanic',
    '47/6',
    -0.92,
    25.59,
    1.13,
    0x405775,
    '349:h:sweep 379:breakfast:buy 416:h:repair 536:queue:buy 571:h:work 682:noodles:eat 738:h:nap 940:h:smoke 953:h:wash 1062:h:repair 1140:corner:chat 1210:h',
  ),
  profile(
    'Dì Ba',
    54,
    'vegetable seller',
    'Chợ Nhỏ 9',
    36.9,
    -13,
    1.04,
    0x7d487e,
    '305:stove:setup 348:stove:greens 531:stove:work 673:stove:eat 758:h 813:stove:work 938:h 954:stove:setup 1000:stove:work 1144:h',
  ),
  profile(
    'Trinh',
    24,
    'florist',
    'Chợ Nhỏ 7',
    35,
    -6,
    1.29,
    0xc4ae89,
    '369:grocer:buy 401:stall2:phone 453:shop:work 563:fruit:buy 605:shop:work 691:stall2:eat 770:h 957:veg:buy 1004:shop:work 1091:lien:buy 1150:h',
  ),
  profile(
    'Tấn',
    32,
    'cook',
    'Chợ Nhỏ 3',
    25,
    -12,
    1.2,
    0xe0c1a8,
    '312:stall:setup 368:stall:work 590:veg:buy 620:stall:greens 695:stall:eat 762:h 949:stall:move 969:stall:setup 995:stall:work 1280:h',
  ),
  profile(
    'Chú Tư',
    59,
    'night guard',
    'Chợ Nhỏ 12',
    35,
    -14,
    1.03,
    0x6b89a8,
    '0:guard:nap 273:guard:phone 343:grocer:buy 370:h 1012:veg:buy 1052:h 1130:guard:phone 1240:guard:nap',
  ),
  profile(
    'Thành',
    28,
    'technician',
    '182/10',
    215,
    -68,
    1.38,
    0x81402e,
    '373:eastCafe:buy 412:road:work 685:breakfast:buy 742:road:work 1004:east:buy 1087:h:wash 1157:eastCafe:chat 1245:h',
    2,
  ),
  profile(
    'Chị Mỹ',
    39,
    'hairdresser',
    '182/18',
    217,
    -98,
    1.15,
    0x9b667b,
    '368:h:sweep 406:east:buy 462:eastCafe:work 681:h:eat 751:h 930:eastCafe:work 1115:east:buy 1162:h',
  ),
  profile(
    'Anh Vũ',
    33,
    'printer',
    '47/12',
    0.9,
    10,
    1.26,
    0x476360,
    '380:h:stretch 403:tea:coffee 471:office:work 661:h:eat 734:office:work 1016:h 1076:h:carry 1110:h 1124:tea:coffee 1250:h',
  ),
  profile(
    'Bác Hai',
    67,
    'retired',
    '47/22',
    -0.93,
    20,
    0.93,
    0xb3a785,
    '327:exercise:stretch 383:h 503:tea:coffee 584:bread:buy 620:h 989:meet:chat 1054:h 1131:partner:chess 1210:h',
  ),
  profile(
    'Ngọc',
    26,
    'shop assistant',
    '47/28',
    0.89,
    27,
    1.22,
    0x947ca3,
    '394:breakfast:buy 448:grocer:work 583:tea:coffee 655:fruit:work 753:h 986:grocer:work 1098:noodles:eat 1160:h',
  ),
  newTenant,
]
stops.partner = [-0.89, 8.8, 3.14]
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

function agenda(p, i, day, leased) {
  if (p === newTenant) return [{ minute: 0, place: 'h', action: 'inside' }, ...(leased ? tenantDay(day) : [])]
  const detour = leased && p.name === client(day)
  const homeEvents = domesticAgenda(p, day)
  const events = detour
    ? p.events.filter(outsideFitting)
    : p.name === tailor && leased
      ? [...homeEvents, ...visit]
      : homeEvents
  const seed = i === 5 ? 4 : i
  return [
    { minute: 0, place: 'h', action: 'inside' },
    ...(detour ? fittings : []),
    ...events.map((e) => ({
      ...e,
      minute: e.minute ? e.minute + Math.round(4 * Math.sin(seed * 13 + day * 71 + e.minute)) : 0,
    })),
  ].sort((a, b) => a.minute - b.minute)
}
function route(p, from, to) {
  const path = pathTo(from, to)
  if (p.bike !== null)
    for (let j = 1; j < path.length - 1; j++) {
      const n = path[j]
      if (n.z === -41) n.z += Math.sign(to.x - from.x) * 2.05
    }
  // The GPS graph also contains straight-through junctions. Keeping
  // those as compulsory stops funnels both directions into one point.
  const turns = [path[0]]
  for (let j = 1; j < path.length - 1; j++) {
    const a = turns.at(-1),
      b = path[j],
      c = path[j + 1]
    if (dist(a, b) < 0.02 || dist(b, c) < 0.02) continue
    if (Math.abs((b.x - a.x) * (c.z - b.z) - (b.z - a.z) * (c.x - b.x)) > 0.01) turns.push(b)
  }
  turns.push(to)
  return turns
}
export function community(s, diningRoom) {
  function point(p, key) {
    if (rooms[key]) return rooms[key]
    if (diningRoom && key === 'noodles') return diningRoom
    const [x, z, yaw] = key === 'h' ? p.home : stops[key]
    return { x, z, yaw }
  }
  function journey(p, start, end) {
    return roomPath(start, end, (start, end) => {
      if (!diningRoom) return route(p, start, end)
      const { entry, aisle } = diningRoom
      const leaving = dist(start, diningRoom) < 1.5
      const entering = end === diningRoom
      if (entering && leaving) return [start, end]
      return [
        ...(leaving ? [start, aisle] : []),
        ...route(p, leaving ? entry : start, entering ? entry : end),
        ...(entering ? [aisle, end] : []),
      ]
    })
  }

  const roster = locals.map((p, i) => ({
    p,
    i,
    ...point(p, 'h'),
    phase: i * 1.73,
    ...s.residents?.[p.name],
    path: [],
    agenda: [],
    day: -1,
  }))
  const worker = roster.find((a) => a.p === newTenant)
  let clock
  function sync(a) {
    const { p, i } = a,
      day = s.day + Math.floor(s.time / 1440),
      minute = s.time % 1440
    // Sleep advances the lease, but the regular schedule rolls over at midnight.
    const leased = s.day >= moveDay
    const shift =
      leased && (p === newTenant || p.name === client(day))
        ? 'sewing:' + day
        : leased && p.name === tailor
          ? 'leased:' + day
          : day
    if (a.day !== shift) {
      a.agenda = agenda(p, i, day, leased)
      // The two retirees meet earlier for their evening game once familiar.
      if (chessFriends(s, p.name)) {
        for (const e of a.agenda) if (e.action === 'chess') e.minute -= 12
      }
      a.day = shift
    }
    const n = a.agenda.findLastIndex((e) => e.minute <= minute)
    const e = a.agenda[n],
      key = shift + ':' + n + (inhabitedResident(p) ? ':room:' + e.place + ':' + e.action : '')
    if (a.key === key && !(Math.abs(s.time - clock) > 45)) return
    if (a.action === 'stitch') Object.assign(a, point(p, 'h'))
    const dest = point(p, e.place)
    if (!a.key || Math.abs(s.time - clock) > 45 || (clock === undefined && a.key !== key)) {
      const start = point(p, a.agenda[Math.max(0, n - 1)].place)
      const path = journey(p, start, dest)
      let m = ((minute - e.minute) * (p.bike !== null ? 5 : p.speed)) / balance.minutesPerSecond
      Object.assign(a, { x: start.x, z: start.z, yaw: start.yaw })
      for (const next of path.slice(1)) {
        const d = dist(a, next)
        if (d > m) {
          a.x += ((next.x - a.x) * m) / d
          a.z += ((next.z - a.z) * m) / d
          break
        }
        a.x = next.x
        a.z = next.z
        m -= d
      }
    }
    a.exchange = 0
    a.bundle = null
    a.key = key
    a.shelter = null
    a.wet = false
    a.goal = e.action
    a.place = e.place
    a.carry = ['buy', 'pickup'].includes(a.action) && e.place === 'h'
    a.path = journey(p, { x: a.x, z: a.z }, dest).slice(1)
    a.dest = dest
    a.action = dist(a, dest) < 0.08 ? e.action : 'travel'
    a.yaw = Number.isFinite(a.yaw) ? a.yaw : dest.yaw
    a.stop = p.bike !== null && a.action === 'travel' ? 0.72 : 0
  }
  function step(dt, player, rain, blocked = () => false, garage = []) {
    const wet = rain > 0.2,
      neighbors = [...roster, player]
    for (const a of roster) {
      sync(a)
      const { p, i } = a
      // Distant trips follow the same polyline, with no per-footstep work.
      if (!a.dest) {
        a.dest = point(p, a.place)
        a.path = journey(p, { x: a.x, z: a.z }, a.dest).slice(1)
      }
      const bike = p.bike !== null,
        d = dist(a, player)
      a.floor =
        diningRoom?.entry && dist(a, diningRoom) < 2.6
          ? Math.max(0, Math.min(1, (a.x - diningRoom.entry.x) * Math.sign(diningRoom.entry.x) * 2 + 0.5)) *
            0.155 *
            (Math.abs(a.z - diningRoom.entry.z) < 2 ? 1 : 0)
          : 0
      if (a.action === 'stitch') {
        Object.assign(a, a.station || { x: 2.8, z: -19.72, yaw: -Math.PI / 2 })
        a.floor = a.station?.y ?? 0.23
        a.moving = false
        a.wet = false
        a.reaction = 0
        continue
      }
      const room = rooms[a.place]
      const inDoor = room || a.path[0]?.door || a.path[0]?.room
      if (inDoor) a.floor = 0.153 * Math.min(1, Math.max(0, (Math.abs(a.x) - 1.8) * 2.7))
      if (wet && !a.wet && !inDoor) {
        if (a.action === 'coffee') a.shelter = { x: 0.89, z: 5.69 }
        if (bike && a.action === 'travel') a.stop = 2 + i * 0.08
        if (!bike && ['travel', 'chat', 'stretch'].includes(a.action)) {
          const side = Math.sign(a.x) || (i % 2 ? 1 : -1)
          const q = a.path[0] || a.dest
          a.shelter = { x: Math.abs(a.x) < 1.5 ? side * 0.91 : a.x, z: a.z + Math.sign(q.z - a.z) * 0.7 }
          if (Math.abs(a.x - 24) < 1.6) a.shelter.x = 24 + Math.sign(a.x - 24 || 1) * 0.96
          if (Math.abs(a.z) < 1.45 && Math.abs(a.x) > 1.5) a.shelter = { x: a.x, z: side * 0.66 }
        }
        a.dry = 0
      }
      a.wet = wet && !inDoor
      if (!wet && a.shelter && (a.dry += dt) > 1 + i * 0.41) {
        a.shelter = null
        a.path = journey(p, { x: a.x, z: a.z }, a.dest).slice(1)
        a.action = 'travel'
      }
      a.reaction = Math.max(0, (a.reaction || 0) - dt)
      const alert =
        player.rider && d < 5 && (player.horn || player.braking || (Math.abs(player.speed) > 3 && d < 2.6))
      if (alert) a.reaction = 1.45
      if (
        a.reaction > 0 &&
        Math.abs(a.x) < 0.9 &&
        a.action === 'travel' &&
        !bike &&
        Math.abs(a.z - player.z) < 4
      ) {
        const x = a.x + Math.sign(a.x - player.x || 1) * dt * 1.3
        if (Math.abs(x) < 0.92 && !blocked(x, a.z, 0.19) && garage.every((b) => clearOf(b, x, a.z, 0.17)))
          a.x = x
      }
      a.stop = Math.max(0, a.stop - dt)
      a.moving = false
      if (a.place === 'stove' && a.goal === 'work' && a.action !== 'travel') a.action = wet ? 'cover' : 'work'
      if (wet && a.action === 'laundry') a.action = 'collect'
      if (a.action === 'shelter' && a.shelter) continue
      if (a.action !== 'travel' && !a.shelter) {
        a.yaw = a.dest.yaw
        if (a.place === 'corner' && a.goal === 'chat') a.yaw = 0
        if (i === 0 && a.goal === 'fan') a.yaw = 1.1
        if (i === 0 && a.goal === 'chess') a.yaw = 0
        if (a.place === 'partner') a.yaw = Math.PI
        continue
      }
      if (a.stop > 0) continue
      let budget =
        dt * (bike ? (Math.abs(a.z + 41) < 5 ? 7 : 2.3) * (wet ? 0.67 : 1) : p.speed * (wet ? 1.1 : 1))
      while (budget > 0) {
        const q = a.shelter || a.path[0]
        if (!q) {
          if (room || a.place === 'tea' || a.place === 'noodles') Object.assign(a, a.dest)
          a.action = a.goal
          a.carry = false
          break
        }
        const length = dist(a, q)
        if (
          length < 0.04 ||
          (a.path.length === 1 &&
            length < 0.34 &&
            !room &&
            a.place !== 'tea' &&
            a.place !== 'partner' &&
            a.place !== 'noodles' &&
            !a.shelter)
        ) {
          if (a.shelter) {
            a.action = 'shelter'
            break
          }
          a.path.shift()
          continue
        }
        // Shorten a segment at a busy intermediate junction if the exact
        // centre point is occupied. Never skip a destination or a seat.
        if (
          !a.shelter &&
          !q.room &&
          !q.door &&
          a.path.length > 1 &&
          length < 0.64 &&
          dist(a, a.path[1]) > 0.5
        ) {
          a.path.shift()
          continue
        }
        // Keep to one side on long north/south stretches so opposing
        // walkers can pass, easing back onto the actual target at the end.
        const through =
          Math.abs(q.z - a.z) > 2 && Math.abs(q.x - a.x) < 1.15 && [0, 24, 36, 216].includes(q.x)
        const offset = through ? Math.sign(a.z - q.z) * 0.32 : 0
        const theta = Math.atan2(q.x + offset - a.x, q.z - a.z)
        const delta = Math.min(d < 32 ? 0.16 : Infinity, budget, length)
        let best = Infinity,
          move
        const close = d < 32
        for (const angle of [0, 0.54, -0.54, 1.05, -1.05, 1.55, -1.55]) {
          const x = a.x + delta * Math.sin(theta + angle),
            z = a.z + delta * Math.cos(theta + angle)
          if (crossing(a, x, z)) continue
          let cost = Math.abs(angle) * 0.25
          if (close) {
            const seatAccess =
              q.room ||
              (q.door && Math.abs(a.x) > 1) ||
              (x > 0.65 && x < 1.65 && Math.abs(z - 4.52) < 0.25) ||
              (diningRoom && dist({ x, z }, diningRoom) < 1.7)
            if (
              (!seatAccess && blocked(x, z, bike ? 0.32 : 0.19)) ||
              garage.some((b) => !clearOf(b, x, z, 0.17) && clearOf(b, a.x, a.z, 0.17))
            )
              continue
            for (const other of neighbors) {
              if (other === a || other.action === 'inside') continue
              const r =
                other === player ? (player.rider ? 1.18 : 0.64) : other.p.age < 12 || p.age < 12 ? 0.41 : 0.49
              const old = dist(a, other)
              if (old > r + 0.68) continue
              const gap = Math.hypot(x - other.x, z - other.z)
              if (gap < r && gap < old - 0.00001) {
                cost = Infinity
                break
              }
              if (gap < r + 0.54 && length > 1) cost += ((old - gap) / delta) * (r + 0.54 - gap) * 2
            }
          }
          if (cost < best) {
            best = cost
            move = { x, z }
          }
          if (!close || best === 0) break
        }
        if (!move) break
        const dx = move.x - a.x,
          dz = move.z - a.z
        a.yaw = Math.atan2(dx, dz)
        a.phase += Math.hypot(dx, dz) * 5.6
        Object.assign(a, move)
        a.moving = true
        budget -= delta
      }
    }
    // Greet passersby without overriding either person's next appointment.
    for (const a of roster) {
      a.partner = null
      if (rooms[a.place] && a.action === a.goal) {
        const peer = roster.find(
          (b) => b !== a && rooms[b.place]?.room === rooms[a.place].room && b.action === b.goal,
        )
        if (peer) {
          a.partner = peer.i
          if (a.i < peer.i) {
            const memory = meeting(s, a, peer)
            memory.topic = a.action === 'rice' ? 'rice' : a.action === 'mend' ? 'fan' : 'study'
            memory.topicDay = memory.day
          }
        }
        continue
      }
      if (a.action !== 'chat' && a.action !== 'chess') continue
      const peer = roster.find((b) => b !== a && b.action === a.action && dist(a, b) < 1.55)
      if (peer) {
        if (a.i < peer.i) meeting(s, a, peer)
        a.partner = peer.i
        a.yaw = Math.atan2(peer.x - a.x, peer.z - a.z)
      }
    }
    const today = s.day + Math.floor(s.time / 1440)
    const customer = s.day >= moveDay && client(today)
    if (customer) {
      const visitor = roster.find((a) => a.p.name === customer)
      if (alterations(s, worker, visitor, today, Math.abs(s.time - clock) > 45)) meeting(s, worker, visitor)
    } else if (worker.bundle) worker.bundle = null
    clock = s.time
  }
  function save() {
    s.residents = Object.fromEntries(
      roster.map(({ p, x, z, yaw, phase, key, action, place, goal, carry, wet, shelter, dry, stop }) => [
        p.name,
        { x, z, yaw, phase, key, action, place, goal, carry, wet, shelter, dry, stop },
      ]),
    )
  }
  return { roster, step, save }
}
