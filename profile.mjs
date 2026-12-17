import { chromium } from 'playwright-core'
import { writeFileSync } from 'node:fs'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--enable-precise-memory-info'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 640, height: 400 },
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  page.on('pageerror', console.error)
  page.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text().slice(0, 400))
  })
  const session = await page.context().newCDPSession(page)
  await session.send('Performance.enable')
  const pauses = []
  session.on('Tracing.dataCollected', ({ value }) => {
    for (const e of value)
      if (e.ph === 'X' && ['MinorGC', 'MajorGC'].includes(e.name)) pauses.push(e.dur / 1000)
  })
  await session.send('Tracing.start', { categories: 'devtools.timeline,v8', transferMode: 'ReportEvents' })
  await page.addInitScript(() => {
    const proto = WebGL2RenderingContext.prototype
    const viewport = proto.viewport
    let width = 0
    proto.viewport = function (x, y, w, h) {
      width = w
      return viewport.call(this, x, y, w, h)
    }
    window.stats = { shaderChars: 0, textureBytes: 0, shadow: 0, shadowCalls: 0 }
    for (const k of [
      'shaderSource',
      'texStorage2D',
      'texStorage3D',
      'drawElementsInstanced',
      'renderbufferStorage',
      'renderbufferStorageMultisample',
    ]) {
      const fn = proto[k]
      proto[k] = function (...a) {
        if (k === 'shaderSource') stats.shaderChars += a[1].length
        else if (k === 'drawElementsInstanced') {
          if (!window.ready && width === 2048) {
            stats.shadow += (a[1] * a[4]) / 3
            stats.shadowCalls++
          }
        } else {
          const ms = k.endsWith('Multisample'),
            i = k.startsWith('tex') || ms ? 2 : 1
          stats.textureBytes +=
            a[i + 1] *
            a[i + 2] *
            (a[i + 3] || 1) *
            (a[i] === this.RGBA16F ? 8 : a[i] === this.RG8 ? 2 : 4) *
            (ms ? a[1] : i === 2 && a[1] > 1 ? 4 / 3 : 1)
        }
        return fn.apply(this, a)
      }
    }
  })
  await page.goto(process.argv[2] || 'http://localhost:5173/', { timeout: 120000 })
  await page.evaluate(async () => {
    Object.assign(window, await import(document.querySelector('script[src*="main.js"]').src))
    window.ready = true
    const gl = renderer.getContext(),
      ext = gl.getExtension('WEBGL_debug_renderer_info')
    const arrays = new Set()
    scene.traverse((o) => {
      if (o.geometry)
        for (const a of [
          o.instanceMatrix,
          o.instanceColor,
          o.geometry.index,
          ...Object.values(o.geometry.attributes),
        ])
          if (a) arrays.add(a.array)
    })
    Object.assign(stats, {
      device: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
      timer: !!gl.getExtension('EXT_disjoint_timer_query_webgl2'),
      geometryBytes: [...arrays].reduce((n, a) => n + a.byteLength, 0),
      programs: renderer.info.programs.length,
      shadowPass: window.shadowStats,
      first: { ...renderer.info.render },
      startup: performance.now(),
    })
  })
  console.log(await page.evaluate(() => stats))
  const metrics = async () =>
    Object.fromEntries(
      (await session.send('Performance.getMetrics')).metrics
        .filter((m) => ['ThreadTime', 'JSHeapUsedSize', 'TaskDuration'].includes(m.name))
        .map((m) => [m.name, m.value]),
    )
  console.log(await metrics())
  for (const [view, x, z, y] of [
    ['start', 0.09, 11.72, 0.014],
    ['cross', 0, 0, -1.57],
    ['return', 0.09, 11.72, 0.014],
  ]) {
    const result = await page.evaluate(
      ([x, z, y]) => {
        camera.position.set(x, 1.5, z)
        camera.rotation.set(0.084, y, 0)
        const gl = renderer.getContext(),
          pixel = new Uint8Array(4),
          sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
        sync()
        const timer = gl.getExtension('EXT_disjoint_timer_query_webgl2')
        if (timer) {
          window.query = gl.createQuery()
          gl.beginQuery(timer.TIME_ELAPSED_EXT, query)
        }
        const t = performance.now()
        render()
        const cpu = performance.now() - t
        if (timer) gl.endQuery(timer.TIME_ELAPSED_EXT)
        sync()
        const wall = performance.now() - t,
          groups = {}
        scene.traverseVisible((o) => {
          if (o.isInstancedMesh) {
            const g = o.geometry,
              k = g.userData.row != null ? 'leaf' : g.attributes.finish ? 'bike' : g.type
            groups[k] = (groups[k] || 0) + ((g.index?.count || g.attributes.position.count) * o.count) / 3
          }
        })
        return {
          cpu,
          wall,
          groups,
          ...renderer.info.render,
          heap: performance.memory.usedJSHeapSize,
          image: renderer.domElement.toDataURL(),
        }
      },
      [x, z, y],
    )
    writeFileSync(
      '/tmp/' + (process.argv[3] || 'after') + view + '.png',
      Buffer.from(result.image.split(',')[1], 'base64'),
    )
    result.gpuMs = await page.evaluate(async () => {
      const gl = renderer.getContext(),
        timer = gl.getExtension('EXT_disjoint_timer_query_webgl2')
      if (!timer) return null
      for (let i = 0; i < 100; i++) {
        if (gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) {
          const value = gl.getParameter(timer.GPU_DISJOINT_EXT)
            ? null
            : gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6
          gl.deleteQuery(query)
          return value
        }
        await new Promise((resolve) => setTimeout(resolve, 10))
      }
      gl.deleteQuery(query)
      return null
    })
    delete result.image
    console.log(view, result)
  }
  console.log(await metrics())
  const finished = new Promise((resolve) => session.once('Tracing.tracingComplete', resolve))
  await session.send('Tracing.end')
  await finished
  console.log({ gcEvents: pauses.length, gcMs: pauses.reduce((a, b) => a + b, 0) })
} finally {
  await browser.close()
}
