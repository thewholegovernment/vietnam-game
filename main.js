import * as T from 'three'
const scene=new T.Scene(), camera=new T.PerspectiveCamera(69,1,.045,150)
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance"})
document.body.append(renderer.domElement)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
scene.background=new T.Color(0xfff6eb)
scene.fog=new T.FogExp2(0xfff1de,.016)
scene.add(new T.HemisphereLight(0xf1f6ff,0xdac6ae,1.58))
const sun=new T.DirectionalLight(0xffe6bc,3.8)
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
const plaster=new T.MeshStandardMaterial()
plaster.onBeforeCompile=s=>{
 s.uniforms.grit={value:noise}
 s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 wp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;`)
 s.fragmentShader='varying vec3 wp; uniform sampler2D grit;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 face=abs(normalize(cross(dFdx(wp),dFdy(wp))));
 bool road=face.y>.9 && wp.y<.01;
 vec2 uvw=face.y>.9?wp.xz:vec2(wp.x+wp.z,wp.y);
 vec3 g=texture2D(grit,uvw*.26).rgb-.5;
 if(road){
 float edge=min(abs(wp.z)*1.23,abs(wp.x));
 float stain=texture2D(grit,uvw*.098).g;
 float patchMix=smoothstep(.43,.58,stain+g.b*.29);
 diffuseColor.rgb*=mix(vec3(.64,.62,.55),vec3(1.17),patchMix)*(1.-.56*smoothstep(1.05,2.38,edge+g.g));
 }
 float streak=texture2D(grit,vec2(uvw.x*.54,wp.y*.035)).r;
 float dirt=smoothstep(.49,.65,streak+g.g*.35);
 float base=road?0.:1.-smoothstep(.0,.75,wp.y+g.b*.45);
 diffuseColor.rgb*=max(.15,1.+g.r*1.05+g.b*.4-dirt*.36-base*.72);`)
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
 const key=[geo.id,mat.id,Math.round(origin[12]/9),Math.round(origin[14]/12)].join('_')
 if(!batches.has(key))batches.set(key,{geo,mat,list:[]})
 batches.get(key).list.push([new T.Matrix4().multiplyMatrices(frame,obj.matrix),color])
}
const box=(c,...a)=>put(cube,plaster,c,...a), bar=(c,...a)=>put(cube,metal,c,...a), orb=(c,...a)=>put(ball,metal,c,...a)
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
 const map=canvas(768,Math.round(768*h/w),(c,W,H)=>{
 c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle=fg;c.lineWidth=5;c.strokeRect(10,10,W-20,H-20)
 c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
 c.font='900 '+Math.round(H*(sub?.5:.66))+'px Arial';c.fillText(title,W/2,H*(sub?.39:.54),W-54)
 if(sub){c.font='bold '+Math.round(H*.19)+'px Arial';c.fillText(sub,W/2,H*.78,W-50)}
 })
 map.colorSpace=T.SRGBColorSpace
 const m=new T.Mesh(plane,new T.MeshStandardMaterial({map}))
 m.position.set(x,y,z);m.rotation.y=angle;m.scale.set(w,h,1);m.updateMatrix();m.applyMatrix4(frame);m.receiveShadow=true;scene.add(m)
}
const leaf=new T.BufferGeometry()
leaf.setAttribute('position',new T.Float32BufferAttribute([0,0,-1,-1,0,0,0,1,.1,1,0,0,0,-1,1],3))
leaf.setIndex([0,1,2,0,2,3,1,4,2,2,4,3,2,1,0,3,2,0,2,4,1,3,4,2])
leaf.setAttribute('normal',new T.Float32BufferAttribute([0,1,-.4,-.5,.9,0,0,1,0,.5,.9,0,0,.8,.6],3))
function plant(x,y,z,s){
 shadow(x,y,z,s*1.36,s*1.36);shadow(x,y+.002,z,s*.86,s*.86)
 put(potGeo,plaster,pick([0xa95638,0xc17b52,0x64685b,0x894435]),x,y+.18*s,z,.235*s,.36*s,.235*s)
 rod(0x39271b,[x,y+.36*s,z],[x,y+.37*s,z],.21*s)
 for(let i=0;i<5;i++){
 let X=x+r(-.25,.25)*s,Z=z+r(-.22,.22)*s,Y=y+r(.54,1.42)*s
 rod(0x514b24,[x,y+.3*s,z],[X,Y,Z],.012*s)
 for(let j=0;j<13;j++){
 let a=r(0,pi*2),l=r(.08,.27)*s
 put(leaf,metal,pick([0x354c14,0x668624,0x92ad37,0x214223,0x577222]),X+l*.75*Math.sin(a),Y+r(-.17,.17)*s,Z+l*.75*Math.cos(a),l*.38,l*.047,l,r(-1,1),a,r(-.6,.6))
 }
 }
}
function scooter(x,z){
 local(x,0,z,r(-.55,.55),()=>{
 const paint=pick([0x921820,0xe6e1d3,0x243754,0x383335])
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
 orb(0x251f1e,0,.782,-.39,.24,.085,.48)
 orb(paint,0,.68,.362,.246,.39,.115,.39)
 orb(paint,0,.987,.464,.32,.115,.122)
 orb(0xfff3d9,0,1,.54,.156,.085,.064)
 orb(0xbd2514,0,.69,-.85,.141,.064,.054)
 bar(white,0,.545,-.87,.178,.134,.02,-.25)
 for(let i of [-1,1]){
 rod(steel,[i*.1,.285,.61],[i*.1,.92,.35],.031)
 rod(dark,[i*.22,1,.44],[i*.42,1.02,.37],.025)
 rod(steel,[i*.22,1,.44],[i*.33,1.24,.43],.009)
 orb(dark,i*.33,1.24,.43,.09,.055,.033)
 }
 rod(steel,[.21,.26,-.77],[.21,.215,-.16],.065)
 })
}
const tire=new T.TorusGeometry(.221,.063,10,24)
const shops=[['CÀ PHÊ','ĐEN ĐÁ  •  SỮA ĐÁ','#20493c','#ffe6ab'],['HỚT TÓC','THANH TÚ','#f5e5bb','#a12218'],['TẠP HÓA','CÔ BA  •  NƯỚC GIẢI KHÁT','#b32017','#ffedb1'],['BÚN BÒ HUẾ','O HẠNH','#f7c544','#ad2210'],['SỬA XE','HONDA  •  TAY GA','#174488','#fff']]
let count=0,shopIndex=0
function house(w,low=false){
 const id=++count,H=r(3.21,3.98),N=low?0:pick([0,1,1,2,2,3]),D=r(5,9),edge=w/2
 const wall=pick([0xe5d6b3,0xd1e4d8,0xf3ead9,0xe4b29a,0x97c2be,0xdad7ca,0xf3db99]),trim=pick([0xf1eddc,0x766e60,0xe0c29f,wall]),gate=pick([0x265250,0x7d8677,0x49555a,0xddd8c9,0x633f32,0x284455])
 const shop=id%5===3,style=Math.floor(r(0,4)),width=w-r(.55,1.1)
 box(wall,0,H/2,-D/2-.23,w,H,D)
 box(0x89857a,0,.066,.016,w,.132,.69)
 shadow(0,0,.28,w*1.75,2.2);shadow(0,.002,.29,w*1.55,.61)
 for(let i of [-1,1]){
 let x=i*(w+width)/4
 box(trim,x,H/2,-.048,(w-width)/2,H,.43)
 box(0x76736b,x,.34,.002,(w-width)/2+.02,.68,.38)
 bar(steel,i*(edge-.09),H*.51,.223,.053,H,.047)
 }
 box(wall,0,H-.246,0,w,.49,.42)
 bar(0x141719,0,(H-.38)/2,-.215,width,H-.47,.04)
 for(let i=0;i<5;i++)bar(steel,0,H-.67+i*.043,-.092,width,.017,.041)
 const h=H-.73
 for(let j=0;j<5;j++)bar(gate,width*(j/4-.5),h/2+.14,-.046,.075,h,.11)
 for(let y of [.2,.91,h-.29,h+.1])bar(gate,0,y,-.041,width,.09,.11)
 if(style===0||style===2){
 for(let y=.26;y<h+.09;y+=style?.122:.077)bar(gate,0,y,-.112,width,style?.058:.074,.053,.19)
 }else{
 for(let x=-width/2;x<width/2;x+=.108)bar(gate,x,h/2+.14,-.117,.054,h,.051)
 for(let i=0;i<4;i++)bar(gate,(i-1.5)*width/4,.57,-.085,width/4-.09,.654,.044)
 }
 for(let i of [-1,1])rod(steel,[i*.081,1,-.005],[i*.081,1.37,.02],.017)
 sign(-edge+.23,1.98,.18,.37,.22,'#16428a','white','47/'+id,'P. 11  •  GÒ VẤP')
 if(shop||r()<.46){
 const depth=r(.69,1.43),fabric=pick([0x366c66,0xe4ac38,0x56777e,0x923931])
 bar(fabric,0,H-.58,depth/2,w-.13,.067,depth,.29)
 for(let x=-edge+.095;x<edge-.1;x+=.103)bar(fabric,x,H-.54,depth/2,.031,.034,depth,.29)
 bar(fabric,0,H-.68-depth*.14,depth-.025,w-.14,.22,.036)
 for(let i of [-1,1])rod(steel,[i*(edge-.19),H-1.33,.16],[i*(edge-.19),H-.61,depth-.09],.019)
 }
 if(shop){
 const [title,sub,bg,fg]=shops[shopIndex++%shops.length]
 bar(dark,0,H+.015,.32,w-.18,.93,.12)
 sign(0,H+.015,.39,w-.2,.91,bg,fg,title,sub)
 }
 const offset=r(-.39,.06),bal=r(.56,1.13),rail=pick([dark,white,gate]),solid=r()<.32
 for(let k=0;k<N;k++){
 const Y=H+k*3.23,L=k===0&&shop?.51:0
 box(wall,0,Y+1.605,-D/2+offset,w,3.23,D)
 box(trim,0,Y+.09,bal/2-.32,w,.21,bal+.78)
 box(wall,0,Y+.23,bal,w,.17,.13)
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
 if(id%4===2)scooter(.14,.85)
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
 for(let k=0;k<8;k++)put(leaf,metal,pick([0x314d20,0x718532,0x789534,0x324d15,0x507025]),a+r(-.13,.13),b+r(-.1,.1),d+r(-.14,.14),.069,.029,r(.12,.225),r(-1,1),r(0,6),r(-.8,.8))
 }
 }
}
for(const {geo,mat,list} of batches.values()){
 const mesh=new T.InstancedMesh(geo,mat,list.length)
 list.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(c))})
 mesh.castShadow=mat!==shade;mesh.receiveShadow=mat!==shade;scene.add(mesh)
}
const keys={},touches=new Map()
let mx=0,mz=0,dirty=true,last=performance.now()
camera.rotation.order='YXZ'
function reset(){camera.position.set(.24,1.56,11.38);camera.rotation.set(.116,.039,0);dirty=true}
reset()
onresize=()=>{renderer.setPixelRatio(Math.min(1.55,devicePixelRatio));renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();dirty=true}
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
 const ok=(x,z)=>Math.abs(x)<1.12&&Math.abs(z)<29.64||Math.abs(z)<1.02&&Math.abs(x)<19.8
 if(ok(p.x+v.x,p.z))p.x+=v.x
 if(ok(p.x,p.z+v.z))p.z+=v.z
 dirty=true
 }
 if(dirty){renderer.render(scene,camera);dirty=false}
 requestAnimationFrame(frameLoop)
}
frameLoop(last)
setTimeout(()=>document.querySelector('aside').style.opacity=0,6500)
export {camera,renderer,scene}
