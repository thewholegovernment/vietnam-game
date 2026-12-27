// Small front rooms share the building generator's coordinate frame. The
// fallback frames keep the headless simulation independent of Three.js.
const lots = { 6: [-2.63, 24.88], 15: [-2.84, -21.03], 17: [-2.81, -28.66], 25: [2.14, 11.75] }
export const inhabited = (id) => id in lots
export const rooms = {}
export function locateRoom(id, matrix) {
  const [x, z] = lots[id],
    dir = -Math.sign(x)
  const point = (u, d, angle = 0) => {
    const e = matrix?.elements
    return {
      room: id,
      x: e ? e[12] + e[0] * u + e[8] * d : x + dir * d,
      z: e ? e[14] + e[2] * u + e[10] * d : z - dir * u,
      yaw: (e ? Math.atan2(e[8], e[10]) : (dir * Math.PI) / 2) + angle,
    }
  }
  for (const side of [-1, 1]) {
    const key = id + (side < 0 ? 'L' : 'R')
    const seat = point(side * 0.54, -0.94, -side * 1.32)
    seat.entrance = [
      { door: id, x: -dir * 0.83, z: point(side * 0.74, 0).z },
      point(side * 0.74, 0.32),
      point(side * 0.65, -0.32),
    ]
    rooms[key] = seat
  }
}
for (const id of Object.keys(lots)) locateRoom(+id)

const residents = new Set(['Chị Hà', 'Bé An', 'Huyền', 'Chú Lâm', 'Anh Vũ', 'Cô Vân'])
export const inhabitedResident = (p) => residents.has(p.name)
export function domesticAgenda(p, day) {
  const lunch = day % 2 ? '15R' : '17L'
  const plan = {
    'Chị Hà': '713:25L:rice 754:h 1088:25L:teach 1125:h 1198:25L:write 1240:h',
    'Bé An': '698:25R:rice 754:h 1018:25R:write 1125:h 1198:25R:read 1233:h',
    'Cô Vân': '651:15L:prep 700:15L:rice 752:h 819:15L:read 915:h',
    Huyền: `703:${lunch}:rice 1081:17L:write 1107:h 1170:17L:read 1215:h`,
    'Chú Lâm': '1062:6L:mend 1133:h',
    'Anh Vũ': day % 2 ? '' : '1096:6R:teaVisit 1136:tea:coffee',
  }[p.name]
  if (!plan) return p.events
  const extra = plan.split(' ').map((part) => {
    const [at, place, action = 'inside'] = part.split(':')
    return { minute: +at, place, action }
  })
  return [
    ...p.events.filter(
      (e) =>
        !extra.some((b) => b.minute === e.minute) &&
        !(p.name === 'Anh Vũ' && [1110, 1124].includes(e.minute)),
    ),
    ...extra,
  ]
}

// Enter and leave via the correct side of the table. On reload resume
// from the nearest point of the same approach, without retracing the trip.
export function roomPath(start, end, street) {
  if (start.room && start === end) return [start, end]
  const from = start.entrance
    ? start
    : Object.values(rooms).find(
        (r) =>
          Math.abs(start.x) > 1.02 &&
          Math.abs(start.x) < 4.1 &&
          Math.abs(start.z - r.z) < 0.46 &&
          Math.sign(start.x) === Math.sign(r.x),
      )
  if (end.entrance && from === end) {
    return [start, ...end.entrance.filter((q) => Math.abs(q.x) > Math.abs(start.x) + 0.04), end]
  }
  if (!from && !end.entrance) return street(start, end)
  const exit = from
    ? [...from.entrance].reverse().filter((q) => Math.abs(q.x) < Math.abs(start.x) - 0.04)
    : []
  const entry = end.entrance ? end.entrance : []
  return [
    start,
    ...exit,
    ...street(exit.at(-1) || start, entry[0] || end).slice(1),
    ...entry.slice(1),
    ...(entry.length ? [end] : []),
  ]
}
