import { spill } from './evening.js'
import * as T from 'three'

// A static, metre-scaled irradiance volume. Voxelize the architectural solids,
// trace deterministic sky directions, then gather a single diffuse bounce.
// No per-frame tracing or framebuffer history is required.
export function bake(batches, cube, mobile) {
  const W = 240,
    H = 45,
    D = 252,
    originZ = 153,
    S = W * H,
    total = S * D
  const solid = new Uint32Array(total),
    rgba = new Uint8Array(total * 4)
  const bounds = new T.Box3(),
    color = new T.Color()
  const point = (x, y, z) => x + W * y + S * z
  const outside = (x, y, z) => x < 0 || x >= W || z < 0 || z >= D || y < 0 || y >= H
  for (const { geo, list, mat } of batches.values()) {
    if (geo !== cube || mat.transparent) continue
    for (const [m, c] of list) {
      bounds.min.setScalar(-0.5)
      bounds.max.setScalar(0.5)
      bounds.applyMatrix4(m)
      const a = bounds.min,
        b = bounds.max
      if (
        (b.x - a.x) * (b.y - a.y) + (b.x - a.x) * (b.z - a.z) + (b.y - a.y) * (b.z - a.z) < 0.34 ||
        b.y < 0.2
      )
        continue
      color.set(c)
      const tint =
        1 + (Math.floor(color.r * 240) << 16) + (Math.floor(color.g * 240) << 8) + Math.floor(color.b * 240)
      for (let z = Math.max(0, Math.floor(a.z * 3 + originZ)); z < Math.min(D, b.z * 3 + originZ); z++)
        for (let y = Math.max(0, Math.floor(a.y * 3)); y < Math.min(H, b.y * 3); y++)
          for (let x = Math.max(0, Math.floor(a.x * 3 + W / 2)); x < Math.min(W, b.x * 3 + W / 2); x++)
            solid[point(x, y, z)] = tint
    }
  }
  // The two crossing corridors occupy a small fraction of the volume.
  const directions = Array.from({ length: 18 }, (_, i) => {
    const h = (i + 0.5) / 18,
      len = Math.sqrt(1 - h * h),
      a = i * 2.39996
    return Array.from({ length: 17 }, (_, j) => {
      const t = 1 + j * 0.68 + j * j * 0.067
      return [Math.round(Math.cos(a) * len * t), Math.round(h * t), Math.round(Math.sin(a) * len * t)]
    })
  })
  for (let z = 0; z < D; z++)
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const idx = point(x, y, z),
          p = idx * 4
        if (
          (Math.abs(x - W / 2) > 16 &&
            Math.abs(z - originZ) > 15 &&
            Math.abs(z - 30) > 27 &&
            !(z < 192 && Math.abs(x - W / 2) > 57 && (x > W / 2 || x > 29))) ||
          y > 36
        ) {
          rgba.fill(230, p, p + 4)
          continue
        }
        if (solid[idx]) {
          rgba.fill(49, p, p + 4)
          continue
        }
        let R = 0,
          G = 0,
          B = 0
        for (const ray of directions) {
          let wall = 0,
            j = 0
          for (; j < ray.length; j++) {
            const dx = x + ray[j][0],
              dy = y + ray[j][1],
              dz = z + ray[j][2]
            if (outside(dx, dy, dz)) break
            wall = solid[point(dx, dy, dz)]
            if (wall) break
          }
          if (!wall) {
            R += 248
            G += 248
            B += 251
          } else {
            const ambient = 41 + j * 5.2,
              reflect = 0.19 + j * 0.016
            R += ambient + reflect * (wall >> 16)
            G += ambient + reflect * ((wall >> 8) & 255)
            B += ambient + reflect * (wall & 255)
          }
        }
        rgba[p] = R / 18
        rgba[p + 1] = G / 18
        rgba[p + 2] = B / 18
        rgba[p + 3] = 255
      }
  const field = new T.Data3DTexture(rgba, W, H, D)
  field.format = T.RGBAFormat
  field.type = T.UnsignedByteType
  field.minFilter = field.magFilter = T.LinearFilter
  field.needsUpdate = true

  // A compact roughness-mipmapped alley reflection probe. Trace from the
  // shopfront to the facing materials, leaving a bright slot for the sky.
  const pixels = new Uint8Array(256 * 128 * 4)
  for (let j = 0; j < 128; j++)
    for (let i = 0; i < 256; i++) {
      const a = (i / 256 - 0.5) * Math.PI * 2,
        b = (j / 128 - 0.5) * Math.PI
      const dx = Math.cos(a) * Math.cos(b),
        dy = Math.sin(b),
        dz = Math.sin(a) * Math.cos(b)
      let col = 0xe6f6ff
      for (let k = 1; k < 80; k++) {
        const x = Math.floor(W / 2 + k * dx),
          y = Math.floor(3.6 + k * dy),
          z = Math.floor(originZ + 30 + k * dz)
        if (y < 0) {
          col = 0x5b5149
          break
        }
        if (outside(x, y, z)) break
        const hit = solid[point(x, y, z)]
        if (hit) {
          col = hit
          if (y < 10 && Math.abs(Math.sin(z * 0.73 + x)) < 0.62) col = 0x111917
          break
        }
      }
      pixels.set([col >> 16, (col >> 8) & 255, col & 255, 255], (j * 256 + i) * 4)
    }
  const reflection = new T.DataTexture(pixels, 256, 128)
  reflection.wrapS = T.RepeatWrapping
  reflection.minFilter = T.LinearMipMapLinearFilter
  reflection.magFilter = T.LinearFilter
  reflection.generateMipmaps = true
  reflection.needsUpdate = true
  const materials = new Set([...batches.values()].map((b) => b.mat))
  for (const m of materials) {
    if (!m.isMeshStandardMaterial || m.userData.baked) continue
    m.userData.baked = true
    const key = m.customProgramCacheKey(),
      before = m.onBeforeCompile
    m.customProgramCacheKey = () => key + '-bounced'
    m.onBeforeCompile = (s, r) => {
      before.call(m, s, r)
      if (mobile)
        s.fragmentShader = s.fragmentShader.replace('#include <shadowmap_pars_fragment>', compactPCF)
      if (!mobile && m.roughness > 0.9)
        s.fragmentShader = s.fragmentShader.replace('#include <shadowmap_pars_fragment>', penumbra)
      s.uniforms.indirect = { value: field }
      s.uniforms.probe = { value: reflection }
      s.vertexShader =
        'varying vec3 site;\n' +
        s.vertexShader.replace(
          '#include <project_vertex>',
          `site=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
 #include <project_vertex>`,
        )
      s.fragmentShader =
        'varying vec3 site; uniform highp sampler3D indirect; uniform sampler2D probe;\n' +
        s.fragmentShader.replace(
          '#include <lights_fragment_end>',
          `
 vec3 nWorld=inverseTransformDirection(normal,viewMatrix);
 vec3 vol=(site+.38*nWorld)/vec3(80.,15.,84.)+vec3(.5,0.,153./252.);
 vec3 bounce=texture(indirect,vol).rgb;
 if(site.x>40.){
   float sky=site.z< -54.?.25:.43;
   bounce=vec3(1.,.95,.89)*(sky+.14*smoothstep(0.,7.,site.y));
 }
 irradiance*=vec3(.132,.137,.144)+1.375*bounce;
 #include <lights_fragment_end>`,
        )
      if (m.roughness < 0.5 || m.metalness > 0.35)
        s.fragmentShader = s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
 vec3 rd=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 vec2 envUV=vec2(atan(rd.z,rd.x)*.159155+.5,asin(clamp(rd.y,-1.,1.))*.31831+.5);
 vec3 reflected=textureLod(probe,envUV,roughnessFactor*7.).rgb;
 vec3 F=mix(vec3(.042),diffuseColor.rgb,metalnessFactor);
 F+=(1.-F)*pow(1.-abs(dot(normal,normalize(vViewPosition))),5.);
 outgoingLight+=(1.-.92*night)*reflected*F*(.67+1.17*bounce)*pow(1.-roughnessFactor,2.);
 #include <opaque_fragment>`,
        )
      spill(s, true)
    }
  }
}

// Estimate the angular extent of the sun from the distance to the blocker.
// Only opaque architecture uses this wider kernel on desktop.
const shadowCode = T.ShaderChunk.shadowmap_pars_fragment
const branch = '#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'
const start = shadowCode.indexOf(branch)
const end = shadowCode.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )', start)
const penumbra =
  start < 0 || end < 0
    ? shadowCode
    : shadowCode.slice(0, start) +
      branch +
      `
 vec2 texel=1./shadowMapSize;
 float gap=0.;
 for(int i=0;i<4;i++){
 vec2 axis=vec2(i<2?-1.:1.,i%2==0?1.:-1.);
 float z=unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy+axis*texel));
 gap=max(gap,shadowCoord.z-z);
 }
 float spread=clamp(.93+gap*26.,1.,3.85);
 vec2 d=vec2(.31,.95);
 shadow=0.;
 for(int i=0;i<16;i++){
 d=mat2(-.73737,.67549,-.67549,-.73737)*d;
 shadow+=texture2DCompare(shadowMap,shadowCoord.xy+spread*texel*d*sqrt((float(i)+.5)/16.),shadowCoord.z);
 }
 shadow*=.0625;
 ` +
      shadowCode.slice(end)

// Quadratic B-spline reconstruction keeps the static shadow edge continuous
// as the camera moves, using nine depth comparisons instead of sixteen.
const compactPCF =
  start < 0 || end < 0
    ? shadowCode
    : shadowCode.slice(0, start) +
      branch +
      `
 vec2 texel=1./shadowMapSize;
 vec2 centre=floor(shadowCoord.xy*shadowMapSize)+.5;
 vec2 f=shadowCoord.xy*shadowMapSize-centre;
 vec2 left=.5*(.5-f)*(.5-f),right=.5*(.5+f)*(.5+f);
 vec2 mid=1.-left-right;
 vec3 wx=vec3(left.x,mid.x,right.x),wy=vec3(left.y,mid.y,right.y);
 shadow=0.;
 for(int j=0;j<3;j++)for(int i=0;i<3;i++){
   vec2 uv=(centre+vec2(float(i)-1.,float(j)-1.))*texel;
   shadow+=wx[i]*wy[j]*texture2DCompare(shadowMap,uv,shadowCoord.z);
 }
 ` +
      shadowCode.slice(end)
