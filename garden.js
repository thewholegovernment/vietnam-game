import * as T from 'three'

export const wind = { value: 0 }
export function grow({ blade, leaf, put, rod, r, pick, shadow, plaster, potGeo }) {
  blade.onBeforeCompile = (s) => {
    s.uniforms.time = wind
    s.vertexShader =
      'uniform float time;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
 vec3 root=instanceMatrix[3].xyz;
 float sway=sin(time*1.72+root.x+root.z*1.85)+.32*sin(time*3.1+root.y*5.);
 mvPosition.xyz+=mat3(viewMatrix)*vec3(.008,.002,.003)*sway*(uv.y+.12);
 gl_Position=projectionMatrix*mvPosition;`,
      )
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
 float backlight=max(0.,dot(-normal,normalize(mat3(viewMatrix)*vec3(-.2,.81,-.56))));
 outgoingLight+=diffuseColor.rgb*vec3(.27,.29,.12)*backlight;
 #include <opaque_fragment>`,
    )
  }
  function foliage(ratio, curve, notch) {
    const g = new T.PlaneGeometry(2, 2, 2, 9)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        z = pos.getY(i),
        f = Math.pow(Math.max(0.0001, 1 - z * z), ratio)
      const width = f * (1 - 0.18 * z) * (notch && i % 17 === 0 ? 0.61 : 1)
      pos.setXYZ(
        i,
        x * width,
        curve * (0.6 - 1.6 * z * z) + 0.61 * Math.abs(x) * f + 0.19 * x * Math.cos(z * 11),
        z,
      )
    }
    g.computeVertexNormals()
    return g
  }
  const banana = foliage(0.39, 1.3, true),
    heart = foliage(0.57, 0.74, false)
  const petal = foliage(0.75, 0.35, false)
  const green = () => pick([0x466721, 0x718c36, 0x385324, 0x8caa4c, 0x25481f])
  function bloom(x, y, z, scale) {
    for (let i = 0; i < 3; i++) {
      const a = i * 2.094 + y
      put(
        petal,
        blade,
        [0xc02e66, 0xe55071, 0xff98a6][i],
        x + Math.sin(a) * scale * 0.47,
        y,
        z + Math.cos(a) * scale * 0.47,
        scale * 0.7,
        scale * 0.33,
        scale,
        -0.64,
        a,
        0.3,
      )
    }
    put(leaf, blade, 0xffde99, x, y + scale * 0.28, z, 0.009, 0.009, 0.011)
  }
  function palm(x, y, z, s) {
    for (let j = 0; j < 10; j++) {
      const a = j * 2.4,
        dx = Math.sin(a) * s,
        dz = Math.cos(a) * s,
        h = r(0.44, 1.27),
        reach = r(0.38, 0.72)
      let p = [x, y, z]
      for (let i = 1; i <= 12; i++) {
        const t = i / 12,
          q = [x + dx * reach * t * t, y + s * h * (1.9 * t - 1.17 * t * t), z + dz * reach * t * t]
        rod(0x687334, p, q, (0.009 - 0.005 * t) * s)
        p = q
        if (i < 4) continue
        for (const sign of [-1, 1]) {
          const length = (0.17 - 0.09 * t) * s,
            angle = a + sign * (1.48 - t * 0.68)
          put(
            leaf,
            blade,
            green(),
            q[0] + Math.sin(angle) * length,
            q[1] - 0.027 * s,
            q[2] + Math.cos(angle) * length,
            0.024 * s,
            0.016 * s,
            length,
            0.42 * t,
            angle,
            0.24 * sign,
          )
        }
      }
    }
  }
  function broad(x, y, z, s) {
    rod(0x6d763a, [x, y, z], [x, y + 0.655 * s, z], 0.05 * s)
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4,
        t = i / 10,
        l = r(0.31, 0.445) * s
      const X = x + Math.sin(a) * 0.37 * s,
        Y = y + (0.51 + 0.79 * t) * s,
        Z = z + Math.cos(a) * 0.37 * s
      rod(0x7d9138, [x, y + 0.38 * s, z], [X, Y - 0.046 * s, Z], 0.009 * s)
      put(banana, blade, green(), X, Y, Z, l * 0.34, l * 0.187, l, 0.56 - t * 1.31, a, r(-0.65, 0.65))
    }
  }
  function pothos(x, y, z, s) {
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4
      let p = [x, y, z]
      for (let j = 1; j <= 7; j++) {
        const u = j * 0.051 * s,
          angle = a + (j % 2 ? 0.54 : -0.54)
        const q = [x + Math.sin(a) * u, y + 0.95 * u - (2.85 * u * u) / s, z + Math.cos(a) * u]
        rod(0x577627, p, q, 0.004 * s)
        put(
          heart,
          blade,
          green(),
          q[0] + 0.061 * Math.sin(angle) * s,
          q[1],
          q[2] + 0.061 * Math.cos(angle) * s,
          0.065 * s,
          0.021 * s,
          0.094 * s,
          0.24 * j - 0.78,
          angle,
          0.23,
        )
        p = q
      }
    }
  }
  function plant(x, y, z, s) {
    const pot = pick([0xb66343, 0x753926, 0x445556, 0xc0ad8e])
    put(potGeo, plaster, pot, x, y + 0.18 * s, z, 0.235 * s, 0.36 * s, 0.235 * s)
    rod(pot, [x, y + 0.321 * s, z], [x, y + 0.358 * s, z], 0.248 * s)
    rod(0x2d2017, [x, y + 0.36 * s, z], [x, y + 0.369 * s, z], 0.216 * s)
    shadow(x, y, z, s * 1.35, s * 1.35)
    shadow(x, y + 0.002, z, s * 0.92, s * 0.92)
    if (y > 1 || s < 0.78) pothos(x, y + 0.362 * s, z, s)
    else if (x < 0 || s > 1.47) palm(x, y + 0.36 * s, z, s)
    else {
      broad(x, y + 0.36 * s, z, s)
      pothos(x, y + 0.36 * s, z, s * 0.73)
    }
  }
  return { plant, bloom, heart }
}
