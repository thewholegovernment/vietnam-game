import { unpack } from './inventory.mjs'
import './courier.css'
import { load, save } from './save.mjs'
import { pay, balance as B, advance, sleep, restore, weather } from './day.mjs'
import { locations, customers, offer, accept, deliver, distance, streets, open } from './missions.mjs'
import { pump, home, neighbors } from './neighborhood.js'
import { translate } from './language.mjs'
import { specs } from './garage.mjs'
import { rental } from './rental.js'
export function courier({ ride, camera, renderer, scene, mode, restaurants, keys, dev, refresh }) {
  const s = load(ride),
    room = rental(renderer, camera, mode),
    people = neighbors(scene),
    shops = locations(restaurants)
  const player = s.player || { x: 0, z: -1.72, yaw: 2.79 }
  const root = document.createElement('div')
  root.id = 'shift'
  document.body.classList.add('play')
  if (dev) document.body.classList.add('dev')
  document.querySelector('summary').textContent = dev ? 'Time & Graphics' : 'Graphics'
  root.innerHTML =
    '<div id="wallet"></div><div id="target"></div><div id="controls"></div><div class="actions"><button id="use"></button><button id="phone"></button></div><dialog></dialog>'
  document.body.append(root)
  const $ = (q) => document.querySelector(q),
    dialog = $('dialog'),
    hour = $('#hour'),
    sky = $('#weather'),
    d = ride.drive
  let lastMinute = -1,
    elapsed = 0,
    notice = '',
    until = 0,
    context,
    page
  const t = (k) => translate(s.vi, k),
    money = (n) => n.toLocaleString('vi-VN') + ' ₫',
    pos = () => (s.inside ? home : ride.mounted ? d : player)
  const clock = () =>
    [Math.floor(s.time / 60) % 24, Math.floor(s.time % 60)].map((n) => String(n).padStart(2, '0')).join(':')
  const btn = (k, text = t(k)) => '<button data-do="' + k + '">' + text + '</button>'
  const line = (k, v) => '<p>' + t(k) + ' · <strong>' + v + '</strong></p>'
  function place(x, z, yaw = 0) {
    Object.assign(player, { x, z, yaw })
    camera.position.set(x, 1.5, z)
    camera.rotation.set(-0.305, yaw, 0)
    refresh()
  }
  place(player.x, player.z, player.yaw)
  d.real = s.real
  if (s.mounted != null && !s.inside) {
    const b = ride.garage.find((o) => o.id === s.mounted)
    if (b) {
      place(b.x, b.z)
      ride.toggle()
    }
  }
  function persist() {
    if (!save(s, ride, player)) notify(t('error'))
  }
  function notify(msg) {
    notice = msg
    until = performance.now() + 3500
  }
  addEventListener('pagehide', persist)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) persist()
  })
  function time() {
    const n = Math.floor(s.time) % 1440
    if (dev) {
      s.time = +hour.value
      return
    }
    if (n === lastMinute) return
    lastMinute = n
    hour.value = n
    hour.dispatchEvent(new Event('input'))
    if (sky.value !== weather(s)) {
      sky.value = weather(s)
      sky.dispatchEvent(new Event('change'))
    }
  }
  function target() {
    return s.job && (s.job.picked ? customers[s.job.c] : shops[s.job.p])
  }
  function direction(j) {
    const a = Math.atan2(j.x - pos().x, j.z - pos().z) - (ride.mounted ? d.yaw : player.yaw + Math.PI)
    return ['↑', '↖', '←', '↙', '↓', '↘', '→', '↗'][(Math.round((a * 4) / Math.PI) + 16) % 8]
  }
  function find() {
    if (s.inside) return { name: t('home') }
    if (ride.mounted) return null
    if (target() && distance(player, target()) < 2.4) return target()
    if (distance(player, home) < 1.65) return home
    if (distance(player, pump) < 2.7) return pump
    return (
      shops.find((o) => distance(o, player) < 2.3) ||
      (distance(customers[0], player) < 1.55 ? customers[0] : null)
    )
  }
  function map(o) {
    const angle = ride.mounted ? d.yaw : player.yaw + Math.PI
    const here = pos()
    const pointer =
      '<path d="M-1.4 1 L0 4.8 1.4 1Z" fill="#0077c0" transform="translate(' +
      here.x +
      ' ' +
      here.z +
      ') rotate(' +
      (-angle * 180) / Math.PI +
      ')"/>'
    const pt = (p, col, r = 1.7) =>
      '<circle cx="' +
      p.x +
      '" cy="' +
      p.z +
      '" r="' +
      r +
      '" fill="' +
      col +
      '" stroke="white" stroke-width=".4"/>'
    return (
      '<svg viewBox="-40 -50 85 85">' +
      streets
        .map((a) => '<polyline fill="none" stroke="white" stroke-width="2.5" points="' + a.join(' ') + '"/>')
        .join('') +
      pt(home, '#654a30') +
      pt(pump, '#7955ab') +
      ride.garage
        .map((b) =>
          b === ride.current && ride.mounted
            ? ''
            : pt(b, b.id === 2 ? '#121912' : '#77857c', b.id === 2 ? 1.35 : 0.75),
        )
        .join('') +
      (o ? pt(shops[o.p], '#cf611b') + pt(customers[o.c], '#ab255b') : '') +
      pointer +
      pt(pos(), '#0077c0', 1.4) +
      '</svg><small>🔵 ' +
      t('you') +
      '　🟤 ' +
      t('home') +
      '　🟣 ' +
      t('fuelStop') +
      '　⚫ Dream</small>'
    )
  }
  function order(o) {
    if (!o) return '<p>' + t('empty') + '</p>'
    return (
      '<p>🟠 ' +
      shops[o.p].name +
      '　→　🔴 ' +
      customers[o.c].name +
      '</p><strong>' +
      o.d +
      ' m　 ·　' +
      money(o.price) +
      '</strong><br>' +
      (s.job
        ? line(o.picked ? 'handoff' : 'pickup', target().name) + btn('cancel')
        : btn('accept') + btn('decline'))
    )
  }
  function fuelBike() {
    return ride.garage
      .filter((b) => distance(b, pump) < 3.6)
      .sort((a, b) => distance(player, a) - distance(player, b))[0]
  }
  function rent() {
    const left = (s.paid + 1) * B.period - s.day - Math.floor((s.time - B.start) / 1440)
    return (
      line('rent', money(B.rent) + ' · ' + Math.max(0, left) + ' ' + t('days')) +
      '<progress max="' +
      B.rent +
      '" value="' +
      s.cash +
      '"></progress>' +
      (left <= 0 ? btn('pay') : '')
    )
  }
  function show(which) {
    page = which
    const b = s.book,
      o = s.job || offer(s, shops)
    let html = ''
    if (which === 'phone') {
      html =
        '<h2>Giao Hẻm　' +
        clock() +
        '</h2>' +
        map(o) +
        order(o) +
        line('gross', money(b.gross) + ' / ' + money(B.target)) +
        '<hr>' +
        t('bag') +
        '<p>' +
        t('help') +
        '</p><small>' +
        t('guide') +
        '</small><br>' +
        btn('lang', s.vi ? 'English' : 'Tiếng Việt') +
        btn('real', t(s.real ? 'real' : 'easy')) +
        btn('rest', t('bike') + ' · ' + t('rest')).repeat(+(!ride.mounted && !s.inside && !!ride.nearby())) +
        rent()
    } else if (which === 'summary') {
      html =
        '<h2>' +
        t('summary') +
        ' · ' +
        s.day +
        '</h2>' +
        line('done', b.done.length) +
        ['gross', 'food', 'fuel', 'other'].map((k) => line(k, money(b[k]))).join('') +
        line('net', money(b.gross - b.food - b.fuel - b.other)) +
        line('cash', money(s.cash)) +
        rent() +
        (s.job ? line('cancel', t('warn')) : '') +
        btn('next')
    } else {
      const c = context
      html = '<h2>' + c.name + '</h2>'
      if (s.inside)
        html +=
          btn('leave') +
          btn('light', t('light') + (s.light ? ' ●' : ' ○')) +
          btn('drink') +
          btn('rest') +
          btn('sleep') +
          '<p>' +
          t('help') +
          '</p>'
      else if (c === home) html += btn('enter')
      else {
        html += line(
          c.person,
          c === pump
            ? t('repair')
            : c === target()
              ? t(s.job.picked ? 'thanks' : s.time < s.job.ready ? 'wait' : 'ready')
              : t(c.type === 'coffee' ? 'ice' : c.type === 'bread' ? 'fresh' : c.type ? 'hello' : 'neighbor'),
        )
        if (c === target())
          html +=
            s.time < s.job.ready
              ? line('wait', Math.ceil(s.job.ready - s.time) + ' min')
              : btn(s.job.picked ? 'handoff' : 'pickup')
        if (c.type)
          html += open(c, s)
            ? '<hr>' +
              [c.type, 'water'].map((k) => btn(k, t(k) + ' · ' + money(B[k]))).join('') +
              (c.type === 'coffee' ? btn('rest') : '')
            : line('closed', c.open / 60 + '–' + c.close / 60)
        if (c === pump) {
          const bike = fuelBike()
          html += line('fuel', money(B.petrol) + '/L')
          if (bike)
            html +=
              line(bike.name, bike.fuel.toFixed(2) + ' L') +
              '<input id="amount" type="number" min="1" value="' +
              B.small +
              '"> ₫ ' +
              btn('fuel') +
              btn(
                'fill',
                t('fill') + ' · ' + money(Math.ceil((specs[bike.name].tank - bike.fuel) * B.petrol)),
              )
        }
        if (c === customers[0] && s.day === 1 && !s.clue) html += btn('clue', t('talk'))
      }
    }
    dialog.innerHTML = btn('close', '×') + html
    if (!dialog.open) {
      document.exitPointerLock?.()
      ride.silence()
      for (const k in keys) delete keys[k]
      refresh()
      dialog.showModal()
    }
    dialog.scrollTop = 0
  }
  function act(k) {
    if (['start', 'clutch', 'up', 'down', 'lights', 'left', 'right'].includes(k)) {
      ride.control(k)
      return
    }
    if (k === 'turn') {
      if (Math.abs(d.speed) < 0.16 && d.lane.fits(d.x, d.z, d.yaw + Math.PI)) {
        d.yaw += Math.PI
        ride.look(0, 0)
        refresh()
      }
      return
    }
    if (k === 'phone') return show(k)
    if (k === 'use') {
      context = find()
      if (context) show(k)
      return
    }
    if (k === 'sleep') return show('summary')
    if (k === 'lang') {
      s.vi = !s.vi
      localize()
    }
    if (k === 'real') {
      d.real = s.real = !s.real
      d.clutch = false
      if (!d.real) d.gear = Math.min(4, d.gear)
    }
    if (k === 'accept') accept(s, offer(s, shops))
    if (k === 'decline') s.serial = offer(s, shops).serial + 1
    if (k === 'cancel') {
      s.job = null
      unpack(s)
    }
    if (k === 'next') {
      sleep(s)
      place(0, -1.72, 2.79)
    }
    if (k === 'enter') {
      s.inside = true
      place(0, -1.36, Math.PI)
    }
    if (k === 'leave') {
      s.inside = false
      place(0.2, 7.54, Math.PI / 2)
      ride.tick(0, 0, 0)
    }
    if (k === 'light') s.light = !s.light
    if (k === 'drink') restore(s, 0, 100)
    if (k === 'rest') {
      advance(s, 30)
      restore(s, 0, 0, s.inside ? 40 : page === 'phone' ? 12 : 26)
    }
    if (k === 'clue') {
      s.clue = true
      dialog.innerHTML = btn('close', '×') + line('Minh', t('mystery'))
      persist()
      return
    }
    if (k === 'pickup' || k === 'handoff') {
      const price = s.job.price
      const result = deliver(s, shops, player)
      if (result) notify(result === 'paid' ? t('paid') + ' +' + money(price) : t('bag') + ' ✓')
    }
    if (['water', 'meal', 'bread', 'coffee'].includes(k)) {
      if (pay(s, 'food', B[k]))
        restore(s, ...{ meal: [68, 8, 6], bread: [36, 0, 0], coffee: [0, 18, 19], water: [0, 50, 0] }[k])
      else notify(t('low'))
    }
    if (k === 'pay' && !pay(s, 'other', B.rent)) notify(t('low'))
    else if (k === 'pay') s.paid++
    if (k === 'fill' || k === 'fuel') {
      const b = fuelBike(),
        amount = k === 'fill' ? Infinity : Math.floor(+$('#amount').value)
      const litres = Math.min(specs[b.name].tank - b.fuel, amount / B.petrol)
      if (litres > 0 && pay(s, 'fuel', Math.min(amount, Math.ceil(litres * B.petrol)))) b.fuel += litres
      else notify(t('low'))
    }
    persist()
    time()
    refresh()
    if (['lang', 'real', 'decline', 'cancel', 'accept'].includes(k)) show('phone')
    else dialog.close()
  }
  root.addEventListener('click', (e) => {
    const k = e.target.dataset.do || e.target.id
    if (e.target.tagName === 'BUTTON') act(k)
  })
  addEventListener('keydown', (e) => {
    if (e.repeat || dialog.open) return
    const k = {
      KeyF: 'use',
      KeyP: 'phone',
      KeyI: 'start',
      KeyC: 'clutch',
      KeyQ: 'down',
      KeyX: 'up',
      KeyL: 'lights',
      KeyZ: 'left',
      KeyV: 'right',
      KeyT: 'turn',
    }[e.code]
    if (k && (ride.mounted || k === 'use' || k === 'phone')) act(k)
  })
  function html(q, v) {
    const el = $(q)
    if (el._value !== v) {
      el.innerHTML = v
      el._value = v
    }
  }
  function tick(dt, walking) {
    const hot = sky.value === 'clear' && !s.inside && s.time % 1440 > 600 && s.time % 1440 < 960
    advance(s, dev ? 0 : dt * B.minutesPerSecond, walking, hot)
    time()
    d.energy = 0.55 + 0.45 * Math.min(1, s.needs[2] / 30)
    d.vi = s.vi
    elapsed += dt
    if (elapsed > 4) {
      elapsed = 0
      persist()
    }
    const c = find(),
      j = target()
    $('#use').hidden = !c
    if (c) html('#use', 'F · ' + c.name)
    html('#phone', 'P · ' + t('phone'))
    html(
      '#wallet',
      t('day') +
        ' ' +
        s.day +
        '　' +
        clock() +
        '　' +
        money(s.cash) +
        '<br>' +
        s.needs
          .map(
            (v, i) =>
              ['🍚', '💧', '⚡'][i] +
              '<meter min="0" max="100" low="20" optimum="95" value="' +
              Math.round(v) +
              '"></meter>',
          )
          .join(''),
    )
    const msg =
      performance.now() < until
        ? notice
        : j
          ? direction(j) +
            ' ' +
            (s.job.picked ? t('handoff') : t('pickup')) +
            ' · ' +
            j.name +
            ' · ' +
            Math.ceil(distance(pos(), j)) +
            ' m' +
            (s.time < s.job.ready ? ' · ' + t('wait') + ' ' + Math.ceil(s.job.ready - s.time) + 'm' : '')
          : ''
    $('#target').hidden = !msg
    html('#target', msg)
    let controls = ''
    if (ride.mounted) {
      const b = ride.current,
        m = d.spec
      controls =
        btn('start', !d.key ? t('key') : d.engine ? t('stop') : t('start')) +
        btn('lights', d.lights ? '☀' : '☾') +
        btn('left', d.signal === 1 ? '◀' : '◁') +
        btn('right', d.signal === -1 ? '▶' : '▷') +
        btn('turn', '↶')
      if (s.real && m.type !== 'auto')
        controls +=
          btn('down', '−') +
          btn('up', '+') +
          (m.type === 'manual' ? btn('clutch', t('clutch') + (d.clutch ? ' ●' : '')) : '')
      html(
        '#fuelInfo',
        ' · ' +
          m.name +
          ' ' +
          b.fuel.toFixed(2) +
          '/' +
          m.tank +
          ' L ' +
          (!d.engine ? t(b.fuel ? 'push' : 'lowFuel') : ''),
      )
    }
    html('#controls', controls)
  }
  $('#dash').insertAdjacentHTML('beforeend', '<span id="fuelInfo"></span>')
  function localize() {
    $('#dash small').textContent = t('keys')
    $('#wallet').title = t('needs')
    for (const key of ['gas', 'brake', 'back', 'horn'])
      document.querySelector('[data-key=' + key + ']').textContent = t(key)
  }
  localize()
  time()
  tick(0, false)
  return {
    state: s,
    player,
    tick,
    shops,
    persist,
    act,
    get paused() {
      return dialog.open
    },
    fits: room.fits,
    render() {
      if (s.inside) {
        room.render(s)
        return true
      }
      people(camera.position, s)
      return false
    },
  }
}
