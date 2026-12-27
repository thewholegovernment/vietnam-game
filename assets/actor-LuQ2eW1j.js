import{Cn as e,Fn as t,I as n,In as r,Sn as i,U as a,W as o,_n as s,bn as c,bt as l,c as u,ct as d,d as f,et as p,i as m,j as h,m as g,rt as _,s as v,t as y,vn as b}from"./BufferGeometryUtils-BbzOfnSD.js";var x=new URL(`0-CYTzp0am.bin`,import.meta.url).href,S=new URL(`1-BQVBNW1L.bin`,import.meta.url).href,C=new URL(`2-D3g2L6bz.bin`,import.meta.url).href,w=new URL(`3-C19i8yuc.bin`,import.meta.url).href,T=new URL(`4-CAOeeE7b.bin`,import.meta.url).href,E=new URL(`5-C-IPLGR5.bin`,import.meta.url).href,D=new URL(`far0-BP5KN4Fw.bin`,import.meta.url).href,O=new URL(`far1-Dx_26GXL.bin`,import.meta.url).href,k=new URL(`far2-D8ga3XIt.bin`,import.meta.url).href,A=new URL(`far3-L_cV58pN.bin`,import.meta.url).href,j=new URL(`far4-BX_ENmjO.bin`,import.meta.url).href,M=new URL(`far5-x6wEwqEH.bin`,import.meta.url).href,N=new URL(`street0-Ce1rYuRb.bin`,import.meta.url).href,P=new URL(`street1-B5QrM-WL.bin`,import.meta.url).href,F=new URL(`street2-CnD5z5pE.bin`,import.meta.url).href,I=new URL(`street3-DPYk1BSh.bin`,import.meta.url).href,L=new URL(`street4-CHCgHLrg.bin`,import.meta.url).href,R=new URL(`street5-CkjTMJl0.bin`,import.meta.url).href;function z(e){let{rest:t,cloth:n}=e.attributes,r=new Float32Array(t.count*3),i=new Float32Array(r.length),a=e=>Math.exp(-e*e);for(let e=0;e<t.count;e++){let o=t.getX(e),s=Math.abs(o),c=t.getY(e),l=t.getZ(e),u=3*e;if(n.getX(e)||c<.59||l<.082)continue;let d=a((s-.021)/.014)*a((c-.63)/.016)*a((l-.14)/.023),f=a((s-.038)/.026)*a((c-.668)/.024),m=a((s-.03)/.014)*a((c-.695)/.005);r[u]=.0033*Math.sign(o)*d,r[u+1]=.0069*d+.0028*f+.0011*m+.001*a((c-.717)/.01),r[u+2]=-.0029*d+.0019*f;let h=(s-.03)/.016,g=c-.6995;if(Math.abs(h)<1.2&&Math.abs(g)<.016&&l>.111){let e=(1-p.smoothstep(Math.abs(h),.57,1.16))*(1-p.smoothstep(Math.abs(g),.004,.015));i[u+1]=(g>0?-.0058:.0026)*e,i[u+2]=.0011*e}}e.morphTargetsRelative=!0,e.morphAttributes.position=[r,i].map(e=>new v(e,3))}function B(e,r,i){let a=[],o=new t,s=new d({roughness:.32});s.onBeforeCompile=e=>{e.uniforms.gaze={value:o},e.vertexShader=`varying vec3 eyeP;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
eyeP=position;`),e.fragmentShader=`varying vec3 eyeP;uniform vec2 gaze;
`+e.fragmentShader.replace(`#include <color_fragment>`,`
  vec2 q=eyeP.xy-gaze;
  float d=length(q*vec2(1.,.93));
  float fibre=sin(atan(q.y,q.x)*51.+sin(d*29.));
  vec3 iris=mix(vec3(.008,.004,.003),vec3(.098,.043,.017),(.71+.18*fibre)*smoothstep(.14,.175,d)*(1.-smoothstep(.27,.35,d)));
  vec3 sclera=mix(vec3(.52,.46,.37),vec3(.28,.16,.12),smoothstep(.35,.87,d));
  diffuseColor.rgb=mix(iris,sclera,smoothstep(.337,.37,d))*(1.-.49*smoothstep(-.14,.24,eyeP.y));
  diffuseColor.rgb+=vec3(1.4)*exp(-pow(length(q-vec2(-.115,.075))/.049,2.));
  `)};let[c,l,u]=r.eye;for(let t of[-1,1]){let r=new n;e.add(r),r.position.set(t*c,l,u),i(r,s,0,0,0,.015,.014,.01565),a.push(r)}return(e,t)=>{o.set(.088*Math.tanh(5*Math.sin(.91*e)),-.048+.045*Math.tanh(4*Math.sin(.77*e)));for(let e of a)e.scale.z=1-.34*t}}var V=[[0,.06,.26],[.024,.5,.33],[.08,.71,.34],[.18,.76,.35],[.28,.74,.36],[.38,.72,.338],[.47,.76,.291],[.55,.85,.231],[.66,.96,.18],[.74,1,.165],[.84,.94,.155],[.91,.79,.147],[.962,.53,.127],[.993,.24,.094],[1,.035,.08]];function H(e,t,n,r,i,a,o,s,c){let l=e===0||e===5,d=e===1||e===3,f=(r.z-n.z)*1.29,p=f*(d?.179:.191),m=n.z-.235*f,g=s([2502708,6434089,4600101,2498082,1648949,0xe1ded4][e]),v=s(l?0xc8c4b7:2301467),y=s(l?e===5?2178650:8689302:9728090),b=i-.01/a,x=l?.076:.047,S=(e,r,i)=>[n.x+t*(r*p-.011*f*e),b+i*f,m+e*f];function C(e,t){let n=[],r=[];V.forEach(([e,i,a],o)=>{for(let s=0;s<24;s++){let c=2*Math.PI*s/24,l=Math.cos(c),u=Math.sin(c);if(n.push(...t(e,i,a,l,u)),o){let e=o*24+s,t=o*24+(s+1)%24;r.push(e-24,t-24,e,e,t-24,t)}}});for(let e of[0,n.length/3-24])for(let t=2;t<24;t++)r.push(e,e+t-1,e+t);let i=new u;i.setAttribute(`position`,new h(n,3)),i.setIndex(r),i.computeVertexNormals(),e.side=2,o.add(new _(i,e))}let w=e=>.023*Math.max(0,(e-.78)/.22)**2,T=(e,t)=>Math.sign(e)*Math.abs(e)**t;C(v,(e,t,n,r,i)=>S(e,t*T(r,.49),w(e)+x*(.54+.54*T(i,.41)))),C(g,(e,t,n,r,i)=>{let a=(n-(l?0:.039))*(d?.87:1);return S(e,t*T(r,.78)*(.95-.09*i),w(e)+x*.78+(.5+.5*T(i,.71))*Math.max(.02,a-x))});for(let e of[-1,1])c(o,v,V.map(([t,n])=>S(t,e*n*.955,w(t)+x)),.0014);if(l){for(let t=5;t<9;t++){let[n,r,i]=V[t];c(o,e===5?v:y,[S(n,-.39*r,i-.018),S(n,.02,i),S(n,.39*r,i-.018)],.00165)}for(let e of[-1,1])c(o,y,[S(.21,e*.68,.19),S(.43,e*.68,.115),S(.62,e*.84,.118)],.003)}else c(o,y,[S(.53,-.62,.155),S(.68,-.68,.119),S(.85,-.53,.104),S(.912,0,.1),S(.85,.53,.104),S(.68,.68,.119),S(.53,.62,.155)],.0011)}var U=(...e)=>new r(...e),W=Math.PI,G=[[0xb97550,1603163,2634042],[0xc3825f,8534350,4662070],[0xa36d4c,0xd1c8ad,4804169],[0xd89a79,0xeedfd6,2697270],[0x99593d,4351881,3420471],[0xcc8966,0xf0f3ee,1650257]];function K(e,t){let n=new d({side:2,roughness:.83}),[r,i,a]=G[e].map(e=>new g(e)),o=new g(1203527),s={value:1};return n.userData.dyes={shirt:i,pants:a,helmetPaint:o,stripes:s},n.onBeforeCompile=n=>{Object.assign(n.uniforms,{skin:{value:r},helmetPaint:{value:o},stripes:s,shirt:{value:i},pants:{value:a},style:{value:e},sleeve:{value:t.sleeve},hem:{value:t.hem}}),n.vertexShader=`attribute vec3 rest;attribute float cloth;varying vec3 P;varying float fabric;
`+n.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
P=rest; fabric=cloth;`),n.fragmentShader=`varying vec3 P;varying float fabric;uniform vec3 skin,shirt,pants,helmetPaint;uniform float stripes,style,sleeve,hem;
 float noiseAt(vec3 p){return fract(52.982*fract(dot(floor(p),vec3(.06711,.00584,.0971))));}
 float spot(vec3 p,vec3 r){return exp(-dot(p/r,p/r));}
 `+n.fragmentShader.replace(`#include <color_fragment>`,`
 vec3 p=vec3(abs(P.x),P.yz);
 vec3 tint=skin;
 float grain=noiseAt(P*1220.)-.5;
 if(fabric>.5){
 float waist=style==3.||style==5.?.114:.047;
 bool top=p.y>waist;
 tint=top?shirt:pants;
 if(style==1.){
 vec2 q=mat2(.82,-.57,.57,.82)*P.xy*19.;
 q=fract(q)-.5;
 float r=length(q),a=atan(q.y,q.x);
 tint=mix(tint,vec3(.86,.49,.32),.82*(1.-smoothstep(.12,.17,r+.044*cos(5.*a))));
 if(r<.038)tint=vec3(.94,.73,.4);
 if(length((q-vec2(.18,.16))*vec2(1.,2.))<.095)tint=vec3(.26,.37,.16);
 }
 if(stripes>.5 && style==0. && top && (abs(p.y-.39)<.014||abs(p.y-.345)<.004))tint=vec3(.67,.8,.64);
 if(style==4.&&top)tint*=.76+.24*smoothstep(.09,.14,fract(p.y*48.));
 if(style==2.&&top)tint*=.83+.17*step(.035,fract(p.x*118.));
 if(top && p.z>.052 && p.x<.012 && style!=1.){
 tint*=.7;
 if(style!=0.&&length(vec2(p.x,mod(p.y,.067)-.033))<.005)tint=vec3(.69,.66,.58);}
 if(top && P.x>.047 && P.x<.139 && p.z>.046 && p.y>.258 && p.y<.367 && style!=1.){
 tint*=p.y>.356? .65:1.09;
 if(style==5.&&abs(p.y-.326)<.014)tint=vec3(.11,.32,.52);}
 if(fabric>1.5)tint*=.82;
 if(fabric>2.5)tint=shirt*(style==0.? .44:1.14);
 float arm=(p.x-.176)*.66+(.466-p.y)*.751;
 if(p.x>.203&&p.y>.13&&abs(arm-(sleeve-.176)*1.45)<.014)tint*=style==4.?.46:.72;
 if(!top){
 float seam=abs(p.z-.009);
 if(seam<.002)tint*=.65;
 float pocket=abs(p.y-(waist-.041)-.9*(p.x-.1));
 if(pocket<.003&&p.x>.066&&p.z>.042&&p.y>waist-.085)tint*=.55;
 }
 if(style==0.&&top&&p.x<.004&&p.z>.054)tint=vec3(.015,.044,.03)+.13*step(.6,fract(p.y*194.));
 if(style==5.&&top&&p.y>.296&&p.y<.31&&P.x>.058&&P.x<.119&&p.z>.08)tint=vec3(.16,.24,.56);
 if(abs(p.y-waist)<.006||p.y-hem<.014)tint*=.56;
 tint*=.96+.105*grain+.035*sin(303.*P.y+21.*P.z+sin(P.x*46.)*3.);
 }else{
 vec3 eye=p-vec3(.03,.702,.132);
 tint*=1.-.34*spot(eye,vec3(.024,.014,.021))-.18*spot(p-vec3(.016,.65,.142),vec3(.016,.005,.009));
 tint=mix(tint,tint*vec3(1.25,.77,.75),.64*spot(p-vec3(.042,.67,.12),vec3(.023,.019,.035)));
 // Soft tapered eyebrow and upper lash shadows follow the facial surface.
 float u=(p.x-.012)/.042;
 float brow=.713+.006*sin(u*2.84)+.002*cos(style*1.9);
 float bw=.001+.0015*(1.-u)+.0005*grain;
 if(u>0.&&u<1.&&p.z>.107){
 float density=smoothstep(0.,.13,u)*(1.-smoothstep(.68,1.,u));
 tint=mix(tint,style==2.?vec3(.083,.068,.05):vec3(.022,.012,.008),density*(1.-smoothstep(.38,1.3,abs(p.y-brow)/bw)));}
 float lidX=(p.x-.031)/.014;
 float lash=.7038-.004*lidX*lidX+.0012*lidX;
 if(p.z>.12&&abs(lidX)<1.)tint*=1.-.68*(1.-smoothstep(.0001,.0016,abs(p.y-lash)));
 float lip=length(vec2(p.x/.024,(p.y-.629-p.x*.08)/.009));
 if(p.z>.134)tint=mix(tint,skin*vec3(.95,.45,.53),1.-smoothstep(.66,1.13,lip));
 if(p.z>.134)tint*=1.-.48*spot(vec3(p.x,p.y-.629-.0012*cos(p.x*228.),0.),vec3(.019,.001,.02));
 if(style==4.) tint*=1.-.54*spot(p-vec3(.009,.645,.144),vec3(.016,.004,.008));
 if(style==2.||style==4.)tint*=1.-.22*spot(p-vec3(.01,.615,.138),vec3(.036,.035,.026));
 if(style==2.||style==1.||style==4.){
 float line=sin(p.y*915.+cos(p.x*78.)*1.7);
 tint*=1.-.15*smoothstep(.78,.99,line)*spot(p-vec3(.015,.739,.14),vec3(.04,.014,.026));
 tint*=1.-.17*step(.959,noiseAt(P*428.))*smoothstep(.5,.67,p.y);}
 tint*=1.+grain*.074;
 }
 diffuseColor.rgb=fabric>4.5?helmetPaint:fabric>3.5?P:tint;
 `)},n}var q=new Map;async function J(e,t){let n=t+e;return q.has(n)||q.set(n,Y(n,t)),q.get(n)}async function Y(e,t){let n=await(await fetch(new URL(Object.assign({"./0.bin":x,"./1.bin":S,"./2.bin":C,"./3.bin":w,"./4.bin":T,"./5.bin":E,"./far0.bin":D,"./far1.bin":O,"./far2.bin":k,"./far3.bin":A,"./far4.bin":j,"./far5.bin":M,"./street0.bin":N,"./street1.bin":P,"./street2.bin":F,"./street3.bin":I,"./street4.bin":L,"./street5.bin":R})[`./${e}.bin`],import.meta.url))).arrayBuffer(),r=new DataView(n).getUint32(0,!0),i=JSON.parse(new TextDecoder().decode(new Uint8Array(n,4,r))),s=new a(new Float32Array(n,4+r,15*i.count),15),c=new u;for(let[e,t,n]of[[`position`,3,0],[`rest`,3,3],[`skinIndex`,4,6],[`skinWeight`,4,10],[`cloth`,1,14]])c.setAttribute(e,new o(s,t,n));c.setIndex(new v(new Uint16Array(n,4+r+60*i.count),1));let l=c.attributes.position;if(!t)for(let e=0;e<l.count;e++){let t=l.getY(e);if(t>i.bottom+.1||c.attributes.cloth.getX(e))continue;let n=i.bones[l.getX(e)>0?`foot_l`:`foot_r`][1],r=p.smoothstep(i.bottom+.081-t,0,.05);l.setX(e,p.lerp(l.getX(e),n[0],.215*r)),l.setZ(e,p.lerp(l.getZ(e),n[2],.59*r)),l.setY(e,t-.021*r)}return t||z(c),c.computeVertexNormals(),{g:c,meta:i}}async function X(e,t=``){return Z(e,t,await J(e,t))}function Z(t,r,{g:a,meta:o}){let p=new b(a,K(t,o)),g=new n,v={},x={};p.frustumCulled=!1,g.add(p);for(let[e,[t,n]]of Object.entries(o.bones))v[e]=new m,x[e]=U(...n);for(let[e,[t]]of Object.entries(o.bones)){let n=v[e];n.position.copy(x[e]),t&&n.position.sub(x[t]),(v[t]||p).add(n)}p.bind(new s(Object.values(v)));let S=o.height/(o.top-o.bottom);g.scale.setScalar(S);function C(e){let t=new n;return t.position.copy(x[e]).negate(),v[e].add(t),t}let w=C(`head`),[T,E,D]=o.eye,O=(o.top-E)/.117,k=e=>new d({color:e,roughness:.73}),A;if(!r){let n=k(t===2?6709855:2103832),r=k(2168851),a=k(2302498);function s(e,t,n,r,i,a,o,s){let l=new _(new c(1,20,14),t);return l.position.set(n,r,i),l.scale.set(a,o,s),e.add(l),l}function l(t,n,r,i){let a=new f(r.map(e=>U(...e))),o=new _(new e(a,14,i,6,!1),n);return t.add(o),o}let d=[1,3,5].includes(t),m=t===0,g=m?k(1203527):n;m&&(g.color=p.material.userData.dyes.helmetPaint),g.side=2,g.roughness=m?.32:.72;let b=(e,n,r=0)=>{let i=Math.cos(e),a=Math.max(0,i),o=Math.sin(e),s=n*(m?1.69-.51*i:(d?1.74:1.65)-.67*i-.11*a+.22*Math.exp(-((Math.abs(i)-.25)**2)/.02)*a+(t===2?-.17:t===4?.09:t===5?.12:0)*a+.025*Math.sin(e*6+t)*a+.083*Math.sin(e*2+t)*a+.014*Math.sin(35*e)*a),c=Math.sin(s)*(1+r)*(m?1.17:1)*(n>.94?1-(n-.94)*2.95:1);return[.083*c*o*(d?1:O)+(t===1?.006:0)*o,E+O*((m?.15:.13)*Math.cos(s)+.003),D+(d?.109:.119)*c*i-(d?.068:.081)]},j=[],M=[];for(let e=0;e<=26;e++)for(let t=0;t<=96;t++)if(j.push(...b(t*W/48,e/26)),e&&t){let n=e*97+t;M.push(n-98,n-1,n,n-98,n,n-97)}let N=new u;N.setAttribute(`position`,new h(j,3)),N.setIndex(M),N.computeVertexNormals(),w.add(new _(N,g));let P=k(t===2?0x9c9994:3351838);function F(e,t,n){for(let r=0;r<4;r++)l(w,t,Array.from({length:17},(t,n)=>b(r*W/2+n*W/32,e,.006)),n)}if(m){F(.99,r,.005),F(.87,k(0xe1e5d5),.006),s(w,g,0,E+.057,D+.042,.087,.005,.062);for(let e of[-1,1])l(w,r,[[e*.076,E+.005,D-.052],[e*.059,E-.044,D-.03],[e*.037,E-.115,D-.009],[0,E-.123,D-.011]],.005),s(w,a,e*.094,E+.006,D-.06,.005,.013,.013)}else{let e=(e,t,n)=>{let r=new f(e.map(e=>U(...e))),i=[],a=[],o=U(0,E,D-.071);for(let e=0;e<=16;e++){let n=e/16,s=r.getPoint(n),c=s.clone().sub(o).normalize(),l=r.getTangent(n).cross(c).normalize(),u=t*(.025+Math.sin(Math.PI*(.1+.9*n))**.8);for(let e of[-1,0,1])i.push(...s.clone().addScaledVector(l,e*u).addScaledVector(c,e?0:u*.35).toArray());if(e)for(let t=0;t<2;t++){let n=3*e+t;a.push(n-3,n,n-2,n,n+1,n-2)}}let s=new u;s.setAttribute(`position`,new h(i,3)),s.setIndex(a),s.computeVertexNormals(),n.side=2,w.add(new _(s,n))},r=[0,-.59,.8,.85,-.99,.34][t];for(let i=0;i<178;i++){let a=i*2.4,o=Math.sin(i*36.4),s=Math.max(0,Math.cos(a)),c=.884+.038*o+.022*Math.cos(i*3);e(Array.from({length:10},(e,n)=>{let l=n/9,u=a+r*(l-1)+.021*Math.sin(i+l*7),d=b(u,.044+l*c,.011+.01*o);return d[1]+=.006*s*Math.sin(l*W),l>.79&&(d[1]-=(l-.79)*s*(t===5?.028:t===3?.022:.013)),d}),(.0026+.0015*o)*O,i%7==0?P:n)}for(let t of[-1,1])for(let r=0;r<11;r++){let i=t*(1.04+r*.035);e([b(i,.68),b(i,.91),[t*.077*O,E+.014,D-.025-r*.003],[t*.071*O,E-.004-.008*Math.sin(r*.6),D-.022-r*.003]],.0027,r%4?n:P)}if(t===3||t===5||t===4){let r=t===4?-1:1;for(let i=0;i<36;i++){let a=i/35;e([b(-r*.42,.46+a*.19),b(-r*.19,.82+.1*a),[r*.034,E+O*(.089-a*(t===4?.019:t===3?.031:.047)),D+.031+a*.002],[r*.066,E+O*(.054-a*.04),D+.006],[r*.073,E+O*(.018-a*.042),D-.022-a*.01]],.0038,i%6?n:P)}}}if(d)for(let e of t===5?[-1,1]:[1]){let r=t===5?e*.041:0;s(w,n,r,E+(t===1?.064:.013),D-.164,.041,.04,.04),t!==1&&(s(w,n,r,E-.078,D-.166,.029,.108,.033).rotation.x=.28,s(w,k(t===5?2307154:9911602),r,E-.025,D-.178,.039,.01,.04))}A=B(w,o,s);for(let e of[-1,1]){let n=e*T;if(t===2||t===3){let t=new _(new i(1,.041,6,42),r);t.position.set(n,E,D+.032),t.scale.set(.026,.019,.026),w.add(t),l(w,r,[[0,E+.003,D+.034],[e*.006,E+.003,D+.032]],.0012),l(w,r,[[n+e*.026,E,D+.032],[e*.068,E,D],[e*.072,E-.003,D-.065]],.0013)}let a=e>0?`l`:`r`,s=`foot_`+a;H(t,e,x[s],U(...o.bones[`ball_`+a][2]),o.bottom,S,C(s),k,l)}for(let e of[w,...Object.values(v).flatMap(e=>e.children.filter(e=>e.isGroup&&e!==w))]){let t=new Map;for(let n of e.children){if(!n.isMesh)continue;let e=n.material.type+n.material.color.getHexString();t.has(e)||t.set(e,[]),t.get(e).push(n)}for(let n of t.values())if(n.length>1){let t=n.map(e=>(e.updateMatrix(),e.geometry.deleteAttribute(`uv`),e.geometry.applyMatrix4(e.matrix))),r=y(t);e.remove(...n),e.add(new _(r,n[0].material)),t.forEach(e=>e.dispose())}}}let j=(e,t,n,r)=>{let i=v[e],a=U(...o.bones[e][2]).sub(x[e]).normalize(),s=new l().setFromUnitVectors(a,U(t,n,r).normalize());i.quaternion.copy(i.parent.getWorldQuaternion(new l).invert().multiply(s))};function M(e,n=`Natural`){if(r)return;let i=e+t*.89,a=(e+1.21+.46*t)%(4.77-t*.14),o=Math.exp(-(((a-.8)/.074)**2)),s=[.33,.66,.38,.49,.23,.58][t],c=n===`Smile`?1:n===`Neutral`?0:s+.19*Math.sin(e*1.44+t);p.morphTargetInfluences[0]=c,p.morphTargetInfluences[1]=o,A(i,o)}return g.traverse(e=>{e.isMesh&&(e.castShadow=e.receiveShadow=!0)}),{root:g,meta:o,bones:v,rest:x,scale:S,mesh:p,expression:M,pose:function(e,n,r=`Natural`){M(n,r);let i=Math.sin(n*1.45+t);g.position.y=.018-o.bottom*S,v.spine_02.rotation.x=(e?.115:.014)+i*.009,v.head.rotation.set(.018+.025*Math.sin(n*1.2),.14*Math.sin(n*.77+t),.018*i);for(let n of[-1,1]){let r=n>0?`l`:`r`;j(`upperarm_`+r,n*(.22+.045*Math.cos(t*7+n)),-1,e?.36:-.09+n*.046),j(`lowerarm_`+r,e?-n*.25:n*.063,e?-.51+.09*n:-1,e?1:.21+.12*Math.cos(t*7+n)),j(`hand_`+r,-n*.11,e?-.32:-1,e?1:.18),j(`thigh_`+r,n*.094,e?.025:-1,e?1:.048+n*.065),j(`calf_`+r,n*.02,-1,e?.15:-.044);let i=v[`foot_`+r];i.quaternion.copy(i.parent.getWorldQuaternion(new l).invert()),i.rotateY(n*.115)}let a=v.foot_l.getWorldPosition(U()).y;g.position.y+=.01-a+(x.foot_l.y-o.bottom)*S,g.updateMatrixWorld(!0)},eyes:()=>w.localToWorld(U(0,E,D)),seat:()=>v.thigh_l.getWorldPosition(U()).y-.087*S}}export{X as actor,Z as buildActor,J as load};