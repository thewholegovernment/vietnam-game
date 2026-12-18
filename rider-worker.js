import { vehicle } from './people.js'

// Packed traffic vehicles consist of a rigid body and direct mesh children
// for wheels, stand and visor. Transfer just their buffers, never materials.
self.onmessage = ({ data: key }) => {
  const model = vehicle(key % 8, false, undefined, key >= 8)
  const transfer = []
  const parts = [model, ...model.children].map(({ name, geometry, position }) => {
    const index = geometry.index.array
    const attributes = {}
    transfer.push(index.buffer)
    for (const [id, attr] of Object.entries(geometry.attributes)) {
      attributes[id] = attr.array
      transfer.push(attr.array.buffer)
    }
    return { name, index, attributes, position: position.toArray() }
  })
  self.postMessage({ key, parts }, transfer)
}
