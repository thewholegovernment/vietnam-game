import * as T from 'three'
import { catalog, registration } from './catalog.mjs'
import { bikeHit, clearOf } from './bike-body.mjs'
import { motorcycle, pack, packedMaterial } from './fleet.js'
import { roadFinish } from './patina.js'
import { resident } from './people.js'
import { staffedPerson } from './cast.js'
import { purchase } from './ownership.mjs'
import { save } from './save.mjs'
import { Assets } from './assets.js'
import { pavement } from './surface.mjs'
import './motor-shop.css'

const money = (n) => n.toLocaleString('vi-VN') + ' ₫'
const line = Object.values(catalog)
const displays = line.map((m, i) => {
  const side = i % 2 ? 1 : -1
  return {
    x: side * 1.63,
    z: -50.18 - Math.floor(i / 2) * 2.07,
    yaw: -side * 1.16,
    name: m.id,
    owner: 'dealer',
    dealer: true,
    isDealershipDisplay: true,
  }
})
const seller = { x: 1.23, z: -58.66, dealer: true, name: 'Anh Minh' }
export function dealershipTarget(p) {
  if (p.z > -48.5 || Math.abs(p.x) > 3) return
  if (Math.hypot(p.x - seller.x, p.z - seller.z) < 1.83) return seller
  let best,
    d = 1.83
  for (const a of displays) {
    const r = Math.hypot(a.x - p.x, a.z - p.z)
    if (r < d) {
      best = a
      d = r
    }
  }
  return best
}
export function showroom({ scene, lane, H, box, bar, put, cube, glass, tube, sign, shade, lights }) {
  const blue = 0x133240,
    white = 0xefeada,
    orange = 0xf65e29
  box(0xb9b9b0, 0, -0.066, -5.51, 6, 0.134, 11.5)
  for (let i = -3; i <= 3; i++) bar(0x767979, i, 0.003, -5.5, 0.006, 0.004, 11)
  for (let i = 0; i < 12; i++) bar(0x767979, 0, 0.003, -i, 6, 0.004, 0.006)
  box(white, 0, H, -5.55, 6, 0.13, 11.3)
  box(blue, 0, H / 2, -11.1, 6, H, 0.15)
  for (const s of [-1, 1]) {
    box(white, s * 2.95, H / 2, -5.5, 0.1, H, 11)
    box(blue, s * 2.87, 0.3, -5.5, 0.06, 0.6, 11)
    put(cube, glass, 0xffffff, 1.95 * s, 1.3, 0, 1.96, 2.6, 0.038)
    for (const x of [0.94, 2.95]) bar(blue, x * s, 1.32, 0, 0.1, 2.64, 0.11)
    bar(orange, 1.95 * s, 1.02, 0.031, 1.94, 0.06, 0.04)
    for (let i = 0; i < 5; i++)
      put(cube, tube, 0xffffff, 1.53 * s, H - 0.123, -1.1 - i * 2.1, 1.81, 0.041, 0.14)
  }
  box(blue, 0, 2.58 + (H - 2.58) / 2, 0, 6, H - 2.55, 0.32)
  bar(orange, 0, 2.56, 0.199, 6, 0.055, 0.18)
  sign(0, 2.97, 0.243, 5.7, 0.76, '#123341', '#fff6de', 'H47 MOTOR', 'XE MÁY & PHỤ TÙNG', 0, 0)
  sign(0, 2.11, -10.99, 3.55, 0.78, '#133240', 'white', 'H47 MOTOR', 'GÒ VẤP', 0, 0)
  sign(-2.6, 2.17, 0.089, 0.49, 0.26, '#134385', 'white', '47/21', '', 0, 0)
  lights.shop(H)
  box(blue, 1.44, 0.48, -9.33, 2.24, 0.96, 0.62)
  box(0xba8757, 1.44, 0.965, -9.33, 2.35, 0.064, 0.7)
  for (let i = 0; i < 20; i++) bar(0xc89868, 0.44 + i * 0.104, 0.48, -9.004, 0.065, 0.85, 0.032)
  bar(blue, 1.9, 1.19, -9.31, 0.54, 0.33, 0.055)
  bar(blue, 1.9, 1.05, -9.31, 0.075, 0.14, 0.045)
  const mats = [roadFinish(), packedMaterial(true)]
  const store = new T.Group()
  scene.add(store)
  for (const a of displays) {
    const { label, price } = catalog[a.name]
    const side = Math.sign(a.x),
      d = a.z + 48.6
    box(0x394950, a.x, 0.021, d, 2.36, 0.038, 1.38)
    sign(
      a.x,
      1.31,
      d + 0.62,
      1.16,
      0.34,
      '#15313a',
      '#fff6db',
      label,
      price ? money(price) : 'XE THAM KHẢO',
      0,
      0,
    )
    bar(blue, a.x + side * 0.52, 0.65, d + 0.6, 0.019, 1.34, 0.019)
    bikeHit(a.name, a.x, a.z, a.yaw, 0, (x, z, r, i) => {
      const o = lane.add(x, z, r, r, 0, 0.122, 1.22, true)
      o.name = a.name + ' ' + i
      o.source = 'H47 MOTOR'
      o.display = true
    })
    const pad = new T.Mesh(new T.PlaneGeometry(1.12, 2.48), shade)
    pad.rotation.set(-Math.PI / 2, a.yaw, 0, 'YXZ')
    pad.position.set(a.x, 0.167, a.z)
    store.add(pad)
  }
  const person = lane.add(seller.x, seller.z, 0.22, 0.22, 0, 0.12, 1.85, true)
  person.name = seller.name
  let staff
  const build = (a, low) => {
    const g = new T.Group()
    g.name = a.name
    g.userData = { name: a.name, owner: a.owner, isDealershipDisplay: true, lod: low ? 'vừa' : 'gần' }
    const rig = motorcycle(a.name, { weathered: true, low, age: 0.02 })
    pack(rig).forEach((geometry, i) => {
      if (geometry) {
        const mesh = new T.Mesh(geometry, mats[i])
        mesh.receiveShadow = true
        g.add(mesh)
      }
    })
    g.position.set(a.x, 0.162, a.z)
    g.rotation.y = a.yaw
    store.add(g)
    g.updateMatrixWorld(true)
    return g
  }
  return (camera, mobile) => {
    const eye = camera.position
    store.visible = Math.abs(eye.x) < 26 && eye.z < -25
    if (!store.visible) return
    if (!staff) {
      staff = staffedPerson(resident, 4, 'dealer', new T.MeshStandardMaterial({ vertexColors: true }))
      store.add(staff)
      staff.position.set(seller.x, 0.122, seller.z)
      staff.name = seller.name
    }
    staff.userData.talking = dealershipTarget(eye) === seller
    staff.userData.select?.(eye.distanceTo(staff.position))
    staff.updateMatrixWorld(true)
    // Stream one distant display per frame on approach. Finish the aisle
    // immediately when entering here from a saved position.
    let budget = 1,
      warm = 1
    for (const a of displays) {
      const close = Math.hypot(a.x - eye.x, a.z - eye.z) < (mobile ? 2.5 : 4.2)
      if (!a.low) {
        if (eye.z > -40 && warm-- <= 0) continue
        a.low = build(a, true)
      }
      if (close && !a.high && budget-- > 0) a.high = build(a, false)
      if (a.high) a.high.visible = close
      a.low.visible = !close || !a.high
    }
  }
}

export function handover(ride, life, street, player, id) {
  const lane = ride.drive.lane
  for (const x of [0, 1.2, -1.2, 2.45, -2.45, 3.8, -3.8]) {
    for (const z of [-47.2, -46.78]) {
      const yaw = Math.PI / 2
      if (
        !lane.fits(
          x,
          z,
          yaw,
          id,
          0,
          (X, Z, r) =>
            life.clear(X, Z, r) &&
            Math.hypot(player.x - X, player.z - Z) > r + 0.205 &&
            ride.garage.every((b) => b.owner === 'player' || clearOf(b, X, Z, r)) &&
            street.roster.every((a) => !a.visible || Math.hypot(a.x - X, a.z - Z) > r + 0.25),
        )
      )
        continue
      if (
        ![-0.75, 0.75].some(
          (k) => lane.clearAt(x, z + k, 0.205, pavement(x, z + k)) && life.clear(x, z + k, 0.205),
        )
      )
        continue
      return { x, z, y: pavement(x, z), yaw }
    }
  }
}

// Only create the preview context while the customer is using the shop.
function preview(canvas) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(32, 1, 0.04, 18)
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setSize(640, 340, false)
  camera.aspect = 640 / 340
  camera.updateProjectionMatrix()
  const sun = new T.DirectionalLight(0xfff4e6, 2.7)
  sun.position.set(3, 5, 4)
  scene.add(sun, new T.HemisphereLight(0xfffffa, 0xa9b7c1, 2))
  const cache = new Assets()
  let actor,
    yaw = 0.86,
    zoom = 2.85,
    last = 0,
    epoch = 0
  function draw() {
    if (!actor) return
    camera.position.set(zoom * Math.sin(yaw), 1.18, zoom * Math.cos(yaw))
    camera.lookAt(0, 0.6, 0)
    renderer.render(scene, camera)
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    last = e.clientX
  }
  canvas.onpointermove = (e) => {
    if (canvas.hasPointerCapture(e.pointerId)) {
      yaw += (e.clientX - last) * 0.014
      last = e.clientX
      draw()
    }
  }
  canvas.onwheel = (e) => {
    e.preventDefault()
    zoom = T.MathUtils.clamp(zoom + e.deltaY * 0.003, 1.65, 4.4)
    draw()
  }
  return {
    async show(id, color) {
      const version = ++epoch
      const next = await cache.acquire({
        id: id + ':' + color,
        build: () => motorcycle(id, { variant: color }),
      })
      if (epoch !== version) {
        next.release()
        return
      }
      actor?.release()
      actor = next
      scene.add(next.root)
      draw()
    },
    rotate() {
      yaw += Math.PI / 4
      draw()
    },
    dispose() {
      epoch++
      actor?.release()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}

export function sales(dialog, start, s, ride, life, street, player, notify, refresh) {
  let id = start === seller ? 'Wave' : start.name,
    color = 0,
    confirm = false,
    done = false
  dialog.className = 'motor'
  dialog.innerHTML =
    '<div class="mast"><strong>H47 MOTOR</strong><button data-do="close">Đóng ×</button></div><canvas aria-label="Xem xe 3D"></canvas><section></section>'
  const view = preview(dialog.querySelector('canvas'))
  const panel = dialog.querySelector('section')
  function refreshPanel() {
    const m = catalog[id]
    const active = s.vehicle.modelId === id && s.vehicle.colorId === color
    panel.innerHTML =
      '<nav>' +
      line
        .map(
          (o) =>
            '<button data-model="' + o.id + '" aria-pressed="' + (id === o.id) + '">' + o.label + '</button>',
        )
        .join('') +
      '</nav>' +
      '<h2>' +
      m.manufacturer +
      ' ' +
      m.label +
      ' · ' +
      m.cc +
      ' cc</h2><div>' +
      m.category +
      ' · ' +
      (m.price ? money(m.price) : 'Xe tham khảo') +
      '</div>' +
      '<div class="swatches">' +
      m.colors
        .map(
          (c, i) =>
            '<button data-color="' +
            i +
            '" aria-pressed="' +
            (color === i) +
            '"><i style="background:#' +
            c.toString(16).padStart(6, '0') +
            '"></i>' +
            m.names[i] +
            '</button>',
        )
        .join('') +
      '<button data-turn>↻ Xoay</button></div>' +
      '<p>Xe đang dùng · ' +
      catalog[s.vehicle.modelId].label +
      ' · ' +
      registration +
      '</p>' +
      '<div>Số dư <b>' +
      money(s.cash) +
      '</b>　' +
      (m.price
        ? s.cash >= m.price
          ? 'Còn ' + money(s.cash - m.price)
          : 'Thiếu ' + money(m.price - s.cash)
        : '') +
      '</div>' +
      '<p role="status">' +
      (confirm
        ? 'Xe mới thay xe hiện tại, giữ biển số và không hoàn tiền xe cũ. Em đồng ý chứ?'
        : active
          ? 'Em đang dùng xe này rồi.'
          : s.cash < m.price
            ? 'Chiếc này giá ' + money(m.price) + ' em nha. Khi nào đủ tiền thì ghé lại anh.'
            : id === 'Wave'
              ? 'Wave chạy giao hàng khá ổn, tiết kiệm xăng nữa.'
              : 'Em thích màu nào? Anh cho em xem thử.') +
      '</p>' +
      (m.price && !active
        ? '<button class="buy" data-buy ' +
          (s.cash < m.price ? 'disabled' : '') +
          '>' +
          (confirm ? 'Xác nhận thay xe' : 'Chọn mua · ' + money(m.price)) +
          '</button>' +
          (confirm ? '<button data-cancel>Để em xem thêm</button>' : '')
        : '')
  }
  function select() {
    confirm = false
    refreshPanel()
    view.show(id, color)
  }
  panel.onclick = (e) => {
    const b = e.target.closest('button')
    if (!b || done || !dialog.open) return
    e.stopPropagation()
    if (b.hasAttribute('data-turn')) return view.rotate()
    if (b.dataset.model) {
      id = b.dataset.model
      color = 0
      return select()
    }
    if (b.dataset.color !== undefined) {
      color = Number(b.dataset.color)
      return select()
    }
    if (b.hasAttribute('data-cancel')) {
      confirm = false
      return refreshPanel()
    }
    if (!b.hasAttribute('data-buy')) return
    if (!confirm) {
      confirm = true
      return refreshPanel()
    }
    if (!dealershipTarget(player)) return dialog.close()
    const pose = handover(ride, life, street, player, id)
    const result = pose ? purchase(s, ride, player, id, color, pose, save) : 'busy'
    if (result !== 'ok') {
      confirm = false
      refreshPanel()
      panel.querySelector('[role=status]').textContent =
        {
          busy: 'Chỗ giao xe đang bận, em chờ chút nha.',
          storage: 'Không lưu được. Em chưa bị trừ tiền.',
          funds: 'Em chưa đủ tiền.',
        }[result] || 'Không thể đổi xe.'
      return
    }
    done = true
    dialog.close()
    notify('Rồi, xe của em ở ngoài cửa. Chạy cẩn thận nghen.')
    refresh(true)
  }
  dialog.addEventListener('close', () => view.dispose(), { once: true })
  select()
  dialog.showModal()
  dialog.scrollTop = 0
}
