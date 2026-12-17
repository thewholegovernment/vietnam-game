export function graphics(mode, params, renderer, camera) {
  const selector = document.querySelector('#quality'),
    panel = document.querySelector('#metrics'),
    toggle = document.querySelector('#stats')
  selector.value = mode
  panel.hidden = !params.has('stats')
  toggle.checked = !panel.hidden
  let start = performance.now(),
    frames = 0
  function update() {
    const now = performance.now(),
      elapsed = now - start
    const stats = renderer.info.render,
      c = renderer.domElement
    const timing =
      frames && elapsed > 0
        ? ((1000 * frames) / elapsed).toFixed(1) + ' FPS · ' + (elapsed / frames).toFixed(1) + ' ms'
        : 'Idle · 0 FPS'
    panel.textContent =
      timing +
      '\n' +
      stats.calls +
      ' draws · ' +
      stats.triangles.toLocaleString() +
      ' tris\n' +
      c.width +
      ' × ' +
      c.height +
      ' px'
    start = now
    frames = 0
  }
  let timer
  toggle.onchange = () => {
    panel.hidden = !toggle.checked
    clearInterval(timer)
    if (toggle.checked) {
      update()
      timer = setInterval(update, 750)
    }
  }
  toggle.onchange()
  try {
    const pose = JSON.parse(sessionStorage.getItem('presetPose'))
    sessionStorage.removeItem('presetPose')
    if (pose?.length === 5 && pose.every(Number.isFinite)) {
      camera.position.fromArray(pose)
      camera.rotation.set(pose[3], pose[4], 0)
    }
  } catch {}
  selector.onchange = () => {
    const url = new URL(location.href)
    url.searchParams.set('quality', selector.value)
    if (toggle.checked) url.searchParams.set('stats', '1')
    else url.searchParams.delete('stats')
    try {
      sessionStorage.setItem(
        'presetPose',
        JSON.stringify([...camera.position.toArray(), camera.rotation.x, camera.rotation.y]),
      )
    } catch {}
    location.replace(url)
  }
  const target = mode === 'Mobile' ? 30 : 60
  const floor = mode === 'High' ? 0.85 : mode === 'Balanced' ? 0.75 : 0.7
  let prior = 0,
    samples = 0,
    total = 0,
    scale = 1,
    fast = 0
  return function sample(now, active) {
    if (!panel.hidden) frames++
    // Use consecutive interactive frames only. The stationary wind cadence
    // and hidden tabs should never lower the rendering resolution.
    const dt = now - prior
    if (!active || !prior || dt > 300) {
      prior = active ? now : 0
      total = samples = 0
      return scale
    }
    prior = now
    total += dt
    if (++samples >= 20) {
      const cost = ((total / samples) * target) / 1000
      fast = cost < 1.06 ? fast + 1 : 0
      if (cost > 1.23) scale = Math.max(floor, scale - 0.075)
      else if (fast >= 3) {
        scale = Math.min(1, scale + 0.05)
        fast = 0
      }
      samples = total = 0
    }
    return scale
  }
}
