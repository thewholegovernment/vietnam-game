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
