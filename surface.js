import { weatherMaterial } from './rain.js'
import * as T from 'three'

// Height and albedo share a sample so aggregate flecks and pits catch
// light from the same direction. Blue stores the localized repair mask.
export function finishConcrete(material, canvas, grit, erosion, r) {
  const fleckMap = canvas(1024, 1024, (c, w, h) => {
    const im = c.createImageData(w, h)
    for (let i = 0; i < im.data.length; i += 4) {
      const pore = r() < 0.04
      im.data[i] = pore ? 47 : r(82, 174)
      im.data[i + 1] = pore ? 67 : r(98, 158)
      im.data[i + 2] = 0
      im.data[i + 3] = 255
    }
    c.putImageData(im, 0, 0)
    for (let i = 0; i < 13500; i++) {
      const a = r(0, 6.28),
        size = 0.42 + Math.pow(r(), 4) * 4,
        x = r(0, w),
        y = r(0, h),
        tone = r(45, 208)
      c.fillStyle = 'rgb(' + tone + ',' + r(50, 201) + ',0)'
      c.beginPath()
      for (let j = 0; j < 6; j++) {
        const t = a + j * 1.047
        c.lineTo(x + Math.cos(t) * size * r(0.57, 1.08), y + Math.sin(t) * size * r(0.55, 0.93))
      }
      c.fill()
    }
  })
  const damageMap = canvas(2048, 2048, (c, w, h) => {
    c.fillStyle = '#ff0000'
    c.fillRect(0, 0, w, h)
    function split(x, y, a, len, depth) {
      const target = a
      for (let j = 0; j < len; j++) {
        const u = j / len
        a += r(-0.6, 0.6) + (target - a) * 0.22
        const X = x + Math.cos(a) * r(2, 7),
          Y = y + Math.sin(a) * r(2, 7)
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(X, Y)
        c.lineWidth = (depth + 0.7) * (1 - u * 0.8) * 1.6
        c.strokeStyle = '#43000027'
        c.stroke()
        c.lineWidth = Math.max(0.36, c.lineWidth * 0.39)
        c.strokeStyle = '#320000be'
        c.stroke()
        if (depth && r() < 0.064)
          split(x, y, a + (r() < 0.5 ? -1 : 1) * r(0.54, 1.03), len * r(0.13, 0.41), depth - 1)
        x = X
        y = Y
      }
    }
    for (let i = 0; i < 13; i++) split(r(0, w), r(0, h), r(0, 6.28), r(27, 128), 2)
    // Ragged trowel marks around cement infill.
    c.globalCompositeOperation = 'lighter'
    for (let i = 0; i < 14; i++) {
      const x = r(90, w - 90),
        y = r(90, h - 90)
      c.fillStyle = '#0000cc'
      c.beginPath()
      for (let k = 0; k < 76; k++) {
        const t = k * 0.082,
          cos = Math.cos(t),
          sin = Math.sin(t)
        c.lineTo(
          x + Math.sign(cos) * Math.pow(Math.abs(cos), 0.37) * r(51, 64),
          y + Math.sign(sin) * Math.pow(Math.abs(sin), 0.42) * r(21, 29),
        )
      }
      c.fill()
    }
  })
  // Both masks use exactly two channels. Keep the original texel density,
  // anisotropy and mip chain while avoiding storage of two constant channels.
  function pair(source, second) {
    const c = source.image,
      w = c.width,
      h = c.height
    const rgba = c.getContext('2d').getImageData(0, 0, w, h).data
    const pixels = new Uint8Array(w * h * 2)
    for (let y = 0; y < h; y++) {
      let dst = 2 * w * (h - 1 - y)
      for (let i = 4 * y * w; i < 4 * (y + 1) * w; i += 4) {
        pixels[dst++] = rgba[i]
        pixels[dst++] = rgba[i + second]
      }
    }
    const t = new T.DataTexture(pixels, w, h, T.RGFormat)
    t.generateMipmaps = true
    t.minFilter = T.LinearMipmapLinearFilter
    t.magFilter = T.LinearFilter
    t.wrapS = t.wrapT = T.RepeatWrapping
    t.anisotropy = 4
    t.needsUpdate = true
    return t
  }
  const flecks = pair(fleckMap, 1),
    damage = pair(damageMap, 2)
  material.onBeforeCompile = (s) => {
    for (const [name, value] of Object.entries({ flecks, damage, grit, erosion }))
      s.uniforms[name] = { value }
    const shared = 'varying vec3 panel; varying vec3 wp; varying vec3 border; varying float phase;\n'
    s.vertexShader =
      shared +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
 wp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
 vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 border=position*dims; panel=dims;
 phase=fract(dot(instanceMatrix[3].xyz,vec3(.132,.319,.433)));`,
      )
    s.fragmentShader =
      'uniform sampler2D flecks,damage,grit,erosion;\n' +
      shared +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
 vec3 face=abs(normalize(cross(dFdx(wp),dFdy(wp))));
 bool road=face.y>.9 && wp.y<.011;
 vec2 p=face.y>.9?wp.xz:vec2(wp.x+wp.z,wp.y);
 vec2 warped=p+texture2D(erosion,p*.091).rg*.076;
 vec3 patches=texture2D(erosion,mat2(.83,.55,-.55,.83)*warped*.195+phase).rgb;
 vec3 grain=texture2D(grit,p*.421+phase).rgb-.5;
 vec2 chips=texture2D(flecks,p*(road?.69:1.75)+patches.xy*.056).rg-.5;
 vec2 d=texture2D(damage,warped*.137+phase+grain.xy*.00089).rg;
 float damp=0.;
 float relief=chips.g;
 if(road){
 float edge=min(abs(wp.z)*1.23,abs(wp.x));
 float runoff=smoothstep(1.13,1.97,edge+.63*(patches.r-.5)+.28*grain.g);
 float grating=length(max(abs(vec2(wp.x+1.23,mod(wp.z-.49,7.18)-3.59))-vec2(.34,.43),0.));
 damp=max(runoff*.75,(1.-smoothstep(0.,.35,grating))*.83);
 float scuff=smoothstep(.35,.66,patches.g+.33*grain.g);
 diffuseColor.rgb*=mix(vec3(.71,.7,.66),vec3(1.09),scuff);
 diffuseColor.rgb*=mix(vec3(1.),vec3(.54,.56,.47),damp);
 diffuseColor.rgb*=max(.29,1.+chips.r*.98+grain.r*.72+.59*(patches.b-.5));
 diffuseColor.rgb*=.22+.78*d.r;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.28,.261,.237)*(1.+chips.r),d.g*.45);
 relief+=.36*d.r+.18*grain.b;
 }else{
 vec3 edge=panel*.5-abs(border);
 float corner=1.-smoothstep(.0,.11,max(edge.x,edge.z));
 float lip=1.-smoothstep(.0,.26,panel.y*.5-border.y);
 float under=1.-smoothstep(.0,.63,wp.y+grain.g*.51+patches.b*.34-.17);
 vec2 streakUV=vec2(p.x*1.14+phase,p.y*.057);
 float streak=texture2D(erosion,streakUV).r;
 float runoff=(1.-face.y)*smoothstep(.44,.67,streak+grain.g*.16)*(.13+.51*lip+.28*corner);
 damp=clamp(under*.7+runoff,0.,1.);
 float exposure=.11*under+.066*corner+.08*runoff;
 float strata=patches.g+grain.g*.22+chips.r*.075+exposure;
 float peel=smoothstep(.684,.711,strata);
 float rim=smoothstep(.667,.687,strata)-peel;
 vec3 substrate=mix(vec3(.17,.145,.12),vec3(.35,.324,.29),patches.x);
 diffuseColor.rgb=mix(diffuseColor.rgb,substrate,peel*.81);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.394,.366,.321),d.g*.33);
 diffuseColor.rgb*=max(.17,1.+grain.r*.65+chips.r*.33+(patches.r-.5)*.51+rim*.18-.42*(1.-d.r));
 diffuseColor.rgb*=mix(vec3(1.),vec3(.29,.31,.225),damp);
 diffuseColor.rgb*=1.-under*.37*smoothstep(.5,.62,patches.r+grain.b*.32);
 relief=.47*chips.g-.41*peel+.22*rim+.19*grain.g;
 }`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
 roughnessFactor=clamp(.87-.31*damp+grain.y*.34+chips.y*.12,.43,1.);`,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
 vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
 vec3 ax=cross(sy,normal),ay=cross(normal,sx);
 float det=dot(sx,ax);
 vec3 grad=sign(det)*(dFdx(relief)*ax+dFdy(relief)*ay);
 normal=normalize(normal-min(.0013/max(1e-8,abs(det)),2500.)*grad);`,
        )
    weatherMaterial(s, 'wp', 0.52, 0.16)
  }
}
