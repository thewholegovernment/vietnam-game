const native = globalThis.hem47
export const desktop = !!native
export async function fullscreen() {
  if (native) return native.toggle()
  if (document.fullscreenElement) return document.exitFullscreen()
  await document.documentElement.requestFullscreen()
}
export function quit() {
  if (native) native.quit()
  else window.close()
}
export const defaults = {
  vi: true,
  quality: globalThis.matchMedia?.('(pointer:coarse)').matches ? 'Mobile' : 'Balanced',
  density: 100,
  shadowSize: 'Auto',
  fps: false,
  ao: true,
  reflection: true,
  puddles: true,
  bloom: true,
  haze: true,
  edges: true,
  adaptive: true,
  spray: true,
  mouse: 1,
  invert: false,
  capture: true,
  focus: true,
  toggle: false,
  auto: true,
  motion: !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  scale: 100,
  fov: 63,
  music: 20,
  volume: 80,
  vehicle: 100,
  street: 100,
  effects: 100,
  mute: false,
  bindings: {
    KeyW: 'KeyW',
    KeyS: 'KeyS',
    KeyA: 'KeyA',
    KeyD: 'KeyD',
    KeyE: 'KeyE',
    KeyP: 'KeyP',
    Space: 'Space',
    ShiftLeft: 'ShiftLeft',
    ControlLeft: 'KeyC',
  },
}
export const prefs = structuredClone(defaults)
try {
  Object.assign(prefs, JSON.parse(localStorage.getItem('hem47.settings')))
} catch {}
const channels = []
let paused = false
export function mix(ctx, channel) {
  const bus = ctx.createGain()
  bus.connect(ctx.destination)
  channels.push({ bus, channel })
  volume(paused)
  return bus
}
export function volume(silent) {
  paused = silent
  for (const { bus, channel } of channels)
    bus.gain.setTargetAtTime(
      paused || prefs.mute ? 0 : (prefs.volume * prefs[channel]) / 10000,
      bus.context.currentTime,
      0.045,
    )
  if (paused) window.speechSynthesis?.cancel()
}
export function configure(next) {
  localStorage.setItem('hem47.settings', JSON.stringify(next))
  Object.assign(prefs, next)
  volume(paused)
}

// A quiet original marimba-like cue. Only initialized by a menu gesture.
let audio, out
export function cue() {
  if (!window.AudioContext || prefs.mute) return
  if (!audio) {
    audio = new AudioContext()
    const music = mix(audio, 'music')
    out = mix(audio, 'effects')
    let step = 0
    const motif = [293.66, 440, 493.88, 0, 659.25, 587.33, 0, 440, 329.63, 392, 493.88, 0, 440, 0, 293.66, 0]
    setInterval(() => {
      const hz = motif[step++ % motif.length]
      if (hz && !document.hidden) note(music, hz, 0.11, 0.69)
    }, 520)
  }
  function note(target, hz, level, duration) {
    const osc = audio.createOscillator(),
      g = audio.createGain(),
      t = audio.currentTime
    osc.frequency.value = hz
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(level, t + 0.012)
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    osc.connect(g).connect(target)
    osc.start()
    osc.stop(t + duration)
  }
  note(out, 730, 0.026, 0.08)
}
export function border() {
  return native?.border()
}
