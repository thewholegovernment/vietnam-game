// Preserve the display's phase across fractional refresh intervals, but never
// submit a burst of catch-up frames after a stall.
export function cadence() {
  let deadline = 0
  const step = 1000 / 30
  return (now, limited) => {
    if (!limited) {
      deadline = 0
      return true
    }
    if (now + 1 < deadline) return false
    deadline = !deadline || now - deadline > step * 0.75 ? now + step : deadline + step
    return true
  }
}

export function controller(mode) {
  const floor = { Mobile: 0.62, Laptop: 0.64, Balanced: 0.65, High: 0.85 }[mode]
  let prior = 0,
    frames = 0,
    late = 0,
    sum = 0,
    healthy = 0,
    scale = 1,
    previousTarget
  return (now, active, target) => {
    const elapsed = now - prior
    const reset = !active || !prior || elapsed > 300 || target !== previousTarget
    previousTarget = target
    prior = active ? now : 0
    if (reset) {
      frames = sum = late = healthy = 0
      return scale
    }
    const cost = (elapsed * target) / 1000
    sum += cost
    if (cost > 1.3) late++
    // Catch sustained overload before the player has spent several
    // seconds riding at low FPS. Ignore isolated shader / streaming spikes.
    frames++
    if (frames === 10 && late >= 8 && sum > 16) {
      scale = Math.max(floor, scale - 0.12)
      frames = sum = late = healthy = 0
    } else if (frames >= 24) {
      if (late >= 5 || sum > frames * 1.2) {
        scale = Math.max(floor, scale - (sum > frames * 1.6 ? 0.1 : 0.05))
        healthy = 0
      } else if (late === 0 && sum < frames * 1.04) {
        if (++healthy >= 5) {
          scale = Math.min(1, scale + 0.05)
          healthy = 0
        }
      } else healthy = 0
      frames = sum = late = 0
    }
    return scale
  }
}
