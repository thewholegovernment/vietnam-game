export function inputs({ act, dialog, ride, look, keys }) {
  const body = document.body
  let mode,
    prev = [],
    axis = [0, 0],
    last = 0
  function change(next) {
    if (mode === next) return
    mode = body.dataset.input = next
  }
  change(matchMedia('(pointer:coarse)').matches ? 'touch' : 'keys')
  addEventListener('pointerdown', (e) => change(e.pointerType === 'mouse' ? 'keys' : 'touch'), true)
  addEventListener(
    'keydown',
    (e) => {
      if (e.isTrusted) change('keys')
    },
    true,
  )
  function navigate(step) {
    const items = [...dialog.querySelectorAll('button,input,select')].filter(
      (b) => b.offsetWidth && !b.disabled,
    )
    const n = items.indexOf(document.activeElement)
    items[(n + step + items.length) % items.length]?.focus()
  }
  function poll(dt) {
    const pad = Array.from(navigator.getGamepads?.() || []).find(Boolean)
    axis = [0, 0]
    if (!pad) {
      if (mode === 'pad') change('keys')
      prev = []
      return axis
    }
    const held = pad.buttons.map((b) => b.pressed),
      tap = (i) => held[i] && !prev[i]
    const a = pad.axes.map((x) => (Math.abs(x) < 0.17 ? 0 : x))
    if (held.some((v, i) => v && tap(i)) || a.some(Boolean)) change('pad')
    if (mode === 'pad') {
      if (tap(9)) act(dialog.open ? 'close' : 'pause')
      else if (dialog.open) {
        const el = document.activeElement
        if (tap(1)) act('close')
        else if (tap(0) && el?.tagName !== 'SELECT') el?.click()
        else if (tap(12) || tap(13) || (Math.abs(a[1]) > 0.5 && performance.now() - last > 210)) {
          navigate(tap(12) || a[1] < -0.5 ? -1 : 1)
          last = performance.now()
        } else if (tap(14) || tap(15)) {
          const n = tap(14) ? -1 : 1
          if (el?.tagName === 'SELECT') {
            el.selectedIndex = Math.max(0, Math.min(el.length - 1, el.selectedIndex + n))
            el.dispatchEvent(new Event('change'))
          } else if (el?.type === 'number' || el?.type === 'range') {
            el.value = +el.value + n * (el.id === 'amount' ? 1000 : 1)
            el.dispatchEvent(new Event('input'))
          } else navigate(n)
        }
        dialog.scrollTop += (a[3] || 0) * dt * 550
      } else {
        if (tap(3)) act('phone')
        else if (tap(0)) act('primary')
        else if (tap(2)) act('alternate')
        else if (ride.mounted) {
          for (const [i, k] of [
            [1, 'turn'],
            [4, 'clutch'],
            [5, 'start'],
            [12, 'up'],
            [13, 'down'],
            [14, 'left'],
            [15, 'right'],
            [11, 'lights'],
          ])
            if (tap(i)) act(k)
        }
        if (a[2] || a[3]) look((a[2] || 0) * dt * 640, (a[3] || 0) * dt * 480)
        axis = [a[0], ride.mounted ? (held[6] ? 1 : -pad.buttons[7].value) : a[1]]
      }
    }
    for (const [k, i] of [
      ['KeyH', 10],
      ['KeyB', 8],
      ['ShiftLeft', 10],
    ]) {
      if (mode === 'pad' && held[i] && !dialog.open) keys[k] = 1
      else if (prev[i]) delete keys[k]
    }
    prev = held
    return axis
  }
  return poll
}
