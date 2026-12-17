import {lens} from "./light.js"
import * as T from 'three'
const scene=new T.Scene(), camera=new T.PerspectiveCamera(63,1,.045,150)
const renderer=new T.WebGLRenderer({antialias:false,powerPreference:"high-performance"})
document.body.append(renderer.domElement)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
scene.background=new T.Color(0xe6f4ff)
scene.fog=new T.FogExp2(0xe3e9ee,.012)
scene.add(new T.HemisphereLight(0xe1eeff,0xe3bc96,1.38))
const sun=new T.DirectionalLight(0xffebcc,5.1)
sun.position.set(-5,24,-17)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,near:.1,far:90})
sun.shadow.mapSize.set(4096,4096)
sun.shadow.normalBias=.018
sun.shadow.bias=-.00013
scene.add(sun)
let seed=987
function r(a=0,b=1){seed=(1664525*seed+1013904223)>>>0;return a+(b-a)*seed/4294967296}
const pick=a=>a[Math.floor(r(0,a.length))], V=T.Vector3, pi=Math.PI
function canvas(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h
 paint(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.anisotropy=8;return t
}
const noise=canvas(1024,1024,(c,w,h)=>{
 for(let n=4;n<=w;n*=2){
 const tile=document.createElement('canvas');tile.width=tile.height=n
 const ctx=tile.getContext('2d'),im=ctx.createImageData(n,n)
 for(let i=0;i<im.data.length;i+=4){im.data[i]=r(0,255);im.data[i+1]=r(0,255);im.data[i+2]=r(0,255);im.data[i+3]=255}
 ctx.putImageData(im,0,0);c.globalAlpha=n===4?1:n===1024?.36:.2;c.drawImage(tile,0,0,w,h)
 }
})
noise.wrapS=noise.wrapT=T.RepeatWrapping
// Generate a periodic stain field and a cracked pavement mask independently of lot layout.
const earlierSeed=seed
const erosion=canvas(1024,1024,(c,w,h)=>{
 for(let n=6;n<1024;n*=2){
 const tile=document.createElement('canvas')
 tile.width=tile.height=n
 const ctx=tile.getContext('2d')
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 ctx.fillStyle='rgb('+[r(0,256),r(0,256),r(0,256)].join(',')+')'
 ctx.fillRect(x,y,1,1)
 }
 c.globalAlpha=n===6?1:.155;c.drawImage(tile,0,0,w,h)
 }
})
const cracks=canvas(2048,2048,(c,w,h)=>{
 c.fillStyle='white';c.fillRect(0,0,w,h)
 function crack(x,y,angle,n,strength){
 c.beginPath();c.moveTo(x,y)
 for(let i=0;i<n;i++){
 angle+=r(-.37,.37)
 x+=Math.cos(angle)*r(2,10);y+=Math.sin(angle)*r(2,10)
 c.lineTo(x,y)
 }
 c.lineWidth=strength*4;c.strokeStyle='#3527152e';c.stroke()
 c.lineWidth=strength;c.strokeStyle='#271f19ba';c.stroke()
 }
 for(let j=0;j<20;j++){
 let x=r(0,w),y=r(0,h),a=r(0,6.28)
 for(let i=0;i<3;i++)crack(x,y,a+i*2,r(8,76),r(.54,2.14))
 }
 for(let j=0;j<6500;j++){
 c.fillStyle='#3430273a';c.fillRect(r(0,w),r(0,h),r(.2,3),r(.2,2))
 }
})
for(const tex of [erosion,cracks])tex.wrapS=tex.wrapT=T.MirroredRepeatWrapping
seed=earlierSeed
const plaster=new T.MeshStandardMaterial()
plaster.onBeforeCompile=s=>{
 s.uniforms.erosion={value:erosion};s.uniforms.cracks={value:cracks}
 s.uniforms.grit={value:noise}
 s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 wp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;`)
 s.fragmentShader='varying vec3 wp; uniform sampler2D erosion,cracks,grit;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 face=abs(normalize(cross(dFdx(wp),dFdy(wp))));
 bool road=face.y>.9 && wp.y<.01;
 vec2 uvw=face.y>.9?wp.xz:vec2(wp.x+wp.z,wp.y);
 vec3 g=texture2D(grit,uvw*.26).rgb-.5;
 vec3 pits=texture2D(erosion,mat2(.91,.41,-.41,.91)*uvw*.157+.323).rgb;
 float scab=smoothstep(.56,.636,pits.x+g.x*.18);
 if(road){
 diffuseColor.rgb*=texture2D(cracks,wp.xz*.119).rrr;
 diffuseColor.rgb*=mix(vec3(.94,.91,.85),vec3(.55,.53,.49),scab);
 diffuseColor.rgb*=.72+.48*pits.y;
 float edge=min(abs(wp.z)*1.23,abs(wp.x));
 float stain=pits.z;
 float patchMix=smoothstep(.43,.58,stain+g.b*.13);
 diffuseColor.rgb*=mix(vec3(.64,.62,.55),vec3(1.17),patchMix)*(1.-.56*smoothstep(1.05,2.38,edge+g.g));
 }
 else{
 float age=1.-smoothstep(.0,.68,wp.y+g.r*.43);
 float chip=smoothstep(.60,.637,pits.y+g.g*.19+age*.061);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.17,.13)*(.53+pits.z),chip*.72);
 diffuseColor.rgb*=mix(vec3(1.),vec3(.37,.40,.28),age*scab);
 }
 float streak=texture2D(erosion,vec2(uvw.x*.93+.27,wp.y*.043+.17)).r;
 float dirt=smoothstep(.49,.65,streak+g.g*.35);
 float base=road?0.:1.-smoothstep(.0,.75,wp.y+g.b*.45);
 diffuseColor.rgb*=max(.15,1.+g.r*1.05+g.b*.4-dirt*.32*(1.-face.y)-base*.72);`)
}
const metal=new T.MeshStandardMaterial({roughness:.43,metalness:.16})
metal.onBeforeCompile=s=>{
 s.uniforms.grit={value:noise}
 s.vertexShader='varying vec3 worldPos;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 worldPos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;`)
 s.fragmentShader='varying vec3 worldPos; uniform sampler2D grit;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float n=texture2D(grit,vec2(worldPos.x+worldPos.z,worldPos.y)*.45).r;
 diffuseColor.rgb*= (.65+n*.7)*(.34+.66*smoothstep(0.,.77,worldPos.y));
 float gate=1.-smoothstep(2.2,3.54,worldPos.y);
 diffuseColor.rgb*=1.-.53*gate*smoothstep(1.66,2.58,min(abs(worldPos.x),abs(worldPos.z)*1.25));`)
}
// Approximate the sky slot and facing façades in polished surfaces.
const enamel=new T.MeshStandardMaterial({roughness:.245,metalness:.22})
enamel.onBeforeCompile=s=>{
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 float sky=smoothstep(.22,.79,ray.y-.65*abs(ray.x));
 float stripe=smoothstep(.94,.99,sin(ray.y*24.+ray.z*2.));
 float fresnel=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
 outgoingLight+=vec3(.79,.88,1.)*(sky*.32+stripe*.042+.03)*(.32+fresnel);
 #include <opaque_fragment>`)
}
const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,8),ball=new T.SphereGeometry(1,12,8),potGeo=new T.CylinderGeometry(1,.7,1,16)
let frame=new T.Matrix4()
const batches=new Map(),obj=new T.Object3D()
function local(x,y,z,a,fn){
 const old=frame
 frame=old.clone().multiply(new T.Matrix4().makeRotationY(a).setPosition(x,y,z));fn();frame=old
}
function put(geo,mat,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 obj.position.set(x,y,z);obj.scale.set(w,h,d)
 if(rx.isQuaternion)obj.quaternion.copy(rx)
 else obj.rotation.set(rx,ry,rz)
 obj.updateMatrix()
 const origin=frame.elements
 const key=[geo.id,mat.id,Math.round((origin[12]+x*origin[0]+z*origin[8])/9),Math.round((origin[14]+x*origin[2]+z*origin[10])/12)].join('_')
 if(!batches.has(key))batches.set(key,{geo,mat,list:[]})
 batches.get(key).list.push([new T.Matrix4().multiplyMatrices(frame,obj.matrix),color])
}
const box=(c,...a)=>put(cube,plaster,c,...a), bar=(c,...a)=>put(cube,metal,c,...a), orb=(c,...a)=>put(ball,enamel,c,...a)
function rod(c,a,b,width){
 const p=new V(...a),v=new V(...b).sub(p),len=v.length()
 p.addScaledVector(v,.5)
 put(round,metal,c,p.x,p.y,p.z,width,len,width,new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.normalize()))
}
const dark=0x232527,steel=0xa9afb0,white=0xf5eddb
const shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:canvas(128,128,c=>{
 const grad=c.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'#100803dc');grad.addColorStop(1,'#10080300');c.fillStyle=grad;c.fillRect(0,0,128,128)
})}),plane=new T.PlaneGeometry()
function shadow(x,y,z,w,d){put(plane,shade,0xffffff,x,y+.005,z,w,d,1,-pi/2)}
function sign(x,y,z,w,h,bg,fg,title,sub='',angle=0){
 const map=canvas(w<.45?256:768,Math.round((w<.45?256:768)*h/w),(c,W,H)=>{
 c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle=fg;c.lineWidth=5;c.strokeRect(10,10,W-20,H-20)
 c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
 c.font='900 '+Math.round(H*(sub?.5:.66))+'px Arial';c.fillText(title,W/2,H*(sub?.39:.54),W-54)
 for(let j=0;j<W*H/130;j++){
 const u=(j*173.343)%W,v=(j*j*.618)%H
 c.fillStyle=j%2?'#3020032b':'#f8eddc38';c.fillRect(u,v,1+j%4,1+j%3)
 }
 if(sub){c.fillStyle=fg;c.font='bold '+Math.round(H*.19)+'px Arial';c.fillText(sub,W/2,H*.78,W-50)}
 })
 map.colorSpace=T.SRGBColorSpace
 const m=new T.Mesh(plane,new T.MeshStandardMaterial({map}))
 m.position.set(x,y,z);m.rotation.y=angle;m.scale.set(w,h,1);m.updateMatrix();m.applyMatrix4(frame);m.receiveShadow=true;scene.add(m)
}
// Midrib, lateral veins and rippled margin on a bowed leaf blade.
const leafMap=canvas(128,256,(c,w,h)=>{
 const wash=c.createLinearGradient(0,0,w,0)
 for(const [x,a] of [[0,'#a6aca1'],[.46,'#deddd3'],[.5,'white'],[.53,'#bcc9ab'],[1,'#eeeeda']])wash.addColorStop(x,a)
 c.fillStyle=wash;c.fillRect(0,0,w,h)
 for(let i=0;i<32;i++)for(let side of [-1,1]){
 const y=i*9,x=64+side*64
 c.strokeStyle=i%4?'#43532340':'#fffcca96'
 c.beginPath();c.moveTo(64,y);c.quadraticCurveTo(64+side*34,y+19,x,y+34);c.stroke()
 }
 c.fillStyle='#fffee3';c.fillRect(63,0,2,256)
})
const blade=new T.MeshStandardMaterial({map:leafMap,roughness:.52,side:T.DoubleSide,emissive:0x101805})
const leaf=new T.PlaneGeometry(2,2,2,4)
const pos=leaf.attributes.position
for(let i=0;i<pos.count;i++){
 const x=pos.getX(i),z=pos.getY(i),f=Math.pow(Math.max(.001,1-z*z),.67)
 pos.setXYZ(i,x*f*(1-.23*z),.56-1.6*z*z+Math.abs(x)*f*.66,z)
}
leaf.computeVertexNormals()
function plant(x,y,z,s){
 const initial=seed
 for(let j=0;j<4;j++)rod(j===0?0x713925:0x994a32,[x,y+(.33-j*.041)*s,z],[x,y+(.358-j*.041)*s,z],(.247-j*.012)*s)
 for(let i=0;i<8;i++){
 const a=r(0,6.28),dx=Math.sin(a)*s,dz=Math.cos(a)*s,h=r(.38,1.05)*s
 rod(0x524c23,[x,y+s*.35,z],[x+dx*.29,y+h,z+dz*.29],.007*s)
 for(let j=0;j<9;j++){
 let f=r(.16,.33)
 put(leaf,blade,pick([0x476621,0x405725,0x86a338,0x215125]),x+dx*f,y+h+r(-.06,.08)*s,z+dz*f,.063*s,.019*s,.164*s,r(-.72,.54),a+r(-1.32,1.32),r(-1,1))
 }
 }
 seed=initial
 shadow(x,y,z,s*1.36,s*1.36);shadow(x,y+.002,z,s*.86,s*.86)
 put(potGeo,plaster,pick([0xa95638,0xc17b52,0x64685b,0x894435]),x,y+.18*s,z,.235*s,.36*s,.235*s)
 rod(0x39271b,[x,y+.36*s,z],[x,y+.37*s,z],.21*s)
 for(let i=0;i<5;i++){
 let X=x+r(-.25,.25)*s,Z=z+r(-.22,.22)*s,Y=y+r(.54,1.42)*s
 rod(0x514b24,[x,y+.3*s,z],[X,Y,Z],.012*s)
 for(let j=0;j<13;j++){
 let a=r(0,pi*2),l=r(.09,.229)*s
 put(leaf,blade,pick([0x354c14,0x668624,0x92ad37,0x214223,0x577222]),X+l*.75*Math.sin(a),Y+r(-.17,.17)*s,Z+l*.75*Math.cos(a),l*.38,l*.126,l,r(-1,1),a,r(-.6,.6))
 }
 }
}
function scooter(x,z){
 local(x,0,z,r(.82,1.14),()=>{
 const paint=pick([0xb32322,0xe6e1d3,0x243754,0x404547])
 shadow(0,0,0,1.5,2.8);shadow(0,.002,0,.81,2.34)
 for(let Z of [-.61,.61]){
 shadow(0,.001,Z,.46,.64);put(tire,metal,0x191818,0,.285,Z,1,1,1,0,pi/2)
 rod(steel,[-.09,.285,Z],[.09,.285,Z],.092)
 for(let j=0;j<6;j++)rod(steel,[0,.285,Z],[0,.285+.216*Math.sin(j*pi/3),Z+.216*Math.cos(j*pi/3)],.016)
 }
 orb(dark,0,.36,-.23,.215,.13,.61)
 orb(dark,0,.447,-.52,.244,.124,.39)
 orb(paint,0,.529,.6,.124,.062,.28)
 for(let i of [-1,1]){
 orb(steel,i*.208,.58,-.425,.028,.028,.354,0,0,0)
 orb(0xff9827,i*.192,.969,.527,.065,.037,.047)
 rod(steel,[i*.214,.775,-.54],[i*.168,.832,-.96],.017)
 }
 rod(steel,[-.168,.832,-.96],[.168,.832,-.96],.017)
 orb(paint,0,.59,-.41,.234,.228,.48)
 put(ball,metal,0x251f1e,0,.782,-.39,.24,.085,.48)
 orb(paint,0,.68,.362,.246,.39,.115,.39)
 orb(paint,0,.987,.464,.32,.115,.122)
 orb(0xfff3d9,0,1,.54,.156,.085,.064)
 for(let i of [-1,1]){
 rod(steel,[i*.22,1,.42],[i*.397,1.277,.373],.01)
 orb(0x343432,i*.407,1.279,.38,.093,.052,.037)
 orb(0x9caab3,i*.407,1.279,.349,.079,.046,.014)
 orb(paint,i*.176,.545,-.51,.086,.117,.393,-.16)
 orb(0x221f1c,i*.182,.341,-.41,.069,.093,.335)
 rod(0x383636,[i*.13,.47,.29],[i*.17,.96,.44],.027)
 rod(steel,[i*.12,.32,-.57],[i*.12,.66,-.48],.026)
 rod(0xf1ad37,[i*.197,.64,-.684],[i*.243,.63,-.619],.023)
 }
 bar(0x262525,0,.485,-.857,.196,.24,.051,-.25)
 sign(0,.545,-.901,.179,.129,'#eeeeea','#151514','59-V2','247.16',pi)
 orb(0xbd2514,0,.69,-.85,.141,.064,.054)
 bar(white,0,.545,-.87,.178,.134,.02,-.25)
 for(let i of [-1,1]){
 rod(steel,[i*.1,.285,.61],[i*.1,.92,.35],.031)
 rod(dark,[i*.22,1,.44],[i*.42,1.02,.37],.025)


 }
 rod(steel,[.21,.26,-.77],[.21,.215,-.16],.065)
 })
}
const tire=new T.TorusGeometry(.221,.063,10,24)
const shops=[['CÀ PHÊ','ĐEN ĐÁ  •  SỮA ĐÁ','#20493c','#ffe6ab'],['HỚT TÓC','THANH TÚ','#f5e5bb','#a12218'],['TẠP HÓA','CÔ BA  •  NƯỚC GIẢI KHÁT','#b32017','#ffedb1'],['BÚN BÒ HUẾ','O HẠNH','#f7c544','#ad2210'],['SỬA XE','HONDA  •  TAY GA','#174488','#fff']]
// Deep shop bays, glass counters and scissor gates
const tube=new T.MeshBasicMaterial({color:new T.Color(3.4,2.95,2.2)})
const glass=new T.MeshStandardMaterial({color:0xbcebed,transparent:true,opacity:.18,roughness:.08,depthWrite:false})
function bay(w,H,id){
 const h=H-.54
 box(0x444039,0,1.52,-2.36,w,3.04,.18)
 box(0x787675,0,.074,-1.13,w,.16,2.35)
 box(0x5d584d,0,h+.1,-1.17,w,.15,2.43)
 for(let i of [-1,1]){
 box(0x666253,i*w/2,h/2,-1.2,.11,h,2.41)
 for(let j=0;j<7;j++)bar(0x345557,i*(w/2-.05-j*.028),h/2,0,.018,h,.245,0,i*(j%2?.28:-.28))
 }
 put(cube,tube,white,0,h-.19,-.76,1.21,.042,.054)
 for(let j=0;j<4;j++){
 const y=.93+j*.371
 bar(0x966841,0,y,-2.09,w-.24,.036,.36)
 for(let k=0;k<19;k++){
 const x=(k-9)*(w-.48)/19,c=pick([0x9c2617,0xf5c62a,0x3c7553,0xeece99,0x203774,0xc96a31])
 const height=r(.14,.28)
 rod(c,[x,y,-2.02],[x,y+height,-2.02],.053)
 rod(white,[x,y+.051,-2.02],[x,y+.102,-2.02],.055)
 rod(c,[x,y+height,-2.02],[x,y+height+.055,-2.02],.025)
 }
 }
 const width=w*.56
 local(-w*.1,0,-.52,0,()=>{
 bar(0x633f28,0,.503,0,width,.75,.56)
 for(let i=-5;i<=5;i++)bar(0x825837,width*i/11,.5,.288,.022,.68,.026)
 bar(steel,0,.9,0,width+.085,.051,.63)
 for(let i of [-1,1])for(let j of [-1,1])bar(steel,i*width*.49,1.26,j*.26,.028,.76,.028)
 for(let j=0;j<3;j++)bar(steel,0,.94+j*.344,0,width,.026,.55)
 put(cube,glass,white,0,1.28,.267,width,.68,.009)
 for(let i=0;i<16;i++)orb(id%2?0xd39a46:0x9bb02f,r(-.38,.38)*width,pick([1.034,1.366]),r(-.19,.18),.122,.067,.077,0,r(-1,1))
 sign(0,.57,.316,1.12,.409,'#f5de93','#8f2919',id===23?'CÀ PHÊ':id%2?'BÁNH MÌ':'NƯỚC ÉP','MANG ĐI')
 })
}
function grille(w,h,color){
 const n=Math.ceil(w/.162),gap=w/n
 bar(0x142222,0,h/2+.11,-.19,w,h,.03)
 for(let j=0;j<=n;j++){
 const x=j*gap-w/2
 bar(color,x,h/2+.14,-.095,.043,h,.126)
 bar(0xbbcebd,x-.017,h/2+.14,-.028,.009,h,.014)
 if(j===n)continue
 for(let y of [.53,h*.53,h-.29])for(let s of [-1,1])
 bar(0xc4c9bd,x+gap/2,y,s*.012,.025,.338,.013,0,0,s*.533)
 }
 for(let x of [-.041,.041])bar(color,x,h/2+.14,.034,.064,h,.082)
}
function utilities(edge,id,H){
 const x=edge-.163
 rod(0xcac6af,[x,.14,.248],[x,H+.07,.248],.045)
 for(let y of [.32,1.52,H-.25])rod(0x696b65,[x,y,.248],[x,y+.043,.248],.053)
 if(id%3!==0){
 bar(0xa6a597,x-.046,1.88,.251,.26,.38,.163)
 bar(0x393e3d,x-.046,1.925,.337,.184,.146,.013)
 bar(0xe4ddca,x-.046,1.936,.346,.135,.039,.013)
 for(let i of [-1,1])cable([x+i*.061,2.06,.27],[x+i*.091,H-.39,.31],.17,.012)
 cable([x,1.75,.28],[x-.13,1.85,.29],.39,.013)
 }
 if(id%2===0){
 sign(x-.031,.965,.302,.178,.239,'#eee8d7','#155580','HÚT HẦM','CẦU GIÁ RẺ')
 sign(x-.041,.71,.302,.146,.175,'#eee8d7','#8d2a24','WIFI','CÁP QUANG')
 }
}
function vines(x,y,z,length){
 for(let j=0;j<13;j++){
 let X=x+r(-.37,.37),Z=z+r(-.087,.087),drop=r(.21,length)
 for(let i=0;i<drop*14;i++){
 const Y=y-i*.072
 rod(0x4a5726,[X,Y,Z],[X,Y-.074,Z],.004)
 const s=i%2?1:-1
 put(leaf,blade,pick([0x385d21,0x709a3a,0x486925,0x739133]),X+s*.052,Y,Z,.058,.021,.111,.56,s*.88,.31)
 if(j%3===0&&i<6)put(leaf,blade,pick([0xde336b,0xcd2c55,0xf47681]),X,Y,Z+.06,.035,.038,.03)
 }
 }
}

let count=0,shopIndex=0
function house(w,low=false){
 const id=++count,H=r(3.21,3.98),N=low?0:pick([0,1,1,2,2,3]),D=r(5,9),edge=w/2
 const wall=pick([0xe5d6b3,0xd1e4d8,0xf3ead9,0xe4b29a,0x97c2be,0xdad7ca,0xf3db99]),trim=pick([0xf1eddc,0x766e60,0xe0c29f,wall]),gate=pick([0x265250,0x7d8677,0x49555a,0xddd8c9,0x633f32,0x284455])
 const shop=id%5===3,style=Math.floor(r(0,4)),width=w-r(.55,1.1)
 const state=seed
 const open=shop
 if(open){
 box(wall,0,H/2,-D/2-1.355,w,H,D-2.25)
 for(let i of [-1,1])box(wall,i*(w+width)/4,H/2,-1.32,(w-width)/2,H,2.29)
 bay(width,H,id)
 }else box(wall,0,H/2,-D/2-.23,w,H,D)
 utilities(edge,id,H)
 seed=state
 box(0x89857a,0,.066,.016,w,.132,.69)
 shadow(0,0,.28,w*1.75,2.2);shadow(0,.002,.29,w*1.55,.61)
 for(let i of [-1,1]){
 let x=i*(w+width)/4
 box(trim,x,H/2,-.048,(w-width)/2,H,.43)
 box(0x76736b,x,.34,.002,(w-width)/2+.02,.68,.38)
 bar(steel,i*(edge-.09),H*.51,.223,.053,H,.047)
 }
 box(wall,0,H-.246,0,w,.49,.42)
 if(!open){
 bar(0x141719,0,(H-.38)/2,-.215,width,H-.47,.04)
 for(let i=0;i<5;i++)bar(steel,0,H-.67+i*.043,-.092,width,.017,.041)
 const h=H-.73
 if(id%4===2||id%7===0)grille(width,h,id%2?0x2a6460:0x456f75)
 else {
 for(let j=0;j<5;j++)bar(gate,width*(j/4-.5),h/2+.14,-.046,.075,h,.11)
 for(let y of [.2,.91,h-.29,h+.1])bar(gate,0,y,-.041,width,.09,.11)
 if(style===0||style===2){
 for(let y=.26;y<h+.09;y+=style?.122:.077)bar(gate,0,y,-.112,width,style?.058:.074,.053,.19)
 }else{
 for(let x=-width/2;x<width/2;x+=.108)bar(gate,x,h/2+.14,-.117,.054,h,.051)
 for(let i=0;i<4;i++)bar(gate,(i-1.5)*width/4,.57,-.085,width/4-.09,.654,.044)
 }
 for(let i of [-1,1])rod(steel,[i*.081,1,-.005],[i*.081,1.37,.02],.017)
 }}
 sign(-edge+.23,1.98,.18,.37,.22,'#16428a','white','47/'+id,'P. 11  •  GÒ VẤP')
 if(shop||r()<.46){
 const depth=r(.69,1.43),fabric=pick([0x366c66,0xe4ac38,0x56777e,0x923931])
 bar(fabric,0,H-.58,depth/2,w-.13,.067,depth,.29)
 for(let x=-edge+.095;x<edge-.1;x+=.103)bar(fabric,x,H-.54,depth/2,.031,.034,depth,.29)
 bar(fabric,0,H-.68-depth*.14,depth-.025,w-.14,.22,.036)
 for(let i of [-1,1])rod(steel,[i*(edge-.19),H-1.33,.16],[i*(edge-.19),H-.61,depth-.09],.019)
 }
 if(shop){
 const [title,sub,bg,fg]=id===23?shops[0]:[shops[2],shops[0],shops[3]][shopIndex++%3]
 bar(dark,0,H+.015,.32,w-.18,.93,.12)
 sign(0,H+.015,.39,w-.2,.91,bg,fg,title,sub)
 }
 const offset=r(-.39,.06),bal=r(.56,1.13),rail=pick([dark,white,gate]),solid=r()<.32
 for(let k=0;k<N;k++){
 const Y=H+k*3.23,L=k===0&&shop?.51:0
 box(wall,0,Y+1.605,-D/2+offset,w,3.23,D)
 box(trim,0,Y+.09,bal/2-.32,w,.21,bal+.78)
 box(wall,0,Y+.23,bal,w,.17,.13)
 if(id%3===1&&k===0){
 const backup=seed
 vines(edge-.73,Y+.35,bal+.16,1.61)
 seed=backup
 }
 const win=w*pick([.51,.71,.83])
 bar(rail,0,Y+1.42,offset+.034,win,2.44,.095)
 for(let j=0;j<4;j++){
 let x=win*(j-1.5)/4
 bar(pick([0x263336,0x405253,0x273234]),x,Y+1.39,offset+.091,win/4-.061,2.26,.04)
 }
 bar(rail,0,Y+2.17,offset+.126,win,.049,.043)
 if(solid)box(trim,0,Y+.57,bal,w,.62,.143)
 else if(style%2)for(let x=-edge;x<edge;x+=.122)bar(rail,x,Y+.76,bal,.023,.877,.023)
 else for(let j=0;j<6;j++)bar(rail,0,Y+.4+.135*j,bal,w,.026,.031)
 bar(rail,0,Y+1.19+L,bal,w,.068,.07)
 for(let i of [-1,1]){
 let x=i*(edge-.086)
 box(trim,x,Y+.71,bal,.168,1.08,.177)
 for(let j=0;j<5;j++)bar(rail,x,Y+.4+.193*j,bal/2,.03,.035,bal)
 if(style===2)box(trim,x,Y+1.61,bal,.173,3.23,.18)
 if(r()<.48)plant(x*.69,Y+.2,bal-.24,r(.67,1.18))
 }
 if(r()<.46){
 const x=edge-.59
 bar(white,x,Y+2.38,offset+.277,.86,.54,.34)
 rod(dark,[x-.113,Y+2.38,offset+.44],[x-.113,Y+2.38,offset+.46],.207)
 for(let j=-5;j<=5;j++)bar(steel,x-.113,Y+2.38+j*.037,offset+.47,.41,.01,.01)
 }
 }
 let roof=H+3.23*N
 box(trim,0,roof+.1,-.47,w+.04,.22,3.55)
 if(N&&r()<.6){
 rod(steel,[.44,roof+.22,-1.15],[.44,roof+1.76,-1.15],.58)
 for(let j=0;j<7;j++)rod(0x787c7e,[.44,roof+.3+j*.22,-1.15],[.44,roof+.335+j*.22,-1.15],.598)
 }
 if(r()<.84)plant(edge-.41,0,.64,r(.82,1.72))
 if(r()<.44)plant(-edge+.36,0,.6,r(.53,1.17))
 if(id%4===2)scooter(.1,.904)
}
box(0xb7afa2,0,-.106,0,66,.21,84)
for(let i=-9;i<=9;i++){
 bar(0x70695e,0,0,i*3.59,6,.003,.013)
 if(i%2){
 box(0x928e87,-1.23,.002,i*3.59+.47,.73,.005,.87)
 for(let j=0;j<12;j++)bar(dark,-1.23,.006,i*3.59+.13+j*.062,.49,.005,.025)
 }
}
for(let j=0;j<1300;j++){
 const x=pick([-1,1])*r(1.09,2.38)
 bar(pick([0x776b50,0x928457,0x696b41,0x62544b]),x,.004,r(-31,31),r(.008,.045),.006,r(.014,.093),0,r(-3,3))
}
for(let s of [-1,1]){
 for(let t of [1,-1]){
 let z=1.79
 for(let j=0;j<7;j++){
 let w=r(3.61,4.78)
 local(s*(2.18+r(-.18,.53)),0,t*(z+w/2),-s*pi/2,()=>house(w))
 z+=w
 }
 for(let j=0;j<3;j++)local(t*(11.7+j*3.8),0,s*r(1.72,2.09),s===1?pi:0,()=>house(3.8))
 }
 local(0,0,31*s,s===1?pi:0,()=>house(6))
 local(21*s,0,0,-s*pi/2,()=>house(5))
}
function cable(a,b,sag,width){
 let p=a
 for(let j=1;j<=12;j++){
 const t=j/12,q=a.map((v,i)=>v+(b[i]-v)*t-(i===1?4*sag*t*(1-t):0))
 rod(0x191819,p,q,width);p=q
 }
}
for(let i=-2;i<=2;i++){
 let z=i*12+3,x=-1.63
 rod(0x938e82,[x,0,z],[x+.09,8,z],.115)
 for(let y of [4.6,5.1,7.5])bar(dark,x,y,z,1.04,.082,.08)
 bar(0x77766b,x+.16,2.36,z,.24,.63,.4)
 sign(x+.285,2.39,z,.28,.24,'#f3c92b','black','⚡','CẤM SỜ',pi/2)
 for(let j=0;j<7;j++)put(new T.TorusGeometry(.24+j*.006,.014,6,24),metal,dark,x+.2,4.33,z+.02*j,1,1,1,0,pi/2)
 for(let j=0;j<25;j++){
 const y=j<4?7.56:j<11?5.15:4.65,X=x+(j%7-3)*.131
 if(i<2)cable([X,y,z],[X+r(-.13,.14),y,z+12],r(.19,.93),r(.008,.024))
 if(j<9)cable([X,4.67,z],[2.67,r(3.4,5.7),z+r(-6,6)],r(.16,.76),.011)
 }
}
// Side walls along the connecting lanes
for(let t of [-1,1])for(let u of [-1,1])local(6.14*t,0,1.64*u,u===1?pi:0,()=>{
 box(pick([0xc9be9f,0xb7d2c2,0xe3b591,0xcecec6]),0,1.63,-.18,7.58,3.26,.34)
 box(0x706963,0,.23,.015,7.58,.46,.08)
 box(white,0,3.27,0,7.65,.105,.51)
 for(let x of [r(-3,-1.7),r(1.3,2.85)]){
 bar(dark,x,1.89,.01,1.3,1.16,.06)
 for(let j=-5;j<=5;j++)rod(steel,[x+j*.117,1.26,.08],[x+j*.117,2.51,.08],.013)
 box(white,x,1.28,.071,1.47,.089,.22)
 bar(0x437177,x,2.63,.18,1.69,.06,.65,.27)
 }
 plant(-.89,0,.37,r(.54,1.92))
 plant(-.25,0,.38,.82)
 rod(steel,[.34,0,.099],[.34,3.24,.099],.052)
 shadow(0,0,0,12,1.72)
})
// Small businesses spill onto the edge of the lane
function stool(x,z,c){
 shadow(x,0,z,.76,.76)
 bar(c,x,.32,z,.32,.052,.32)
 for(let i of [-1,1])for(let j of [-1,1])bar(c,x+.132*i,.155,z+.132*j,.041,.31,.041,j*.122,0,-i*.122)
 for(let i of [-1,1])bar(c,x+.14*i,.12,z,.027,.039,.28)
}
for(let z of [3.36,4.52,-13.6,-14.5,23.5])stool(1.58,z,0xc53124)
rod(steel,[1.61,0,3.98],[1.61,.48,3.98],.044)
rod(steel,[1.61,.45,3.98],[1.61,.49,3.98],.38)
rod(0xb89153,[1.55,.49,4],[1.55,.632,4],.046)
rod(0xe8edce,[1.55,.628,4],[1.572,.718,4],.005)
for(let [x,z,title,sub,bg,fg] of [[1.56,4.4,'CÀ PHÊ','ĐEN ĐÁ • SỮA ĐÁ','#fff0bc','#9d2316'],[-1.58,-7,'BÚN BÒ','HUẾ','#b62113','#ffec93'],[1.58,19,'HỚT TÓC','THANH TÚ','#194973','#ffffff']]){
 const side=Math.sign(x)
 bar(dark,x+side*.49,2.95,z,1.64,.044,.055)
 bar(0x5c5143,x,2.48,z,.89,.92,.13)
 for(let j of [-1,1])sign(x,2.48,z+j*.071,.86,.89,bg,fg,title,sub,j<0?pi:0)
}
for(let t of [-1,1]){
 for(let i=0;i<6;i++)cable([0,4.6+i*.041,1.3*t],[20*t,4.73+i*.083,1.44*t],r(.48,1.15),.012)
 local(3.88*t,0,-1.62*t,t===1?0:pi,()=>{
 sign(0,2.28,.071,1.24,.49,'#124590','white','HẺM 47','ĐƯỜNG SỐ 8 • P. 11')
 for(let j=0;j<2;j++){
 let x=j*.63
 box(j?0x2a6348:0x40685d,x,.386,.36,.53,.76,.49)
 bar(0x1d483c,x,.79,.36,.59,.071,.55)
 shadow(x,0,.36,1.23,1.2)
 }
 })
}
// Branching street trees with individual folded leaves
for(let [x,z] of [[1.69,2.4],[-1.78,-10.48],[1.8,-22],[-1.73,18.3]]){
 shadow(x,0,z,2.3,2.3)
 rod(0x574530,[x,0,z],[x*.86,2.44,z],.081)
 for(let i=0;i<16;i++){
 const X=x*.8+r(-.88,.88),Y=r(2.27,4.19),Z=z+r(-1.09,1.09)
 rod(0x51412e,[x*.89,1.94,z],[X,Y,Z],.026)
 for(let j=0;j<9;j++){
 const a=X+r(-.44,.44),b=Y+r(-.24,.46),d=Z+r(-.48,.48)
 rod(0x645433,[X,Y,Z],[a,b,d],.007)
 for(let k=0;k<8;k++)put(leaf,blade,pick([0x314d20,0x718532,0x789534,0x324d15,0x507025]),a+r(-.13,.13),b+r(-.1,.1),d+r(-.14,.14),.069,.029,r(.12,.225),r(-1,1),r(0,6),r(-.8,.8))
 }
 }
}
// An original painted riverside scene on the low wall of the east lane.
function paintedWall(){
 const map=canvas(2048,320,(c,w,h)=>{
 const wash=c.createLinearGradient(0,0,0,h)
 wash.addColorStop(0,'#83b0ba');wash.addColorStop(.58,'#f1dea8');wash.addColorStop(.59,'#85a8a2');wash.addColorStop(1,'#57787a')
 c.fillStyle=wash;c.fillRect(0,0,w,h)
 for(let i=0;i<1800;i++){
 c.fillStyle=pick(['#f8f2d13d','#14412f21','#e2c88848'])
 c.fillRect(r(0,w),r(195,h),r(2,42),r(1,4))
 }
 for(let i=0;i<360;i++){
 const x=r(0,w),y=178+Math.sin(x*.006)*15
 c.fillStyle=pick(['#667946','#376560','#68886d','#516543'])
 c.beginPath();c.arc(x,y,r(6,29),0,pi*2);c.fill()
 }
 for(let x of [142,312,376,815,1000,1134,1850]){
 const y=r(48,142)
 c.strokeStyle='#403c27';c.lineWidth=7;c.beginPath();c.moveTo(x+37,222);c.quadraticCurveTo(x,188,x,y);c.stroke()
 for(let j=0;j<15;j++){
 let a=r(-108,108),b=r(-54,53)
 c.fillStyle=pick(['#495324','#1e4927','#788639'])
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+a*.54,y-54,x+a,y+b);c.quadraticCurveTo(x+a*.54,y-26,x,y);c.fill()
 }
 }
 for(let i=0;i<42000;i++){
 c.fillStyle=pick(['#e4dbc67a','#31261946','#cdba9544'])
 c.fillRect(r(0,w),r(0,h),r(1,5),r(.3,2))
 }
 })
 map.colorSpace=T.SRGBColorSpace
 put(plane,new T.MeshStandardMaterial({map}),white,0,.68,.063,7.55,1.18,1)
}
local(6.14,0,1.64,pi,()=>{
 paintedWall()
 for(let x of [-.54,.21,.97]){
 let y=r(1.43,1.85)
 for(let j of [-1,1])rod(dark,[x,2.38,.056],[x+j*.125,y+.13,.237],.004)
 plant(x,y,.23,.49)
 }
})
for(let t of [1,-1]){
 local(t*6.14,0,-t*1.64,t===1?0:pi,()=>{
 for(let x of [-3.02,2.83]){
 rod(0x454947,[x,0,.34],[x,2.89,.34],.026)
 rod(0x424240,[x,2.83,.34],[x,2.73,2.54],.02)
 }
 for(let i=0;i<6;i++)rod(0x54503e,[-3.04,2.81,.33+i*.399],[2.84,2.81,.33+i*.399],.012)
 for(let i=0;i<39;i++){
 const x=r(-2.95,2.82),z=r(.3,2.41)
 if(i%3===0)vines(x,2.89,z,r(.36,.88))
 for(let k=0;k<69;k++){
 const X=x+r(-.48,.48),Y=r(2.72,3.065),Z=z+r(-.36,.36)
 put(leaf,blade,pick([0x4c7721,0x6a913b,0x33551a,0x6c8125]),X,Y,Z,.089,.023,.163,r(-1,1),r(0,6),.21)
 }
 }
 })
}
for(let z of [8.14,9.28,10.43,-12.1]){
 local(1.91,3.46,z,-pi/2,()=>{
 vines(0,0,.52,1.17)
 for(let j=0;j<180;j++){
 const x=r(-.66,.66),y=r(-.18,.27),d=r(.28,.99)
 put(leaf,blade,pick([0x325120,0x608627,0x344c13,0x738a37]),x,y,d,.065,.019,.134,r(-1,1),r(0,6),r(-1,1))
 if(j%7===0)put(leaf,blade,pick([0xd84760,0xdc3353,0xf57483]),x,y-.13,d,.043,.039,.037)
 }
 })
}
// Telecommunication slack loops, junction boxes and pole banding.
const loop=new T.TorusGeometry(1,.035,6,36)
for(let z of [3,-9,15,-21,27]){
 for(let y of [1.01,1.12,2.01,2.69,3.21,3.87,4,4.22])rod(0x535350,[-1.631,y,z],[-1.631,y+.03,z],.126)
 for(let j=0;j<7;j++)put(loop,metal,dark,-1.49,3.84,z+j*.014,.246,.321,.236,0,.45,.2)
 for(let j=0;j<6;j++)cable([-1.66,4.49,z+.08*j],[-2.15,3.4,z+3.1],r(.29,.83),r(.008,.015))
 sign(-1.628,1.67,z+.123,.159,.299,'#e5e3c9','#233958','SỬA','ĐIỆN NƯỚC')
 sign(-1.624,1.37,z+.124,.151,.22,'#f4f1d8','#9b2518','CHO','THUÊ PHÒNG')
}
for(const {geo,mat,list} of batches.values()){
 const mesh=new T.InstancedMesh(geo,mat,list.length)
 list.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(c))})
 mesh.castShadow=mat!==shade;mesh.receiveShadow=mat!==shade;scene.add(mesh)
}
export const render=lens(renderer,scene,camera)
const keys={},touches=new Map()
let mx=0,mz=0,dirty=true,last=performance.now()
camera.rotation.order='YXZ'
function reset(){camera.position.set(.09,1.5,11.72);camera.rotation.set(.084,.014,0);dirty=true}
reset()
onresize=()=>{renderer.setPixelRatio(Math.min(1.5,devicePixelRatio,Math.sqrt(2350000/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();dirty=true}
onresize()
onkeydown=e=>{keys[e.code]=1;if(e.code==='KeyR')reset()}
onkeyup=e=>delete keys[e.code]
onpointerdown=e=>touches.set(e.pointerId,{x:e.clientX,y:e.clientY,walk:e.pointerType==='touch'&&e.clientX<innerWidth/2})
onpointermove=e=>{
 const p=touches.get(e.pointerId);if(!p)return
 let dx=e.clientX-p.x,dy=e.clientY-p.y
 if(p.walk){mx=dx/44;mz=dy/44;return}
 camera.rotation.y-=dx*.004;camera.rotation.x=T.MathUtils.clamp(camera.rotation.x-dy*.004,-1.42,1.42)
 p.x=e.clientX;p.y=e.clientY;dirty=true
}
onpointerup=onpointercancel=e=>{if(touches.get(e.pointerId)?.walk)mx=mz=0;touches.delete(e.pointerId)}
onblur=()=>{for(const k in keys)delete keys[k];touches.clear();mx=mz=0}
function frameLoop(now){
 const dt=Math.min(.1,(now-last)/1000);last=now
 let v=new V(mx+(keys.KeyD||0)-(keys.KeyA||0),0,mz+(keys.KeyS||0)-(keys.KeyW||0))
 if(v.lengthSq()){
 v.clampLength(0,1).multiplyScalar(dt*(keys.ShiftLeft?4:1.88)).applyAxisAngle(new V(0,1,0),camera.rotation.y)
 let p=camera.position
 const ok=(x,z)=>Math.abs(x)<.946&&Math.abs(z)<29.64||Math.abs(z)<.79&&Math.abs(x)<19.8
 if(ok(p.x+v.x,p.z))p.x+=v.x
 if(ok(p.x,p.z+v.z))p.z+=v.z
 dirty=true
 }
 if(dirty){render();dirty=false}
 requestAnimationFrame(frameLoop)
}
frameLoop(last)
setTimeout(()=>document.querySelector('aside').style.opacity=0,6500)
export {camera,renderer,scene}
