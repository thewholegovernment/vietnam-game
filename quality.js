import { controller } from './pacing.mjs'
export function graphics(mode, params, renderer, camera) {
  const selector = document.querySelector('#quality'),
    panel = document.querySelector('#metrics'),
    toggle = document.querySelector('#stats')
  const limit = document.querySelector('#limit')
  limit.checked = params.has('fps') ? params.get('fps') === '30' : mode === 'Laptop'
  limit.onchange = () => {
    const url = new URL(location.href)
    url.searchParams.set('fps', limit.checked ? '30' : 'auto')
    history.replaceState(null, '', url)
  }
  const times = new Float32Array(120)
  let count = 0,
    index = 0,
    last = 0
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
    let lows = ''
    if (count >= 10 && now - last < 1000) {
      const sorted = times.slice(0, count).sort()
      const tail = Math.ceil(count * 0.01)
      let sum = 0
      for (let i = count - tail; i < count; i++) sum += sorted[i]
      lows =
        '\n1% low ' + ((1000 * tail) / sum).toFixed(0) + ' FPS · max ' + sorted[count - 1].toFixed(0) + ' ms'
    }
    panel.textContent =
      timing +
      lows +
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
  const style = document.querySelector('#npcStyle')
  style.value = characterStyle(mode, params)
  document.querySelector('#npcPref').hidden = mode !== 'Laptop'
  style.onchange = selector.onchange = (event) => {
    const url = new URL(location.href)
    url.searchParams.set('quality', selector.value)
    if (event.target === style) {
      url.searchParams.set('characters', style.value)
      try {
        localStorage.setItem('hem47.laptop.characters', style.value)
      } catch {}
    } else url.searchParams.delete('fps')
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
  const adjust = controller(mode)
  return function sample(now, active) {
    if (!panel.hidden) {
      frames++
      if (active && last && now - last < 1000) {
        times[index] = now - last
        index = (index + 1) % times.length
        count = Math.min(count + 1, times.length)
      }
    }
    last = active ? now : 0
    return adjust(now, active, limit.checked || mode === 'Mobile' ? 30 : 60)
  }
}

export function characterStyle(mode, params) {
  if (mode !== 'Laptop') return 'modern'
  let choice = params.get('characters')
  if (!choice) {
    try {
      choice = localStorage.getItem('hem47.laptop.characters')
    } catch {}
  }
  return choice === 'classic' ? 'classic' : 'modern'
}
