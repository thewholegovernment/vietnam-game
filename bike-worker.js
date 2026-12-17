import { motorcycle, pack } from './fleet.js'

// Only arrays cross the worker boundary. No second WebGL context or asset files.
self.onmessage = ({ data: { name, options, id } }) => {
  const transfer = []
  const parts = pack(motorcycle(name, options)).map((g) => {
    if (!g) return null
    const part = { index: g.index.array }
    for (const key in g.attributes) part[key] = g.attributes[key].array
    for (const array of Object.values(part)) transfer.push(array.buffer)
    return part
  })
  self.postMessage({ id, parts }, transfer)
}
