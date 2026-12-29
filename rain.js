import * as T from 'three'

import { advanceWater, dimensions } from './hydrology.mjs'
import { prefs } from './platform.js'
import { settings } from './graphics.js'
export const pooling = { value: 0 }
export const roofMap = new T.DataTexture(
  new Uint8Array(dimensions[0] * dimensions[1]),
  ...dimensions,
  T.RedFormat,
)
roofMap.needsUpdate = true
export const roofGLSL = `
uniform sampler2D roofMap;
float roofHeight(vec2 x){return textureLod(roofMap,(x+vec2(64.,144.))/vec2(384.,192.),0.).r*31.875;}
`
export function weatherMaterial(shader, position, roughness, tint) {
  Object.assign(shader.uniforms, { roofMap: { value: roofMap }, film: wetness })
  shader.fragmentShader =
    roofGLSL +
    'uniform float film;\n' +
    shader.fragmentShader.replace(
      '#include <lights_physical_fragment>',
      `
 vec3 rainSite=${position};
 float coating=film*step(roofHeight(rainSite.xz),rainSite.y+.24);
 roughnessFactor=mix(roughnessFactor,max(.085,roughnessFactor*${roughness}),coating);
 diffuseColor.rgb*=1.-coating*${tint};
 #include <lights_physical_fragment>`,
    )
}
export const shelter = { value: 0 }
export const rainfall = { value: 0 },
  wetness = { value: 0 },
  rainTime = { value: 0 }
export const cloudCover = { value: 0 }
const presets = {
  clear: [0, 0, 0],
  overcast: [0, 0, 0.86],
  shower: [0.46, 0.78, 0.69],
  downpour: [1, 1, 1],
  after: [0, 0.87, 0.36],
}

// Reuse the same tile for shallow depressions and small surface perturbations.
export function runoff() {
  const size = 256,
    pixels = new Uint8Array(size * size * 4)
  let seed = 47
  for (let i = 0; i < pixels.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    pixels[i] = seed >>> 24
  }
  const map = new T.DataTexture(pixels, size, size)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.minFilter = T.LinearMipMapLinearFilter
  map.magFilter = T.LinearFilter
  map.generateMipmaps = map.needsUpdate = true
  return map
}

// Only resolve reflections on exposed pavement. Trace away from the ground
// in view space, then refine the first crossing against the existing depth.
export const waterShader = `
${roofGLSL}
uniform float wet,rain,seconds,poolLevel;
uniform bool reflectRoad;
uniform mat4 world,proj;
uniform sampler2D runoff;
uniform vec3 skyTint;
vec3 wetRoad(vec3 base,vec3 p,vec3 n){
 vec3 site=(world*vec4(p,1.)).xyz;
 vec3 up=vec3(world[0].y,world[1].y,world[2].y);
 if(abs(site.y)>.046 || dot(n,up)<.63 || -p.z>44.)return base;
 vec2 x=site.xz;
 if(roofHeight(x)>0.)return base;
 vec2 uv=x/256.;
 float edge=x.y< -35.8?abs(x.y+41.)/5.2:min(min(abs(abs(x.x)-25.)/1.8,abs(x.x)/1.72),abs(x.y)/1.55);
 float depression=.51*textureLod(runoff,uv*1.37,0.).r+.31*textureLod(runoff,uv*3.89,0.).g+.18*textureLod(runoff,uv*17.,0.).b;
 float drain=1.-smoothstep(.08,.63,length(vec2(x.x+1.23,mod(x.y-.49,7.18)-3.59)));
 float pool=smoothstep(.60,.68,depression+.112*min(edge,1.)+.13*drain-.31*(1.-poolLevel))*smoothstep(.0,.28,poolLevel);
 vec2 cell=floor(x*3.);
 vec3 drop=textureLod(runoff,(cell+.5)/256.,0.).rgb;
 float age=fract(seconds*1.87+drop.z);
 vec2 delta=fract(x*3.)-(.33+drop.xy*.34);
 float ring=length(delta)-.244*age;
 float splash=(1.-smoothstep(.001,.035,abs(ring)))*(1.-age)*rain*step(.43,drop.z)*(1.-smoothstep(4.,12.,-p.z));
 vec2 wave=textureLod(runoff,uv*29.,max(0.,log2(-p.z*.13))).gb-.5;
 wave+=delta*splash*6.;
 vec3 dir=reflect(normalize(p),up);
 vec2 hit=v;
 float previous=.04,confidence=0.;
 if(reflectRoad&&(pool>.04||(qualityBudget>.78&&-p.z>3.)))for(int j=0;j<STEPS;j++){
 float t=float(j+1)/float(STEPS);
 float reach=.12+25.*t*t*t;
 vec3 ray=p+dir*reach;
 vec4 clip=proj*vec4(ray,1.);
 vec2 q=clip.xy/clip.w*.5+.5;
 if(clip.w<.01||any(greaterThan(abs(q-.5),vec2(.5))))break;
 if(point(q).z>ray.z){
 for(int k=0;k<3;k++){
 float m=(reach+previous)*.5;
 vec3 probe=p+dir*m;
 vec4 screen=proj*vec4(probe,1.);
 hit=screen.xy/screen.w*.5+.5;
 if(point(hit).z>probe.z)reach=m;else previous=m;
 }
 confidence=smoothstep(0.,.06,.5-max(abs(hit.x-.5),abs(hit.y-.5)));
 break;
 }
 previous=reach;
 }
 vec2 distortion=wave*mix(.041,.008,pool);
 vec3 reflected=textureLod(source,clamp(hit+distortion,.001,.999),mix(3.35,1.,pool)).rgb;
 float fresnel=pow(clamp(1.-abs(dot(normalize(p),up)),0.,1.),4.);
 vec3 env=mix(skyTint*.37,reflected,confidence);
 vec3 result=mix(base*mix(.86,.63,pool),env,(.065+.52*pool)*(.53+.76*fresnel));
 result+=splash*(.07+.17*pool)*(skyTint+.21);
 return mix(base,result,wet*(1.-smoothstep(28.,44.,-p.z)));
}`

export function showers(scene, camera, mode, ride) {
  const count = mode === 'Mobile' ? 3200 : mode === 'Laptop' ? 5700 : 8400
  const positions = new Float32Array(6 * count)
  for (let i = 0; i < count; i++) {
    const offset = i * 6
    for (let j = 0; j < 3; j++) positions[offset + j] = positions[offset + j + 3] = Math.random()
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(positions, 3))
  const material = new T.ShaderMaterial({
    uniforms: { seconds: rainTime, rain: rainfall, roofMap: { value: roofMap } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
 ${roofGLSL}
 uniform float seconds,rain;varying float opacity;
 void main(){
 float end=float(gl_VertexID%2);
 float h=fract(position.y-seconds*(.88+.35*position.x))*9.;
 vec2 xz=mod(position.xz*24.-cameraPosition.xz+12.,24.)-12.+cameraPosition.xz;
 xz+=vec2(-.12,.035)*h;
 float ax=abs(xz.x);
 bool open=(abs(ax-(24.+clamp((-xz.y-12.)*.25,0.,2.)))<1.7&&xz.y<12.)||
 (abs(xz.x-36.)<1.62&&xz.y<0.&&xz.y> -18.)||(xz.x>25.&&xz.x<37.&&abs(xz.y+18.)<1.67)||abs(xz.x)<1.25||abs(xz.y)<1.23||abs(xz.y+41.)<5.25;
 if(xz.x>54.)open=(abs(xz.y+41.)<9. && abs(xz.x-135.)>5.55)||
  (xz.y< -48. && (abs(xz.x-84.)<2. || abs(xz.x-216.)<2. || abs(xz.x-252.)<2. || abs(xz.x-234.)<2. || abs(xz.y+78.)<2. ||abs(xz.y+114.)<2.));
 float roof=roofHeight(xz);
 open=(open||roof>0.)&&h>roof;
 float d=length(cameraPosition.xz-xz);
 float lengthM= .116+position.z*.154;
 vec3 pos=vec3(xz.x,h,xz.y)+end*vec3(-.12,1.,.035)*lengthM;
 if(gl_VertexID%10<2){
 float age=fract(seconds*3.6+position.y);
 pos.y=.009+.18*age*(1.-age)+end*.027*(1.-age);
 pos.xz+=vec2(.016*end,-.012*end);
 open=open&&roof==0.;
 }else if(gl_VertexID%10<4&&roof==0.){
 float lip=roofHeight(xz+vec2(.25,0.));
 if(lip>1.9&&lip<6.){
 pos.y=lip*fract(position.y-seconds*1.13)+end*.088;
 pos.xz=xz;open=true;
 }
 }
 opacity=(open?1.:0.)*smoothstep(.48,1.55,d)*(1.-smoothstep(5.,11.9,d))*(.295-.208*end)*rain;
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,
    fragmentShader: `varying float opacity;void main(){gl_FragColor=vec4(.69,.81,.92,opacity);}`,
  })
  const drops = new T.LineSegments(geo, material)
  drops.frustumCulled = false
  drops.renderOrder = 10
  scene.add(drops)
  const menu = document.querySelector('#weather')
  const initial = new URL(location.href).searchParams.get('weather')
  menu.value = Object.hasOwn(presets, initial) ? initial : 'clear'
  const state = { film: 0, pool: 0 }
  const dev = new URL(location.href).searchParams.has('dev')
  const spray = new T.Points(
    new T.BufferGeometry(),
    new T.ShaderMaterial({
      uniforms: { seconds: rainTime, speed: { value: 0 } },
      transparent: true,
      depthWrite: false,
      vertexShader: `uniform float seconds,speed;varying float fade;
   void main(){
   float a=fract(seconds*3.7+position.y);
   float side=sign(position.x-.5);
   vec3 q=vec3(side*(.055+abs(position.x-.5)*a*.81),.025+a*(1.-a)*position.z*speed,(mod(float(gl_VertexID),2.)>.5?.57:-.60)-a*speed*1.24);
   vec4 p=modelViewMatrix*vec4(q,1.);
   gl_Position=projectionMatrix*p;gl_PointSize=clamp(10./max(.1,-p.z),1.,4.);fade=(1.-a)*speed*.35;
   }`,
      fragmentShader: `varying float fade;void main(){gl_FragColor=vec4(.69,.77,.82,fade*(1.-smoothstep(.1,.5,length(gl_PointCoord-.5))));}`,
    }),
  )
  spray.geometry.setAttribute('position', new T.BufferAttribute(positions.slice(0, 576), 3))
  spray.visible = false
  spray.frustumCulled = false
  scene.add(spray)
  function apply(initializing = false) {
    const [amount, water, clouds] = presets[menu.value]
    rainfall.value = amount
    cloudCover.value = clouds
    if (dev || initializing) {
      wetness.value = state.film = water
      pooling.value = state.pool = water * water
    }
    drops.visible = amount > 0
    geo.setDrawRange(0, 2 * Math.round(count * Math.sqrt(amount)))
    document.querySelector('#hour').dispatchEvent(new Event('weather'))
  }
  menu.onchange = () => {
    apply()
    if (dev) {
      const url = new URL(location.href)
      url.searchParams.set('weather', menu.value)
      history.replaceState(null, '', url)
    }
  }
  apply(true)
  const hour = document.querySelector('#hour')
  const tick = (dt) => {
    const before = state.film
    if (!dev) advanceWater(state, rainfall.value, cloudCover.value, Number(hour.value) / 60, dt)
    wetness.value = state.film
    pooling.value = prefs.puddles ? state.pool : 0
    geo.setDrawRange(
      0,
      2 * Math.round((count * Math.sqrt(rainfall.value) * settings.budget * prefs.density) / 100),
    )
    rainTime.value = (rainTime.value + dt) % 3600
    const d = ride.drive
    spray.visible = !!(prefs.spray && ride.mounted && state.film > 0.15 && Math.abs(d.speed) > 2)
    if (spray.visible) {
      const x = Math.floor((d.x + 64) * 4),
        z = Math.floor((d.z + 144) * 4)
      if (roofMap.image.data[z * dimensions[0] + x]) spray.visible = false
      spray.position.set(d.x, d.ground || 0, d.z)
      spray.rotation.y = d.yaw
      spray.material.uniforms.speed.value =
        Math.min(1, Math.abs(d.speed) / 11) * (0.6 * state.film + 0.4 * state.pool)
      spray.updateMatrixWorld(true)
    }
    return drops.visible || before !== state.film
  }
  tick.bindWorld = (world) => {
    const saved = world.water
    if (saved && Number.isFinite(saved.film) && Number.isFinite(saved.pool)) {
      state.film = T.MathUtils.clamp(saved.film, 0, 1)
      state.pool = T.MathUtils.clamp(saved.pool, 0, state.film)
    }
    world.water = state
    tick(0)
  }
  return tick
}
