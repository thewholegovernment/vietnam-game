import { analog, tune } from './handling.mjs'
export function inputs({ act, dialog, ride, look, keys, seated }) {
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
  function navigate(step, container = dialog) {
    const items = [...container.querySelectorAll('button,input,select')].filter(
      (b) => b.offsetWidth && !b.disabled,
    )
    const n = items.indexOf(document.activeElement)
    items[(n + step + items.length) % items.length]?.focus()
  }
  let triangle = null
  let reverse = false,
    activeSlot = -1
  // A paired but idle controller may occupy slot zero. Keep the active
  // device until another pad is used, and ignore stick drift.
  function activePad() {
    const pads = navigator.getGamepads?.() || []
    let slot = -1
    for (let i = 0; i < pads.length; i++) {
      const p = pads[i]
      if (!p || p.connected === false || p.axes.length < 4 || p.buttons.length < 16) continue
      if (slot < 0 || i === activeSlot) slot = i
      if (
        p.buttons.some((b) => b.pressed || b.value > 0.035) ||
        p.axes.some((x, k) => k < 4 && Math.abs(x) > (k < 2 ? tune.dead : tune.lookDead))
      ) {
        slot = i
        break
      }
    }
    if (slot !== activeSlot) {
      if (prev[10]) delete keys.ShiftLeft
      triangle = null
      activeSlot = slot
      prev = []
      reverse = false
    }
    return pads[slot]
  }
  function poll(dt, menu) {
    ride.pad.brake = ride.pad.gas = 0
    ride.pad.back = ride.pad.rear = ride.pad.horn = false

    const pad = activePad()
    axis = [0, 0]
    if (!pad) {
      reverse = false
      if (mode === 'pad') change('keys')
      prev = []
      return axis
    }
    const held = pad.buttons.map((b) => b.pressed),
      tap = (i) => held[i] && !prev[i]
    const a = pad.axes.map((x, i) =>
      i < 2 ? analog(x, tune.dead, ride.mounted ? tune.curve : 1) : analog(x, tune.lookDead, tune.curve),
    )
    const trigger = (i) => analog(pad.buttons[i]?.value || 0, 0.035, tune.trigger)
    if (trigger(6) || trigger(7)) change('pad')
    if (held.some((v, i) => v && tap(i)) || a.some(Boolean)) change('pad')
    if (menu) {
      triangle = null
      reverse = false
      const el = document.activeElement
      if (tap(1) || tap(9)) menu.back()
      else if (tap(0) && menu.root.contains(el)) el.click()
      else if (tap(12) || tap(13) || (Math.abs(a[1]) > 0.5 && performance.now() - last > 210)) {
        navigate(tap(12) || a[1] < -0.5 ? -1 : 1, menu.root)
        last = performance.now()
      } else if (tap(14) || tap(15)) {
        const n = tap(14) ? -1 : 1
        if (el?.tagName === 'SELECT')
          el.selectedIndex = Math.max(0, Math.min(el.length - 1, el.selectedIndex + n))
        else if (el?.type === 'range') el.value = +el.value + n * (+el.step || 1)
        else navigate(n, menu.root)
        el?.dispatchEvent(new Event('input', { bubbles: true }))
      }
      prev = held
      return axis
    }
    if (seated?.()) {
      triangle = null
      if (tap(0)) act('speed')
      else if (tap(1)) act('leave')
      else if (tap(2)) act('finish')
      else if (tap(3)) act('view')
      prev = held
      return axis
    }
    if (mode !== 'pad') triangle = null
    if (mode === 'pad') {
      if (!held[1] || !ride.mounted || dialog.open) reverse = false
      if (dialog.open || tap(9)) triangle = null
      if (tap(9)) act(dialog.open ? 'close' : 'pause')
      else if (dialog.open) {
        const el = document.activeElement
        if (tap(1) || tap(3) || tap(8) || tap(17)) act('close')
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
            el.value = +el.value + n * (el.id === 'amount' ? 1000 : Number(el.step) || 1)
            el.dispatchEvent(new Event('input'))
          } else navigate(n)
        }
        dialog.scrollTop += (a[3] || 0) * dt * 550
      } else {
        if (tap(3)) triangle = 0
        if (triangle !== null) {
          if (!held[3]) {
            triangle = null
            act('phone')
          } else if ((triangle += dt) >= 0.42) {
            triangle = null
            ride.toggle()
          }
        }
        if (tap(8) || tap(17) || (!ride.mounted && tap(12))) act('phone')
        else if (!ride.mounted) {
          if (tap(0)) act('use')
          else if (tap(2)) act('alternate')
        } else {
          if (tap(1)) reverse = Math.abs(ride.drive.speed) < 0.16

          Object.assign(ride.pad, {
            gas: trigger(7),
            brake: trigger(6),
            horn: held[2],
            back: reverse,
            rear: held[5],
          })
          for (const [i, k] of [
            [0, 'bikeAction'],
            [4, 'clutch'],
            [10, 'start'],
            [12, 'up'],
            [13, 'down'],
            [14, 'left'],
            [15, 'right'],
            [11, 'lights'],
          ])
            if (tap(i)) act(k)
        }
        if (a[2] || a[3]) look(a[2] * dt * 640, a[3] * dt * 480)
        axis = [a[0], ride.mounted ? 0 : a[1]]
      }
    }
    if (mode === 'pad' && held[10] && !ride.mounted && !dialog.open) keys.ShiftLeft = 1
    else if (prev[10]) delete keys.ShiftLeft
    prev = held
    return axis
  }
  return poll
}
