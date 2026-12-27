export function heal(s, amount) {
  s.hp = Math.min(100, (s.hp ?? 100) + amount)
}
export function crash(s, heavy) {
  const loss = heavy ? 75 : 50
  s.hp = Math.max(0, (s.hp ?? 100) - loss)
  s.needs[2] = Math.max(0, s.needs[2] - loss)
  return loss
}
export const complaints = ['Đụ má mày!', 'Mù đường hả mày?', 'Biết chạy xe không mày?']
