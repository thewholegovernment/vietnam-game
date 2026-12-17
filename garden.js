import { bladeMesh } from './botany.js'
import * as T from 'three'

export const wind = { value: 0 }
const lip = new T.TorusGeometry(1, 0.066, 7, 32)
const soil = new T.CylinderGeometry(1, 1, 1, 32)
const gravel = new T.IcosahedronGeometry(1, 0)
const clay = new T.MeshStandardMaterial({ roughness: 0.65 })
export function grow({ blade, leaf, put, rod, r, pick, shadow, plaster, potGeo, detail }) {
  blade.onBeforeCompile = (s) => {
    s.uniforms.time = wind
    s.vertexShader =
      'uniform float time;\n' +
      s.vertexShader
        .replace(
          '#include <uv_vertex>',
          `#include <uv_vertex>
 vec3 anchor=instanceMatrix[3].xyz;
 float variant=fract(dot(anchor,vec3(73.783,41.231,107.11)));
 vMapUv.x+=floor(variant*4.)*.25;`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
 transformed.y+=position.x*(variant-.5)*position.z*.91;
 transformed.x*=.93+variant*.2;`,
        )
        .replace(
          '#include <project_vertex>',
          `#include <project_vertex>
 vec3 root=instanceMatrix[3].xyz;
 float sway=sin(time*1.72+root.x+root.z*1.85)+.32*sin(time*3.1+root.y*5.);
 mvPosition.xyz+=mat3(viewMatrix)*vec3(.008,.002,.003)*sway*(.49+.32*position.z);
 gl_Position=projectionMatrix*mvPosition;`,
        )
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
 float veins=texture2D(map,vMapUv).g;
 outgoingLight*=.73+.35*veins;
 float backlight=max(0.,dot(-normal,normalize(mat3(viewMatrix)*vec3(-.2,.81,-.56))));
 outgoingLight+=diffuseColor.rgb*vec3(.36,.39,.19)*backlight;
 #include <opaque_fragment>`,
    )
  }
  const banana = bladeMesh(1, 14, 6),
    heart = bladeMesh(2, 7),
    petal = bladeMesh(3, 5)
  const green = () => pick([0x466721, 0x718c36, 0x385324, 0x8caa4c, 0x25481f])
  function bloom(x, y, z, scale) {
    for (let i = 0; i < 3; i++) {
      const a = i * 2.094 + x * 3 + y * 2
      put(
        petal,
        blade,
        [0xc02e66, 0xe55071, 0xff98a6][i],
        x + Math.sin(a) * scale * 0.47,
        y,
        z + Math.cos(a) * scale * 0.47,
        scale * 0.7,
        scale * 0.47,
        scale,
        -0.5 + 0.32 * Math.sin(x * 5 + i),
        a,
        0.3,
      )
    }
    put(leaf, blade, 0xffde99, x, y + scale * 0.28, z, 0.006, 0.005, 0.011)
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
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4 + Math.sin(i + y + x) * 0.17,
        t = i / 13,
        l = r(0.31, 0.445) * s
      const X = x + Math.sin(a) * 0.37 * s,
        Y = y + (0.51 + 0.79 * t) * s,
        Z = z + Math.cos(a) * 0.37 * s
      const tilt = 0.56 - t * 1.31,
        roll = r(-0.36, 0.36)
      const base = new T.Vector3(0, -l * 0.18, -l * 0.89).applyEuler(new T.Euler(tilt, a, roll, 'YXZ'))
      rod(0x718033, [x, y + (0.24 + 0.37 * t) * s, z], [X + base.x, Y + base.y, Z + base.z], 0.011 * s)
      put(banana, blade, green(), X, Y, Z, l * 0.37, l * 0.187, l, tilt, a, roll)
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
          (0.057 + 0.016 * Math.cos(i + j)) * s,
          0.021 * s,
          (0.091 + 0.016 * Math.sin(i - j)) * s,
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
    put(lip, clay, pot, x, y + 0.355 * s, z, 0.235 * s, 0.235 * s, 0.267 * s, Math.PI / 2)
    put(lip, clay, pot, x, y + 0.322 * s, z, 0.226 * s, 0.226 * s, 0.101 * s, Math.PI / 2)
    put(soil, plaster, 0x382a1e, x, y + 0.337 * s, z, 0.221 * s, 0.016 * s, 0.221 * s)
    detail(() => {
      for (let j = 0; j < 39; j++) {
        const a = j * 2.399 + y,
          L = Math.sqrt((j + 0.4) / 39) * s * 0.208,
          size = (0.012 + 0.006 * Math.sin(a * 7)) * s
        put(
          gravel,
          clay,
          [0x38251a, 0x57381c, 0x483a29, 0x85705b][j % 4],
          x + L * Math.sin(a),
          y + 0.345 * s,
          z + L * Math.cos(a),
          size,
          0.008 * s,
          size * 0.74,
          0.16,
          a,
          0.37,
        )
      }
    })
    shadow(x, y, z, s * 1.35, s * 1.35)
    shadow(x, y + 0.002, z, s * 0.92, s * 0.92)
    if (y > 1 || s < 0.78) pothos(x, y + 0.344 * s, z, s)
    else if (x < 0 || s > 1.47) palm(x, y + 0.344 * s, z, s)
    else {
      broad(x, y + 0.344 * s, z, s)
      pothos(x, y + 0.344 * s, z, s * 0.73)
    }
  }
  return { plant, bloom, heart }
}
