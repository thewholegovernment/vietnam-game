import * as T from 'three'

// Sweep the spine from tail base through rib cage, throat and muzzle.
// Bind adjacent rings to the two bones on either side of each joint.
export function companion(cat, coat, shade) {
  const root = new T.Group(),
    body = new T.Group(),
    bones = []
  const bone = (name, parent, x, y, z) => {
    const b = new T.Bone()
    b.name = name
    b.position.set(x, y, z)
    parent?.add(b)
    bones.push(b)
    return b
  }
  const hip = bone('Spine', null, 0, 0, 0),
    head = bone('Neck', hip, 0, 0.075, 0.215),
    tail = bone('Tail', hip, 0, 0.04, -0.249)
  const tip = bone('Tip', tail, 0, 0.06, -0.158)
  const pos = [],
    rgb = [],
    index = [],
    indices = [],
    weights = []
  const ring = 12
  function sweep(rows, alongY, base, end, color) {
    const start = pos.length / 3
    for (const [j, [x, y, z, w, d, blend]] of rows.entries()) {
      // Tilt each tail ring with its tangent, including the upright tip.
      const prev = rows[Math.max(j - 1, 0)],
        next = rows[Math.min(j + 1, rows.length - 1)]
      const angle = base === tail ? Math.atan2(next[1] - prev[1], prev[2] - next[2]) : 0
      for (let k = 0; k < ring; k++) {
        const a = (k * 2 * Math.PI) / ring,
          s = Math.sin(a),
          c = Math.cos(a)
        pos.push(
          x + w * c,
          y + (alongY ? 0 : d * s * Math.cos(angle)),
          z + (alongY ? d * s : d * s * Math.sin(angle)),
        )
        const tint = new T.Color(!alongY && s < -0.65 && base === hip ? 0xeddfc9 : color)
        const stripe = cat && !alongY && s > 0.05 && j % 3 === 1 ? 0.66 : 1
        rgb.push(...tint.multiplyScalar(stripe * (0.94 + 0.06 * Math.cos(13 * j + 5 * k))).toArray())
        indices.push(bones.indexOf(base), bones.indexOf(end), 0, 0)
        weights.push(1 - blend, blend, 0, 0)
        const i = start + j * ring + k,
          n = start + j * ring + ((k + 1) % ring)
        if (j) index.push(i - ring, n - ring, i, i, n - ring, n)
      }
    }
  }
  sweep(
    [
      [0, 0, -0.305, 0.004, 0.01, 0],
      [0, 0, -0.265, 0.083, 0.11, 0],
      [0, 0, -0.2, 0.114, 0.132, 0],
      [0, 0.018, -0.116, 0.113, 0.115, 0],
      [0, 0.014, -0.045, 0.105, 0.109, 0],
      [0, 0.003, 0.064, 0.119, 0.139, 0],
      [0, 0.01, 0.155, 0.118, 0.151, 0.08],
      [0, 0.051, 0.207, 0.098, 0.137, 0.32],
      [0, 0.114, 0.241, 0.087, 0.116, 0.75],
      [0, 0.155, 0.281, 0.098, 0.106, 1],
      [0, 0.166, 0.328, 0.101, 0.1, 1],
      [0, 0.151, 0.37, 0.083, 0.08, 1],
      [0, 0.13, 0.398, 0.061, 0.048, 1],
      [0, 0.126, cat ? 0.414 : 0.461, 0.041, 0.034, 1],
      [0, 0.13, cat ? 0.417 : 0.47, 0.001, 0.001, 1],
    ],
    false,
    hip,
    head,
    coat,
  )
  sweep(
    [
      [0, 0.04, -0.241, 0.032, 0.035, 0],
      [0, 0.034, -0.32, 0.026, 0.026, 0],
      [0, 0.07, -0.41, 0.022, 0.023, 0.4],
      [0, 0.14, -0.49, 0.019, 0.021, 1],
      [0, cat ? 0.31 : 0.195, -0.532, 0.016, 0.017, 1],
      [0, cat ? 0.399 : 0.207, -0.519, 0.014, 0.014, 1],
      [0, cat ? 0.425 : 0.203, -0.5, 0.002, 0.003, 1],
    ],
    false,
    tail,
    tip,
    coat,
  )
  // Colour the inner ear on the same skinned surface.
  for (const s of [-1, 1]) {
    const first = rgb.length
    sweep(
      [
        [s * 0.061, 0.208, 0.307, 0.041, 0.035, 0],
        [s * 0.067, 0.244, 0.305, 0.039, 0.027, 0],
        [s * 0.077, 0.279, 0.298, 0.027, 0.017, 0],
        [s * 0.091, cat ? 0.322 : 0.337, 0.284, 0.006, 0.007, 0],
        [s * 0.092, cat ? 0.326 : 0.342, 0.283, 0.001, 0.001, 0],
      ],
      true,
      head,
      head,
      coat,
    )
    for (let k = 0; k < 4; k++)
      for (let i = 2; i < 5; i++)
        new T.Color(k === 1 ? 0x713d2c : 0xc2896b).toArray(rgb, first + 3 * (k * ring + i))
  }
  const legs = []
  for (const s of [-1, 1])
    for (const f of [-1, 1]) {
      const x = s * 0.075,
        z = f * 0.175
      const leg = bone('Shoulder ' + s + f, hip, x, 0, z),
        knee = bone('Hock ' + s + f, leg, 0, -0.142, -f * 0.022)
      const paw = bone('Paw ' + s + f, knee, 0, -0.102, f * 0.022)
      legs.push({ leg, knee, paw, f })
      sweep(
        [
          [x, 0.079, z, 0.012, 0.018, 0],
          [x, -0.019, z, 0.049, f < 0 ? 0.088 : 0.06, 0],
          [x, -0.103, z - f * 0.019, 0.039, 0.046, 0.13],
          [x, -0.142, z - f * 0.022, 0.027, 0.032, 0.5],
          [x, -0.187, z - 0.022, 0.021, 0.023, 1],
          [x, -0.244, z, 0.018, 0.021, 1],
          [x, -0.257, z + 0.016, 0.03, 0.044, 1],
          [x, -0.281, z + 0.018, 0.032, 0.047, 1],
          [x, -0.286, z + 0.016, 0.01, 0.02, 1],
        ],
        true,
        leg,
        knee,
        coat,
      )
      // Anchor the last three toe rings to a level paw. Blend at the ankle.
      for (let k = 0; k < 4 * ring; k++) {
        const offset = indices.length - 4 * (k + 1)
        indices[offset] = bones.indexOf(knee)
        indices[offset + 1] = bones.indexOf(paw)
        weights[offset] = k >= 3 * ring ? 0.5 : 0
        weights[offset + 1] = 1 - weights[offset]
      }
    }
  const geo = new T.BufferGeometry()
  for (const [name, a, n] of [
    ['position', pos, 3],
    ['color', rgb, 3],
    ['skinIndex', indices, 4],
    ['skinWeight', weights, 4],
  ])
    geo.setAttribute(
      name,
      name === 'skinIndex' ? new T.Uint16BufferAttribute(a, n) : new T.Float32BufferAttribute(a, n),
    )
  geo.setIndex(index)
  geo.computeVertexNormals()
  const fur = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, side: T.DoubleSide })
  // Bind the grain to rest coordinates, so the pattern bends with the skin.
  fur.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 furSite;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfurSite=position;')
    shader.fragmentShader =
      'varying vec3 furSite;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      vec3 hairs=floor(furSite*vec3(465.,442.,176.));
      float grain=fract(52.982*fract(dot(hairs,vec3(.06711,.00584,.0971))));
      diffuseColor.rgb*=.82+.36*grain;
      float mask=length((furSite-vec3(0.,.137,.46))*vec3(8.,8.,6.));
      diffuseColor.rgb*=1.-.62*(1.-smoothstep(.19,.51,mask));
    `,
      )
  }
  const mesh = new T.SkinnedMesh(geo, fur)
  mesh.add(hip)
  mesh.bind(new T.Skeleton(bones))
  mesh.frustumCulled = false
  const eyes = []
  const black = new T.MeshStandardMaterial({ color: 0x221916, roughness: 0.32 })
  for (const s of [-1, 1]) {
    const eye = new T.Mesh(new T.SphereGeometry(0.013, 10, 7), black)
    eye.position.set(s * 0.05, 0.106, 0.165)
    head.add(eye)
    const fleck = new T.Mesh(new T.SphereGeometry(0.003, 6, 4), new T.MeshBasicMaterial({ color: 0xf4efce }))
    fleck.position.set(0.005, 0.006, 0.01)
    eye.add(fleck)
    eyes.push(eye)
  }
  const nose = new T.Mesh(new T.SphereGeometry(0.021, 12, 8), black)
  nose.scale.set(1.2, 0.72, 0.8)
  nose.position.set(0, 0.067, cat ? 0.197 : 0.25)
  head.add(nose)
  const shadow = new T.Mesh(new T.PlaneGeometry(0.57, 0.98), shade)
  shadow.rotation.x = -Math.PI / 2
  body.add(mesh)
  root.add(body, shadow)
  root.scale.setScalar(cat ? 0.66 : 1)
  let phase = 0,
    sleep = 0,
    rest = 0
  return {
    root,
    body,
    head,
    legs,
    shadow,
    animate(t, dt, down, step, dist, night = false) {
      sleep += ((night ? down : 0) - sleep) * (1 - Math.exp(-dt * 3))
      const groom = cat ? rest * (1 - sleep) * Math.max(0, Math.sin(0.48 * t)) ** 6 : 0
      for (const eye of eyes) eye.scale.y = 1 - 0.93 * Math.max(sleep, Math.max(0, Math.cos(t * 1.36)) ** 180)
      if (sleep > 0.5) root.userData.activity = 'ngủ'
      else if (groom > 0.38) root.userData.activity = 'liếm lông'

      rest += (down - rest) * (1 - Math.exp(-dt * 6))
      phase += Math.min(0.1, dist) * 16
      body.position.y = 0.286 - 0.142 * rest + 0.002 * Math.sin(t * 3)
      head.rotation.y = 0.39 * Math.sin(0.91 * t) * (1 - sleep) + groom * 1.18
      head.rotation.x =
        0.45 * rest +
        0.22 * sleep +
        groom * (0.57 + 0.13 * Math.sin(9 * t)) +
        0.1 * Math.sin(t * 2.4) +
        0.24 * Math.max(0, Math.sin(t * 0.76)) ** 8
      tail.rotation.x = -sleep * (cat ? 1.02 : 0.7)
      tail.rotation.y = (cat ? 0.39 : 0.59) * Math.sin(t * (cat ? 2 : 6)) * (1 - 0.7 * rest)
      tip.rotation.y = 0.39 * Math.sin(t * 3 - 1) * (1 - sleep)
      legs.forEach(({ leg, knee, paw, f }, i) => {
        const a = phase + (i === 0 || i === 3 ? 0 : Math.PI)
        const swing = Math.sin(a) * step * 0.41,
          lift = Math.max(0, Math.cos(a)) * step
        leg.rotation.x = (i % 2 ? -1.16 : -0.92) * rest + swing + 0.36 * lift
        knee.rotation.x = -0.63 * lift + (i % 2 ? -0.06 : 2.24) * rest
        const upper = leg.rotation.x,
          lower = upper + knee.rotation.x
        paw.rotation.x = -lower
        const ankleY =
          -0.142 * Math.cos(upper) - 0.102 * Math.cos(lower) + f * 0.022 * (Math.sin(upper) - Math.sin(lower))
        leg.position.y = 0.042 - body.position.y - ankleY + 0.023 * lift
      })
    },
  }
}
