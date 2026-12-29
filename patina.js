import { weatherMaterial } from './rain.js'
import * as T from 'three'
import { packedMaterial } from './fleet.js'

// One tile shared across the fleet. R = deposits, G = dragged abrasions,
// B = chipped finish. Scatter the latter two in clusters along a rub.
let tile
function abrasion() {
  const n = 512,
    canvas = document.createElement('canvas')
  canvas.width = canvas.height = n
  const c = canvas.getContext('2d')
  let seed = 1947
  const r = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  c.fillStyle = '#000'
  c.fillRect(0, 0, n, n)
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 86; i++) {
    c.save()
    c.translate(r() * n, r() * n)
    c.rotate((r() - 0.5) * 1.72)
    for (let j = 0; j < 6; j++) {
      const x = r() * 42 - 21,
        y = r() * 18 - 9
      c.strokeStyle = 'rgba(0,255,0,' + (0.2 + r() * 0.7) + ')'
      c.beginPath()
      c.moveTo(x, y)
      c.lineWidth = 0.45 + r() * 1.6
      c.quadraticCurveTo(x + 8, y + r() * 2, x + 8 + r() * 32, y + r() * 4 - 2)
      c.stroke()
    }
    for (let k = 0; k < 48; k++) {
      c.fillStyle = 'rgba(0,0,255,' + r() + ')'
      c.fillRect((r() - 0.5) * 46, (r() - 0.5) * 19, r() * 6, r() * 3)
    }
    c.restore()
  }
  const img = c.getImageData(0, 0, n, n),
    data = img.data
  for (let size = 4; size <= 512; size *= 2) {
    const noise = Float32Array.from({ length: size * size }, r)
    for (let j = 0; j < n; j++) {
      const y = (j * size) / n,
        b = Math.floor(y),
        v = y - b
      for (let i = 0; i < n; i++) {
        const x = (i * size) / n,
          a = Math.floor(x),
          u = x - a,
          next = (a + 1) % size
        const p = b * size,
          q = ((b + 1) % size) * size
        data[4 * (j * n + i)] +=
          32 *
          ((noise[p + a] * (1 - u) + noise[p + next] * u) * (1 - v) +
            (noise[q + a] * (1 - u) + noise[q + next] * u) * v)
      }
    }
  }
  c.putImageData(img, 0, 0)
  const tex = new T.CanvasTexture(canvas)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  return tex
}

export function roadFinish() {
  const m = packedMaterial(false),
    base = m.onBeforeCompile
  m.customProgramCacheKey = () => 'road-wear-1'
  m.onBeforeCompile = (s) => {
    base(s)
    s.uniforms.abrasionTile = { value: (tile ??= abrasion()) }
    s.vertexShader =
      'attribute vec3 wearSite; varying vec3 bikeSite;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nbikeSite=wearSite;')
    s.fragmentShader =
      'uniform sampler2D abrasionTile; varying vec3 bikeSite;\n' +
      s.fragmentShader.replace(
        '#include <lights_physical_fragment>',
        `
   // Coordinates stay glued to the original, unsteered chassis at both LODs.
   float kind=floor(surface.z);
   float age=fract(surface.z);
   vec3 p=bikeSite;
   vec2 uv=vec2(p.z+.83*p.x,p.y+.34*p.x-.29*p.z);
   vec3 rub=texture2D(abrasionTile,uv*1.64+age).rgb;
   vec3 micro=texture2D(abrasionTile,uv.yx*5.1+rub.rr*.013).rgb;
   float grit=smoothstep(.47,.69,micro.r+rub.r*.22-.105);
   float splash=1.-smoothstep(.09,.62,p.y+.16*(rub.r-.5));
   float chips=smoothstep(.28,.8,rub.b+.39*micro.b);
   float lines=smoothstep(.11,.74,rub.g+.33*micro.g);
   float use=age*age;
   float dirt=age*(.026+.376*splash)*(.22+grit);
   vec3 col=diffuseColor.rgb;
   if(kind==1.||kind==2.){
     // Burgundy lacquer and light-coloured leg shields.
     float worn=use*(.15+.6*grit);
     col=mix(col,kind==1.?vec3(.32,.14,.105):vec3(.54,.368,.19),worn*.48);
     col=mix(col,vec3(.072,.05,.034),min(1.,chips*use*1.6));
     col=mix(col,kind==1.?vec3(.62,.51,.38):vec3(.115,.085,.058),lines*use*.69);
     roughnessFactor+=worn*.41;
   }else if(kind==3.){
     // Pitting at the bottom of the shocks, rims and exhaust.
     float oxide=use*smoothstep(.49,.84,grit*.48+chips*.45+rub.r*.47+splash*.18);
     col=mix(col,vec3(.19,.061,.018),oxide*.89);
     float oil=use*(1.-smoothstep(.04,.26,abs(p.z+.09)))*(1.-smoothstep(.32,.54,p.y))*grit;
     col*=1.-oil*.6;
     metalnessFactor*=1.-oxide;
     roughnessFactor+=age*(.07+.38*oxide);
   }else if(kind==4.){
     float saddleWear=smoothstep(.0,.16,.24-abs(p.z+.28));
     col*=.84+micro.r*.42+age*saddleWear*.6;
     col+=use*lines*.041;
     roughnessFactor-=saddleWear*.19;
   }else if(kind==5.){
     float keyWear=use*(1.-smoothstep(.01,.066,distance(p.xy,vec2(.068,.95))));
     col+=vec3(.27,.21,.155)*keyWear*(lines+.21*grit);
     col+=vec3(.087,.074,.058)*age*(.18+lines+grit*.27);
   }else if(kind==6.)dirt*=.16;
   diffuseColor.rgb=mix(col,vec3(.235,.159,.097),dirt);
   roughnessFactor=clamp(roughnessFactor+dirt*.42,.09,1.);
   #include <lights_physical_fragment>`,
      )
    weatherMaterial(s, '(vec4(-vViewPosition,1.)*viewMatrix).xyz + cameraPosition', 0.59, 0.06)
  }
  return m
}
