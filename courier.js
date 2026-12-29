import { launcher, mapped } from './launcher.js'
import { prefs as options47 } from './platform.js'
import { session } from './worlds.mjs'
import { dealershipTarget, sales } from './motor-shop.js'
import { rest, sidewalkBike, hammockPrice } from './rest.mjs'
import { reclining } from './reclining.js'
import { level, trades, switchWork } from './career.mjs'
import { cargo } from './cargo.js'
import { counterTickets, ticket } from './tickets.mjs'
import { instructions, standing } from './courier-trust.mjs'
import { price, bought, welcome, exchange, canChat, conversation, recall, shopId } from './ties.mjs'
import { order as buyServing, portions, duration } from './seated.mjs'
import { dining } from './dining.js'
import { sliders, bindTuning } from './ride-settings.js'
import { icon, radar } from './hud.js'
import { inputs } from './input.js'
import { hem, pathTo, lengthOf, waypoint } from './network.mjs'
import { interact } from './motion.js'
import { receipt, meters, flash, sound } from './feedback.js'
import { wake, door, centre, indoors, height } from './building.mjs'
import { unpack } from './inventory.mjs'
import './courier.css'
import { load, save, snapshot } from './save.mjs'
import { pay, balance as B, advance, sleep, restore, weather } from './day.mjs'
import {
  locations,
  customers,
  atDoor,
  dispatch,
  waitForDispatch,
  accept,
  deliver,
  distance,
  streets,
  open,
} from './missions.mjs'
import { heal } from './health.mjs'
import { pharmacies, pumps, nearestPump } from './services.mjs'
import { home, neighbors } from './neighborhood.js'
import { translate } from './language.mjs'
import { keyTarget, returnBikes, scatter, tag } from './bike-keys.mjs'
import { specs } from './garage.mjs'
import { rental } from './rental.js'
export function courier({
  life,
  look,
  ride,
  camera,
  renderer,
  scene,
  mode,
  restaurants,
  keys,
  dev,
  refresh,
}) {
  const s = load(ride),
    room = rental(scene, camera, ride.drive.lane),
    people = neighbors(scene),
    shops = locations(restaurants)
  const player = s.player && !(s.inside && !s.building) ? s.player : { ...wake }
  const displayCargo = cargo(scene, ride, s)
  s.hp ??= 100
  s.building = 1
  s.inside = s.mounted == null && indoors(player)
  let route
  scatter(s, ride.garage)
  const street = { roster: [] }
  function nearbyLocal() {
    let best,
      range = 1.9
    for (const a of street.roster) {
      if (!canChat(a)) continue
      const dist = distance(player, a)
      const facing = (player.x - a.x) * Math.sin(player.yaw) + (player.z - a.z) * Math.cos(player.yaw)
      if (dist < range && facing > dist * 0.82) {
        best = a
        range = dist
      }
    }
    return best
  }

  const bed = { key: 'bed' },
    kitchen = { key: 'kitchen' },
    leaf = { key: 'door' }
  const root = document.createElement('div')
  root.id = 'shift'
  document.body.classList.add('play')
  if (dev) document.body.classList.add('dev')
  document.querySelector('summary').textContent = dev ? 'Time & Graphics' : 'Graphics'
  root.innerHTML =
    '<div id="eyes"></div><div id="receipt" role="status"></div><div id="advice"></div><div id="wallet"></div><div id="radar"><canvas width="320" height="320"></canvas><div id="needs"></div></div><button id="pause"> </button><div id="target"></div><div id="controls"></div><div class="actions"><button id="use"></button><button id="phone"></button></div><dialog></dialog>'
  document.body.append(root)
  const $ = (q) => document.querySelector(q),
    dialog = $('#shift dialog'),
    hour = $('#hour'),
    sky = $('#weather'),
    d = ride.drive
  $('#phone').ariaLabel = 'Phone'
  $('#pause').ariaLabel = 'Pause'
  const drawMap = radar($('#radar canvas'), shops),
    poll = inputs({ act, ride, dialog, look, keys, seated: () => !!s.activity || recliningTime.active })
  const settings = $('details'),
    prefs = [...settings.querySelectorAll('label')]
  const tr = (en, vi) => (s.vi ? vi : en)
  const tabs = ['phone', 'map', 'wallet', 'settings']
  const names = () => ({
    phone: t('orders'),
    map: t('map'),
    wallet: t('cash'),
    settings: tr('Settings', 'Cài đặt'),
    pause: tr('Paused', 'Tạm dừng'),
    controls: tr('Controls', 'Điều khiển'),
    graphics: tr('Graphics', 'Đồ họa'),
    audio: tr('Audio', 'Âm thanh'),
    developer: 'Developer',
    resume: tr('Resume', 'Tiếp tục'),
    save: tr('Save', 'Lưu'),
    load: tr('Load', 'Tải'),
    gameplay: tr('Gameplay', 'Lối chơi'),
  })
  let shownCash = s.cash,
    previousObjective = '',
    pauseMode = false
  function restorePrefs() {
    for (const label of prefs) settings.append(label)
  }
  dialog.addEventListener('close', restorePrefs)
  let lastMinute = -1,
    elapsed = 0,
    resumeLook = false,
    context,
    page
  const t = (k) => {
      if (k === 'pickup' || k === 'handoff') {
        const collect = k === 'pickup'
        if (s.job?.work === 'taxi')
          return collect ? tr('Pick up passenger', 'Đón khách') : tr('Drop off passenger', 'Trả khách')
        if (s.job?.work === 'goods')
          return collect ? tr('Collect parcel', 'Nhận kiện hàng') : tr('Deliver parcel', 'Giao kiện hàng')
      }
      return translate(s.vi, k)
    },
    money = (n) => n.toLocaleString('vi-VN') + ' ₫',
    pos = () => (ride.mounted ? d : player)
  const clock = () =>
    [Math.floor(s.time / 60) % 24, Math.floor(s.time % 60)].map((n) => String(n).padStart(2, '0')).join(':')
  const breakTime = dining({ scene, camera, s, shops, root, clock, tr, persist })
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
  const recliningTime = reclining(scene, camera)
  let restoring = false
  function persist() {
    if (restoring || (session.enabled && (!session.active || !options47.auto || ride.transitioning))) return
    persist.before?.()
    if (!save(s, ride, player)) notify(t('error'))
  }
  function notify(msg) {
    const el = $('#receipt')
    el.className = 'notice'
    el.textContent = msg
    flash(el)
  }
  street.alert = notify
  street.pharmacies = pharmacies
  street.greet = (msg) => {
    if (!$('#receipt').getAnimations().length) notify(msg)
  }
  ride.notify = (k) => notify(t(k))
  ride.destination = () => route || target()
  dialog.addEventListener('close', () => {
    if (options47.capture && resumeLook && !s.activity && !dialog.open && !document.hidden)
      renderer.domElement.requestPointerLock?.()?.catch(() => {})
    resumeLook = false
  })
  addEventListener('pagehide', persist)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) persist()
  })
  function time() {
    const n = Math.floor(s.time) % 1440
    if (dev) {
      if (s.activity) hour.value = Math.floor(s.time) % 1440
      else s.time = +hour.value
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
    const rotation = -Math.round((a * 4) / Math.PI) * 45
    return '<span class="bearing" style="transform:rotate(' + rotation + 'deg)">↑</span> '
  }
  function find() {
    if (ride.mounted) {
      const stop = target()
      return stop && !stop.room && !ride.transitioning && Math.abs(d.speed) < 0.16 && distance(d, stop) < 2.4
        ? stop
        : null
    }
    const dealer = dealershipTarget(player)
    if (dealer) return dealer
    if (target()?.room && atDoor(player, target())) return target()
    if (indoors(player)) {
      const x = player.x,
        u = centre - player.z
      const facing = Math.cos(player.yaw)
      const atDoor = Math.abs(x - door) < 1.52 && Math.abs(u) < 1.05
      const towardDoor = (x - door) * Math.sin(player.yaw) > 0
      if (atDoor && towardDoor && Math.abs(Math.sin(player.yaw)) > 0.55 && Math.abs(x - door) > 0.3)
        return leaf
      if (x > door + 0.3 && x < 12.6 && (u > 0.36 || (x > 11.12 && u > 0.05) || (facing > 0.58 && u > -0.38)))
        return kitchen
      if (x > door + 0.35 && facing < -0.58 && x > 10.7) return bed
      if (x > 11.12 || (x > door + 0.3 && u < -0.36)) return bed
      if (atDoor && !s.doorOpen) return leaf
      return null
    }
    if (target() && distance(player, target()) < 2.4) return target()

    for (const shop of pharmacies) if (distance(player, shop) < 2.5) return shop
    const atCounter = shops.find((o) => distance(o, player) < 0.6)
    if (atCounter) return atCounter
    const opportunity = keyTarget(s, ride, street, player)
    if (opportunity) return opportunity
    const local = nearbyLocal()
    if (local && distance(player, local) < 1.25) return local
    for (const pump of pumps) if (distance(player, pump) < 2.7) return pump
    return (
      shops.find((o) => distance(o, player) < 2.3) ||
      (distance(customers[0], player) < 1.55 ? customers[0] : local)
    )
  }
  function action(c) {
    if (c.dealer) return c.isDealershipDisplay ? 'Xem xe · ' + c.name : 'Hỏi mua xe · Anh Minh'
    if (pharmacies.includes(c)) return c.name
    if (c.bike)
      return (
        (c.dropped ? tr('Pick up key', 'Nhặt chìa') : tr('Pickpocket', 'Móc túi') + ' · ' + c.name) +
        ' · ' +
        c.bike.name
      )
    if (c.p) return t('talk') + ' · ' + c.p.name
    if (c === leaf) return t(s.doorOpen ? 'shut' : 'door') + ' · 201'
    if (c.key) return t(c.key)
    if (pumps.includes(c)) return t(fuelBike(c) ? 'refuel' : 'parkNear')
    if (c === target() && s.job?.work === 'taxi')
      return s.job.picked ? tr('Drop off', 'Trả khách') : tr('Pick up passenger', 'Đón khách')
    if (c === target()) return s.job.picked ? t('delivery') + ' ' + c.person : t('pickup') + ' · ' + c.person
    if (!c.type) return t('talk') + ' · ' + c.name
    return open(c, s) ? t(c.type) + ' / ' + t('water') : t('closed') + ' · ' + c.name
  }
  function closest(types) {
    return shops
      .filter((o) => types.includes(o.type) && open(o, s))
      .sort((a, b) => lengthOf(pathTo(pos(), a)) - lengthOf(pathTo(pos(), b)))[0]
  }
  function map(o) {
    const angle = ride.mounted ? d.yaw : player.yaw + Math.PI
    const here = pos(),
      dest = route || target() || (o && shops[o.p])
    const wide = here.x > 41 || dest?.x > 41 || (o && customers[o.c].x > 41)
    const line = dest ? pathTo(here, dest) : []
    const trace =
      '<polyline fill="none" stroke="#158a88" stroke-width="' +
      (wide ? 3 : 1.1) +
      '" points="' +
      line.map((p) => p.x + ',' + p.z).join(' ') +
      '"/>'
    const view = wide ? '-41 -131 328 176' : '-39 -49 85 83'
    const pointer =
      '<path d="M-1.4 1 L0 4.8 1.4 1Z" fill="#0077c0" transform="translate(' +
      here.x +
      ' ' +
      here.z +
      ') rotate(' +
      (-angle * 180) / Math.PI +
      ') scale(' +
      (wide ? 2.65 : 1) +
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
      '<svg class="atlas" viewBox="' +
      view +
      '">' +
      streets
        .map((a) => '<polyline fill="none" stroke="white" stroke-width="2.5" points="' + a.join(' ') + '"/>')
        .join('') +
      (wide
        ? '<g fill="#315148" font-size="9" font-weight="600"><text x="-28" y="40">Hẻm 47</text><text x="193" y="-120">Hẻm 182</text><text x="88" y="-49">Nguyễn Kiệm</text><path d="M135 -59V-25" stroke="#85948b" stroke-width="5"/></g>'
        : '') +
      trace +
      shops
        .filter((c) => open(c, s))
        .map((c) => pt(c, '#198466', 1.28))
        .join('') +
      pt(home, '#654a30') +
      pharmacies.map((p) => pt(p, '#e53249', 1.65)).join('') +
      pumps.map((p) => pt(p, '#7955ab')).join('') +
      ride.garage
        .filter((b) => b.id === 2 || b.hasKey || !wide)
        .map((b) =>
          b === ride.current && ride.mounted
            ? ''
            : pt(
                b,
                b.hasKey ? '#e29815' : b.id === 2 ? '#121912' : '#77857c',
                b.id === 2 || b.hasKey ? 1.35 : 0.75,
              ),
        )
        .join('') +
      (o ? (o.picked ? '' : pt(shops[o.p], '#d47112', 2)) + pt(customers[o.c], '#c63038', 2) : '') +
      '<path d="M2 7 L12 7" stroke="#654a30" stroke-width=".6"/><text x="13" y="8" font-size="3.5" fill="#553318">47/24 · 201</text>' +
      (route ? pt(route, '#113837', 2) : '') +
      pointer +
      pt(pos(), '#0077c0', 1.4) +
      '</svg><div class="routes">' +
      btn('toHome', icon('home') + ' 201') +
      btn('east', 'Hẻm 182') +
      btn('toFood', t('meal')) +
      btn('toWater', t('water')) +
      btn('toPharmacy', '✚ ' + tr('Pharmacy', 'Nhà thuốc')) +
      btn('toPump', t('fuelStop')) +
      (route ? btn('end', t('stopRoute')) : '') +
      '</div>'
    )
  }
  let selected = 0
  function careers() {
    const rank = level(s)
    const names = [tr('Food', 'Đồ ăn'), tr('Moto taxi', 'Xe ôm'), tr('Goods', 'Giao hàng')]
    return (
      '<div class="trades"><small>Lv. ' +
      rank +
      ' · ' +
      (s.xp || 0) +
      ' XP</small>' +
      trades
        .map(
          (key, i) =>
            '<button data-do="work:' +
            key +
            '" aria-pressed="' +
            ((s.work || 'food') === key) +
            '" ' +
            (s.job || rank <= i ? 'disabled' : '') +
            '>' +
            names[i] +
            (rank <= i ? ' · Lv.' + (i + 1) : '') +
            '</button>',
        )
        .join('') +
      '</div>'
    )
  }
  function choices() {
    if (!s.inbox?.length)
      return (
        '<p>' +
        (shops.some((r) => open(r, s))
          ? tr(
              'Listening for orders. Close the phone to resume your shift.',
              'Đang chờ đơn. Đóng điện thoại để tiếp tục chạy đơn.',
            )
          : t('empty')) +
        '</p>'
      )
    return (
      '<div class="offers">' +
      s.inbox
        .map((o, i) => {
          const shop = shops[o.p],
            approach = Math.ceil(lengthOf(pathTo(pos(), shop)))
          return (
            '<button data-do="choose' +
            i +
            '" aria-pressed="' +
            (i === selected) +
            '"><b>' +
            money(o.price) +
            '</b>' +
            icon('bag') +
            shop.name +
            ticketLabel(o) +
            '<span>' +
            icon('user') +
            customers[o.c].name +
            '</span><small>' +
            approach +
            ' m ' +
            tr('to pickup', 'đến quán') +
            '　→　' +
            o.d +
            ' m ' +
            (o.work === 'taxi' ? tr('ride', 'chở khách') : tr('delivery', 'giao hàng')) +
            (o.surge ? tr(' · Peak', ' · Cao điểm') : '') +
            (o.delay ? ' · ' + o.delay + tr(' min prep', ' phút chờ') : '') +
            (o.regular ? tr(' · Regular', ' · Khách quen') : '') +
            '</small></button>'
          )
        })
        .join('') +
      '</div>' +
      btn('accept') +
      btn('decline')
    )
  }
  function ticketLabel(o) {
    const { number, dish: food } = ticket(o, shops[o.p])
    const dish =
      o.work === 'taxi'
        ? tr('Passenger', 'Hành khách') + ' · ' + customers[o.c].person
        : o.shady
          ? tr('Gang parcel ×10 · Police risk', 'Hàng của băng nhóm ×10 · Có thể bị phạt')
          : o.work === 'goods'
            ? tr('Parcel', 'Kiện hàng')
            : food
    return '<span class="ticket"><strong>#' + number + '</strong> · ' + dish + '</span>'
  }
  function order(o) {
    if (!o) return '<p>' + t('empty') + '</p>'
    return (
      ticketLabel(o) +
      '<p class="trip"><span>' +
      icon('bag') +
      shops[o.p].name +
      '</span><span>' +
      icon('user') +
      customers[o.c].name +
      '</span></p><strong>' +
      o.d +
      ' m　 ·　' +
      money(o.price) +
      '</strong><br>' +
      '<p>' +
      instructions(s, customers[o.c]) +
      '</p>' +
      (o.familiar ? tr('Known kitchen · priority prep', 'Quán quen · ưu tiên làm món') + '<br>' : '') +
      (o.by
        ? tr('On-time window · ', 'Thời gian giao · ') +
          Math.max(0, Math.ceil(o.by - s.time)) +
          tr(' min', ' phút')
        : '') +
      line(o.picked ? 'handoff' : 'pickup', target().name) +
      btn('cancel')
    )
  }
  function fuelBike(pump = context) {
    if (!pumps.includes(pump) || distance(player, pump) >= 2.7 || ride.mounted) return
    return ride.garage
      .filter((b) => b.owner === 'player' && distance(b, pump) < 3.6)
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
  const iconEnergy = '<svg class="symbol" viewBox="0 0 24 24"><path d="M14 2L4 14H11L9 22L20 9H13Z"/></svg>'
  function controlGuide() {
    const mode = document.body.dataset.input
    return (
      '<p>' +
      (mode === 'pad'
        ? 'L / R · ' +
          tr('Move / Look', 'Đi / Nhìn') +
          '<br>' +
          tr('On foot', 'Đi bộ') +
          '　✕ / □ · ' +
          tr('Action / Alternate', 'Thao tác / Khác') +
          '<br>△ · ' +
          t('phone') +
          '<br>' +
          tr('Hold △', 'Giữ △') +
          ' · ' +
          tr('Mount / park', 'Lên / xuống xe') +
          '<br>Create / ' +
          tr('Touchpad', 'Bàn cảm ứng') +
          ' · ' +
          t('phone') +
          '<br>' +
          tr('Riding', 'Lái xe') +
          '　✕ · ' +
          tr('Collect, deliver or turn around', 'Nhận đơn, giao hàng hoặc quay xe') +
          '<br>R2 / L2 · ' +
          t('gas') +
          ' / ' +
          t('brake') +
          tr(' (hold to reverse)', ' (giữ để lùi)') +
          '<br>R1 · ' +
          tr('Look behind', 'Nhìn sau') +
          '<br>L3 / L1 · ' +
          t('start') +
          ' / ' +
          t('clutch') +
          '<br>↑ ↓ · ' +
          t('gear') +
          '　← → · ' +
          tr('Indicators', 'Xi nhan') +
          '<br>□ · ' +
          t('horn') +
          '　R3 · ' +
          t('lights') +
          '<br>○ · ' +
          t('back')
        : mode === 'touch'
          ? tr(
              'Slide left to move or steer. Swipe right to look. Slide down on Gas or Brake for lighter pressure. Hold an action for the alternate.',
              'Vuốt bên trái để đi hoặc lái, bên phải để nhìn. Kéo nút ga hoặc phanh xuống để giảm lực. Giữ để chọn thao tác khác.',
            )
          : 'WASD · Shift<br>E / F · ' +
            tr('Action / Alternate', 'Thao tác / Khác') +
            '<br>P · ' +
            t('phone') +
            '<br>' +
            t('keys') +
            '<br>' +
            t('guide') +
            '<br>' +
            tr('Shift + W · Crawl　R · Look behind', 'Shift + W · Đi chậm　R · Nhìn sau')) +
      '</p>'
    )
  }
  function show(which) {
    page = which
    const b = s.book,
      o = s.job || s.inbox?.[selected]
    let html = ''
    restorePrefs()
    if (which === 'phone') pauseMode = false
    if (which === 'pause') pauseMode = true
    const n = names(),
      menu = which in n
    const cameraPref = btn(
      'perspective',
      tr('Dining camera', 'Góc nhìn khi ăn') +
        ' · ' +
        (s.firstPerson ? tr('First person', 'Góc nhìn thứ nhất') : tr('Cinematic', 'Điện ảnh')),
    )
    const config =
      cameraPref + btn('lang', s.vi ? 'English' : 'Tiếng Việt') + btn('real', t(s.real ? 'real' : 'easy'))
    dialog.className = menu ? (pauseMode ? 'pauseSheet' : 'device') : 'sheet'
    if (menu) {
      if (pauseMode) {
        html = '<header>HẺM 47　/　GÒ VẤP</header><h2>' + n[which] + '</h2>'
        if (which === 'pause')
          html += [
            'resume',
            'map',
            'controls',
            'graphics',
            'audio',
            'gameplay',
            ...(session.enabled ? [] : ['save', 'load']),
            ...(dev ? ['developer'] : []),
          ]
            .map((k) => btn(k, n[k]))
            .join('')
        else if (which === 'gameplay') html += config + sliders(false, s.vi)
        else if (which === 'developer' && dev) html += sliders(true)
        else if (which === 'controls') html += controlGuide()
        else if (which === 'map') html += map(s.job)
        else if (which === 'load')
          html +=
            '<p>' + tr('Restore your last save?', 'Tải bản lưu gần nhất?') + '</p>' + btn('restore', n.load)
      } else {
        html =
          '<header>' +
          clock() +
          '<i></i>5G ▰</header><h2>' +
          (which === 'phone' ? 'Giao Hẻm' : n[which]) +
          '</h2><article>'
        if (which === 'phone')
          html +=
            '<label>' +
            t('day') +
            ' ' +
            s.day +
            '　/　' +
            t('orders') +
            '</label>' +
            careers() +
            (s.job ? order(o) : choices()) +
            line('gross', money(b.gross))
        if (which === 'map') html += map(o)
        if (which === 'wallet')
          html +=
            '<h2>' +
            money(s.cash) +
            '</h2>' +
            line('gross', money(b.gross)) +
            (b.tips ? '<p>' + tr('Tips included', 'Đã gồm tiền bo') + ' · ' + money(b.tips) + '</p>' : '') +
            (s.reputation
              ? '<p>' + standing(s) + ' · ' + s.reputation.prompt + tr(' on time', ' đơn đúng giờ') + '</p>'
              : '') +
            rent() +
            '<p>' +
            t('bag') +
            '</p>'
        if (which === 'settings') html += config + controlGuide()
        if (which === 'phone' && !ride.mounted && !s.inside && sidewalkBike(ride.nearby()))
          html += btn('rest', tr('Rest on bike', 'Nằm nghỉ trên xe') + ' · 30′ · +25 ' + iconEnergy)
        html +=
          '</article><footer>' +
          tabs
            .map(
              (k) =>
                '<button data-do="' +
                k +
                '" aria-current="' +
                (which === k) +
                '">' +
                icon(k === 'phone' ? 'bag' : k) +
                n[k] +
                '</button>',
            )
            .join('') +
          '</footer>'
      }
    } else if (which === 'counter') {
      html =
        '<section class="counter"><small>' +
        icon('bag') +
        context.name +
        '</small><h2>' +
        context.person +
        '</h2><p role="status">' +
        tr('Which order are you here for?', 'Bạn đến lấy đơn số mấy?') +
        '</p>' +
        counterTickets(o, context)
          .map(({ number, dish }) => btn('collect:' + number, '<strong>#' + number + '</strong> ' + dish))
          .join('') +
        '</section>'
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
      if (pharmacies.includes(c)) {
        html +=
          '<p>HP · ' +
          Math.ceil(s.hp) +
          '/100</p>' +
          btn('medkit', tr('Medkit', 'Túi sơ cứu') + ' · +75 HP · ' + money(25000))
      } else if (c === bed || c === kitchen) {
        html +=
          c === bed
            ? btn('sleep', t('sleep') + ' · ' + t('energy') + ' 100%') +
              btn('rest', t('rest') + ' · 30′ · +40 ' + iconEnergy + '')
            : btn('drink', t('drink') + ' · ' + icon('coffee') + ' 100%') +
              (s.riceDay === s.day
                ? ''
                : btn('rice', t('rice') + ' · +45 ' + icon('meal') + '') + '<p>' + t('cooked') + '</p>')
        html += btn('light', t('light') + (s.light ? ' ●' : ' ○'))
      } else {
        html += line(
          c.person,
          pumps.includes(c)
            ? t('repair')
            : (c.type && open(c, s) && welcome(s, c, t)) ||
                t(c.type === 'coffee' ? 'ice' : c.type === 'bread' ? 'fresh' : c.type ? 'hello' : 'neighbor'),
        )
        if (c.type)
          html += open(c, s)
            ? '<hr>' +
              [c.type, 'water']
                .map(
                  (k) =>
                    (c.seat
                      ? btn(
                          'sit:' + k,
                          tr('Dine in', 'Tại chỗ') +
                            ' · ' +
                            t(k) +
                            ' · ' +
                            money(price(s, c, k)) +
                            ' · ' +
                            duration(k, s.time) +
                            tr(' min', ' phút'),
                        )
                      : '') +
                    btn(
                      k,
                      (c.seat ? tr('Takeaway', 'Mang đi') + ' · ' : '') +
                        t(k) +
                        ' · ' +
                        money(price(s, c, k)) +
                        ' · ' +
                        {
                          meal: '+68 ' + icon('meal') + ' +8 ' + icon('coffee') + ' +6 ' + iconEnergy + '',
                          bread: '+36 ' + icon('meal') + '',
                          coffee: '+18 ' + icon('coffee') + ' +19 ' + iconEnergy + '',
                          water: '+50 ' + icon('coffee') + '',
                        }[k],
                    ),
                )
                .join('') +
              (c.type === 'coffee'
                ? btn(
                    'rest',
                    tr('Hammock', 'Nghỉ võng') +
                      ' · ' +
                      money(hammockPrice) +
                      ' · 30′ · +50 ' +
                      iconEnergy +
                      '',
                  )
                : '')
            : line('closed', c.open / 60 + '–' + c.close / 60)
        if (pumps.includes(c)) {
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
    dialog.innerHTML =
      btn(
        pauseMode && menu && which !== 'pause' ? 'pause' : 'close',
        icon(pauseMode && menu && which !== 'pause' ? 'left' : 'close'),
      ) + html
    for (const i of { graphics: [2, 4], audio: [5], developer: [0, 1, 3, 6] }[which] || [])
      dialog.append(prefs[i])
    if (which === 'graphics' && $('#quality').value === 'Laptop') {
      const label = prefs[7]
      label.firstElementChild.textContent = tr('Characters', 'Nhân vật')
      const options = label.querySelector('select').options
      options[0].text = tr('New', 'Mới')
      options[1].text = tr('Original', 'Ban đầu')
      dialog.append(label)
    }
    dialog.querySelector('button').setAttribute('aria-label', tr('Back', 'Trở lại'))
    if (!dialog.open) {
      if (session.enabled) window.onblur?.()
      resumeLook = document.pointerLockElement === renderer.domElement
      if (resumeLook) document.exitPointerLock()
      ride.silence()
      for (const k in keys) delete keys[k]
      refresh(true)
      dialog.showModal()
    }
    dialog.scrollTop = 0
    if (document.body.dataset.input === 'pad') {
      const first = dialog.querySelector(
        '.counter button, button[data-do=resume], .offers button[aria-pressed=true], article button, .tuning input, button:not(:first-child)',
      )
      ;(first || dialog.querySelector('button')).focus({ preventScroll: true })
    }
  }
  function act(k) {
    if (session.enabled && k === 'pause' && !dialog.open && !s.activity) return launcher.pause()
    if (recliningTime.active) return
    if (s.activity) return breakTime.control(k)
    if (k.startsWith('work:')) {
      if (dialog.open && page === 'phone' && switchWork(s, k.slice(5))) {
        selected = 0
        dispatch(s, shops, pos())
        persist()
        show('phone')
      }
      return
    }
    const sitting = k.startsWith('sit:')
    if (sitting) k = k.slice(4)
    if (sitting || Object.hasOwn(portions, k)) {
      if (
        !dialog.open ||
        page !== 'use' ||
        !context?.type ||
        !open(context, s) ||
        ride.mounted ||
        (k !== context.type && k !== 'water') ||
        (sitting && !context.seat)
      )
        return
    }
    if (k === 'primary' || k === 'alternate') {
      const use = find(),
        bike = !$('#mount').hidden
      if (bike && (!use || (k === 'alternate') !== $('#use').hidden)) return ride.toggle()
      return act('use')
    }
    if (k === 'save') {
      dialog.close()
      persist.before?.()
      notify(t(save(s, ride, player) && snapshot() ? 'saved' : 'error'))
      return
    }
    if (k === 'restore') {
      if (snapshot(true)) {
        restoring = true
        location.reload()
      } else {
        dialog.close()
        notify(tr('No manual save', 'Chưa có bản lưu'))
      }
      return
    }
    if (k === 'resume') k = 'close'
    if (k === 'close') {
      dialog.close()
      return
    }
    if (ride.transitioning) return
    const before = s.cash
    let speaker, response
    if (['toPharmacy', 'east', 'toHome', 'toFood', 'toWater', 'toPump', 'end'].includes(k)) {
      route = {
        east: hem,
        toHome: home,
        toFood: closest(['meal', 'bread']),
        toWater: closest(['coffee', 'bread', 'meal']),
        toPharmacy: [...pharmacies].sort((a, b) => distance(pos(), a) - distance(pos(), b))[0],
        toPump: nearestPump(pos()),
      }[k]
      if (!route && k !== 'end') notify(t('closed'))
      dialog.close()
      return
    }
    if (['start', 'clutch', 'up', 'down', 'lights', 'left', 'right'].includes(k)) {
      if (
        d.real &&
        d.spec?.type === 'manual' &&
        !d.clutch &&
        (k === 'up' || k === 'down' || (k === 'start' && d.key && !d.engine))
      )
        notify(t('clutchFirst'))
      ride.control(k)
      return
    }
    if (k === 'bikeAction') return act(find() ? 'use' : 'turn')
    if (k === 'turn') {
      ride.turnAround()
      return
    }
    if ([...tabs, 'pause', 'gameplay', 'audio', 'graphics', 'controls', 'developer', 'load'].includes(k))
      return show(k)
    if (k === 'use') {
      context = find()
      if (context?.dealer) {
        page = 'h47motor'
        resumeLook = document.pointerLockElement === renderer.domElement
        if (resumeLook) document.exitPointerLock()
        ride.silence()
        for (const k in keys) delete keys[k]
        refresh(true)
        return sales(dialog, context, s, ride, life, street, player, notify, refresh)
      }
      if (context?.bike) {
        const b = context.bike
        b.hasKey = true
        if (context.dropped) s.lostKey = null
        route = b
        interact('pickup')
        notify('🔑 ' + tag(b) + tr(' · Until sleep or empty', ' · Đến khi ngủ hoặc hết xăng'))
        persist()
        return
      }
      if (context && context === target()) {
        if (s.time < s.job.ready) return
        if (s.job.work === 'taxi' && !ride.mounted)
          return notify(tr('Stop here on your bike', 'Dừng xe máy ở đây'))
        if (s.job.picked) return act('handoff')
        if (s.job.work) return act('loadCargo')
        street.audio?.speak(tr('Order number?', 'Đơn số mấy em?'), 1, context.counter, camera)
        return show('counter')
      }
      if (context?.p) {
        const reply = conversation(s, context, street.wet)
        context.greeting = 1.8
        notify(context.p.name + ' · ' + reply.text)
        street.audio?.speak(reply.audio, distance(context, player), context, camera)
        persist()
        return
      }
      if (context?.type && open(context, s)) {
        const regular = recall(s, shopId(context))?.usual
        street.audio?.speak(
          regular
            ? 'Cũng như mọi bữa hả em?'
            : context.type === 'coffee'
              ? 'Cà phê sữa đá, ai uống không?'
              : null,
          1,
          context.counter,
          camera,
        )
      }
      if (context === leaf) {
        s.doorOpen = !s.doorOpen
        interact('door')
        refresh()
        persist()
      } else if (context) show(k)
      return
    }
    if (k === 'sleep') return show('summary')
    if (k === 'perspective') s.firstPerson = !s.firstPerson
    if (k === 'lang') {
      s.vi = !s.vi
      localize()
    }
    if (k === 'real') {
      d.real = s.real = !s.real
      d.clutch = false
      if (!d.real) d.gear = Math.min(4, d.gear)
    }
    if (k.startsWith('choose')) {
      selected = Number(k.slice(6))
      for (const el of dialog.querySelectorAll('.offers button'))
        el.setAttribute('aria-pressed', String(el.dataset.do === k))
      return
    }
    if (k === 'accept' || k === 'decline') {
      const offer = s.inbox?.[selected]
      if (!offer || s.job) return
      if (k === 'accept') accept(s, offer)
      else {
        s.serial = Math.max(s.serial, offer.serial + 1)
        s.inbox.splice(selected, 1)
        if (!s.inbox.length) waitForDispatch(s)
      }
      selected = 0
    }
    if (k === 'cancel') {
      if (s.job?.picked) (s.reputation ??= { prompt: 0, late: 0, cancelled: 0 }).cancelled++
      s.job = null
      waitForDispatch(s)
      unpack(s)
    }
    if (k === 'next') {
      if (ride.mounted) return
      if (context === bed) recliningTime.begin('bed', null, t('sleep'))
      sleep(s)
      returnBikes(ride)
      scatter(s, ride.garage)
      s.doorOpen = false
      route = null
    }
    if (k === 'medkit') {
      if (!dialog.open || !pharmacies.includes(context) || find() !== context) return
      if (s.hp >= 100 || !pay(s, 'other', 25000)) {
        notify(s.hp >= 100 ? 'HP 100%' : t('low'))
        dialog.close()
        return
      }
      heal(s, 75)
    }
    if (k === 'rice' && s.riceDay !== s.day) {
      s.riceDay = s.day
      heal(s, 25)
      restore(s, 45)
    }
    if (['rice', 'drink'].includes(k)) notify(t(k === 'rest' ? 'awake' : k) + ' ✓')
    if (k === 'light') s.light = !s.light
    if (k === 'drink') restore(s, 0, 100)
    if (k === 'rest') {
      if (!dialog.open || ride.mounted) return
      const bike = page === 'phone' && !s.inside && sidewalkBike(ride.nearby())
      const kind = bike
        ? 'bike'
        : page === 'use' && context === bed
          ? 'bed'
          : page === 'use' && context === shops[0] && open(context, s)
            ? 'hammock'
            : null
      if (!kind) return
      if (!rest(s, kind)) {
        dialog.close()
        notify(t('low'))
        return
      }
      recliningTime.begin(kind, bike, t('rest') + ' · ' + clock())
      dialog.close()
      time()
      persist()
      return
    }
    if (k === 'clue') {
      s.clue = true
      dialog.innerHTML = btn('close', '×') + line('Minh', t('mystery'))
      persist()
      return
    }
    // Only a matching choice from the active vendor can release the bag.
    if (k === 'pickup') return
    if (k === 'loadCargo') {
      if (!s.job?.work || s.job.picked || find() !== target()) return
      k = 'pickup'
    }
    if ((k === 'pickup' || k === 'handoff') && s.job?.work === 'taxi' && !ride.mounted) return
    if (k.startsWith('collect:')) {
      if (
        !dialog.open ||
        page !== 'counter' ||
        !s.job ||
        s.job.picked ||
        context !== target() ||
        find() !== context ||
        s.time < s.job.ready
      )
        return
      if (k !== 'collect:' + ticket(s.job, context).number) {
        dialog.querySelector('[role=status]').textContent = tr(
          'That’s another order. Check your number and try again.',
          'Đơn này của khách khác. Bạn kiểm tra lại mã nhé!',
        )
        return
      }
      k = 'pickup'
    }
    if (k === 'pickup' || k === 'handoff') {
      const c = target()
      if (!c || (k === 'handoff') !== !!s.job.picked) return
      speaker = c.person
      if (ride.mounted && find() !== c) return
      const shop = shops[s.job.p]
      const result = deliver(s, shops, pos())
      if (!result) return
      route = null
      response = exchange(s, c, result === 'pickup', shop)
      street.audio?.speak(
        response ? 'Lại gặp em rồi!' : result === 'paid' ? 'Cảm ơn em nha!' : null,
        1,
        c.counter,
        camera,
      )
      if (result === 'pickup') notify(c.person + ' · ' + (response || t('ready')))
    }
    if (['water', 'meal', 'bread', 'coffee'].includes(k)) {
      const amount = price(s, context, k)
      if (sitting) {
        if (!buyServing(s, k, shops.indexOf(context), amount)) notify(t('low'))
      } else if (pay(s, 'food', amount)) {
        if (k === 'meal' || k === 'bread') heal(s, 25)
        s.snack = portions[k].map((v, i) => v + (s.snack?.[i] || 0))
        s.snackTime = 1.6
      } else notify(t('low'))
      if (before > s.cash) bought(s, context, k, before - s.cash)
    }
    if (k === 'pay' && !pay(s, 'other', B.rent)) notify(t('low'))
    else if (k === 'pay') s.paid++
    if (k === 'fill' || k === 'fuel') {
      const b = fuelBike()
      if (!b) return notify(t('parkNear'))
      const amount = k === 'fill' ? Infinity : Math.floor(+$('#amount').value)
      const litres = Math.min(specs[b.name].tank - b.fuel, amount / B.petrol)
      if (litres > 0 && pay(s, 'fuel', Math.min(amount, Math.ceil(litres * B.petrol)))) b.fuel += litres
      else notify(t('low'))
    }
    if (k !== 'next' && !sitting && (before !== s.cash || !['coffee', 'water', 'meal', 'bread'].includes(k)))
      interact(k, context?.name)
    if (before !== s.cash)
      receipt(
        $('#receipt'),
        s.cash - before,
        t(k === 'handoff' ? 'paid' : k === 'fill' ? 'fuel' : k) +
          (k === 'handoff' ? ' · +25 XP' : '') +
          (k === 'handoff' && s.book.done.at(-1)?.tip
            ? tr(' · incl. tip ', ' · gồm tiền bo ') + money(s.book.done.at(-1).tip)
            : ''),
        t('cash') +
          ' · ' +
          money(s.cash) +
          (k === 'handoff' ? ' · ' + speaker + ' · ' + (response || t('thanks')) : ''),
        money,
      )
    if (k === 'accept') route = null
    persist()
    time()
    refresh()
    if (['lang', 'real', 'perspective'].includes(k)) {
      const scroll = dialog.scrollTop
      show(page)
      dialog.scrollTop = scroll
    } else if (['decline', 'cancel'].includes(k)) show('phone')
    else dialog.close()
  }
  bindTuning(root)
  root.addEventListener('click', (e) => {
    const k = e.target.dataset.do || e.target.id
    if (e.target.tagName === 'BUTTON') act(k)
  })
  addEventListener('keydown', (e) => {
    if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('details')) return
    if (s.activity) {
      const key = { Escape: 'leave', KeyT: 'speed', KeyV: 'view', KeyF: 'finish' }[e.code]
      if (key) {
        e.preventDefault()
        act(key)
      }
      return
    }
    if (dialog.open) {
      if (page === 'counter' && e.code === 'KeyP') return show('phone')
      if (e.code === 'Escape') e.preventDefault()
      if (e.code === 'KeyP' || e.code === 'Escape' || (e.code === 'KeyF' && page === 'use')) dialog.close()
      return
    }
    if (e.code === 'Escape') e.preventDefault()
    const k = {
      KeyF: 'alternate',
      Escape: 'pause',
      KeyP: 'phone',
      KeyI: 'start',
      KeyC: 'clutch',
      KeyQ: 'down',
      KeyX: 'up',
      KeyL: 'lights',
      KeyZ: 'left',
      KeyV: 'right',
      KeyT: 'turn',
    }[mapped(e)]
    if (k && (ride.mounted || k === 'alternate' || k === 'pause' || k === 'phone')) act(k)
  })
  function html(q, v) {
    const el = $(q)
    if (el._value !== v) {
      el.innerHTML = v
      el._value = v
      if (q === '#controls') {
        for (const button of el.children) {
          const k = button.dataset.do
          if (['turn', 'lights', 'left', 'right'].includes(k)) button.innerHTML = icon(k)
          button.title = t(k)
          if (['left', 'right', 'lights', 'turn', 'down', 'up'].includes(k))
            button.setAttribute('aria-label', t(k))
        }
      }
    }
  }
  function tick(dt, walking) {
    if (recliningTime.active) return recliningTime.update(dt)
    const hot = sky.value === 'clear' && !s.inside && s.time % 1440 > 600 && s.time % 1440 < 960
    if (s.snackTime > 0) {
      const fraction = Math.min(1, dt / s.snackTime)
      restore(s, ...s.snack.map((n) => n * fraction))
      s.snack = s.snack.map((n) => n * (1 - fraction))
      s.snackTime = Math.max(0, s.snackTime - dt)
    }
    if (s.activity) {
      if (dt > 0) breakTime.update(dt, hot)
    } else advance(s, dev ? 0 : dt * B.minutesPerSecond, walking, hot)
    time()
    d.energy = 0.55 + 0.45 * Math.min(1, s.needs[2] / 30)
    d.vi = s.vi
    elapsed += dt
    if (elapsed > 4) {
      elapsed = 0
      persist()
    }
    if (dispatch(s, shops, pos())) {
      selected = 0
      const count = s.inbox.length
      notify('Giao Hẻm · ' + count + tr(count === 1 ? ' new order' : ' new orders', ' đơn mới'))
      sound('offer')
    }
    if (s.activity) return
    if (!s.inbox?.[selected]) selected = 0
    const c = find(),
      j = route || target()
    const preparing = s.job && !s.job.picked && s.time < s.job.ready
    const input = document.body.dataset.input
    const touch = input === 'touch'
    const key = (letter, pad) =>
      input === 'touch' ? '' : '<kbd>' + (input === 'pad' ? pad : letter) + '</kbd>'
    const available = c && !(c === target() && preparing)
    const bike = !$('#mount').hidden && !ride.transitioning
    const preferBike =
      bike &&
      !c?.bike &&
      !c?.dealer &&
      input !== 'pad' &&
      (!available || (!route && c !== target() && distance(ride.nearby() || d, player) < distance(c, player)))
    $('#use').hidden = !!preferBike || !available
    document.body.classList.toggle('using', !$('#use').hidden)
    if (available) html('#use', key('E', '✕') + action(c))
    html(
      '#phone',
      key('P', '△') + icon('phone') + (s.inbox?.length ? '<sup>' + s.inbox.length + '</sup>' : ''),
    )
    html('#pause', key('Esc', 'Options') + icon('pause'))
    shownCash += (s.cash - shownCash) * (1 - Math.exp(-dt * 9))
    if (Math.abs(shownCash - s.cash) < 1) shownCash = s.cash
    document.body.classList.toggle(
      'quiet',
      !j && !available && !bike && !ride.mounted && Math.min(...s.needs) > 22,
    )
    html(
      '#wallet',
      '<strong>' +
        money(Math.round(shownCash)) +
        '</strong><small>' +
        t('day') +
        ' ' +
        s.day +
        '　' +
        icon('clock') +
        clock() +
        '</small>',
    )
    html('#needs', meters(s.needs, t, s.hp))
    drawMap(pos(), ride.mounted ? d.yaw - Math.PI : player.yaw, ride.mounted ? Math.abs(d.speed) : 0, s, j)
    const lowest = s.needs.indexOf(Math.min(...s.needs))
    let advice = s.needs[lowest] < 22 ? t(['hungry', 'thirsty', 'tired'][lowest]) : ''
    if (ride.mounted && !ride.transitioning) {
      const manual = d.real && d.spec.type === 'manual'
      if (!ride.current.fuel) advice = t('emptyBike')
      else if (!d.key) advice = key('I', 'L3') + t('key')
      else if (manual && !d.clutch && (!d.engine || d.neutral)) advice = key('C', 'L1') + t('clutchFirst')
      else if (!d.engine) advice = key('I', 'L3') + t('start')
      else if (d.neutral) advice = key('X', '↑') + t('up') + ' · N → 1'
      else if (d.clutch) advice = key('C', 'L1') + tr('Release clutch', 'Nhả côn')
    }
    html('#advice', advice)
    let arrived = false
    let msg = ''
    if (s.inside) {
      if (route === home && player.x > door) route = null
      const returning = route === home || Math.sin(player.yaw) < -0.55
      if (player.x > door) {
        msg =
          t('room') +
          ' · ' +
          (s.doorOpen && c === leaf
            ? t('out')
            : touch
              ? t('walkHint')
              : input === 'pad'
                ? tr('Left stick', 'Cần trái')
                : 'WASD' + (document.pointerLockElement ? '' : ' · ' + t('look')))
      } else msg = t(returning ? 'approach' : 'stairs')
      if (j && j !== home) msg += ' · ' + j.name
    } else if (j) {
      const path = pathTo(pos(), j),
        dist = lengthOf(path),
        aim = waypoint(path, ride.mounted)
      const label = route
        ? route === home
          ? t('room')
          : pumps.includes(route)
            ? t('fuelStop')
            : route.name
        : t(s.job.picked ? 'handoff' : 'pickup') + ' · ' + j.name
      msg = direction(aim) + ' ' + label + ' · ' + Math.ceil(dist) + ' m'
      if (ride.mounted && distance(d, j) < 2.4) {
        const slow = route
          ? t('slow')
          : s.job.picked
            ? s.job.work
              ? tr('Stop', 'Dừng để') + ' ' + t('handoff').toLowerCase()
              : tr('Stop to deliver', 'Dừng để giao hàng')
            : s.job.work
              ? tr('Stop', 'Dừng để') + ' ' + t('pickup').toLowerCase()
              : tr('Stop to collect', 'Dừng để nhận món')
        const wait =
          !route && preparing
            ? ' · ' + t('wait') + ' ' + Math.ceil((s.job.ready - s.time) / B.minutesPerSecond) + ' s'
            : ''
        msg = (Math.abs(d.speed) >= 0.16 ? slow + ' · ' : '') + j.name + wait
      } else if (!route && c === j)
        msg =
          direction(j.counter || j) +
          j.name +
          (preparing
            ? ' · ' + t('wait') + ' ' + Math.ceil((s.job.ready - s.time) / B.minutesPerSecond) + ' s'
            : '')
      else if (route && route !== home && dist < 2 && !ride.mounted) arrived = true
    }

    const title = j
      ? route
        ? t('route')
        : t(s.job.picked ? 'handoff' : 'pickup')
      : s.inside
        ? t('room')
        : ''
    if (j && !s.inside) msg = msg.replace(title + ' · ', '')
    if (j && s.inside && j !== home) msg = j.name + ' · ' + Math.ceil(lengthOf(pathTo(player, j))) + ' m'
    if (!route && s.job?.picked && j && distance(pos(), j) < 16) {
      if (j.room)
        msg = player.x > 8.29 && player.x < door ? direction(j.counter) + j.name : instructions(s, j)
      else if (distance(pos(), j) > 2.4) msg += ' · ' + instructions(s, j)
    }
    if (s.inside) msg = msg.replace(t('room') + ' · ', '')
    if (title !== previousObjective) {
      $('#target').animate([{ opacity: 0, transform: 'translateX(-10px)' }, { opacity: 1 }], 280)
      previousObjective = title
    }
    $('#target').hidden = !msg
    if (msg) msg = '<label>' + title + '</label>' + msg
    html('#target', msg)
    if (arrived) route = null
    let controls = ''
    if (ride.mounted) {
      const b = ride.current,
        m = d.spec
      controls =
        btn('start', !d.key ? t('key') : d.engine ? t('stop') : t('start')) +
        btn('lights', '') +
        btn('left', '') +
        btn('right', '') +
        (Math.abs(d.speed) < 0.16 ? btn('turn', '') : '')
      if (m.type !== 'auto' && (s.real || d.neutral))
        controls +=
          btn('down', '−') +
          btn('up', '+') +
          (s.real && m.type === 'manual' ? btn('clutch', t('clutch') + (d.clutch ? ' ●' : '')) : '')
      html(
        '#fuelInfo',
        icon('fuel') +
          '<meter min="0" max="' +
          m.tank +
          '" value="' +
          b.fuel.toFixed(2) +
          '"></meter>' +
          b.fuel.toFixed(2) +
          ' L' +
          (b.hasKey ? tr(' · No refill', ' · Không đổ thêm') : ''),
      )
    }
    html('#controls', ride.transitioning ? '' : controls)
    if (ride.mounted && !ride.transitioning) {
      for (const el of $('#controls').children) {
        const k = el.dataset.do
        const on =
          k === 'lights'
            ? d.lights
            : k === 'left'
              ? d.signal === 1
              : k === 'right'
                ? d.signal === -1
                : undefined
        if (on !== undefined && el.getAttribute('aria-pressed') !== String(on))
          el.setAttribute('aria-pressed', on)
      }
    }
  }
  $('#dash').insertAdjacentHTML('beforeend', '<div id="fuelInfo"></div>')
  let hold
  for (const el of [$('#use'), $('#mount')]) {
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch')
        hold = setTimeout(() => {
          hold = -1
          act('alternate')
        }, 550)
    })
    for (const ev of ['pointerup', 'pointercancel']) el.addEventListener(ev, () => clearTimeout(hold))
    el.addEventListener(
      'click',
      (e) => {
        if (hold === -1) {
          e.stopImmediatePropagation()
          hold = null
        }
      },
      true,
    )
  }
  function localize() {
    document.body.lang = s.vi ? 'vi' : 'en'
    for (const k of ['left', 'right', 'horn']) {
      const el = document.querySelector('[data-key=' + k + ']')
      el.innerHTML = icon(k)
      el.ariaLabel = t(k)
    }
    $('#wallet').title = t('needs')
    for (const key of ['gas', 'brake', 'back'])
      document.querySelector('[data-key=' + key + ']').textContent = t(key)
  }
  localize()
  time()
  tick(0, false)
  return {
    poll,
    advanced: () => show('pause'),
    localize,
    street,
    state: s,
    player,
    tick,
    shops,
    persist,
    act,
    get seatPosition() {
      return recliningTime.active ? recliningTime.position : breakTime.position
    },
    get seated() {
      return !!s.activity || recliningTime.active
    },
    get paused() {
      return dialog.open
    },

    render() {
      displayCargo()
      room(s)
      people(camera.position, s)
      return false
    },
  }
}
