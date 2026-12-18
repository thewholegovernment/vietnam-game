import lines from './voices/lines.json'
import url from './voices/street.mp3?url'

// Short sounds use the listener's position at onset. Long sounds track
// the listener continuously. All clocks here are real AudioContext seconds.
export function soundscape(ctx, output, noise) {
  let speech,
    busy = 0,
    next = 0,
    previous,
    inside = false,
    count = 0
  const ready = fetch(url)
    .then((r) => r.arrayBuffer())
    .then((b) => ctx.decodeAudioData(b))
    .then((buffer) => {
      speech = buffer
      return true
    })
    .catch(() => false)
  function channel(x, z, camera, level, hz) {
    const dx = x - camera.position.x,
      dz = z - camera.position.z,
      d = Math.hypot(dx, dz),
      yaw = camera.rotation.y
    const filter = ctx.createBiquadFilter(),
      pan = ctx.createStereoPanner(),
      gain = ctx.createGain()
    filter.frequency.value = Math.max(300, (hz / (1 + d * 0.09)) * (inside ? 0.4 : 1))
    pan.pan.value = (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / Math.max(1, d)
    gain.gain.value = (level * (inside ? 0.45 : 1)) / (1 + 0.18 * d + 0.035 * d * d)
    filter.connect(pan).connect(gain).connect(output)
    return filter
  }
  function say(text, d, p, camera, behind = false, rate = 1) {
    if (!text || !speech || !lines[text] || ctx.currentTime < busy || d > 12 || !camera) return false
    const src = ctx.createBufferSource(),
      [offset, length] = lines[text]
    src.buffer = speech
    src.playbackRate.value = rate
    src.connect(channel(p.x, p.z, camera, behind ? 0.155 : 0.36, behind ? 1150 : 6900))
    src.start(ctx.currentTime, offset, length)
    busy = ctx.currentTime + length / rate + 0.4
    count++
    return true
  }
  function hit(out, delay, hz, end, duration, amp, type = 'sine', attack = 0.006) {
    const t = ctx.currentTime + delay,
      g = ctx.createGain()
    const osc = type === 'noise' ? ctx.createBufferSource() : ctx.createOscillator()
    if (type === 'noise') {
      osc.buffer = noise
      const f = ctx.createBiquadFilter()
      f.type = 'bandpass'
      f.frequency.value = hz
      f.Q.value = 6
      osc.connect(f).connect(g)
    } else {
      osc.type = type
      osc.frequency.setValueAtTime(hz, t)
      osc.frequency.exponentialRampToValueAtTime(end, t + duration)
      osc.connect(g)
    }
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(amp, t + attack)
    g.gain.exponentialRampToValueAtTime(0.00001, t + duration)
    g.connect(out)
    if (type === 'noise') osc.start(t, Math.random())
    else osc.start(t)
    osc.stop(t + duration + 0.01)
  }
  function clink(out) {
    for (const delay of [0, 0.082, 0.29 + Math.random() * 0.1]) {
      const f = 1760 + Math.random() * 340
      hit(out, delay, f, f, 0.23, 0.027)
      hit(out, delay, f * 2.16, f * 2.16, 0.12, 0.013)
      hit(out, delay, 4400, 0, 0.07, 0.12, 'noise')
    }
  }
  const sources = []
  function site(x, z, start, end, kind, gap, line) {
    sources.push({ x, z, start, end, kind, gap, line, due: ctx.currentTime + Math.random() * 4 })
  }
  for (const [x, z] of [
    [0, 0],
    [24, -11],
    [216, -85],
    [252, -89],
  ]) {
    site(x - 2, z + 7, 285, 535, 'hens', 34)
    site(x + 2, z + 3, 315, 525, 'broom', 12)
    site(x - 2, z - 5, 360, 1320, 'dog', 56)
    site(x + 3, z + 7, 670, 1310, 'tv', 25)
    site(x - 3, z - 3, 405, 1170, 'chat', 36)
    site(x + 1.6, z + 1, 300, 1440, 'tin', 1)
    site(x - 1.7, z - 8, 0, 1440, 'tin', 1)
  }
  site(-1.6, 12, 360, 1200, 'call', 48, 'Bánh mì nóng giòn đây!')
  site(1.56, 4, 330, 1080, 'call', 55, 'Cà phê sữa đá, ai uống không?')
  site(23, -8, 340, 990, 'call', 43, 'Rau tươi mới về nè!')
  site(1.56, 4, 330, 1320, 'ice', 8)
  site(215, -87, 360, 1170, 'ice', 11)
  function update(camera, min, rain, indoor) {
    inside = indoor
    const now = ctx.currentTime
    if (now < next) return
    next = now + 0.22
    for (const s of sources) {
      if (now < s.due || min < s.start || min >= s.end) continue
      const d = Math.hypot(s.x - camera.position.x, s.z - camera.position.z)
      if (d > 10 || (s.kind === 'tin' && rain < 0.08)) continue
      if (['tv', 'call', 'chat'].includes(s.kind)) {
        if (now < busy || now < (previous || 0)) continue
        const line =
          s.line ||
          (s.kind === 'tv'
            ? min < 960
              ? 'Chiều nay thành phố có mưa rào và dông vài nơi.'
              : 'Sau đây là bản tin thể thao trong ngày.'
            : 'Đi chợ về hả chị?')
        if (!say(line, d, s, camera, !s.line, s.kind === 'tv' ? 1.05 : 0.96)) continue
        if (s.kind === 'chat') {
          const reply = ctx.createBufferSource(),
            [start, len] = lines['Ừ, ghé qua đây uống miếng nước.']
          reply.buffer = speech
          reply.playbackRate.value = 0.88
          reply.connect(channel(s.x, s.z + 1, camera, 0.15, 1350))
          reply.start(busy, start, len)
          busy += len / 0.88 + 0.4
        }
        previous = now + 12
      } else {
        const out = channel(s.x, s.z, camera, 1, 6800)
        if (s.kind === 'ice') clink(out)
        if (s.kind === 'dog')
          for (const t of [0, 0.31]) {
            hit(out, t, 335, 118, 0.24, 0.052, 'sawtooth', 0.027)
            hit(out, t, 650, 0, 0.18, 0.31, 'noise')
          }
        if (s.kind === 'hens')
          for (const t of [0, 0.16, 0.32, 0.75])
            hit(out, t, 710 + Math.random() * 90, 410, 0.17, 0.033, 'triangle', 0.035)
        if (s.kind === 'broom')
          for (const t of [0, 0.68, 1.47])
            hit(out, t, 1600 + Math.random() * 900, 0, 0.58, 0.29, 'noise', 0.17)
        if (s.kind === 'tin')
          for (let j = 0; j < rain * 8; j++) {
            const t = Math.random(),
              f = 630 + Math.random() * 1300
            hit(out, t, f, f * 0.92, 0.09, 0.014 * rain)
            hit(out, t, 3700, 0, 0.05, 0.11 * rain, 'noise')
          }
      }
      s.due = now + s.gap * (0.85 + 0.5 * Math.random())
      if (s.kind !== 'tin') break
    }
  }
  return {
    say,
    update,
    ready,
    get spoken() {
      return count
    },
  }
}
