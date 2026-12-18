import { tune, defaults } from './handling.mjs'
const user = [
  ['dead', 'Steering dead zone', 'Vùng chết tay lái', 0, 0.35, 0.01],
  ['lookDead', 'Camera dead zone', 'Vùng chết góc nhìn', 0, 0.35, 0.01],
  ['curve', 'Stick exponent', 'Độ cong cần', 1, 3, 0.05],
  ['trigger', 'Trigger exponent', 'Độ cong cò', 1, 2.5, 0.05],
  ['sensitivity', 'Steering sensitivity', 'Độ nhạy tay lái', 0.5, 1.6, 0.05],
  ['look', 'Look sensitivity', 'Độ nhạy góc nhìn', 0.3, 2, 0.05],
  ['invertY', 'Invert Y axis', 'Đảo trục Y'],
  ['fov', 'Vertical FOV (landscape)', 'Góc nhìn dọc (ngang)', 52, 86, 1],
  ['center', 'Recenter while moving', 'Tự nhìn thẳng khi chạy'],
]
const developer = [
  ['lock', 'Fork lock', '', 0.65, 1.3, 0.05],
  ['response', 'Steering rate', '', 0.5, 2, 0.05],
  ['stability', 'Speed stability', '', 0.55, 1.8, 0.05],
  ['power', 'Acceleration', '', 0.5, 1.6, 0.05],
  ['brakes', 'Braking', '', 0.5, 1.6, 0.05],
  ['damping', 'Suspension damping', '', 0.5, 2, 0.05],
  ['roll', 'Camera roll', '', 0, 0.55, 0.01],
  ['lead', 'Corner anticipation', '', 0, 0.25, 0.005],
]
const key = 'hem47.handling.1'
try {
  const saved = JSON.parse(localStorage.getItem(key))
  for (const [k, , , lo, hi] of user) {
    const v = saved?.[k]
    if (typeof v === typeof tune[k] && (lo === undefined || (v >= lo && v <= hi))) tune[k] = v
  }
} catch {}
export function sliders(dev = false, vi = false) {
  return (
    '<section class="tuning">' +
    (dev ? developer : user)
      .map(
        ([k, en, v, min, max, step]) =>
          '<label>' +
          ((vi && v) || en) +
          (step
            ? '<output>' +
              tune[k] +
              '</output><input type="range" min="' +
              min +
              '" max="' +
              max +
              '" step="' +
              step +
              '" value="' +
              tune[k] +
              '"'
            : '<input type="checkbox" ' + (tune[k] ? 'checked' : '')) +
          ' data-tune="' +
          k +
          '"></label>',
      )
      .join('') +
    '<button data-reset="' +
    (dev ? 'dev' : 'user') +
    '">' +
    (vi ? 'Đặt lại' : 'Reset tuning') +
    '</button></section>'
  )
}
export function bindTuning(root) {
  function refresh() {
    try {
      localStorage.setItem(key, JSON.stringify(Object.fromEntries(user.map(([k]) => [k, tune[k]]))))
    } catch {}
    document.dispatchEvent(new Event('handlingchange'))
  }
  root.addEventListener('input', ({ target: e }) => {
    const k = e.dataset.tune
    if (!k) return
    tune[k] = e.type === 'checkbox' ? e.checked : e.valueAsNumber
    if (e.type === 'range') e.previousElementSibling.textContent = e.value
    refresh()
  })
  root.addEventListener('click', (e) => {
    if (!e.target.dataset.reset) return
    e.stopImmediatePropagation()
    for (const el of e.target.parentNode.querySelectorAll('input')) {
      const k = el.dataset.tune
      tune[k] = defaults[k]
      if (el.type === 'checkbox') el.checked = tune[k]
      else el.previousElementSibling.textContent = el.value = tune[k]
    }
    refresh()
  })
}
