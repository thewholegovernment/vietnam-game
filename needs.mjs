export function restore(s, a = 0, b = 0, c = 0) {
  s.needs = s.needs.map((v, i) => Math.max(0, Math.min(100, v + [a, b, c][i])))
}
