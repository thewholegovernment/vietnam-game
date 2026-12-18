import { hem, pathTo, lengthOf } from './network.mjs'
import { interact } from './motion.js'
import { receipt, meters } from './feedback.js'
import { wake, door, centre, indoors, height } from './building.mjs'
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
    room = rental(scene, camera),
    people = neighbors(scene),
    shops = locations(restaurants)
  const player = s.player && !(s.inside && !s.building) ? s.player : { ...wake }
  s.building = 1
  s.inside = s.mounted == null && indoors(player)
  let route
  const touch = matchMedia('(pointer:coarse)').matches
  const bed = { key: 'bed' },
    kitchen = { key: 'kitchen' },
    leaf = { key: 'door' }
  const root = document.createElement('div')
  root.id = 'shift'
  document.body.classList.add('play')
  if (dev) document.body.classList.add('dev')
  document.querySelector('summary').textContent = dev ? 'Time & Graphics' : 'Graphics'
  root.innerHTML =
    '<div id="eyes"></div><div id="receipt" role="status"></div><div id="advice"></div><div id="wallet"></div><div id="target"></div><div id="controls"></div><div class="actions"><button id="use"></button><button id="phone"></button></div><dialog></dialog>'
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
    pos = () => (ride.mounted ? d : player)
  const clock = () =>
    [Math.floor(s.time / 60) % 24, Math.floor(s.time % 60)].map((n) => String(n).padStart(2, '0')).join(':')
  const btn = (k, text = t(k)) => '<button data-do="' + k + '">' + text + '</button>'
  const line = (k, v) => '<p>' + t(k) + ' · <strong>' + v + '</strong></p>'
  function place(x, z, yaw = 0) {
    Object.assign(player, { x, z, yaw })
    camera.position.set(x, 1.5 + height(x, z), z)
    camera.rotation.set(-0.135, yaw, 0)
    refresh()
  }
  place(player.x, player.z, player.yaw)
  d.real = s.real
  if (s.mounted != null && !s.inside) {
    const b = ride.garage.find((o) => o.id === s.mounted)
    if (b) {
      place(b.x, b.z)
      ride.toggle(true)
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
    if (indoors(player) && !ride.mounted) {
      const x = player.x,
        u = centre - player.z
      const facing = Math.cos(player.yaw)
      if (x > door + 0.3 && x < 12.6 && (u > 0.36 || (x > 11.12 && u > 0.05) || (facing > 0.58 && u > -0.38)))
        return kitchen
      if (x > door + 0.35 && facing < -0.58 && x > 10.7) return bed
      if (x > 11.12 || (x > door + 0.3 && u < -0.36)) return bed
      if (Math.abs(x - door) < 1.5 && Math.abs(u) < 1.05 && (!s.doorOpen || Math.abs(x - door) > 0.3))
        return leaf
      return null
    }
    if (ride.mounted) return null
    if (target() && distance(player, target()) < 2.4) return target()

    if (distance(player, pump) < 2.7) return pump
    return (
      shops.find((o) => distance(o, player) < 2.3) ||
      (distance(customers[0], player) < 1.55 ? customers[0] : null)
    )
  }
  function action(c) {
    if (c === leaf) return t(s.doorOpen ? 'shut' : 'door') + ' · 201'
    if (c.key) return t(c.key)
    if (c === pump) return t(fuelBike() ? 'refuel' : 'parkNear')
    if (c === target()) return t(s.job.picked ? 'handoff' : s.time < s.job.ready ? 'wait' : 'pickup')
    if (!c.type) return t('talk') + ' · ' + c.name
    return open(c, s) ? t(c.type) + ' / ' + t('water') : t('closed') + ' · ' + c.name
  }
  function closest(types) {
    return shops
      .filter((o) => types.includes(o.type) && open(o, s))
      .sort((a, b) => distance(pos(), a) - distance(pos(), b))[0]
  }
  function map(o) {
    const angle = ride.mounted ? d.yaw : player.yaw + Math.PI
    const here = pos(),
      dest = route || target() || (o && shops[o.p])
    const wide = here.x > 35 || dest?.x > 35 || (o && customers[o.c].x > 35)
    const line = dest ? pathTo(here, dest) : []
    const trace =
      '<polyline fill="none" stroke="#158a88" stroke-width="' +
      (wide ? 3 : 1.1) +
      '" points="' +
      line.map((p) => p.x + ',' + p.z).join(' ') +
      '"/>'
    const view = wide ? '-41 -131 328 176' : '-40 -50 85 85'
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
      (wide ? r * 2.65 : r) +
      '" fill="' +
      col +
      '" stroke="white" stroke-width=".4"/>'
    return (
      '<svg viewBox="' +
      view +
      '">' +
      streets
        .map((a) => '<polyline fill="none" stroke="white" stroke-width="2.5" points="' + a.join(' ') + '"/>')
        .join('') +
      trace +
      (wide
        ? '<g fill="#315148" font-size="9" font-weight="600"><text x="-28" y="40">Hẻm 47</text><text x="193" y="-120">Hẻm 182</text><text x="88" y="-49">Nguyễn Kiệm</text><path d="M135 -59V-25" stroke="#85948b" stroke-width="5"/></g>'
        : '') +
      shops
        .filter((c) => open(c, s))
        .map((c) => pt(c, '#198466', 1.28))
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
      '<path d="M2 7 L12 7" stroke="#654a30" stroke-width=".6"/><text x="13" y="8" font-size="3.5" fill="#553318">47/24 · 201</text>' +
      (route ? pt(route, '#113837', 2) : '') +
      pointer +
      pt(pos(), '#0077c0', 1.4) +
      '</svg><small>🔵 ' +
      t('you') +
      '　🟤 ' +
      t('home') +
      '　🟣 ' +
      t('fuelStop') +
      '　⚫ Dream　🟢 ' +
      t('shop') +
      '</small><div class="routes">' +
      btn('toHome', '⌂ 201') +
      btn('east', 'Hẻm 182') +
      btn('toFood', t('meal')) +
      btn('toWater', t('water')) +
      btn('toPump', t('fuelStop')) +
      (route ? btn('end', t('stopRoute')) : '') +
      '</div>'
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
        btn('rest', t('bike') + ' · ' + t('rest') + ' · +12 ⚡').repeat(
          +(!ride.mounted && !s.inside && !!ride.nearby()),
        ) +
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
      html = '<h2>' + (c.key ? t('room') : c.name) + '</h2>'
      if (c === bed || c === kitchen) {
        html +=
          c === bed
            ? btn('sleep', t('sleep') + ' · ' + t('energy') + ' 100%') + btn('rest', t('rest') + ' · +40 ⚡')
            : btn('drink', t('drink') + ' · 💧 100%') +
              (s.riceDay === s.day ? '' : btn('rice', t('rice') + ' · +45 🍚') + '<p>' + t('cooked') + '</p>')
        html += btn('light', t('light') + (s.light ? ' ●' : ' ○'))
      } else {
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
              [c.type, 'water']
                .map((k) =>
                  btn(
                    k,
                    t(k) +
                      ' · ' +
                      money(B[k]) +
                      ' · ' +
                      {
                        meal: '+68 🍚 +8 💧 +6 ⚡',
                        bread: '+36 🍚',
                        coffee: '+18 💧 +19 ⚡',
                        water: '+50 💧',
                      }[k],
                  ),
                )
                .join('') +
              (c.type === 'coffee' ? btn('rest', t('rest') + ' · +26 ⚡') : '')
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
    if (ride.transitioning) return
    const before = s.cash
    if (['east', 'toHome', 'toFood', 'toWater', 'toPump', 'end'].includes(k)) {
      route = {
        east: hem,
        toHome: home,
        toFood: closest(['meal', 'bread']),
        toWater: closest(['coffee', 'bread', 'meal']),
        toPump: pump,
      }[k]
      if (!route && k !== 'end') notify(t('closed'))
      dialog.close()
      return
    }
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
      if (context === leaf) {
        s.doorOpen = !s.doorOpen
        interact('door')
        refresh()
        persist()
      } else if (context) show(k)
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
      s.doorOpen = false
      route = null
    }
    if (k === 'rice' && s.riceDay !== s.day) {
      s.riceDay = s.day
      restore(s, 45)
    }
    if (['rice', 'drink', 'rest'].includes(k)) notify(t(k === 'rest' ? 'awake' : k) + ' ✓')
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
      const result = deliver(s, shops, player)
      if (result && result !== 'paid') notify(t('bag') + ' ✓')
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
    if (before !== s.cash || !['coffee', 'water', 'meal', 'bread'].includes(k)) interact(k)
    if (before !== s.cash)
      receipt(
        $('#receipt'),
        s.cash - before,
        t(k === 'handoff' ? 'paid' : k === 'fill' ? 'fuel' : k),
        t('cash') + ' · ' + money(s.cash),
        money,
      )
    if (k === 'accept') route = null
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
      j = route || target()
    $('#use').hidden = !c
    if (c) html('#use', (touch ? '' : 'F · ') + action(c))
    html('#phone', (touch ? '' : 'P · ') + t('phone'))
    html(
      '#wallet',
      t('day') + ' ' + s.day + '　' + clock() + '　' + money(s.cash) + '<br>' + meters(s.needs, t),
    )
    const lowest = s.needs.indexOf(Math.min(...s.needs))
    html('#advice', s.needs[lowest] < 22 ? t(['hungry', 'thirsty', 'tired'][lowest]) : '')
    let msg = ''
    if (s.inside) {
      msg =
        player.x > door
          ? t('room') +
            (c === leaf
              ? ' · ' + (s.doorOpen ? t('out') : touch ? '↕ ' + t('walkHint') : 'WASD')
              : ' · ' + t('approach'))
          : t(route === home ? 'approach' : 'stairs')
      if (route === home && player.x > door) route = null
    } else if (j) {
      const path = pathTo(pos(), j),
        dist = lengthOf(path),
        aim = path.find((p) => distance(pos(), p) > 4) || j
      const label = route
        ? route === home
          ? t('room')
          : route === pump
            ? t('fuelStop')
            : route.name
        : t(s.job.picked ? 'handoff' : 'pickup') + ' · ' + j.name
      msg = direction(aim) + ' ' + label + ' · ' + Math.ceil(dist) + ' m'
      if (ride.mounted && dist < 2.4) msg = t('parkFirst') + ' · ' + label
      else if (route && route !== home && dist < 2 && !ride.mounted) route = null
      else if (!route && s.time < s.job.ready)
        msg += ' · ' + t('wait') + ' ' + Math.ceil(s.job.ready - s.time) + 'm'
    } else if (!s.book.done.length && !ride.mounted) msg = t('jobs')
    if (performance.now() < until) msg = notice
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

    render() {
      room(s)
      people(camera.position, s)
      return false
    },
  }
}
