import { fresh } from './day.mjs'
import { vehicleProfile } from './ownership.mjs'
const legacy = 'hem47.courier.1',
  journal = 'hem47.pending.'
let db
const id = () =>
  crypto.randomUUID?.() ??
  Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => n.toString(16).padStart(8, '0')).join('')
export function valid(s) {
  return (
    !!s &&
    Number.isInteger(s.day) &&
    s.day > 0 &&
    Number.isFinite(s.time) &&
    Number.isFinite(s.cash) &&
    Array.isArray(s.needs) &&
    s.needs.length >= 3 &&
    s.needs.every(Number.isFinite) &&
    Array.isArray(s.history) &&
    Array.isArray(s.inventory) &&
    s.book &&
    typeof s.book === 'object' &&
    (!s.player || [s.player.x, s.player.z, s.player.yaw].every(Number.isFinite)) &&
    (!s.bikes || Object.values(s.bikes).every((b) => b && [b.x, b.z, b.yaw, b.fuel].every(Number.isFinite)))
  )
}
export function makeWorld(name, state = fresh()) {
  if (!valid(state) || typeof name !== 'string' || !name.trim()) throw Error('Invalid world')
  state.vehicle = vehicleProfile(state.vehicle?.modelId, state.vehicle?.colorId)
  return { id: id(), name: name.trim().slice(0, 48), version: 1, updated: Date.now(), seconds: 0, state }
}
function transaction(mode, fn) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('worlds', mode)
    const req = fn(tx.objectStore('worlds'))
    tx.oncomplete = () => resolve(req?.result)
    tx.onabort = () => reject(tx.error)
  })
}
export async function openWorlds() {
  db = await new Promise((resolve, reject) => {
    const r = indexedDB.open('hem47', 1)
    r.onupgradeneeded = () => r.result.createObjectStore('worlds', { keyPath: 'id' })
    r.onsuccess = () => resolve(r.result)
    r.onerror = () => reject(r.error)
  })
  for (const k of Object.keys(localStorage).filter((k) => k.startsWith(journal))) {
    let w
    try {
      w = JSON.parse(localStorage.getItem(k))
    } catch {
      continue
    }
    if (k !== journal + w?.id || !compatible(w)) continue
    await store(w)
  }
  const raw = localStorage.getItem(legacy)
  if (raw && !localStorage.getItem('hem47.migrated')) {
    localStorage.setItem('hem47.legacy.backup', raw)
    let w
    try {
      w = makeWorld('Hẻm 47 · 01', JSON.parse(raw))
    } catch {
      session.legacyError = true
      return
    }
    w.id = 'legacy-1'
    const manual = localStorage.getItem(legacy + '.manual')
    if (manual) {
      try {
        const snapshot = JSON.parse(manual)
        if (valid(snapshot)) w.backup = snapshot
      } catch {}
    }
    if (!(await all()).some((v) => v.id === w.id)) await store(w)
    localStorage.setItem('hem47.migrated', '1')
  }
}
export function compatible(w) {
  return (
    w?.version === 1 &&
    typeof w.name === 'string' &&
    typeof w.id === 'string' &&
    Number.isFinite(w.seconds) &&
    valid(w.state)
  )
}
export const all = async () =>
  (await transaction('readonly', (s) => s.getAll())).sort((a, b) => b.updated - a.updated)
export async function store(w) {
  if (!compatible(w)) throw Error('Invalid world')
  const key = journal + w.id,
    pending = localStorage.getItem(key)
  await transaction('readwrite', (s) => s.put(w))
  if (pending && localStorage.getItem(key) === pending) localStorage.removeItem(key)
}
export function remove(w) {
  localStorage.removeItem(journal + w.id)
  return transaction('readwrite', (s) => s.delete(w.id))
}
export function imported(raw) {
  if (raw.length > 4000000) throw Error('Too large')
  const w = JSON.parse(raw, (k, v) => {
    if (['__proto__', 'prototype', 'constructor'].includes(k)) throw Error('Invalid')
    return v
  })
  if (!compatible(w)) throw Error('Invalid')
  return { ...makeWorld(w.name, w.state), seconds: w.seconds }
}
export const session = {
  world: null,
  enabled: false,
  active: false,
  seconds: 0,
  writing: Promise.resolve(),
  save(state, image) {
    const w = this.world
    if (!this.active || !w) return false
    const next = {
      ...w,
      updated: Date.now(),
      seconds: this.seconds,
      state: JSON.parse(JSON.stringify(state)),
      backup: w.manual || w.state,
      photo: image || w.photo,
    }
    if (image !== undefined) next.manual = next.state
    if (!compatible(next)) return false
    // Synchronous purchase acknowledgement needs a durable write before the bike changes.
    localStorage.setItem(journal + w.id, JSON.stringify(next))
    this.world = next
    this.writing = store(next)
    this.writing.catch(() => window.dispatchEvent(new Event('saveerror')))
    return true
  },
}
