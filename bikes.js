import { paintPlate } from './plate.js'
import { distantMesh } from './street-lod.js'
import { roadFinish } from './patina.js'
import * as T from 'three'
import { motorcycle, pack, packedMaterial, fleet } from './fleet.js'

// House numbers are stable across seeds. Yaw is relative to the outward normal.
const parking = {
  80: ['Wave', 1, 0.11, 0.19, 0.11, 'helmet', 0.48],
  81: ['Vision', 0, 3.08, -0.16, 0.12, '', 0.24],
  82: ['AirBlade', 2, 3.28, 0.18, 0.09, '', 0.27],
  83: ['Dream', 1, -0.15, -0.24, 0.13, '', 0.67],
  84: ['Exciter', 0, 3, 0.15, 0.12, '', 0.25],
  74: ['Wave', 1, 1.57, 0.14, 0.1, 'helmet', 0.4],
  75: ['Vision', 1, -1.57, 0.15, 0.13, '', 0.3],
  76: ['Dream', 0, 1.54, 0.14, 0.12, '', 0.45],
  ...Object.fromEntries(
    [
      'Vision',
      'Wave',
      'SHMode',
      'Dream',
      'AirBlade',
      'Wave',
      'Exciter',
      'Vision',
      'AirBlade',
      'SHMode',
      'Wave',
      'Vision',
    ].map((name, i) => [
      60 + i,
      [name, i % 3, 2.67 + 0.18 * Math.sin(i), 0.18, i % 2 ? 0.1 : 0, i % 4 === 1 ? 'helmet' : '', 0.31],
    ]),
  ),
  2: ['Dream', 0, 1.32, -0.19, 0.13, '', 0.97],
  6: ['AirBlade', 1, -1.48, 0.18, 0, 'phone', 0.17],
  10: ['Wave', 1, 1.96, -0.19, 0.1, '', 0.65],
  14: ['Exciter', 0, -1.23, 0.2, 0.12, '', 0.11],
  18: ['SHMode', 1, 1.37, -0.18, 0, 'helmet', 0.16],
  22: ['Vision', 1, -1.76, 0.21, 0.14, '', 0.46],
  26: ['Vision', 0, 1.24, -0.23, 0.12, 'helmet', 0.18],
  30: ['Dream', 1, -1.86, 0.14, 0, 'poncho', 0.94],
  34: ['AirBlade', 0, 1.61, -0.2, 0.11, '', 0.09],
  38: ['Wave', 0, 2.73, 0.17, 0, 'helmet', 0.34],
  39: ['SHMode', 0, 2.78, -0.15, 0.11, '', 0.12],
  42: ['Exciter', 1, -1.53, 0.19, 0, 'phone', 0.57],
}
export function motorcycles({ local, register, scene, shade }) {
  const materials = [roadFinish(), packedMaterial(true)]
  return (id, x, z) => {
    const [name, variant, yaw, turn, lean, gear, age] = parking[id]
    const options = { id, weathered: true, variant, turn, lean, gear, age }
    const root = new T.Group()
    const source = motorcycle(name, { ...options, low: true })
    const parts = pack(source).map((g, i) => {
      if (!g) return null
      const m = new T.Mesh(g, materials[i])
      m.receiveShadow = true
      root.add(m)
      return m
    })
    let low = parts.map((m) => m?.geometry)
    let full
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 378
    paintPlate(canvas.getContext('2d'), 512, 378, id)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    const plate = new T.Mesh(new T.PlaneGeometry(0.18, 0.133), new T.MeshStandardMaterial({ map }))
    plate.position.set(
      -0.544 * Math.sin(lean),
      0.544 * Math.cos(lean),
      source.userData.plateZ * 0.001 - 0.014,
    )
    plate.rotation.set(0, Math.PI, -lean)
    root.add(plate)
    const shadow = new T.Mesh(new T.PlaneGeometry(1.17, 2.52), shade)
    shadow.rotation.x = -Math.PI / 2
    shadow.position.y = 0.012
    root.add(shadow)
    scene.add(root)
    let requested = false,
      revision = 0
    local(x, 0, z, yaw, () =>
      register(id, materials, {
        name,
        options,
        root,
        colorId: variant,
        prepare(record) {
          const next = { id, variant: record.colorId, age: 0.02, weathered: true, turn: 0, lean: 0 }
          const rig = motorcycle(record.name, { ...next, low: true })
          const gs = pack(rig)
          const commit = () => {
            revision++
            requested = false
            for (const g of new Set([...low, ...(full || []), ...parts.map((m) => m?.geometry)])) g?.dispose()
            low = gs
            full = null
            parts.forEach((m, i) => {
              if (m) m.geometry = gs[i]
            })
            plate.position.set(0, 0.544, rig.userData.plateZ * 0.001 - 0.014)
            plate.rotation.set(0, Math.PI, 0)
            Object.assign(options, next)
          }
          commit.cancel = () => gs.forEach((g) => g?.dispose())
          return commit
        },
        detail(near, distance = 0) {
          plate.visible = near
          parts.forEach((m, i) => {
            if (!m) return
            m.geometry =
              near && full?.[i] ? full[i] : !i && distance > 12 ? distantMesh(low[i], 0.025) : low[i]
          })
          if (!near) return
          if (requested) return
          requested = true
          const version = revision
          queueBike(id + ':' + version, this.name, { ...options }, (gs) => {
            if (version === revision) full = gs
            else gs.forEach((g) => g?.dispose())
          })
        },
      }),
    )
  }
}
let worker
const pending = new Map()
function queueBike(id, name, options, done) {
  if (pending.has(id)) return
  if (!worker) {
    worker = new Worker(new URL('./bike-worker.js', import.meta.url), { type: 'module' })
    worker.onmessage = ({ data: { id, parts } }) => {
      const meshes = parts.map((part) => {
        if (!part) return null
        const g = new T.BufferGeometry()
        g.setIndex(new T.BufferAttribute(part.index, 1))
        for (const k in part) if (k !== 'index') g.setAttribute(k, new T.BufferAttribute(part[k], 3))
        return g
      })
      pending.get(id).done(meshes)
      pending.delete(id)
      if (!pending.size) {
        worker.terminate()
        worker = null
      }
      dispatchEvent(new Event('bike-ready'))
    }
    worker.onerror = () => {
      worker.terminate()
      worker = null
      for (const job of pending.values()) job.done(pack(motorcycle(job.name, job.options)))
      pending.clear()
      dispatchEvent(new Event('bike-ready'))
    }
  }
  pending.set(id, { name, options, done })
  worker.postMessage({ id, name, options })
}
