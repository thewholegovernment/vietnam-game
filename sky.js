import * as T from 'three'
import { cloudCover } from './rain.js'

// Periodic density field shared by both cloud layers. Bake the octaves once
// so sky fragments only pay for filtered texture reads, even on phones.
function cloudMap() {
  const size = 512,
    field = new Float32Array(size * size)
  let seed = 331
  for (let n = 4, amp = 0.48; n <= 256; n *= 2, amp *= 0.61) {
    const grid = new Float32Array(n * n)
    for (let i = 0; i < grid.length; i++)
      grid[i] = (seed = (Math.imul(seed, 1664525) + 1013904223) | 0) / 4294967296
    for (let y = 0; y < size; y++) {
      const v = (y * n) / size,
        j = Math.floor(v),
        a = j * n,
        b = ((j + 1) % n) * n
      const t = T.MathUtils.smoothstep(v - j, 0, 1)
      for (let x = 0; x < size; x++) {
        const u = (x * n) / size,
          i = Math.floor(u),
          k = (i + 1) % n,
          s = T.MathUtils.smoothstep(u - i, 0, 1)
        field[y * size + x] +=
          amp *
          ((1 - t) * (grid[a + i] * (1 - s) + grid[a + k] * s) +
            t * (grid[b + i] * (1 - s) + grid[b + k] * s))
      }
    }
  }
  const data = Uint8Array.from(field, (v) => T.MathUtils.clamp(Math.round((v + 0.5) * 255), 0, 255))
  const map = new T.DataTexture(data, size, size, T.RedFormat)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = map.needsUpdate = true
  return map
}

// East is +X. Follow a representative tropical dry-season arc with the
// existing 05:42 and 18:12 daylight boundaries and north-facing noon light.
export function solar(t, dir) {
  const a = Math.PI * (t < 5.7 ? (t - 5.7) / 11.5 : t > 18.2 ? 1 + (t - 18.2) / 11.5 : (t - 5.7) / 12.5)
  return dir.set(Math.cos(a), 0.828 * Math.sin(a), -0.56 * Math.sin(a)).normalize()
}

export function atmosphere(scene, horizon, zenith) {
  const direction = { value: new T.Vector3() },
    light = { value: 0 },
    seconds = { value: 0 }
  const dome = new T.Mesh(
    new T.SphereGeometry(1, 20, 10),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        horizon,
        zenith,
        solarDir: direction,
        light,
        seconds,
        cover: cloudCover,
        field: { value: cloudMap() },
      },
      vertexShader: `
      varying vec3 ray;
      void main(){
        ray=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=p.xyww;
      }`,
      fragmentShader: `
      uniform sampler2D field;
      uniform vec3 horizon,zenith,solarDir;
      uniform float light,seconds,cover;
      varying vec3 ray;
      vec3 hash(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
        q+=dot(q,q.yxz+33.33);
        return fract((q.xxy+q.yzz)*q.zyx);
      }
      void main(){
        vec3 d=normalize(ray);
        float h=max(0.,d.y);
        float altitude=smoothstep(.0,.93,pow(h,.63));
        float dry=1.-smoothstep(.18,.87,cover);
        float dist=length(d-solarDir);
        float high=smoothstep(.015,.49,solarDir.y);
        vec3 sun=mix(vec3(1.,.35,.105),vec3(1.,.935,.803),high);
        vec3 sky=mix(horizon,zenith,altitude);
        float warm=light*(1.-high)*dry;
        float halo=exp(-dist*3.3);
        sky+=sun*halo*(.18*light*dry+warm);
        float pixel=max(.0003,length(fwidth(d))*.44);
        float disc=1.-smoothstep(.0068-pixel,.0068+pixel,dist);
        sky+=sun*(disc*8.+.49*exp(-dist*20.))*dry*smoothstep(-.02,.05,solarDir.y);

        // Sparse, antialiased points above the urban haze. A rotating sky
        // coordinate frame keeps stars attached to directions, not pixels.
        vec2 st=d.xz/(1.+h)*87.;
        vec2 spin=normalize(vec2(solarDir.x,solarDir.y/.828));
        st=mat2(spin.x,spin.y,-spin.y,spin.x)*st;
        vec3 rnd=hash(floor(st));
        float width=clamp(length(fwidth(st))*.46,.012,.23);
        float r=length(fract(st)-.2-.6*rnd.xy);
        float stars=(1.-smoothstep(0.,width*1.36,r))*smoothstep(.966,1.,rnd.z);
        float night=(1.-smoothstep(.0,.34,light))*smoothstep(.08,.55,h)*dry;
        sky+=vec3(.75,.815,1.)*stars*night*.54;
        float lunar=length(d+solarDir);
        sky+=vec3(.73,.84,1.)*night*(.065*exp(-lunar*14.)+1.24*(1.-smoothstep(.008-pixel,.008+pixel,lunar)));

        // Project through two sheets at different heights and drift rates.
        vec2 uv=d.xz/(.18+h)*.265+vec2(.37,.14)+seconds*vec2(.00063,.00021);
        float veil=texture2D(field,uv*vec2(.69,1.47)+seconds*.00023).r;
        vec2 warp=vec2(veil,texture2D(field,uv.yx*1.79).r)-.5;
        uv+=warp*.081;
        float density=texture2D(field,uv).r+.28*(texture2D(field,uv*3.97).r-.5);
        float rim=texture2D(field,uv+solarDir.xz*.019).r;
        float base=.614-cover*.407;
        float cloud=smoothstep(base-.05,base+.103,density);
        cloud*=1.-.85*dry*(1.-smoothstep(.008,.14,dist));
        float sunward=clamp(.5+4.1*(density-rim),0.,1.);
        float shade=smoothstep(base,base+.29,density);
        vec3 top=mix(vec3(1.54,1.61,1.68),vec3(.25,.318,.4),cover);
        vec3 bottom=mix(vec3(.41,.49,.59),vec3(.041,.062,.093),cover);
        vec3 vapor=mix(bottom,top,clamp(.31+.72*sunward-.64*shade,0.,1.));
        vapor=mix(vapor,vapor*vec3(1.58,.56,.29),warm);
        vapor+=sun*halo*dry*(1.-shade)*1.05;
        vapor=mix(mix(vec3(.019,.025,.049),vec3(.006,.009,.018),shade),vapor,light);
        sky=mix(sky,vapor,.22*smoothstep(.49,.71,veil)*smoothstep(.01,.34,h));
        sky=mix(sky,vapor,cloud*smoothstep(.0,.18,h));
        gl_FragColor=vec4(sky,1.);
      }`,
    }),
  )
  dome.frustumCulled = false
  dome.renderOrder = 1000
  scene.add(dome)
  return {
    set(t, brightness) {
      solar(t, direction.value)
      light.value = brightness
    },
    advance(dt) {
      seconds.value += dt
    },
  }
}
