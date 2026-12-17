import { dusk } from './evening.js'
import * as T from 'three'

// Shelf-pack labels once and draw each atlas with one instanced plane.
export function signage(scene) {
  const size = 2048
  let atlas,
    ctx,
    x = size,
    y = size,
    row = 0
  const pages = []
  function add(map, matrix) {
    const { width: w, height: h } = map.image
    if (x + w + 4 > size) {
      y += row
      x = 0
      row = 0
    }
    if (y + h + 4 > size) {
      const c = document.createElement('canvas')
      c.width = c.height = size
      ctx = c.getContext('2d')
      atlas = { map: new T.CanvasTexture(c), labels: [] }
      atlas.map.colorSpace = T.SRGBColorSpace
      atlas.map.anisotropy = 4
      pages.push(atlas)
      x = 0
      y = 0
      row = 0
    }
    ctx.drawImage(map.image, x + 2, y + 2)
    atlas.labels.push({
      matrix,
      rect: [(x + 2.5) / size, 1 - (y + h + 1.5) / size, (w - 1) / size, (h - 1) / size],
    })
    x += w + 4
    row = Math.max(row, h + 4)
  }
  function finish() {
    for (const { map, labels } of pages) {
      const geo = new T.PlaneGeometry()
      const uv = new T.InstancedBufferAttribute(new Float32Array(labels.length * 4), 4)
      geo.setAttribute('labelRect', uv)
      const mat = new T.MeshStandardMaterial({ map })
      mat.onBeforeCompile = (s) => {
        s.uniforms.night = dusk
        s.fragmentShader =
          'uniform float night; varying float backlight;\n' +
          s.fragmentShader.replace(
            '#include <opaque_fragment>',
            'outgoingLight+=night*backlight*diffuseColor.rgb*(.86+.24*sin(vMapUv.y*167.));\n#include <opaque_fragment>',
          )
        s.vertexShader =
          'varying float backlight;attribute vec4 labelRect;\n' +
          s.vertexShader.replace(
            '#include <uv_vertex>',
            `#include <uv_vertex>
 backlight=length(instanceMatrix[0].xyz)>.76?1.22:.08;
 vMapUv=labelRect.xy+vMapUv*labelRect.zw;`,
          )
      }
      const mesh = new T.InstancedMesh(geo, mat, labels.length)
      labels.forEach(({ matrix, rect }, i) => {
        mesh.setMatrixAt(i, matrix)
        uv.setXYZW(i, ...rect)
      })
      mesh.receiveShadow = true
      scene.add(mesh)
    }
  }
  return { add, finish }
}
