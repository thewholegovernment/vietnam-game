import { mix } from './platform.js'
import { soundscape } from './street-audio.js'
import { rainfall, shelter } from './rain.js'
import { blackout, dusk, late } from './evening.js'
// One firing pulse per two revolutions of the four-stroke single.
export function bikeAudio() {
  let ctx, motor, gain, volume
  function tone(hz, wave, out) {
    const osc = ctx.createOscillator()
    osc.type = wave
    osc.frequency.value = hz
    osc.connect(out)
    osc.start()
    return osc
  }
  function start() {
    if (!window.AudioContext) return
    if (!ctx) {
      ctx = new AudioContext()
      gain = ctx.createGain()
      gain.gain.value = 0
      gain.connect(mix(ctx, 'vehicle'))
      const filter = ctx.createBiquadFilter()
      filter.frequency.value = 680
      filter.Q.value = 0.45
      filter.connect(gain)
      motor = tone(12, 'sine', filter)
      const harmonics = Float32Array.from({ length: 30 }, (_, i) =>
        i ? Math.exp(-i * 0.09) * (0.8 + 0.2 * Math.cos(i * 1.7)) : 0,
      )
      motor.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(30), harmonics))
      volume = ctx.createGain()
      volume.gain.value = 0
      volume.connect(mix(ctx, 'vehicle'))
      ;[375, 473].forEach((f) => tone(f, 'square', volume))
    }
    ctx.resume().catch(() => {})
  }
  function update(rpm, load, honk, running = true) {
    if (!ctx) return
    const t = ctx.currentTime
    motor.frequency.setTargetAtTime(rpm / 120, t, 0.032)
    gain.gain.setTargetAtTime(running ? 0.11 + 0.08 * load : 0, t, 0.06)
    volume.gain.setTargetAtTime(honk ? 0.045 : 0, t, 0.009)
  }
  function stop() {
    if (!ctx) return
    for (const g of [volume, gain]) g.gain.setTargetAtTime(0, ctx.currentTime, 0.015)
  }
  return { start, update, stop }
}

// Reuse a voice per vehicle. The street wash is filtered noise and the
// birds use short descending chirps, all synthesized after user input.
export function neighborhoodAudio() {
  const toggle = document.querySelector('#ambient')
  const engines = [],
    close = []
  let street,
    ctx,
    master,
    bed,
    rainBed,
    bird,
    singer,
    backing,
    television,
    chirping = false,
    next = 0,
    last = -1,
    horn = 0
  function voice(type, hz) {
    const osc = ctx.createOscillator(),
      gain = ctx.createGain(),
      pan = ctx.createStereoPanner(),
      filter = ctx.createBiquadFilter()
    osc.type = type
    filter.frequency.value = hz
    gain.gain.value = 0
    osc.connect(filter).connect(gain).connect(pan).connect(master)
    osc.start()
    return { osc, gain: gain.gain, pan: pan.pan, output: pan, filter }
  }
  function unlock() {
    if (!toggle.checked || !window.AudioContext) return
    if (!ctx) {
      ctx = new AudioContext()
      master = ctx.createGain()
      master.connect(mix(ctx, 'street'))
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate),
        data = buffer.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      const src = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter()
      src.buffer = buffer
      src.loop = true
      filter.frequency.value = 570
      bed = ctx.createGain()
      bed.gain.value = 0
      src.connect(filter).connect(bed).connect(master)
      const hiss = ctx.createBiquadFilter()
      hiss.type = 'bandpass'
      hiss.frequency.value = 3100
      hiss.Q.value = 0.48
      rainBed = ctx.createGain()
      rainBed.gain.value = 0
      src.connect(hiss).connect(rainBed).connect(master)
      street = soundscape(ctx, master, buffer)
      src.start()
      bird = voice('sine', 4700)
      singer = voice('triangle', 840)
      backing = voice('sine', 480)
      // A small room echo on the lead, upstream of the mute control.
      const delay = ctx.createDelay(0.5),
        send = ctx.createGain()
      delay.delayTime.value = 0.16
      send.gain.value = 0.21
      singer.output.connect(delay).connect(send).connect(master)
      television = voice('sawtooth', 520)
    }
    ctx.resume().catch(() => {})
  }
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, unlock)
  function sync() {
    if (ctx) master.gain.setTargetAtTime(toggle.checked && !document.hidden ? 1 : 0, ctx.currentTime, 0.045)
  }
  toggle.onchange = () => {
    unlock()
    sync()
  }
  document.addEventListener('visibilitychange', sync)
  function beep(b) {
    if (!ctx || !toggle.checked || ctx.currentTime < horn || !b.voice || b.distance > 16) return
    const t = ctx.currentTime
    horn = t + 6
    for (const hz of [388, 486]) {
      const v = voice('square', 1200)
      v.osc.frequency.value = hz
      v.pan.value = b.voice.pan.value
      v.gain.setTargetAtTime(0.038 / (1 + b.distance * 0.29), t, 0.006)
      v.gain.setTargetAtTime(0, t + 0.135, 0.012)
      v.osc.stop(t + 0.25)
    }
  }
  function update(pool, camera, time, minute = 420, inside = false) {
    if (!ctx || !toggle.checked || document.hidden || ctx.currentTime - last < 0.045) return
    last = ctx.currentTime
    street.update(camera, minute, rainfall.value, inside)
    time = last
    const t = ctx.currentTime,
      eye = camera.position,
      yaw = camera.rotation.y
    rainBed.gain.setTargetAtTime(
      0.105 * rainfall.value * (1 - 0.73 * shelter.value) * (0.93 + 0.07 * Math.sin(time * 1.25)),
      t,
      0.19,
    )
    bed.gain.setTargetAtTime(
      (inside ? 0.19 : 1) * (1 - 0.76 * late.value) * (0.018 + 0.075 / (1 + Math.abs(eye.z + 41) * 0.13)),
      t,
      0.25,
    )
    // Two muffled sources behind house fronts. Shape a sung melody
    // and the changing syllable envelope of a TV without audio files.
    const evening =
      !(blackout.value && eye.x < 150) && minute >= 1050 && minute < 1320
        ? (inside ? 0.28 : 1) * dusk.value
        : 0
    if (
      evening > 0 ||
      backing.gain.value > 0.00001 ||
      singer.gain.value > 0.00001 ||
      television.gain.value > 0.00001
    ) {
      const melody = [
        0, 2, 4, 7, 9, 7, 4, 2, 4, 2, 0, -3, 0, 0, 0, 0, 4, 7, 9, 12, 11, 9, 7, 7, 4, 2, 4, 2, 0, 0, 0, 0,
      ]
      const beat = time * 2.2
      for (const v of [singer, television]) {
        const music = v === singer,
          dx = (eye.x > 150 ? 216 : 0) + (music ? -3.4 : 3.6) - eye.x,
          dz = (eye.x > 150 ? -84 : 0) + (music ? -9 : 8) - eye.z
        const dist = Math.max(1, Math.hypot(dx, dz))
        v.pan.setTargetAtTime((dx * Math.cos(yaw) - dz * Math.sin(yaw)) / dist, t, 0.09)
        const hz = music
          ? 218 * 2 ** (melody[Math.floor(beat) % melody.length] / 12) + 2 * Math.sin(time * 32)
          : 137 + 29 * Math.sin(time * 17) + 14 * Math.cos(time * 29)
        v.osc.frequency.setTargetAtTime(hz, t, 0.049)
        const gate = music
          ? beat % 16 < 13
            ? 0.72 + 0.28 * Math.sin(beat * 6.28)
            : 0
          : Math.max(0, Math.sin(time * 16) + 0.4 * Math.cos(time * 7))
        if (music) {
          backing.pan.setTargetAtTime(v.pan.value, t, 0.09)
          backing.osc.frequency.setTargetAtTime(
            109 * 2 ** ([0, -3, 5, -5][Math.floor(beat / 4) % 4] / 12),
            t,
            0.035,
          )
          backing.gain.setTargetAtTime(
            (0.014 * evening * Math.exp(-(beat % 2))) / (1 + dist * dist * 0.069),
            t,
            0.04,
          )
        }
        v.gain.setTargetAtTime((0.019 * gate * evening) / (1 + dist * dist * 0.069), t, 0.038)
      }
    }
    if (dusk.value > 0.55) {
      bird.osc.frequency.setTargetAtTime(3870 + 92 * Math.sin(time * 28), t, 0.009)
      bird.gain.setTargetAtTime(
        0.0024 * Math.max(0, Math.sin(time * 25)) * Math.max(0, Math.sin(time * 2.85)),
        t,
        0.01,
      )
      next = t + 0.45
      chirping = true
    } else if (chirping) {
      bird.gain.setTargetAtTime(0, t, 0.03)
      chirping = false
    } else if (t > next) {
      next = t + (minute < 550 ? 2 : 6) + Math.random() * (minute < 550 ? 4 : 12)
      bird.pan.setValueAtTime(Math.random() * 1.6 - 0.8, t)
      for (const start of [t, t + 0.21]) {
        bird.osc.frequency.setValueAtTime(2900, start)
        bird.osc.frequency.exponentialRampToValueAtTime(1760, start + 0.12)
        bird.gain.setTargetAtTime(0.006, start, 0.014)
        bird.gain.setTargetAtTime(0, start + 0.084, 0.024)
      }
    }
    // Retain voices on the nearest riders, recycling slots only at
    // the edge of earshot. Avoid running 70 oscillators on the avenue.
    close.length = 0
    for (const b of pool) {
      b.distance = Math.max(0.5, b.p.distanceTo(eye))
      if (!b.offDuty && !b.park && b.distance < 32) close.push(b)
    }
    close.sort((a, b) => a.distance - b.distance)
    if (close.length > 8) close.length = 8
    for (const v of engines)
      if (v.rider && !close.includes(v.rider)) {
        v.rider.voice = null
        v.rider = null
        v.gain.setTargetAtTime(0, t, 0.055)
      }
    for (const b of close) {
      const d = b.distance
      if (!b.voice) {
        let free = engines.find((v) => !v.rider)
        if (!free) {
          free = voice('sawtooth', 460)
          engines.push(free)
        }
        free.rider = b
        b.voice = free
      }
      const v = b.voice
      const dx = b.p.x - eye.x,
        dz = b.p.z - eye.z
      const approach = -(dx * b.dir.x + dz * b.dir.z) / d
      v.pan.setTargetAtTime((dx * Math.cos(yaw) - dz * Math.sin(yaw)) / d, t, 0.042)
      v.osc.frequency.setTargetAtTime(
        (28 + 6 * b.speed + b.variant * 2.4 + 1.4 * Math.sin(t * 4 + b.i)) *
          (1 + Math.min(0.075, b.speed / 125) * approach),
        t,
        0.067,
      )
      v.filter.frequency.setTargetAtTime((inside ? 0.34 : 1) * (180 + 640 / (1 + d * 0.21)), t, 0.07)
      v.gain.setTargetAtTime(
        ((inside ? 0.16 : 1) * (0.046 + 0.009 * b.speed)) / (1 + d * 0.48 + 0.014 * d * d),
        t,
        0.07,
      )
    }
  }
  let nextSound = 0,
    noise
  function foley(kind, source, camera, muffled) {
    if (!ctx || !toggle.checked || ctx.currentTime < nextSound) return
    const freq = {
      start: 160,
      chair: 770,
      sweep: 1200,
      wash: 2400,
      water: 1800,
      coffee: 2350,
      eat: 1780,
      shutter: 245,
      repair: 960,
      setup: 400,
      greens: 650,
    }[kind]
    if (!freq) return
    const dx = source.x - camera.position.x,
      dz = source.z - camera.position.z,
      dist = Math.hypot(dx, dz)
    if (dist > 10) return
    const now = ctx.currentTime
    nextSound = now + 0.45
    if (!noise) {
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      const v = noise.getChannelData(0)
      for (let i = 0; i < v.length; i++) v[i] = Math.random() * 2 - 1
    }
    const strike = ['eat', 'coffee', 'repair'].includes(kind)
    const src = strike ? ctx.createOscillator() : ctx.createBufferSource()
    if (strike) src.frequency.value = freq
    else src.buffer = noise
    const filter = ctx.createBiquadFilter(),
      g = ctx.createGain(),
      pan = ctx.createStereoPanner()
    filter.frequency.value = muffled ? 300 : freq
    if (kind === 'start' || kind === 'chair') {
      filter.Q.value = 5
      filter.frequency.exponentialRampToValueAtTime(freq * 0.46, now + 0.38)
    }
    pan.pan.value = Math.max(
      -1,
      Math.min(1, (dx * Math.cos(camera.rotation.y) - dz * Math.sin(camera.rotation.y)) / Math.max(1, dist)),
    )
    src.connect(filter).connect(g).connect(pan).connect(master)
    g.gain.value = 0
    g.gain.linearRampToValueAtTime(
      (strike ? 0.012 : 0.06) / (1 + 0.42 * dist * dist),
      now + (strike ? 0.006 : 0.15),
    )
    g.gain.exponentialRampToValueAtTime(0.00001, now + (strike ? 0.21 : 0.93))
    src.start(now)
    src.stop(now + 1)
  }
  function speak(text, d, p, camera) {
    if (!toggle.checked || document.hidden) return
    return street?.say(text, d, p, camera, false, p?.p?.age > 45 ? 0.91 : 1)
  }
  return {
    get street() {
      return street
    },
    get engines() {
      return engines.length
    },
    foley,
    speak,
    update,
    beep,
    get state() {
      return ctx?.state
    },
  }
}
