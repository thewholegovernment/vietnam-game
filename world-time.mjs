import { restore } from './needs.mjs'
export function advance(s, min, walking = false, hot = false) {
  s.time += min
  restore(
    s,
    -min * (walking ? 0.115 : 0.077),
    -min * (0.092 + (walking ? 0.04 : 0) + (hot ? 0.06 : 0)),
    -min *
      (0.066 +
        (walking ? 0.04 : 0) +
        (s.job ? 0.02 : 0) +
        (Math.min(...s.needs.slice(0, 2)) < 15 ? 0.055 : 0)),
  )
}
export function weather(s) {
  const t = s.time % 1440
  return t < 780
    ? 'clear'
    : t < 850
      ? 'overcast'
      : t < 900
        ? 'shower'
        : t < 940
          ? 'downpour'
          : t < 1030
            ? 'after'
            : 'clear'
}
