import * as T from 'three'

// Masks are in the common reference mesh, before the per-resident proportions.
// This keeps the eyelids and mouth corners attached through head turns.
export function expressions(g) {
  const { rest, cloth } = g.attributes
  const smile = new Float32Array(rest.count * 3),
    shut = new Float32Array(smile.length)
  const bell = (t) => Math.exp(-t * t)
  for (let j = 0; j < rest.count; j++) {
    const X = rest.getX(j),
      x = Math.abs(X),
      y = rest.getY(j),
      z = rest.getZ(j),
      k = 3 * j
    if (cloth.getX(j) || y < 0.59 || z < 0.082) continue
    const corner = bell((x - 0.021) / 0.014) * bell((y - 0.63) / 0.016) * bell((z - 0.14) / 0.023)
    const cheek = bell((x - 0.038) / 0.026) * bell((y - 0.668) / 0.024)
    const lid = bell((x - 0.03) / 0.014) * bell((y - 0.695) / 0.005)
    smile[k] = 0.0033 * Math.sign(X) * corner
    smile[k + 1] = 0.0069 * corner + 0.0028 * cheek + 0.0011 * lid + 0.001 * bell((y - 0.717) / 0.01)
    smile[k + 2] = -0.0029 * corner + 0.0019 * cheek
    const u = (x - 0.03) / 0.016,
      v = y - 0.6995
    if (Math.abs(u) < 1.2 && Math.abs(v) < 0.016 && z > 0.111) {
      const fade = 1 - T.MathUtils.smoothstep(Math.abs(u), 0.57, 1.16)
      const t = fade * (1 - T.MathUtils.smoothstep(Math.abs(v), 0.004, 0.015))
      shut[k + 1] = (v > 0 ? -0.0058 : 0.0026) * t
      shut[k + 2] = 0.0011 * t
    }
  }
  g.morphTargetsRelative = true
  g.morphAttributes.position = [smile, shut].map((a) => new T.BufferAttribute(a, 3))
}

export function eyes(head, meta, oval) {
  const eyes = [],
    gaze = new T.Vector2()
  const white = new T.MeshStandardMaterial({ roughness: 0.32 })
  white.onBeforeCompile = (s) => {
    s.uniforms.gaze = { value: gaze }
    s.vertexShader =
      'varying vec3 eyeP;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\neyeP=position;')
    s.fragmentShader =
      'varying vec3 eyeP;uniform vec2 gaze;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
  vec2 q=eyeP.xy-gaze;
  float d=length(q*vec2(1.,.93));
  float fibre=sin(atan(q.y,q.x)*51.+sin(d*29.));
  vec3 iris=mix(vec3(.008,.004,.003),vec3(.098,.043,.017),(.71+.18*fibre)*smoothstep(.14,.175,d)*(1.-smoothstep(.27,.35,d)));
  vec3 sclera=mix(vec3(.52,.46,.37),vec3(.28,.16,.12),smoothstep(.35,.87,d));
  diffuseColor.rgb=mix(iris,sclera,smoothstep(.337,.37,d))*(1.-.49*smoothstep(-.14,.24,eyeP.y));
  diffuseColor.rgb+=vec3(1.4)*exp(-pow(length(q-vec2(-.115,.075))/.049,2.));
  `,
      )
  }
  const [x, y, z] = meta.eye
  for (const sign of [-1, 1]) {
    const holder = new T.Group()
    head.add(holder)
    holder.position.set(sign * x, y, z)
    oval(holder, white, 0, 0, 0, 0.015, 0.014, 0.01565)
    eyes.push(holder)
  }
  return (t, blink) => {
    gaze.set(0.088 * Math.tanh(5 * Math.sin(0.91 * t)), -0.048 + 0.045 * Math.tanh(4 * Math.sin(0.77 * t)))
    for (const eye of eyes) eye.scale.z = 1 - 0.34 * blink
  }
}
