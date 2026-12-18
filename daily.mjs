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
  } else {
    stop('Lợi', 39, 'worker', 0.79, -18, 1.57, 490, 672, 'work')
    stop('Tiến', 24, 'worker', 0.62, -19, 1.47, 516, 654, 'crate')
  }
  if (day % 2) stop('Chú Hải', 51, 'mechanic', 0.77, -24, -1.45, 559, 619, 'repair')
  stop('Lực', 42, 'worker', 32.5, -34.5, 1.57, 355, 441, 'crate')
  return visits
}
export function occasion(day, m) {
  return {
    wedding: day % 3 === 1 && m >= 565 && m < 800,
    works: day % 3 !== 1 && m >= 477 && m < 690,
    fruit: m >= 350 && m < 445,
    supper: m >= 1103 && m < 1265,
    outage: day % 4 === 2 && m >= 1176 && m < 1190,
  }
}
