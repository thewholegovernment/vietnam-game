import { prefs } from './platform.js'
import { settings } from './graphics.js'
import { roofMap, pooling } from './rain.js'
import { rainfall, wetness, rainTime, waterShader, runoff } from './rain.js'
import * as T from 'three'

// Resolve contact shadows from view-space depth, then apply a gentle highlight rolloff.
export function lens(renderer, scene, camera, mode) {
  const high = mode === 'High'
  const kernel = { Mobile: 8, Laptop: 9, Balanced: 12, High: 16 }[mode]
  const size = new T.Vector2()
  const buffer = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1),
    generateMipmaps: true,
    minFilter: T.LinearMipMapLinearFilter,
    samples: high ? Math.min(4, renderer.capabilities.maxSamples) : 0,
    type: renderer.extensions.has('EXT_color_buffer_float') ? T.HalfFloatType : T.UnsignedByteType,
  })
  const pass = new T.Scene(),
    eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const material = new T.ShaderMaterial({
    defines: {
      STEPS: settings.level === 4 ? 20 : high ? 13 : mode === 'Mobile' ? 6 : 9,
      KERNEL: kernel,
      LAPTOP: +(mode === 'Laptop'),
      EDGE_AA: 1,
    },
    uniforms: {
      roofMap: { value: roofMap },
      poolLevel: pooling,
      reflectRoad: { value: true },
      effects: { value: new T.Vector4() },
      qualityBudget: { value: 1 },
      wet: wetness,
      rain: rainfall,
      seconds: rainTime,
      runoff: { value: runoff() },
      world: { value: camera.matrixWorld },
      proj: { value: camera.projectionMatrix },
      skyTint: { value: scene.background },
      source: { value: buffer.texture },
      depth: { value: buffer.depthTexture },
      size: { value: size },
      inv: { value: camera.projectionMatrixInverse },
    },
    // Exposure samples the same mip at the centre of the image for every
    // pixel. Evaluate it at the four corners of the fullscreen quad.
    vertexShader: `varying vec2 v;
 uniform sampler2D source;
 uniform vec2 size;
 varying float exposureScale;
 void main(){
   v=uv;
   vec3 meter=textureLod(source,vec2(.5),log2(max(size.x,size.y))-2.).rgb;
   float light=dot(meter,vec3(.2126,.7152,.0722));
   exposureScale=mix(1.38,1.105,smoothstep(.058,.54,light));
   gl_Position=vec4(position.xy,0.,1.);
 }`,
    fragmentShader: `varying vec2 v;
 varying float exposureScale;
 uniform sampler2D source,depth; uniform vec4 effects; uniform float qualityBudget;
 uniform vec2 size;
 uniform mat4 inv;
 vec3 point(vec2 q){
 // Symmetric perspective projection. Only four inverse coefficients are nonzero here.
 float w=inv[2].w*(texture2D(depth,q).r*2.-1.)+inv[3].w;
 return vec3((q*2.-1.)*vec2(inv[0].x,inv[1].y),-1.)/w;
 }
 ${waterShader}
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 void main(){
 vec3 p=point(v);
 vec3 n;
 #if LAPTOP == 1
 // A 2x2 quad shares the same surface away from silhouettes. Keep the
 // original depth-aware reconstruction across edges and on reflective roads.
 vec3 ddx=dFdx(p),ddy=dFdy(p);
 if(wet==0. && max(abs(ddx.z),abs(ddy.z)) < -p.z*.006){
   n=normalize(cross(ddx,ddy));
 }else
 #endif
 {
 vec2 dx=vec2(1./size.x,0.),dy=vec2(0.,1./size.y);
 vec3 a=p-point(v-dx),b=point(v+dx)-p,c=p-point(v-dy),d=point(v+dy)-p;
 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
 }
 float jitter=hash(gl_FragCoord.xy),angle=jitter*6.283;
 vec2 dir=vec2(sin(angle),cos(angle));
 float occ=0.;
 vec3 col=texture2D(source,v).rgb, spill=vec3(0.);
 #if EDGE_AA == 1
 // Filter only high-contrast edges, in the existing resolve pass. Sample
 // across the edge normal at subpixel offsets to soften crawling wires.
 float luminance=dot(col,vec3(.2126,.7152,.0722));
 vec2 slope=vec2(dFdx(luminance),dFdy(luminance));
 float contrast=length(slope);
 if(effects.w>.5&&contrast>.075){
   vec2 offset=.38*slope/(contrast*size);
   vec3 pair=.5*(textureLod(source,v+offset,0.).rgb+textureLod(source,v-offset,0.).rgb);
   col=mix(col,pair,.65*smoothstep(.075,.32,contrast));
 }
 #endif
 float radius=clamp(.38*size.y/(-p.z),6.,100.);
 if(effects.x>.5&&p.z > -149.) for(int i=0;i<KERNEL;i++){
 float t=(float(i)+jitter)/float(KERNEL);
 vec2 q=v+dir*(1.6+t*t*radius)/size;
 vec3 delta=point(q)-p;
 float len=length(delta);
 float h=max(0.,dot(n,delta)/(len+.0001)-.063);
 float weight=h*(1.-smoothstep(.02,.53,len));
 occ+=weight;

 if(i%3==0)spill+=min(vec3(.94),textureLod(source,q,1.5).rgb)*weight;
 dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
 }
 col*=exp(-occ*4.35/float(KERNEL));
 col+=spill*(.044/float(KERNEL));
 if(wet>0.)col=wetRoad(col,p,n);
 if(effects.y>0.&&qualityBudget>.78){
 vec3 blur=.65*textureLod(source,v,2.4).rgb+.35*textureLod(source,v,4.1).rgb;
 col+=max(blur-.74,vec3(0.))*(.072+.088*rain);
 }
 if(effects.z>0.&&rain>0.&&p.z> -120.){
 float mist=rain*smoothstep(3.,34.,-p.z)*.14;
 col=mix(col,skyTint*.62,mist);
 }
 col*=exposureScale;
 float luma=dot(col,vec3(.2126,.7152,.0722));
 col=mix(vec3(luma),col,.962);
 col*=mix(vec3(.967,.993,1.04),vec3(1.035,1.,.957),smoothstep(.08,.74,luma));
 col=col*(2.2*col+.28)/(col*(2.12*col+.82)+.18);
 col*=1.-.18*dot(v-.5,v-.5);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(jitter-.5)*.012;
 }`,
  })
  pass.add(new T.Mesh(new T.PlaneGeometry(2, 2), material))
  return () => {
    const u = material.uniforms
    u.effects.value.set(+prefs.ao, +prefs.bloom, +prefs.haze, +prefs.edges)
    u.qualityBudget.value = settings.budget
    u.reflectRoad.value = prefs.reflection
    renderer.getDrawingBufferSize(size)
    buffer.setSize(size.x, size.y)
    renderer.setRenderTarget(buffer)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.render(pass, eye)
  }
}
