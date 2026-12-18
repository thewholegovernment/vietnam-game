// Shared by the street, developer course and headless tests.
export const tune = {
  dead: 0.09,
  lookDead: 0.12,
  curve: 1.55,
  trigger: 1.35,
  sensitivity: 1,
  look: 1,
  fov: 69,
  center: true,
  invertY: false,
  lock: 1,
  stability: 1,
  response: 1,
  power: 1,
  brakes: 1,
  roll: 0.22,
  lead: 0.105,
  damping: 1,
}
export const defaults = { ...tune }
export function analog(x, dead = tune.dead, curve = tune.curve) {
  return Math.sign(x) * Math.pow(Math.max(0, Math.min(1, (Math.abs(x) - dead) / (1 - dead))), curve)
}
