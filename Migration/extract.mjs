// Temporary instrumentation of Vite responses, never edits the source game.
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { writeFileSync, mkdirSync } from 'node:fs'
import { catalog } from '../catalog.mjs'
const dir = 'Unreal/Hem47/Content/Migration/'
mkdirSync(dir, { recursive: true })
const server = await createServer({
  server: { port: 5196, strictPort: true, hmr: false },
  plugins: [
    {
      name: 'capture',
      enforce: 'pre',
      transform(src, id) {
        if (id.endsWith('/main.js'))
          return src.replace(
            'labels.finish()',
            'window.capture={batches,cube,restaurants,garage};throw Error("Captured")',
          )
        if (id.endsWith('/rental.js'))
          return src.replace(
            'const moving = shape',
            'window.roomCapture={scene,leaf};return;const moving = shape',
          )
      },
    },
  ],
})
await server.listen()
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({ viewport: { width: 320, height: 180 } })
  p.on('pageerror', (e) => console.log(e.message.slice(0, 160)))
  await p.goto('http://localhost:5196/?quality=Mobile', { waitUntil: 'domcontentloaded' })
  await p.waitForFunction(() => window.capture, null, { timeout: 120000 })
  await p.exposeFunction('emitFile', (name, data) => {
    if (!/^[a-zA-Z0-9]+$/.test(name)) throw Error()
    writeFileSync(dir + name + '.h47', Buffer.from(data, 'base64'))
  })
  const meta = await p.evaluate(async (ids) => {
    const T = await import('/node_modules/three/build/three.module.js')
    const { rental } = await import('/rental.js'),
      { Lane } = await import('/drive.mjs'),
      { locations } = await import('/missions.mjs'),
      { motorcycle } = await import('/fleet.js')
    const { batches, cube, restaurants, garage } = window.capture
    const stats = {}
    // Unindexed triangles. In UE, front faces use clockwise winding.
    let floats = []
    const v = new T.Vector3(),
      n = new T.Vector3(),
      normal = new T.Matrix3(),
      color = new T.Color()
    function add(g, m, c, bike = false, paint = false) {
      const a = g.attributes
      if (!a.position || !a.normal) return
      normal.getNormalMatrix(m)
      color.set(c)
      const sign = bike ? 1 : -1
      for (let j = 0; j < (g.index?.count ?? a.position.count); j++) {
        const i = g.index ? g.index.getX(j) : j
        v.fromBufferAttribute(a.position, i).applyMatrix4(m)
        n.fromBufferAttribute(a.normal, i).applyNormalMatrix(normal)
        if (a.color) color.fromBufferAttribute(a.color, i)
        floats.push(
          sign * v.z * 100,
          -sign * v.x * 100,
          v.y * 100,
          sign * n.z,
          -sign * n.x,
          n.y,
          paint ? -1 - color.r : color.r,
          color.g,
          color.b,
        )
      }
    }
    async function flush(name) {
      const bytes = new Uint8Array(new Float32Array(floats).buffer)
      if (!bytes.length || bytes.length % 108 || !floats.every(Number.isFinite)) throw Error(name)
      let s = ''
      for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192))
      await window.emitFile(name, btoa(s))
      stats[name] = bytes.length / 108
      floats = []
    }
    rental(new T.Scene(), new T.Camera(), new Lane())
    const { scene, leaf } = window.roomCapture
    scene.traverse((o) => {
      if (o.isMesh && o.parent !== leaf && !o.material.transparent)
        add(o.geometry, o.matrixWorld, o.material.color)
    })
    await flush('Room')
    leaf.traverse((o) => {
      if (o.isMesh) add(o.geometry, o.matrixWorld, o.material.color)
    })
    await flush('Door')
    for (const { geo, list, mat } of batches.values()) {
      if (mat.transparent || geo !== cube) continue
      for (const [m, c] of list) {
        const [x, y, z] = m.elements.slice(12)
        if (Math.abs(x) > 8 || z < -6 || z > 20 || y > 14 || (x > 2 && Math.abs(z - 7.37) < 2.01)) continue
        add(geo, m, c ?? mat.color)
      }
    }
    await flush('Street')
    for (const { geo, list, mat } of batches.values()) {
      if (mat.transparent || geo === cube || !geo.attributes.normal) continue
      for (const [m, c] of list) {
        const [x, y, z] = m.elements.slice(12)
        if (x > 1 && x < 2.05 && Math.abs(z - 4) < 0.93 && y < 1.15) add(geo, m, c ?? mat.color)
      }
    }
    await flush('Cafe')
    const { resident } = await import('/people.js')
    const customer = resident(18, 'vendor', new T.MeshStandardMaterial({ vertexColors: true }))
    customer.userData.select(1)
    customer.position.set(1.09, 0, -4)
    customer.rotation.y = -Math.PI / 2
    customer.updateMatrixWorld(true)
    add(customer.geometry, customer.matrixWorld, 0xffffff)
    await flush('Thao')
    for (const id of ids) {
      const b = motorcycle(id, { low: true })
      b.updateMatrixWorld(true)
      const steer = b.getObjectByName('Steering')
      for (const front of [false, true]) {
        b.traverse((o) => {
          if (!o.isMesh || o.material.transparent) return
          let a = o
          while (a && a !== steer) a = a.parent
          if (Boolean(a) === front)
            add(o.geometry, o.matrixWorld, o.material.color, true, o.material.name === 'Sơn thân xe')
        })
        await flush(id + (front ? 'Front' : 'Body'))
      }
    }
    return {
      stats,
      shops: locations(restaurants),
      garage: garage.map(({ id, name, pose }) => ({ id, name, pose })),
    }
  }, Object.keys(catalog))
  console.log(
    meta.stats,
    meta.garage.find((b) => b.id === 2),
  )
  writeFileSync('Migration/scene.json', JSON.stringify(meta, null, 2))
} finally {
  await browser.close()
  await server.close()
}
