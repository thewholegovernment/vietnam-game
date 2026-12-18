import * as T from 'three'
// A recessed folding gate and tiled plinth. Keep the subject clear of the shadow line.
export function courtyard(box) {
  const plaster = box(0, 3, -3.5, 22, 6, 0.18, 0xc3b49b)
  const street = box(0, -0.05, 0, 50, 0.1, 50, 0x958e81)
  for (const o of [plaster, street])
    o.material.onBeforeCompile = (s) => {
      s.vertexShader =
        'varying vec3 surfaceP;\n' +
        s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nsurfaceP=position;')
      s.fragmentShader =
        'varying vec3 surfaceP;\n' +
        s.fragmentShader.replace(
          '#include <color_fragment>',
          `
 vec3 p=surfaceP;
 float g=fract(52.982*fract(dot(floor(p*650.),vec3(.06711,.00584,.0971))));
 float y=abs(p.y-.05)<.001?p.z:p.y;
 vec2 u=abs(fract(vec2(p.x,y)*.84)-.5);
 diffuseColor.rgb*=.95+g*.12+.03*sin(p.x*4.+sin(9.*y))+.023*sin(y*23.+sin(p.x*32.));
 if(abs(p.y-.05)<.001)diffuseColor.rgb*=.78+.22*smoothstep(0.,.003,min(u.x,u.y));
 `,
        )
    }
  box(0, 1.37, -3.33, 3.2, 2.74, 0.11, 0x203c39)
  for (let i = -13; i <= 13; i++) {
    const x = i * 0.112
    box(x, 1.37, -3.25, 0.107, 2.71, 0.034, i % 2 ? 0x405955 : 0x38524e).rotation.y = i % 2 ? 0.54 : -0.54
    if (i % 2 === 0) box(x, 1.37, -3.2, 0.016, 2.71, 0.018, 0x6b7771)
  }
  for (const s of [-1, 1]) {
    box(s * 1.58, 1.4, -3.21, 0.12, 2.8, 0.21, 0x394942)
    box(s * 1.75, 1.5, -3.17, 0.25, 3, 0.4, 0xe0d2bb)
    box(s * 1.75, 0.34, -3.14, 0.26, 0.68, 0.42, 0x928679)
    box(s * 0.043, 1.37, -3.19, 0.04, 2.74, 0.06, 0x45524d)
    box(s * 0.084, 1.03, -3.14, 0.026, 0.21, 0.047, 0xa59471)
  }
  box(0, 0.068, -3.05, 3.39, 0.136, 0.46, 0x84837a)
  box(0, 2.74, -3.2, 3.54, 0.14, 0.2, 0x45524d)
  const sign = box(1.75, 1.89, -2.956, 0.31, 0.173, 0.02, 0xffffff)
  const c = document.createElement('canvas')
  c.width = 384
  c.height = 214
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#20457b'
  ctx.fillRect(0, 0, 384, 214)
  ctx.strokeStyle = '#fffbef'
  ctx.lineWidth = 6
  ctx.strokeRect(9, 9, 366, 196)
  ctx.fillStyle = '#fffbef'
  ctx.textAlign = 'center'
  ctx.font = 'bold 112px sans-serif'
  ctx.fillText('47/8', 192, 129)
  ctx.font = 'bold 33px sans-serif'
  ctx.fillText('P. 11   •   GÒ VẤP', 192, 181)
  sign.material.map = new T.CanvasTexture(c)
  sign.material.map.colorSpace = T.SRGBColorSpace
}
