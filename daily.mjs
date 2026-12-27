// Deterministic appointments survive a reload and never depend on view distance.
export function diary(day) {
  const jitter = (k) => Math.round(11 * Math.sin(day * 17 + k * 5))
  const visits = []
  function stop(name, age, look, x, z, yaw, start, end, action, options = {}) {
    visits.push({ name, age, look, x, z, yaw, start, end, action, ...options })
  }
  const early = 330 + jitter(1),
    noon = 677 + jitter(3),
    dusk = 1040 + jitter(4)
  stop('Bà Dung', 61, 'jade', -0.83, 5.5, 1.45, early, 393, 'setup', { next: 'coffee', woman: true })
  stop('Chú Sơn', 55, 'old', -0.84, 4.56, 1, early + 15, 434, 'coffee')
  stop('Minh', 22, 'street', 0.82, 3.15, -1.4, 411, 462, 'coffee', { ride: true })
  stop('Vy', 10, 'school', 0.8, 10.72, -1, 389, 413, 'chat', { woman: true })
  stop('Bình', 33, 'office', -0.85, 11.1, 1.4, 387, 417, 'phone')
  stop('Tuấn', 28, 'courier', 0.85, -11.2, -1.7, noon, noon + 52, 'phone')
  stop('Duy', 25, 'break', 0.88, -10.4, -2.6, noon + 6, noon + 39, 'eat')
  stop('Hùng', 48, 'singlet', -0.84, 21, 1.3, 744, 847, 'hammock')
  stop('Khoa', 10, 'sport', -0.8, 16, 0, 963, 1098, 'rally')
  stop('Phương', 11, 'graphic', 0.8, 19.9, Math.PI, 963, 1098, 'rally', { woman: true })
  stop('Lệ', 47, 'floral', -0.85, 4.65, 0.22, dusk, dusk + 102, 'setup', { next: 'coffee', woman: true })
  stop('Thảo', 43, 'lotus', -0.85, 5.68, 2.8, dusk + 9, dusk + 130, 'coffee', { woman: true })
  stop('Tú', 27, 'polo', 0.87, 3.12, -1.3, dusk + 14, dusk + 71, 'coffee', { ride: true })
  stop('Chú Nghĩa', 54, 'worn', 0.83, 8.55, -1.7, 1157, 1201, 'watch')
  stop('Quân', 34, 'sport', 0.86, -6.4, -0.28, 1105, 1260, 'coffee')
  stop('Hiếu', 36, 'old', 0.86, -5.05, -2.86, 1118, 1244, 'eat')
  stop('Dì Bảy', 59, 'dot', 23.13, -8.92, 1.8, 1195, 1330, 'work', { woman: true })
  const sale = 500 + jitter(6)
  stop('Cô Phượng', 56, 'batik', -0.73, 0, 0, sale, sale + 55, 'tickets', { woman: true })
  if (day % 3 === 1) {
    stop('Hạnh', 30, 'polo', 0.96, -17.85, Math.PI, 604, 780, 'chat', { woman: true })
    stop('Nam', 31, 'office', 0.96, -19, 0, 606, 780, 'chat')
  } else if (day <= 3) {
    stop('Lợi', 39, 'worker', 1.03, -19.67, 1.57, 490, 672, 'work')
    stop('Tiến', 24, 'worker', 0.96, -20.58, 1.47, 516, 654, 'crate')
  }
  if (day % 2) stop('Chú Hải', 51, 'mechanic', 0.77, -24, -1.45, 559, 619, 'repair')
  stop('Lực', 42, 'worker', 32.5, -34.5, 1.57, 355, 441, 'crate')
  stop('Dì Hoa', 52, 'floral', 24.94, -7.58, 0, 340, 605, 'setup', {
    woman: true,
    next: 'work',
    stall: 'market',
  })
  stop('Chị Oanh', 37, 'batik', 24.92, -5.53, Math.PI, 390 + jitter(2), 439, 'buy', {
    woman: true,
    stall: 'market',
  })
  // Customers advance to the noodle counter as each takeaway is filled.
  for (const [i, name] of ['Tùng', 'Huyền', 'Đạt', 'Trang', 'Hào'].entries()) {
    const served = noon + 14 + i * 7
    stop(
      name,
      24 + 3 * i,
      ['courier', 'skirt', 'office', 'lotus', 'polo'][i],
      -0.87,
      -12,
      -1.57,
      Math.max(noon, served - 21),
      served,
      'phone',
      { woman: i % 2 === 1, queue: served },
    )
  }
  if (schoolDay(day)) {
    for (const [i, name] of ['An Nhi', 'Hải Đăng', 'Anh Vinh', 'Cô Thuỷ', 'Bảo Ngọc', 'Quốc'].entries()) {
      const ride = i === 2 || i === 3
      const speed = ride ? 4.6 : 1.78
      const start = dismissal + [0.3, 1, 5, 6.3, 10, 11][i]
      stop(
        name,
        ride ? 38 : 10,
        ride ? (i === 2 ? 'office' : 'floral') : 'school',
        -10,
        ride ? -0.39 : 0.39,
        Math.PI / 2,
        start,
        start + 39 / speed,
        ride ? 'travel' : 'walk',
        { ride, woman: i === 0 || i === 3 || i === 4, speed },
      )
    }
  }
  if (day % 7 === 3) {
    stop('Cô Nga', 46, 'lotus', 0.86, -4.28, Math.PI, 1120, 1208, 'chat', { woman: true })
    stop('Tí', 9, 'sport', 0.81, -7.08, 0, 1122, 1208, 'watch')
  }
  if (day >= 5)
    stop('Cô Hường', 43, 'batik', -0.87, 4.02, Math.PI, 1055, 1290, 'setup', {
      woman: true,
      next: 'work',
      stall: 'grill',
    })
  else stop('Chú Tư', 56, 'worn', -0.87, 4.02, Math.PI, 1055, 1290, 'setup', { next: 'work', stall: 'grill' })
  stop('Ngân', 24, 'graphic', -0.91, 4.87, Math.PI, 1165 + jitter(5), 1192, 'buy', {
    woman: true,
    stall: 'grill',
  })
  return visits
}
export function occasion(day, m) {
  return {
    ...stalls(m),
    wedding: day % 3 === 1 && m >= 565 && m < 800,
    works: day === 2 || day === 3,
    plaster: day === 3 && m >= 720,
    vacancy: day >= 4 && day <= 6,
    taken: day === 7,
    birthday: day % 7 === 3 && m >= 1120 && m < 1208,
    closure: day % 7 === 2 && m >= 525 && m < 710,
    successor: day >= 5,
    fruit: m >= 350 && m < 445,
    supper: m >= 1103 && m < 1265,
    outage: day % 4 === 2 && m >= 1176 && m < 1190,
  }
}

// Market stock, the charcoal cart and their sound emitters use the same footprints.
export const curb = {
  market: { x: 24.98, z: -6.56, w: 0.29, d: 0.65 },
  grill: { x: -0.87, z: 3.14, w: 0.25, d: 0.53 },
}
export const dismissal = 990
export function schoolDay(day) {
  return day % 7 !== 0
}
export function stalls(m) {
  return {
    market: m >= 340 && m < 605,
    stock: m >= 365 && m < 560,
    grill: m >= 1055 && m < 1290,
    hot: m >= 1065 && m < 1275,
  }
}

// Reconstruct trips directly from the clock, including a quarter circle into Hẻm 47.
export function schoolTrip(p, age) {
  const s = age * p.speed
  // Concentric paths keep each lane offset through the bend and onto the straight.
  const center = 1.5,
    r = center + p.z,
    bend = 10 - center,
    arc = (Math.PI * r) / 2
  if (s < bend) return [-10 + s, p.z, Math.PI / 2]
  if (s < bend + arc) {
    const a = (s - bend) / r
    return [r * Math.sin(a) - center, r * Math.cos(a) - center, Math.PI / 2 + a]
  }
  const t = s - bend - arc
  return [p.z, -center - t, Math.PI]
}
