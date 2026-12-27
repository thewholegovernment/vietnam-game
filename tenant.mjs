// Match the renovation clock, even if Khải stays up past midnight.
export const tenant = 'Trúc'
export const tailor = 'Cô Vân'
export const moveDay = 7
export function household({ day, time }) {
  if (day < moveDay || (day === moveDay && time < 480)) return 'empty'
  if (day === moveDay && time < 720) return 'moving'
  return 'settled'
}
const dropAt = 685,
  dropEnd = 728,
  pickupAt = 1048,
  pickupEnd = 1086
export const newTenant = {
  name: tenant,
  age: 24,
  occupation: 'seamstress',
  address: '47/37',
  home: [0.85, -20.65, 1.57],
  speed: 1.18,
  woman: true,
  bike: null,
  events: tenantDay(moveDay + 1),
}
function event(minute, place = 'h', action = 'inside') {
  return { minute, place, action }
}
export const visit = [event(520, 'trucWindow', 'chat'), event(579, 'shop', 'work')]
export function tenantDay(day) {
  if (day < moveDay) return []
  if (day === moveDay)
    return [
      event(0, 'arrival'),
      event(480, 'arrival', 'phone'),
      event(485, 'h', 'crate'),
      event(513, 'h', 'chat'),
      event(583, 'h', 'sweep'),
      event(610),
      event(675, 'breakfast', 'buy'),
      event(706),
      event(956, 'h', 'water'),
      event(998, 'lien', 'buy'),
      event(1040),
      event(1140, 'h', 'phone'),
      event(1180),
    ]
  const rest = day % 7 === 0
  return [
    event(362, 'h', 'sweep'),
    event(392, 'lien', 'buy'),
    event(429),
    event(470, 'h', 'laundry'),
    event(504, 'h', 'chat'),
    event(583),
    ...(!rest ? [event(587, 'h', 'stitch'), event(624)] : []),
    ...(rest ? [event(620, 'fruit', 'buy'), event(680)] : [event(628, 'breakfast', 'buy'), event(670)]),
    ...(client(day)
      ? [event(dropAt, 'h', 'receive'), event(dropEnd), event(732, 'h', 'stitch')]
      : rest
        ? []
        : [event(690, 'h', 'stitch')]),
    ...(!rest ? [event(768)] : []),
    event(772, 'h', 'collect'),
    event(805),
    ...(!rest ? [event(809, 'h', 'stitch')] : []),
    ...(rest ? [event(961, 'h', 'fan')] : [event(950), event(954, 'sewing', 'work')]),
    event(1030, 'h', 'water'),
    ...(client(day) ? [event(pickupAt, 'h', 'returnClothes'), event(pickupEnd)] : [event(1062)]),
    event(1146, 'h', 'phone'),
    event(1193),
  ]
}

// One garment per appointment. Both residents use the same calendar.
export function client(day) {
  if (day <= moveDay || day % 7 === 0 || day % 2) return null
  return day % 4 ? 'Bác Hai' : 'Bác Sáu'
}
// Detour on the way home from the afternoon meeting, before evening chess.
export function outsideFitting(e) {
  return e.minute < pickupAt || e.minute > pickupEnd
}
export const fittings = [
  event(dropAt, 'trucWindow', 'dropoff'),
  event(dropEnd, 'h', 'inside'),
  event(pickupAt, 'trucWindow', 'pickupClothes'),
  event(pickupEnd, 'h', 'inside'),
]

// Restore the same bundle on a late first visit or a clock jump. During
// continuous play the transfer waits for both people at the doorstep.
export function alterations(s, worker, visitor, day, jump) {
  const minute = s.time % 1440
  const collecting = minute >= pickupAt
  const name = visitor.p.name
  if (s.alteration?.day !== day || jump) {
    s.alteration = {
      day,
      name,
      stage: minute >= pickupEnd ? 'returned' : minute >= dropEnd ? 'received' : 'pending',
    }
  }
  const job = s.alteration
  const together =
    worker.action === (collecting ? 'returnClothes' : 'receive') &&
    visitor.action === (collecting ? 'pickupClothes' : 'dropoff') &&
    Math.hypot(worker.x - visitor.x, worker.z - visitor.z) < 1.45
  worker.exchange = visitor.exchange = 0
  if (together) {
    worker.partner = visitor.i
    visitor.partner = worker.i
    worker.yaw = Math.atan2(visitor.x - worker.x, visitor.z - worker.z)
    visitor.yaw = worker.yaw + Math.PI
    const next = collecting ? 'returned' : 'received'
    if (job.stage === (collecting ? 'received' : 'pending')) {
      job.started ??= minute
      if (minute - job.started >= 3) {
        job.stage = next
        job.handed = minute
        delete job.started
      }
    }
    // Both hands approach the midpoint, then retract once the parcel changes hands.
    const until = job.started != null ? job.started + 3 - minute : minute - job.handed
    if (until >= 0 && until < 2)
      worker.exchange = visitor.exchange = 0.5 + 0.5 * Math.cos((until * Math.PI) / 2)
  }
  worker.bundle = visitor.bundle = null
  const garment = name === 'Bác Sáu' ? 'indigo' : 'ochre'
  if (
    (job.stage === 'pending' && visitor.goal === 'dropoff') ||
    (job.stage === 'returned' &&
      (visitor.goal === 'pickupClothes' ||
        (visitor.action === 'travel' &&
          visitor.place === 'h' &&
          minute >= pickupEnd &&
          minute < pickupEnd + 32)))
  )
    visitor.bundle = garment
  if (job.stage === 'received' && ['receive', 'returnClothes', 'stitch'].includes(worker.action))
    worker.bundle = garment
  return together
}
