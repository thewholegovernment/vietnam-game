import { names, profiles, settings as gpuSettings } from './graphics.js'
import { prefs, defaults, configure, volume, fullscreen, desktop, quit, cue, border } from './platform.js'
import { session, openWorlds, all, makeWorld, store, remove, imported, compatible, valid } from './worlds.mjs'
import { save } from './save.mjs'
import './launcher.css'
const $ = (s) => document.querySelector(s)
const root = $('#launch')
const direct = import.meta.env.DEV && import.meta.env.VITE_H47_DIRECT === 'true'
const t = (v, e) => (prefs.vi ? v : e)
const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const button = (k, label, disabled = false) =>
  `<button type="button" data-op="${k}" ${disabled ? 'disabled' : ''}>${label}</button>`
let page = 'loading',
  rows = [],
  api,
  draft,
  tab = 0,
  bind,
  storageError = false,
  busy = false,
  held = false
const error = () =>
  t(
    'Không thể đọc hoặc lưu dữ liệu. Kiểm tra phiên bản, dung lượng và quyền lưu trữ.',
    'Cannot read or save. Check version, storage space and permissions.',
  )
function notice(msg) {
  $('#launch-note').textContent = msg
}
const back = () => button('back', t('← Quay lại', '← Back'))
const full = () =>
  button(
    'full',
    desktop
      ? t('Bật/tắt toàn màn hình', 'Toggle fullscreen')
      : document.fullscreenElement
        ? t('↙ Thu nhỏ', '↙ Windowed')
        : t('⛶  Toàn màn hình', '⛶  Fullscreen'),
  )
function layout(title, html) {
  root.hidden = false
  root.className = session.active ? 'overlay' : ''
  root.innerHTML = `<section><small>◆　GÒ VẤP　 /　 TP. HỒ CHÍ MINH</small>${title ? '<h2>' + title + '</h2>' : '<h1>HẺM <strong>47</strong></h1><p>' + t('Mỗi con hẻm, một câu chuyện.', 'Every alley has a story.') + '</p>'}${html}<output role="status" id="launch-note"></output></section>`
  root.querySelector('input[type=text],button:not(:disabled)')?.focus({ preventScroll: true })
}
function home() {
  page = 'menu'
  layout(
    '',
    `<nav>${button('new', t('Bắt đầu trò chơi', 'Start Game'), storageError)}${button('load', t('Tải trò chơi', 'Load Game'), !rows.some(compatible))}${button('settings', t('Cài đặt', 'Settings'))}${button('quit', t('Thoát', 'Quit'))}</nav><footer>${full()}${button('import', t('Nhập bản lưu', 'Import save'))}</footer>`,
  )
  if (storageError || session.legacyError || rows.some((w) => !compatible(w))) notice(error())
  if (rows.some((w) => !compatible(w)))
    root
      .querySelector('section')
      .insertAdjacentHTML('beforeend', button('load', t('Kiểm tra bản lỗi', 'Inspect damaged saves')))
}
function pause() {
  if (page !== 'play' || document.querySelector('dialog[open]')) return
  page = 'paused'
  api.clear()
  volume(true)
  document.exitPointerLock?.()
  paused()
}
function paused() {
  page = 'paused'
  layout(
    t('Tạm dừng', 'Paused'),
    `<p>${esc(session.world.name)} · ${info(api.game.state)}</p><nav>${button('resume', t('Tiếp tục', 'Continue'))}${button('save', t('Lưu trò chơi', 'Save Game'))}${button('settings', t('Cài đặt', 'Settings'))}${button('leave', t('Thoát về menu chính', 'Quit to Main Menu'))}</nav>`,
  )
}
function resume(lock = true) {
  page = 'play'
  root.hidden = true
  api.clear()
  volume(false)
  api.canvas.focus()
  if (lock && prefs.capture && matchMedia('(pointer:fine)').matches)
    api.canvas.requestPointerLock?.()?.catch(() => {})
}
function info(s) {
  const m = Math.floor(s.time) % 1440
  return (
    t('Ngày ', 'Day ') +
    s.day +
    ' · ' +
    Math.floor(m / 60) +
    ':' +
    String(m % 60).padStart(2, '0') +
    ' · ' +
    esc(s.vehicle?.modelId || 'Dream')
  )
}
async function library() {
  rows = await all()
  page = 'library'
  layout(
    t('Thế giới đã lưu', 'Saved worlds'),
    rows
      .map((w, i) => {
        const ok = compatible(w)
        return `<article>${ok && /^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(w.photo) ? '<img src="' + w.photo + '" alt="">' : '<b>HẺM 47</b>'}<h3>${esc(w.name)}</h3>${ok ? info(w.state) + ' · ' + (w.state.inside ? '47/24' : 'Gò Vấp') + ' · ' + Math.floor(w.seconds / 60) + ' min<br>' + new Date(w.updated).toLocaleString() : error()}<footer>${button('go:' + i, t('Chơi', 'Play'), !ok)}${button('rename:' + i, t('Đổi tên', 'Rename'), !ok)}${button('export:' + i, t('Xuất', 'Export'), !ok)}${valid(w.backup) ? button('recover:' + i, t('Khôi phục', 'Restore')) : ''}${button('delete:' + i, t('Xóa', 'Delete'))}</footer></article>`
      })
      .join('') +
      button('import', t('Nhập bản lưu', 'Import save')) +
      back(),
  )
}
function start(w) {
  volume(true)
  layout(t('Đang tải…', 'Loading…'), '<progress></progress>')
  sessionStorage.setItem('hem47.next', w.id)
  page = 'loading'
  session.active = false
  location.reload()
}
async function manual() {
  if (api.ride.transitioning || api.game.seated) throw Error('transition')
  notice(t('Đang lưu…', 'Saving…'))
  await new Promise((r) => requestAnimationFrame(r))
  let image = null
  try {
    api.render()
    const c = document.createElement('canvas')
    c.width = 224
    c.height = 126
    c.getContext('2d').drawImage(api.canvas, 0, 0, 224, 126)
    image = c.toDataURL('image/jpeg', 0.66)
  } catch {}
  api.game.persist.before?.()
  if (!save(api.game.state, api.ride, api.game.player, image)) throw Error()
  await session.writing
  notice(t('Đã lưu trò chơi.', 'Game saved successfully.'))
}
function settings() {
  page = 'settings'
  const tabs = [
    t('Âm thanh', 'Audio'),
    t('Đồ họa', 'Video'),
    t('Điều khiển', 'Controls'),
    t('Ngôn ngữ', 'Language'),
  ]
  const field = (k, label, options) =>
    `<label>${label} ${options ? '<select data-field="' + k + '">' + options.map((o) => '<option value="' + o + '" ' + (draft[k] === o ? 'selected' : '') + '>' + (k === 'quality' && prefs.vi ? names[profiles.indexOf(o)] : o === 'Auto' && prefs.vi ? 'Tự động' : o) + '</option>').join('') + '</select>' : typeof draft[k] === 'boolean' ? '<input data-field="' + k + '" type="checkbox" ' + (draft[k] ? 'checked' : '') + '>' : '<input data-field="' + k + '" type="range" ' + (k === 'scale' ? 'min="50" max="100"' : k === 'fov' ? 'min="48" max="90"' : k === 'mouse' ? 'min=".2" max="3" step=".1"' : 'min="0" max="100"') + ' value="' + draft[k] + '">'}</label>`
  const body = [
    field('volume', t('Tổng', 'Master')) +
      field('mute', t('Tắt tiếng', 'Mute all')) +
      field('music', t('Nhạc menu', 'Menu music')) +
      field('vehicle', t('Động cơ', 'Vehicle')) +
      field('street', t('Đường phố', 'Environment')) +
      field('effects', t('Hiệu ứng', 'Effects')),
    field('quality', t('Chất lượng · lần vào sau', 'Quality · next launch'), profiles) +
      field('adaptive', t('Độ phân giải tự động', 'Adaptive resolution')) +
      field('ao', t('Bóng tiếp xúc', 'Contact shadows')) +
      field('reflection', t('Phản chiếu mặt đường', 'Road reflections')) +
      field('puddles', t('Vũng nước', 'Puddles')) +
      field('haze', t('Sương mưa', 'Rain mist')) +
      field('spray', t('Nước bắn từ bánh xe', 'Tyre spray')) +
      field('edges', t('Làm mịn cạnh bổ sung', 'Edge filter')) +
      field('bloom', t('Quầng sáng', 'Bloom')) +
      field('density', t('Mật độ mưa (%)', 'Rain density (%)')) +
      field('shadowSize', t('Bản đồ bóng · lần vào sau', 'Shadow map · next launch'), [
        'Auto',
        '1024',
        '2048',
        '3072',
        '4096',
      ]) +
      field('scale', t('Tỉ lệ hiển thị (%)', 'Render scale (%)')) +
      field('fov', t('Góc nhìn khi đi bộ', 'Walking FOV')) +
      field('motion', t('Chuyển động menu', 'Menu motion')) +
      field('fps', '30 FPS') +
      field('auto', t('Tự lưu', 'Autosave')) +
      full() +
      (desktop ? button('border', 'Borderless') : '') +
      '<p>' +
      esc(api?.gpu || 'WebGL 2') +
      ' · ' +
      t('Giới hạn', 'Limit') +
      ' ' +
      (gpuSettings.limit || '—') +
      ' px · WebGPU ' +
      (gpuSettings.adapter || '—') +
      (gpuSettings.median
        ? t(' · Đề xuất ', ' · Suggested ') +
          (prefs.vi ? names : profiles)[gpuSettings.suggested] +
          ' (' +
          gpuSettings.median.toFixed(1) +
          ' ms)'
        : '') +
      '</p>',
    field('mouse', t('Độ nhạy chuột', 'Mouse sensitivity')) +
      field('invert', t('Đảo trục Y', 'Invert Y')) +
      field('capture', t('Khóa chuột', 'Capture mouse')) +
      field('focus', t('Tạm dừng khi mất tiêu điểm', 'Pause on blur')) +
      field('toggle', t('Nhấn để bật/tắt cúi', 'Toggle crouch')) +
      Object.keys(defaults.bindings)
        .map(
          (k, i) =>
            '<label>' +
            t(
              ['Tiến', 'Lùi', 'Trái', 'Phải', 'Tương tác', 'Điện thoại', 'Nhảy', 'Chạy', 'Cúi'][i],
              ['Forward', 'Back', 'Left', 'Right', 'Interact', 'Phone', 'Jump', 'Sprint', 'Crouch'][i],
            ) +
            button('bind:' + k, esc(draft.bindings[k])) +
            '</label>',
        )
        .join(''),
    field('vi', 'Tiếng Việt / English (✓ VI)'),
  ]
  layout(
    t('Cài đặt', 'Settings'),
    '<footer>' +
      tabs.map((l, i) => button('tab:' + i, l, i === tab)).join('') +
      '</footer>' +
      body[tab] +
      (session.active
        ? button('advanced', t('Bản đồ và thiết lập nâng cao', 'Map and advanced settings'))
        : '') +
      '<footer>' +
      button('apply', t('Áp dụng', 'Apply')) +
      button('reset', t('Mặc định', 'Defaults')) +
      back() +
      '</footer>',
  )
}
async function changeMode(borderless) {
  if (page === 'play') pause()
  if (page === 'play' || page === 'loading') return
  if (borderless) await border()
  else await fullscreen()
  if (!desktop && !document.fullscreenElement) {
    localStorage.setItem('hem47.fullscreen', '0')
    return
  }
  const panel = document.createElement('dialog')
  panel.className = 'display47'
  panel.innerHTML =
    '<h3>' +
    t('Giữ chế độ này?', 'Keep this display mode?') +
    ' <span>15</span></h3><button>' +
    t('Giữ', 'Keep') +
    '</button><button>' +
    t('Hoàn tác', 'Revert') +
    '</button>'
  root.append(panel)
  panel.showModal()
  const keep = await new Promise((resolve) => {
    const until = Date.now() + 15000
    const timer = setInterval(() => {
      const seconds = Math.ceil((until - Date.now()) / 1000)
      panel.querySelector('span').textContent = seconds
      if (seconds <= 0 || (!desktop && !document.fullscreenElement)) finish(false)
    }, 200)
    function finish(ok) {
      clearInterval(timer)
      resolve(ok)
    }
    panel.firstElementChild.nextElementSibling.onclick = () => finish(true)
    panel.lastElementChild.onclick = panel.oncancel = () => finish(false)
  })
  panel.close()
  panel.remove()
  if (desktop) await window.hem47.confirmMode(keep)
  else {
    if (!keep && document.fullscreenElement) await document.exitFullscreen()
    localStorage.setItem('hem47.fullscreen', keep ? '1' : '0')
  }
}
async function operate(op) {
  const [k, n] = op.split(':'),
    w = rows[n]
  switch (k) {
    case 'full':
      try {
        await changeMode(false)
      } catch {
        notice(t('Không thể bật toàn màn hình.', 'Fullscreen unavailable.'))
      }
      break
    case 'border':
      await changeMode(true)
      break
    case 'new':
      page = 'new'
      layout(
        t('Thế giới mới', 'New world'),
        '<form><input type="text" maxlength="48" required placeholder="' +
          t('Tên thế giới', 'World name') +
          '"><button>' +
          t('Tạo thế giới', 'Create world') +
          '</button></form>' +
          back(),
      )
      break
    case 'create': {
      const name = $('#launch input').value.trim()
      if (!name) {
        notice(t('Nhập tên thế giới.', 'Enter a world name.'))
        break
      }
      const world = makeWorld(name)
      await store(world)
      start(world)
      break
    }
    case 'go':
      start(w)
      break
    case 'load':
      await library()
      break
    case 'recover':
      if (confirm(t('Khôi phục bản trước?', 'Restore previous save?'))) {
        await store({ ...w, state: w.backup, backup: compatible(w) ? w.state : null })
        await library()
      }
      break
    case 'rename': {
      page = 'rename'
      layout(
        t('Tên mới', 'New name'),
        '<form data-index="' +
          n +
          '"><input type="text" required maxlength="48" value="' +
          esc(w.name) +
          '"><button>' +
          t('Đổi tên', 'Rename') +
          '</button></form>' +
          button('load', t('Hủy', 'Cancel')),
      )
      break
    }
    case 'renamed': {
      const name = $('#launch input').value.trim()
      if (name) {
        await store({ ...w, name: name.slice(0, 48) })
        await library()
      }
      break
    }
    case 'delete':
      if (confirm(t('Xóa vĩnh viễn ', 'Permanently delete ') + w.name + '?')) {
        await remove(w)
        await library()
      }
      break
    case 'export': {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob([JSON.stringify(w)], { type: 'application/json' }))
      a.download = 'Hem47-' + w.id + '.json'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 30000)
      break
    }
    case 'import': {
      const f = document.createElement('input')
      f.type = 'file'
      f.accept = '.json'
      f.onchange = async () => {
        try {
          if (f.files[0].size > 4000000) throw Error()
          await store(imported(await f.files[0].text()))
          await library()
        } catch {
          notice(error())
        }
      }
      f.click()
      break
    }
    case 'advanced':
      if (JSON.stringify(draft) !== JSON.stringify(prefs) && !confirm(t('Bỏ thay đổi?', 'Discard changes?')))
        return
      resume(false)
      api.game.advanced()
      break
    case 'settings':
      draft = structuredClone(prefs)
      settings()
      break
    case 'tab':
      tab = +n
      settings()
      break
    case 'bind':
      bind = n
      notice(t('Nhấn phím mới · Esc hủy', 'Press a key · Esc cancels'))
      break
    case 'reset':
      draft = structuredClone(defaults)
      settings()
      break
    case 'apply':
      configure(draft)
      document.documentElement.lang = prefs.vi ? 'vi' : 'en'
      api?.apply()
      session.active ? paused() : home()
      break
    case 'resume':
      resume()
      break
    case 'save':
      await manual()
      break
    case 'leave':
      page = 'leave'
      layout(
        t('Về menu chính?', 'Return to menu?'),
        button('commit', t('Lưu và thoát', 'Save & Quit')) +
          button('discard', t('Thoát không lưu', 'Quit Without Saving')) +
          button('back', t('Hủy', 'Cancel')),
      )
      break
    case 'commit':
      await manual()
      session.active = false
      location.reload()
      break
    case 'discard':
      session.active = false
      location.reload()
      break
    case 'quit':
      page = 'quit'
      layout(t('Thoát HẺM 47?', 'Quit HẺM 47?'), button('confirm', t('Thoát', 'Quit')) + back())
      break
    case 'confirm':
      notice(t('Bạn có thể đóng thẻ này.', 'You may close this tab.'))
      quit()
      break
    case 'back':
      if (
        page === 'settings' &&
        JSON.stringify(draft) !== JSON.stringify(prefs) &&
        !confirm(t('Bỏ thay đổi?', 'Discard changes?'))
      )
        return
      session.active ? paused() : home()
  }
}
function kForSound(op) {
  return !op.startsWith('go:') && op !== 'create'
}
async function run(op) {
  if (busy) return
  if (!session.active && kForSound(op)) {
    try {
      cue()
    } catch {}
  }
  busy = true
  bind = null
  try {
    await operate(op)
  } catch (e) {
    notice(
      e.message === 'transition' ? t('Hãy chờ động tác kết thúc.', 'Finish this action first.') : error(),
    )
  } finally {
    busy = false
  }
}
function capture(e) {
  if (direct) return
  if (root.querySelector('.display47')) {
    e.stopImmediatePropagation()
    return
  }
  if (e.code === 'F11' && !e.repeat && !bind) {
    e.preventDefault()
    e.stopImmediatePropagation()
    run('full')
    return
  }
  if (page !== 'play') {
    e.stopImmediatePropagation()
    if (bind) {
      e.preventDefault()
      if (
        e.altKey ||
        e.metaKey ||
        (e.shiftKey && e.code !== 'ShiftLeft') ||
        (e.ctrlKey && e.code !== 'ControlLeft') ||
        (e.code === 'ControlLeft' && bind !== 'ControlLeft')
      ) {
        notice(t('Chỉ gán một phím.', 'Use one key.'))
        return
      }
      if (e.code === 'Escape') {
        bind = null
        settings()
        return
      }
      if (
        (e.code === 'KeyC' && bind !== 'ControlLeft') ||
        !/^(Key[A-Z]|Digit[0-9]|ShiftLeft|Space|ControlLeft)$/.test(e.code) ||
        Object.entries(draft.bindings).some(([k, v]) => k !== bind && v === e.code) ||
        ['KeyF', 'KeyI', 'KeyQ', 'KeyX', 'KeyL', 'KeyZ', 'KeyV', 'KeyT', 'KeyB', 'KeyH', 'KeyR'].includes(
          e.code,
        )
      ) {
        notice(t('Phím đã dùng hoặc không hỗ trợ.', 'Key already used or unavailable.'))
        return
      }
      draft.bindings[bind] = e.code
      bind = null
      settings()
      return
    }
    if (e.code === 'Escape' && !e.repeat && !['loading', 'menu'].includes(page)) {
      e.preventDefault()
      run(page === 'paused' ? 'resume' : 'back')
    }
    if (['ArrowUp', 'ArrowDown'].includes(e.code) && e.target.tagName !== 'SELECT') {
      const buttons = [...root.querySelectorAll('button:not(:disabled)')]
      if (buttons.length) {
        e.preventDefault()
        buttons[
          (buttons.indexOf(document.activeElement) + (e.code === 'ArrowUp' ? -1 : 1) + buttons.length) %
            buttons.length
        ].focus()
      }
    }
    return
  }
  if (e.target.closest?.('input,textarea,select,[contenteditable],details')) {
    if (e.code !== 'Escape') e.stopImmediatePropagation()
    return
  }
  if (api.game.paused || api.game.seated) return
  if (e.code === 'Escape' && !api.game.paused && !api.game.state.activity) {
    e.preventDefault()
    e.stopImmediatePropagation()
    if (!e.repeat) pause()
    return
  }
  if (!e.ctrlKey && !e.altKey && !e.metaKey && Object.values(prefs.bindings).includes(e.code))
    e.preventDefault()
  if (e.ctrlKey || e.altKey || e.metaKey) {
    if (
      e.ctrlKey &&
      !e.altKey &&
      !e.metaKey &&
      ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE', 'Space'].includes(e.code)
    )
      e.preventDefault()
    if (e.code !== 'ControlLeft' && (!e.defaultPrevented || prefs.bindings.ControlLeft !== 'ControlLeft'))
      e.stopImmediatePropagation()
  }
}
export function mapped(e) {
  if (direct || ((api?.game.paused || api?.game.seated) && e.type !== 'keyup')) return e.code
  if (api?.ride.mounted && e.code === 'KeyC') return 'KeyC'
  const key = Object.keys(prefs.bindings).find((k) => prefs.bindings[k] === e.code)
  if (key === 'ControlLeft' && api?.ride.mounted) return ''
  return key ?? (Object.hasOwn(prefs.bindings, e.code) ? '' : e.code)
}
export const launcher = {
  menu: {
    root,
    back() {
      if (bind) {
        bind = null
        settings()
        return
      }
      if (!['loading', 'menu'].includes(page)) run(page === 'paused' ? 'resume' : 'back')
    },
  },
  get blocked() {
    return !direct && page !== 'play'
  },
  get preview() {
    return !direct && !session.world
  },
  pause,
  async boot() {
    if (direct) {
      root.remove()
      document.body.classList.remove('boot47')
      return
    }
    session.enabled = true
    try {
      await openWorlds()
      rows = await all()
      const next = sessionStorage.getItem('hem47.next')
      sessionStorage.removeItem('hem47.next')
      if (next) {
        session.world = rows.find((w) => w.id === next && compatible(w))
        if (!session.world) throw Error()
        session.seconds = session.world.seconds
      }
    } catch {
      storageError = true
    }
    document.documentElement.lang = prefs.vi ? 'vi' : 'en'
    document.addEventListener('focusin', (e) => {
      if (page === 'play' && e.target.closest?.('input,textarea,select,details,[contenteditable]'))
        api.clear()
    })
    root.onclick = (e) => {
      const b = e.target.closest('[data-op]')
      if (b) run(b.dataset.op)
    }
    root.onsubmit = (e) => {
      e.preventDefault()
      run(page === 'rename' ? 'renamed:' + e.target.dataset.index : 'create')
    }
    root.oninput = (e) => {
      const el = e.target,
        k = el.dataset.field
      if (k) draft[k] = el.type === 'checkbox' ? el.checked : el.type === 'range' ? +el.value : el.value
    }
    window.addEventListener('keydown', capture, true)
    document.addEventListener('visibilitychange', () => {
      if (!session.active) volume(document.hidden)
    })
    for (const event of ['pointerdown', 'pointermove', 'pointerup', 'wheel', 'keyup'])
      addEventListener(
        event,
        (e) => {
          if (page !== 'play') e.stopPropagation()
        },
        false,
      )
    addEventListener('blur', () => {
      if (prefs.focus) pause()
    })
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pause()
    })
    document.addEventListener('fullscreenchange', () => {
      dispatchEvent(new Event('resize'))
      const b = root.querySelector('[data-op=full]')
      if (b) b.outerHTML = full()
      if (!document.fullscreenElement) pause()
    })
    document.addEventListener('pointerlockchange', () => {
      if (held && !document.pointerLockElement && !api?.game.paused && !api?.game.seated) pause()
      held = !!document.pointerLockElement
    })
    addEventListener('saveerror', () => {
      pause()
      notice(error())
    })
    if (!session.world) home()
    else layout(t('Đang tải…', 'Loading…'), '<progress></progress><p>' + esc(session.world.name) + '</p>')
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    if (import.meta.env.PROD && !desktop && 'serviceWorker' in navigator)
      navigator.serviceWorker
        .register('./sw.js')
        .then((reg) => {
          reg.update().catch(() => {})
          if (reg.waiting)
            notice(t('Đóng các thẻ HẺM 47 rồi mở lại để cập nhật.', 'Close game tabs and reopen to update.'))
        })
        .catch(() => {})
  },
  ready(link) {
    api = link
    api.canvas.tabIndex = -1
    if (direct) return
    api.apply()
    document.body.classList.remove('boot47')
    if (session.world) {
      session.active = true
      resume(false)
      if (document.hidden) pause()
    }
  },
  tick(dt) {
    if (session.active && page === 'play') session.seconds += dt
  },
}
