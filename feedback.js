import { mix } from './platform.js'
let effects
let audio
export function sound(kind) {
  try {
    const a = (audio ??= new AudioContext())
    if (a.state === 'suspended') a.resume()
    const t = a.currentTime
    if (['pay', 'buy', 'offer'].includes(kind)) {
      for (const [i, f] of (kind === 'offer'
        ? [880, 740]
        : kind === 'pay'
          ? [659, 988]
          : [554, 440]
      ).entries()) {
        const start = t + i * 0.085,
          o = a.createOscillator(),
          g = a.createGain()
        o.frequency.value = f
        g.gain.setValueAtTime(0.0001, start)
        g.gain.exponentialRampToValueAtTime(0.035, start + 0.012)
        g.gain.exponentialRampToValueAtTime(0.0001, start + 0.34)
        o.connect(g).connect((effects ??= mix(a, 'effects')))
        o.start(start)
        o.stop(start + 0.36)
      }
      return
    }
    const o = a.createBufferSource(),
      g = a.createGain(),
      filter = a.createBiquadFilter()
    if (!sound.noise) {
      sound.noise = a.createBuffer(1, Math.floor(a.sampleRate * 0.32), a.sampleRate)
      const data = sound.noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    }
    o.buffer = sound.noise
    filter.type = 'lowpass'
    filter.frequency.value = { step: 300, cloth: 2100, click: 990 }[kind]
    g.gain.setValueAtTime(kind === 'cloth' ? 0.028 : 0.17, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + (kind === 'click' ? 0.08 : 0.31))
    o.connect(filter)
      .connect(g)
      .connect((effects ??= mix(a, 'effects')))
    o.start()
  } catch {}
}
export function receipt(el, delta, reason, balance, money) {
  el.className = delta > 0 ? 'income' : 'expense'
  el.innerHTML =
    '<b>' +
    (delta > 0 ? '+' : '−') +
    money(Math.abs(delta)) +
    (delta > 0 ? '</b>' : '</b> · ') +
    reason +
    '<small>' +
    balance +
    '</small>'
  flash(el)
  sound(delta > 0 ? 'pay' : 'buy')
}
export function flash(el) {
  el.getAnimations().forEach((a) => a.cancel())
  el.animate(
    [
      { opacity: 0, transform: 'translateY(7px)' },
      { opacity: 1, offset: 0.09 },
      { opacity: 1, offset: 0.78 },
      { opacity: 0 },
    ],
    el.classList.contains('income') ? 2150 : 3500,
  )
}
const icons = [
  'M12 21 3 12C-2 5 7 0 12 6C17 0 26 5 21 12Z',
  'M3 11h18c0 5-4 9-9 9s-9-4-9-9ZM6 10a6 6 0 0 1 12 0M8 22h8',
  'M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13ZM8 15q0 3 3 3',
  'M14 2 4 14h7l-1 8 10-13h-7Z',
]
export function meters(needs, t, hp = 100) {
  return [hp, ...needs]
    .map(
      (v, i) =>
        '<span class="vital ' +
        (v < 22 ? 'urgent' : '') +
        '" title="' +
        t(['HP', 'hunger', 'hydration', 'energy'][i]) +
        ' ' +
        Math.ceil(v) +
        '%"><svg viewBox="0 0 24 24"><path d="' +
        icons[i] +
        '"/></svg><i><b style="width:' +
        Math.ceil(v) +
        '%"></b></i></span>',
    )
    .join('')
}

// Short, spatially placed spoon and ice transients share the feedback bus.
export function clink(source, camera, metal) {
  if (!audio || audio.state !== 'running' || !document.querySelector('#ambient')?.checked) return
  const offset = source.clone().sub(camera.position).applyQuaternion(camera.quaternion.clone().invert())
  const p = audio.createStereoPanner()
  p.pan.value = Math.max(-1, Math.min(1, offset.x / Math.max(0.1, offset.length())))
  p.connect((effects ??= mix(audio, 'effects')))
  for (const [i, hz] of (metal ? [1750, 3470] : [1180, 1430, 2420]).entries()) {
    const o = audio.createOscillator(),
      g = audio.createGain(),
      t = audio.currentTime + i * 0.034
    o.frequency.value = hz
    g.gain.setValueAtTime(0.012 / (1 + offset.length()), t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13)
    o.connect(g).connect(p)
    o.start(t)
    o.stop(t + 0.14)
  }
}
