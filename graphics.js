import * as T from 'three'
import { prefs } from './platform.js'
export const profiles = ['Mobile', 'Laptop', 'Balanced', 'High', 'Cinematic']
export const names = ['Thấp', 'Trung bình', 'Cao', 'Siêu cao', 'Điện ảnh']
export const settings = { level: 2, budget: 1 }
export function initGPU(profile) {
  settings.level = profiles.indexOf(profile)
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { powerPreference: 'high-performance', alpha: false })
  const warn = (text) => {
    const dialog = document.createElement('dialog')
    dialog.style.cssText = 'background:#09282b;color:white;padding:2rem'
    dialog.textContent = text
    const button = document.createElement('button')
    button.textContent = 'Tải lại ở mức Thấp'
    button.onclick = () => {
      const url = new URL(location.href)
      url.searchParams.set('quality', 'Mobile')
      location.replace(url)
    }
    dialog.append(button)
    ;(document.querySelector('#launch:not([hidden])') || document.body).append(dialog)
    dialog.showModal()
  }
  let renderer
  try {
    if (!context) throw Error('WebGL 2 unavailable')
    renderer = new T.WebGLRenderer({ canvas, context, powerPreference: 'high-performance' })
  } catch (e) {
    warn('Không thể khởi động WebGL 2. Kiểm tra tăng tốc đồ họa trong trình duyệt. ')
    throw e
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    window.dispatchEvent(new Event('blur'))
    warn('Mất kết nối GPU. Dùng bản lưu gần nhất để tiếp tục. ')
  })
  const gl = context
  settings.limit = Math.min(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE), gl.getParameter(gl.MAX_TEXTURE_SIZE))
  settings.adapter = '—'
  settings.suggested = settings.limit < 4096 ? 0 : 1
  navigator.gpu
    ?.requestAdapter({ powerPreference: 'high-performance' })
    .then((a) => {
      settings.adapter = a ? 'Có · ' + a.limits.maxTextureDimension2D : 'Không'
    })
    .catch(() => {})
  return renderer
}
export function diagnostics(renderer, profile, wet, rain, pool, refresh) {
  const panel = document.createElement('pre')
  panel.hidden = true
  panel.style.cssText =
    'position:fixed;top:45px;left:8px;pointer-events:none;background:#00191ee8;padding:10px;color:#aeffdf;z-index:2000;font-size:12px'
  document.body.append(panel)
  addEventListener('keydown', (e) => {
    if (e.repeat || e.target.closest?.('input,select,textarea')) return
    if (e.code === 'F9') {
      e.preventDefault()
      panel.hidden = !panel.hidden
      refresh()
    }
    if (!panel.hidden && /^Digit[1-4]$/.test(e.code)) {
      const key = ['ao', 'reflection', 'bloom', 'haze'][Number(e.code.slice(-1)) - 1]
      prefs[key] = !prefs[key]
      refresh()
    }
  })
  let then = performance.now(),
    count = 0
  return (start) => {
    if (panel.hidden) {
      then = performance.now()
      count = 0
      return
    }
    const now = performance.now(),
      elapsed = now - then
    count++
    if (elapsed < 500) return
    const { render: r, memory: m } = renderer.info
    panel.textContent = [
      'Bóng ' +
        settings.shadow +
        ' · WebGL 2 · ' +
        profile +
        ' · ' +
        renderer.domElement.width +
        '×' +
        renderer.domElement.height,
      'Giới hạn ' + settings.limit + ' · WebGPU ' + settings.adapter,
      ((count * 1000) / elapsed).toFixed(1) +
        ' FPS · CPU gửi lệnh ' +
        (now - start).toFixed(1) +
        ' ms · GPU —',
      r.calls + ' lệnh · ' + r.triangles + ' tam giác · ' + m.textures + ' texture',
      'Mưa ' + rain.value.toFixed(2) + ' · ướt ' + wet.value.toFixed(2) + ' · vũng ' + pool.value.toFixed(2),
      ['ao', 'reflection', 'bloom', 'haze']
        .map((k, i) => i + 1 + ' ' + k + ' ' + (prefs[k] ? '✓' : '–'))
        .join('  '),
    ].join('\n')
    count = 0
    then = now
  }
}
