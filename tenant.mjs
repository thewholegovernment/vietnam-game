// Match the renovation clock, even if Khải stays up past midnight.
export const tenant = 'Trúc'
export const tailor = 'Cô Vân'
export const moveDay = 7
export function household({ day, time }) {
  if (day < moveDay || (day === moveDay && time < 480)) return 'empty'
  if (day === moveDay && time < 720) return 'moving'
  return 'settled'
}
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
    ...(rest ? [event(620, 'fruit', 'buy'), event(680)] : [event(628, 'breakfast', 'buy'), event(670)]),
    event(772, 'h', 'collect'),
    event(805),
    ...(rest ? [event(961, 'h', 'fan')] : [event(954, 'sewing', 'work')]),
    event(1030, 'h', 'water'),
    event(1062),
    event(1146, 'h', 'phone'),
    event(1193),
  ]
}
