import * as T from 'three'
import { motorcycle, pack, packedMaterial, fleet } from './fleet.js'

// House numbers are stable across seeds. Yaw is relative to the outward normal.
const parking = {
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
  2: ['Dream', 0, 1.32, -0.19, 0.13, '', 0.52],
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
export function motorcycles({ local, put, sign, shadow, register }) {
  const materials = [packedMaterial(false), packedMaterial(true)]
  return function bike(id, offset, depth) {
    const [name, variant, yaw, turn, lean, gear, age] = parking[id]
    local(offset, 0, depth, yaw, () => register(id, materials))
    if (id === 2) return
    const options = { variant, turn, lean, gear, age }
    const bike = motorcycle(name, { ...options, low: true })
    const lo = pack(bike)
    let full = null
    const request = () => {
      if (!full)
        queueBike(id, name, options, (parts) => {
          full = parts
        })
    }
    const half = fleet[name][0] / 2000
    local(offset, -0.006, depth, yaw, () => {
      lo.forEach((g, i) => {
        if (!g) return
        g.userData.request = request
        g.userData.detail = () => full?.[i]
        put(g, materials[i], 0xffffff, 0, 0, 0, 1, 1, 1)
      })
      shadow(0, 0.005, 0, 1.17, 2.52)
      shadow(0, 0.006, 0, 0.72, 2.03)
      for (const z of [-half, half]) shadow(0, 0.007, z, 0.34, 0.6)
      if (lean) shadow(-0.25, 0.006, -0.292, 0.16, 0.12)
      else for (const x of [-0.131, 0.131]) shadow(x, 0.006, -0.246, 0.13, 0.13)
      sign(
        -0.544 * Math.sin(lean),
        0.544 * Math.cos(lean),
        bike.userData.plateZ * 0.001 - 0.014,
        0.18,
        0.133,
        '#ebe9da',
        '#131618',
        '59-' + String.fromCharCode(75 + (id % 9)) + '2',
        String(231 + id * 9) + '.' + String((31 + id) % 100).padStart(2, '0'),
        Math.PI,
        -lean,
      )
    })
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
