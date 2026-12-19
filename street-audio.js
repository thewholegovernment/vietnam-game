import { curb, dismissal, schoolDay } from './daily.mjs'
import { blackout } from './evening.js'
import lines from './voices/lines.json'
import url from './voices/street.mp3?url'

// Keep foley and speech in world space even as the listener turns or rides past.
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
  const playing = new Set()
  function spatial(v, camera, initial = false) {
    const dx = v.source.x - camera.position.x,
      dz = v.source.z - camera.position.z
    const d = Math.hypot(dx, dz),
      yaw = camera.rotation.y
    const rear = Math.max(0, (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / Math.max(1, d))
    function set(param, value) {
      if (initial) param.value = value
      else param.setTargetAtTime(value, ctx.currentTime, 0.045)
    }
    set(v.filter.frequency, Math.max(300, (v.hz * (1 - 0.52 * rear) * (inside ? 0.4 : 1)) / (1 + d * 0.09)))
    set(v.pan.pan, (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / Math.max(1, d))
    set(
      v.gain.gain,
      (v.level * (inside ? 0.45 : 1) * Math.max(0, Math.min(1, (20 - d) / 6))) /
        (1 + 0.18 * d + 0.035 * d * d),
    )
  }
  function channel(x, z, camera, level, hz, source = { x, z }, duration = 4) {
    const filter = ctx.createBiquadFilter(),
      pan = ctx.createStereoPanner(),
      gain = ctx.createGain()
    filter.connect(pan).connect(gain).connect(output)
    const v = { filter, pan, gain, source, level, hz, end: ctx.currentTime + duration }
    spatial(v, camera, true)
    playing.add(v)
    return filter
  }
  function say(text, d, p, camera, behind = false, rate = 1) {
    if (!text || !speech || !lines[text] || ctx.currentTime < busy || d > 12 || !camera) return false
    const src = ctx.createBufferSource(),
      [offset, length] = lines[text]
    src.buffer = speech
    src.playbackRate.value = rate
    src.connect(
      channel(p.x, p.z, camera, behind ? 0.155 : 0.36, behind ? 1150 : 6900, p, length / rate + 0.05),
    )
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
  site(curb.market.x, curb.market.z, 340, 605, 'basket', 9)
  site(curb.market.x, curb.market.z, 365, 560, 'produce', 38, 'Rau tươi mới về nè!')
  site(curb.grill.x, curb.grill.z, 1065, 1275, 'sizzle', 3.4)
  site(-0.87, -12, 650, 750, 'order', 14, 'Có đơn chưa chị?')
  site(-0.84, 21, 744, 847, 'fan', 3.6)
  site(-10, 0.58, dismissal, dismissal + 24, 'steps', 1.7)
  site(-10, 0.58, dismissal, dismissal + 17, 'scooter', 1.25)
  site(1.56, 4, 330, 1320, 'ice', 8)
  site(215, -87, 360, 1170, 'ice', 11)
  for (const [x, z] of [
    [-1.6, -12],
    [23, -8],
    [215, -87],
    [1.6, -5],
  ]) {
    site(x, z, 334, 1280, 'kitchen', 7)
    site(x, z, 368, 1260, 'ice', 13)
  }
  site(-2.2, 6, 1095, 1285, 'karaoke', 5)
  site(217, -78, 1110, 1300, 'karaoke', 6)
  site(1.5, -20, 492, 648, 'hammer', 6)
  site(0, 6, 320, 1090, 'sparrow', 12)
  let works = false,
    phrase = 0
  function tap(p, camera) {
    if (Math.hypot(p.x - camera.position.x, p.z - camera.position.z) > 10) return
    const out = channel(p.x, p.z, camera, 0.7, 5600)
    hit(out, 0, 820, 280, 0.056, 0.076)
    hit(out, 0, 3400, 0, 0.09, 0.24, 'noise')
  }
  let day = 1,
    locals = [],
    fixtures = {},
    workers = [],
    lastMinute
  function activity(currentDay, visitors, props, staff) {
    day = currentDay
    locals = visitors
    fixtures = props
    workers = staff
  }
  function bell(camera, min) {
    const prev = lastMinute
    lastMinute = min
    if (
      !schoolDay(day) ||
      !(prev < dismissal && min >= dismissal && min - prev < 3) ||
      Math.hypot(camera.position.x + 10, camera.position.z - 0.58) > 19
    )
      return
    const out = channel(-10, 0.58, camera, 1.4, 5200)
    for (const t of [0, 0.39, 0.78]) {
      for (const [hz, level] of [
        [797, 0.066],
        [801, 0.031],
        [1681, 0.032],
        [2569, 0.016],
      ])
        hit(out, t, hz, hz, 1.75, level)
      hit(out, t, 2300, 0, 0.06, 0.19, 'noise')
    }
  }
  function update(camera, min, rain, indoor) {
    inside = indoor
    const now = ctx.currentTime
    for (const v of playing) {
      if (v.end <= now) {
        v.gain.disconnect()
        playing.delete(v)
      } else spatial(v, camera)
    }
    bell(camera, min)
    if (now < next) return
    next = now + 0.22
    for (const s of sources) {
      if (now < s.due || min < s.start || min >= s.end) continue
      const d = Math.hypot(s.x - camera.position.x, s.z - camera.position.z)
      if (d > 10 || (s.kind === 'tin' && rain < 0.08)) continue
      const quiet = min >= 760 && min < 930 && s.kind !== 'tin'
      if (quiet && ['chat', 'call', 'hammer'].includes(s.kind)) continue
      if (s.kind === 'basket' && !fixtures.market?.visible) continue
      if (s.kind === 'sizzle' && !fixtures.hot?.visible) continue
      if (s.kind === 'produce' && !fixtures.stock?.visible) continue
      if (s.kind === 'fan' && !locals.some((a) => a.visible && a.action === 'hammock')) continue
      if (s.kind === 'order' && !locals.some((a) => a.visible && a.p.queue && a.action === 'phone')) continue
      if (['call', 'kitchen', 'ice'].includes(s.kind)) {
        const worker = workers.find(
          (a) => a.shop && Math.hypot(s.x - a.shop.counter.x, s.z - a.shop.counter.z) < 1.6,
        )
        if (
          worker &&
          (worker.action === 'inside' ||
            worker.action === 'closing' ||
            min < worker.shop.open ||
            min >= worker.shop.close)
        )
          continue
      }
      if (blackout.value && Math.abs(s.x) < 6 && ['tv', 'karaoke'].includes(s.kind)) continue
      if (s.kind === 'hammer' && !works) continue
      if (rain > 0.2 && (s.kind === 'sparrow' || s.kind === 'hens')) continue
      if (['tv', 'call', 'produce', 'chat', 'order'].includes(s.kind)) {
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
          reply.connect(
            channel(s.x, s.z + 1, camera, 0.15, 1350, undefined, busy - ctx.currentTime + len / 0.88 + 0.1),
          )
          reply.start(busy, start, len)
          busy += len / 0.88 + 0.4
        }
        previous = now + 12
      } else {
        const walker =
          s.kind === 'steps' && locals.find((a) => a.visible && a.p.speed && a.x < -1 && a.action === 'walk')
        const rider =
          s.kind === 'scooter' && locals.find((a) => a.visible && a.p.speed && a.action === 'travel')
        if ((s.kind === 'steps' && !walker) || (s.kind === 'scooter' && !rider)) continue
        const out = channel(s.x, s.z, camera, quiet ? 0.54 : 1, 6800, walker || rider || s)
        if (rider) {
          hit(out, 0, 81, 107, 1.64, 0.065, 'triangle', 0.52)
          hit(out, 0, 162, 214, 1.57, 0.028, 'triangle', 0.49)
          hit(out, 0, 330, 0, 1.55, 0.24, 'noise', 0.51)
        }
        if (walker)
          for (const t of [0, 0.42, 0.82]) {
            hit(out, t, 180, 70, 0.09, 0.058, 'triangle')
            hit(out, t, 1250, 0, 0.14, 0.15, 'noise')
          }
        if (s.kind === 'basket')
          for (const t of [0, 0.12, 0.5]) {
            hit(out, t, 200, 85, 0.135, 0.063, 'triangle')
            hit(out, t, 950, 0, 0.27, 0.21, 'noise')
          }
        if (s.kind === 'sizzle') {
          for (let i = 0; i < 5; i++)
            hit(out, i * 0.48, 3200 + Math.random() * 1700, 0, 1.12, 0.24, 'noise', 0.27)
          for (let i = 0; i < 9; i++)
            hit(out, Math.random() * 2.5, 2100 + Math.random() * 1900, 0, 0.043, 0.23, 'noise')
          hit(out, 1.6, 1170, 1075, 0.21, 0.023)
        }
        if (s.kind === 'fan') {
          hit(out, 0, 97, 98, 3.95, 0.043, 'sine', 1.4)
          for (let i = 0; i < 4; i++) hit(out, i * 0.71, 490, 0, 1.15, 0.14, 'noise', 0.41)
        }
        if (s.kind === 'ice') clink(out)
        if (s.kind === 'sparrow' && !rain)
          for (let i = 0; i < 3; i++) hit(out, 0.18 * i, 2700 + i * 120, 4200, 0.114, 0.027)
        if (s.kind === 'kitchen' || s.kind === 'hammer') {
          const tools = s.kind === 'hammer'
          if (!tools) for (let i = 0; i < 4; i++) hit(out, i * 0.43, 5200, 0, 0.81, 0.23, 'noise', 0.14)
          for (let i = 0; i < 5; i++) {
            const t = i * (tools ? 0.49 : 0.182) + 0.02 * Math.random()
            hit(out, t, tools ? 945 : 351, tools ? 764 : 115, tools ? 0.31 : 0.088, 0.062, 'triangle')
            hit(out, t, 1700, 0, 0.069, 0.17, 'noise')
          }
        }
        if (s.kind === 'karaoke') {
          const tune = [
            [0, 4, 7, 9, 7, 4, 2, 4],
            [7, 9, 12, 9, 7, 4, 2, 0],
          ][phrase++ % 2]
          for (const [j, n] of tune.entries()) {
            const f = 196 * 2 ** (n / 12)
            hit(out, j * 0.44, f * 0.98, f, 0.67, 0.042, 'triangle', 0.1)
            hit(out, j * 0.44, f * 2, f * 2, 0.54, 0.013, 'sine', 0.08)
            if (j % 2 === 0) hit(out, j * 0.44, 98, 96, 0.77, 0.048, 'sine')
          }
        }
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
      const pace = quiet ? 1.8 : s.kind === 'kitchen' && min > 660 && min < 745 ? 0.55 : 1
      s.due = now + pace * s.gap * (0.85 + 0.5 * Math.random())
      if (s.kind !== 'tin') break
    }
  }
  return {
    activity,
    tap,
    set works(v) {
      works = v
    },
    say,
    update,
    ready,
    get spoken() {
      return count
    },
  }
}
