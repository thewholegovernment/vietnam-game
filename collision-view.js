import { assetInspector } from './asset-inspector.js'
import * as T from 'three'
import { bikeHit, trafficNames } from './bike-body.mjs'
import { shape, radius } from './collision.mjs'
import { pumps, pharmacies } from './services.mjs'
import { height, restAnchors } from './building.mjs'
import { pavement } from './surface.mjs'

export function collisionView(scene, camera, grid, game, ride, life, fleet, stance, refresh) {
  const assets = assetInspector(scene, camera, ride, refresh)
  let root,
    label,
    xray = false,
    box,
    disc
  const ray = new T.Raycaster(),
    materials = new Map()
  function close() {
    scene.remove(root)
    box.dispose()
    disc.dispose()
    for (const m of materials.values()) m.dispose()
    materials.clear()
    label.remove()
    root = null
  }
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return
    if (e.code === 'F8') {
      if (root) close()
      else {
        root = new T.Group()
        scene.add(root)
        box = new T.BoxGeometry()
        disc = new T.CylinderGeometry(0.5, 0.5, 1, 20)
        label = document.createElement('pre')
        label.style.cssText =
          'position:fixed;top:15%;left:1%;background:#10131ecc;color:white;z-index:9999;padding:8px;pointer-events:none;font:12px monospace'
        document.body.append(label)
      }
    } else if (root && e.code === 'F7') xray = !xray
    else return
    e.preventDefault()
    refresh()
  })
  return () => {
    assets()
    if (!root) return
    let count = 0
    const p = ride.mounted ? ride.drive : game.player
    function draw(o, layer, color, pick = true) {
      if (Math.abs(o.x - p.x) > 13 || Math.abs(o.z - p.z) > 13) return
      if (!materials.has(color))
        materials.set(
          color,
          new T.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.68 }),
        )
      const m = root.children[count] || new T.Mesh(box, materials.get(color))
      if (!m.parent) root.add(m)
      count++
      m.geometry = o.round ? disc : box
      m.material = materials.get(color)
      m.material.depthTest = !xray
      m.position.set(o.x, (o.bottom + o.top) / 2, o.z)
      m.rotation.y = o.yaw
      m.scale.set(2 * o.w, o.top - o.bottom, 2 * o.d)
      m.renderOrder = 999
      m.userData = { o, layer, pick }
    }
    function circle(x, z, r, y, h, name, layer, color, pick = true) {
      draw({ ...shape(x, z, r, r, 0, y, y + h, true), name }, layer, color, pick)
    }
    for (const o of grid.solids) draw(o, o.display ? 'Xe' : 'Tĩnh', o.display ? 0xbc66ff : 0x22ff66)
    for (const o of grid.dynamic) draw(o, 'Động', 0xff8800)
    for (const o of life.temporary) draw(shape(o.x, o.z, o.w, o.d), 'Động', 0xff8800)
    for (const a of life.crossing) if (a.visible) circle(a.x, a.z, 0.24, 0, 1.7, 'NPC', 'Động', 0xff8800)
    const ground = height(p.x, p.z) || pavement(p.x, p.z)
    circle(p.x, p.z, radius, ground + stance.lift, stance.height, 'Người chơi', 'Người', 0x2288ff, false)
    function bike(b, name, pos, yaw, turn) {
      if (Math.abs(pos.x - p.x) > 15 || Math.abs(pos.z - p.z) > 15) return
      bikeHit(name, pos.x, pos.z, yaw, turn, (x, z, r, i) =>
        circle(
          x,
          z,
          r,
          pavement(x, z),
          1.1,
          name + ' #' + (b.id ?? b.variant ?? '') + '/' + i,
          'Xe',
          0xbc66ff,
        ),
      )
    }
    for (const b of ride.garage) {
      if (ride.mounted && b === ride.current) bike(b, b.name, p, p.yaw, p.steer)
      else bike(b, b.name, b, b.yaw, b.fresh ? -0.19 : 0)
      circle(b.x, b.z, 2.65, 0, 0.03, 'Lên xe', 'Tương tác', 0xffff00, false)
    }
    for (const b of life.pool)
      if (!b.offDuty && b.band !== 2) bike(b, trafficNames[b.variant % 6], b.p, b.group.rotation.y, 0)
    for (const b of fleet.vehicles)
      draw(
        {
          ...shape(b.x, b.z, b.length / 2, b.w / 2, b.body.rotation.y),
          name:
            b.kind +
            ' · ' +
            (b.direction > 0 ? 'Đông' : 'Tây') +
            ' · ' +
            b.speed.toFixed(1) +
            ' m/s · chờ ' +
            b.waitTime?.toFixed(1) +
            ' s',
        },
        'Xe',
        0xbc66ff,
      )
    for (const [list, r] of [
      [pumps, 2.7],
      [pharmacies, 2.5],
      [game.shops, 2.3],
    ])
      for (const a of list) circle(a.x, a.z, r, 0, 0.04, a.name, 'Tương tác', 0xffff00, false)
    for (const [kind, a] of Object.entries(restAnchors)) {
      circle(a.x, a.z, 0.048, a.y + a.hip, 0.085, kind, 'Điểm tựa', 0x21eeee, false)
    }
    for (const b of fleet.vehicles) {
      if (Math.abs(b.x - p.x) > 20 || Math.abs(b.z - p.z) > 15) continue
      const lead = b.length / 2 + 1
      draw(
        shape(b.x + b.fx * lead, b.z + b.fz * lead, 1, 0.028, b.body.rotation.y, 0.16, 0.2),
        'Hướng xe',
        b.waitTime > 3 ? 0xff4433 : 0x22ddff,
        false,
      )
    }
    const hit = ride.mounted ? ride.drive.obstruction : grid.last
    if (hit) {
      circle(hit.x, hit.z, 0.035, ground, 0.6, 'Chạm', 'Tiếp xúc', 0xff0000, false)
      draw(
        shape(
          hit.x + hit.nx * 0.2,
          hit.z + hit.nz * 0.2,
          0.012,
          0.2,
          Math.atan2(hit.nx, hit.nz),
          ground + 0.5,
          ground + 0.525,
        ),
        'Pháp tuyến',
        0xff0000,
        false,
      )
    }
    while (root.children.length > count) root.remove(root.children.at(-1))
    root.updateMatrixWorld(true)
    camera.updateMatrixWorld(true)
    ray.setFromCamera({ x: 0, y: 0 }, camera)
    const target = ray.intersectObjects(root.children, false).find((a) => a.object.userData.pick)?.object
    const fmt = (a) => a.map((v) => v.toFixed(3)).join(' × ') + ' m'
    label.textContent =
      'F8 · F7 ' +
      (xray ? 'X-ray' : '') +
      (game.state.doorOpen ? ' · 201 mở' : ' · 201 đóng') +
      (scene.children.find((child) => child.name.startsWith('Nghỉ · '))?.name || '') +
      (hit ? ' · Chạm #' + hit.o.id + ' ' + hit.depth.toFixed(3) + ' m' : '')
    if (target) {
      const { o, layer } = target.userData
      const dims = [2 * o.w, o.top - o.bottom, 2 * o.d]
      const warning = o.visible && dims.some((v, i) => v > o.visible[i] * 1.12 + 0.02)
      label.textContent +=
        '\n' +
        [o.name || 'Khối', '#' + (o.id ?? target.id), layer, o.source, o.round ? 'Trụ' : 'Hộp'].join(' ') +
        '\nVị trí ' +
        fmt(target.position.toArray()) +
        ' · ' +
        ((o.yaw * 180) / Math.PI).toFixed(1) +
        '°' +
        '\nVa chạm ' +
        fmt(dims) +
        ' · đệm 0 m' +
        (o.visible ? '\nMẫu ' + fmt(o.visible) : '') +
        (warning ? ' ⚠' : '')
    }
  }
}

// Developer probe. Only invoked on demand, never during normal traversal.
export function doorwayHit(scene, origin, direction) {
  const ray = new T.Raycaster(
    origin,
    new T.Vector3(direction, 0, 0),
    0.01,
    direction > 0 ? 11.3 - origin.x : origin.x - 8.45,
  )
  const meshes = []
  scene.traverseVisible((o) => {
    if (o.isMesh) meshes.push(o)
  })
  return ray.intersectObjects(meshes, false)[0]
}
