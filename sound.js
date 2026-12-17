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
      gain.connect(ctx.destination)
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
      volume.connect(ctx.destination)
      ;[375, 473].forEach((f) => tone(f, 'square', volume))
    }
    ctx.resume().catch(() => {})
  }
  function update(rpm, load, honk) {
    if (!ctx) return
    const t = ctx.currentTime
    motor.frequency.setTargetAtTime(rpm / 120, t, 0.032)
    gain.gain.setTargetAtTime(0.11 + 0.08 * load, t, 0.06)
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
  let ctx,
    master,
    bed,
    bird,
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
    return { osc, gain: gain.gain, pan: pan.pan, filter }
  }
  function unlock() {
    if (!toggle.checked || !window.AudioContext) return
    if (!ctx) {
      ctx = new AudioContext()
      master = ctx.createGain()
      master.connect(ctx.destination)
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
      src.start()
      bird = voice('sine', 4700)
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
  function update(pool, camera, time) {
    if (!ctx || !toggle.checked || time - last < 0.045) return
    last = time
    const t = ctx.currentTime,
      eye = camera.position,
      yaw = camera.rotation.y
    bed.gain.setTargetAtTime(0.022 + 0.086 / (1 + Math.abs(eye.z + 41) * 0.13), t, 0.25)
    if (t > next) {
      next = t + 5 + Math.random() * 11
      bird.pan.setValueAtTime(Math.random() * 1.6 - 0.8, t)
      for (const start of [t, t + 0.21]) {
        bird.osc.frequency.setValueAtTime(2900, start)
        bird.osc.frequency.exponentialRampToValueAtTime(1760, start + 0.12)
        bird.gain.setTargetAtTime(0.006, start, 0.014)
        bird.gain.setTargetAtTime(0, start + 0.084, 0.024)
      }
    }
    for (const b of pool) {
      const d = (b.distance = Math.max(0.5, b.p.distanceTo(eye)))
      if (d > 36 && !b.voice) continue
      const v = (b.voice ??= voice('sawtooth', 460))
      const dx = b.p.x - eye.x,
        dz = b.p.z - eye.z
      const approach = -(dx * b.dir.x + dz * b.dir.z) / d
      v.pan.setTargetAtTime((dx * Math.cos(yaw) - dz * Math.sin(yaw)) / d, t, 0.042)
      v.osc.frequency.setTargetAtTime((27 + 8 * b.speed + b.i * 1.6) * (1 + 0.04 * approach), t, 0.067)
      v.filter.frequency.setTargetAtTime(180 + 640 / (1 + d * 0.21), t, 0.07)
      v.gain.setTargetAtTime(d > 35 ? 0 : (0.053 + 0.012 * b.speed) / (1 + d * 0.51), t, 0.07)
    }
  }
  return {
    update,
    beep,
    get state() {
      return ctx?.state
    },
  }
}
