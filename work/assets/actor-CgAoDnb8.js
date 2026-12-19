import{$ as e,A as t,F as n,H as r,Nn as i,Pn as a,U as o,bn as s,c,d as l,gn as u,hn as d,i as f,m as p,nt as m,s as h,st as g,t as _,vn as v,xn as y,yt as b}from"./BufferGeometryUtils-DMNtjXQb.js";var x=new URL(`0-CYTzp0am.bin`,import.meta.url).href,S=new URL(`1-BQVBNW1L.bin`,import.meta.url).href,C=new URL(`2-D3g2L6bz.bin`,import.meta.url).href,w=new URL(`3-C19i8yuc.bin`,import.meta.url).href,T=new URL(`4-CAOeeE7b.bin`,import.meta.url).href,E=new URL(`5-C-IPLGR5.bin`,import.meta.url).href,D=new URL(`far0-BP5KN4Fw.bin`,import.meta.url).href,O=new URL(`far1-Dx_26GXL.bin`,import.meta.url).href,k=new URL(`far2-D8ga3XIt.bin`,import.meta.url).href,A=new URL(`far3-L_cV58pN.bin`,import.meta.url).href,j=new URL(`far4-BX_ENmjO.bin`,import.meta.url).href,M=new URL(`far5-x6wEwqEH.bin`,import.meta.url).href,N=new URL(`street0-Ce1rYuRb.bin`,import.meta.url).href,P=new URL(`street1-B5QrM-WL.bin`,import.meta.url).href,F=new URL(`street2-CnD5z5pE.bin`,import.meta.url).href,I=new URL(`street3-DPYk1BSh.bin`,import.meta.url).href,L=new URL(`street4-CHCgHLrg.bin`,import.meta.url).href,R=new URL(`street5-CkjTMJl0.bin`,import.meta.url).href;function z(t){let{rest:n,cloth:r}=t.attributes,i=new Float32Array(n.count*3),a=new Float32Array(i.length),o=e=>Math.exp(-e*e);for(let t=0;t<n.count;t++){let s=n.getX(t),c=Math.abs(s),l=n.getY(t),u=n.getZ(t),d=3*t;if(r.getX(t)||l<.59||u<.082)continue;let f=o((c-.021)/.014)*o((l-.63)/.016)*o((u-.14)/.023),p=o((c-.038)/.026)*o((l-.668)/.024),m=o((c-.03)/.014)*o((l-.695)/.005);i[d]=.0033*Math.sign(s)*f,i[d+1]=.0069*f+.0028*p+.0011*m+.001*o((l-.717)/.01),i[d+2]=-.0029*f+.0019*p;let h=(c-.03)/.016,g=l-.6995;if(Math.abs(h)<1.2&&Math.abs(g)<.016&&u>.111){let t=(1-e.smoothstep(Math.abs(h),.57,1.16))*(1-e.smoothstep(Math.abs(g),.004,.015));a[d+1]=(g>0?-.0058:.0026)*t,a[d+2]=.0011*t}}t.morphTargetsRelative=!0,t.morphAttributes.position=[i,a].map(e=>new h(e,3))}function B(e,t,r){let a=[],o=new i,s=new g({roughness:.32});s.onBeforeCompile=e=>{e.uniforms.gaze={value:o},e.vertexShader=`varying vec3 eyeP;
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
  `)};let[c,l,u]=t.eye;for(let t of[-1,1]){let i=new n;e.add(i),i.position.set(t*c,l,u),r(i,s,0,0,0,.015,.014,.01565),a.push(i)}return(e,t)=>{o.set(.088*Math.tanh(5*Math.sin(.91*e)),-.048+.045*Math.tanh(4*Math.sin(.77*e)));for(let e of a)e.scale.z=1-.34*t}}var V=[[0,.06,.26],[.024,.5,.33],[.08,.71,.34],[.18,.76,.35],[.28,.74,.36],[.38,.72,.338],[.47,.76,.291],[.55,.85,.231],[.66,.96,.18],[.74,1,.165],[.84,.94,.155],[.91,.79,.147],[.962,.53,.127],[.993,.24,.094],[1,.035,.08]];function H(e,n,r,i,a,o,s,l,u){let d=e===0||e===5,f=e===1||e===3,p=(i.z-r.z)*1.29,h=p*(f?.179:.191),g=r.z-.235*p,_=l([2502708,6434089,4600101,2498082,1648949,0xe1ded4][e]),v=l(d?0xc8c4b7:2301467),y=l(d?e===5?2178650:8689302:9728090),b=a-.01/o,x=d?.076:.047,S=(e,t,i)=>[r.x+n*(t*h-.011*p*e),b+i*p,g+e*p];function C(e,n){let r=[],i=[];V.forEach(([e,t,a],o)=>{for(let s=0;s<24;s++){let c=2*Math.PI*s/24,l=Math.cos(c),u=Math.sin(c);if(r.push(...n(e,t,a,l,u)),o){let e=o*24+s,t=o*24+(s+1)%24;i.push(e-24,t-24,e,e,t-24,t)}}});for(let e of[0,r.length/3-24])for(let t=2;t<24;t++)i.push(e,e+t-1,e+t);let a=new c;a.setAttribute(`position`,new t(r,3)),a.setIndex(i),a.computeVertexNormals(),e.side=2,s.add(new m(a,e))}let w=e=>.023*Math.max(0,(e-.78)/.22)**2,T=(e,t)=>Math.sign(e)*Math.abs(e)**t;C(v,(e,t,n,r,i)=>S(e,t*T(r,.49),w(e)+x*(.54+.54*T(i,.41)))),C(_,(e,t,n,r,i)=>{let a=(n-(d?0:.039))*(f?.87:1);return S(e,t*T(r,.78)*(.95-.09*i),w(e)+x*.78+(.5+.5*T(i,.71))*Math.max(.02,a-x))});for(let e of[-1,1])u(s,v,V.map(([t,n])=>S(t,e*n*.955,w(t)+x)),.0014);if(d){for(let t=5;t<9;t++){let[n,r,i]=V[t];u(s,e===5?v:y,[S(n,-.39*r,i-.018),S(n,.02,i),S(n,.39*r,i-.018)],.00165)}for(let e of[-1,1])u(s,y,[S(.21,e*.68,.19),S(.43,e*.68,.115),S(.62,e*.84,.118)],.003)}else u(s,y,[S(.53,-.62,.155),S(.68,-.68,.119),S(.85,-.53,.104),S(.912,0,.1),S(.85,.53,.104),S(.68,.68,.119),S(.53,.62,.155)],.0011)}var U=(...e)=>new a(...e),W=Math.PI,G=[[0xb97550,1603163,2634042],[0xc3825f,8534350,4662070],[0xa36d4c,0xd1c8ad,4804169],[0xd89a79,0xeedfd6,2697270],[0x99593d,4351881,3420471],[0xcc8966,0xf0f3ee,1650257]];function K(e,t){let n=new g({side:2,roughness:.83}),[r,i,a]=G[e].map(e=>new p(e)),o=new p(1203527),s={value:1};return n.userData.dyes={shirt:i,pants:a,helmetPaint:o,stripes:s},n.onBeforeCompile=n=>{Object.assign(n.uniforms,{skin:{value:r},helmetPaint:{value:o},stripes:s,shirt:{value:i},pants:{value:a},style:{value:e},sleeve:{value:t.sleeve},hem:{value:t.hem}}),n.vertexShader=`attribute vec3 rest;attribute float cloth;varying vec3 P;varying float fabric;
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
 `)},n}var q=new Map;async function J(e,t){let n=t+e;return q.has(n)||q.set(n,Y(n,t)),q.get(n)}async function Y(t,n){let i=await(await fetch(new URL(Object.assign({"./0.bin":x,"./1.bin":S,"./2.bin":C,"./3.bin":w,"./4.bin":T,"./5.bin":E,"./far0.bin":D,"./far1.bin":O,"./far2.bin":k,"./far3.bin":A,"./far4.bin":j,"./far5.bin":M,"./street0.bin":N,"./street1.bin":P,"./street2.bin":F,"./street3.bin":I,"./street4.bin":L,"./street5.bin":R})[`./${t}.bin`],import.meta.url))).arrayBuffer(),a=new DataView(i).getUint32(0,!0),s=JSON.parse(new TextDecoder().decode(new Uint8Array(i,4,a))),l=new r(new Float32Array(i,4+a,15*s.count),15),u=new c;for(let[e,t,n]of[[`position`,3,0],[`rest`,3,3],[`skinIndex`,4,6],[`skinWeight`,4,10],[`cloth`,1,14]])u.setAttribute(e,new o(l,t,n));u.setIndex(new h(new Uint16Array(i,4+a+60*s.count),1));let d=u.attributes.position;if(!n)for(let t=0;t<d.count;t++){let n=d.getY(t);if(n>s.bottom+.1||u.attributes.cloth.getX(t))continue;let r=s.bones[d.getX(t)>0?`foot_l`:`foot_r`][1],i=e.smoothstep(s.bottom+.081-n,0,.05);d.setX(t,e.lerp(d.getX(t),r[0],.215*i)),d.setZ(t,e.lerp(d.getZ(t),r[2],.59*i)),d.setY(t,n-.021*i)}return n||z(u),u.computeVertexNormals(),{g:u,meta:s}}async function X(e,t=``){return Z(e,t,await J(e,t))}function Z(e,r,{g:i,meta:a}){let o=new u(i,K(e,a)),p=new n,h={},x={};o.frustumCulled=!1,p.add(o);for(let[e,[t,n]]of Object.entries(a.bones))h[e]=new f,x[e]=U(...n);for(let[e,[t]]of Object.entries(a.bones)){let n=h[e];n.position.copy(x[e]),t&&n.position.sub(x[t]),(h[t]||o).add(n)}o.bind(new d(Object.values(h)));let S=a.height/(a.top-a.bottom);p.scale.setScalar(S);function C(e){let t=new n;return t.position.copy(x[e]).negate(),h[e].add(t),t}let w=C(`head`),[T,E,D]=a.eye,O=(a.top-E)/.117,k=e=>new g({color:e,roughness:.73}),A;if(!r){let n=k(e===2?6709855:2103832),r=k(2168851),i=k(2302498);function u(e,t,n,r,i,a,o,s){let c=new m(new v(1,20,14),t);return c.position.set(n,r,i),c.scale.set(a,o,s),e.add(c),c}function d(e,t,n,r){let i=new l(n.map(e=>U(...e))),a=new m(new y(i,14,r,6,!1),t);return e.add(a),a}let f=[1,3,5].includes(e),p=e===0,g=p?k(1203527):n;p&&(g.color=o.material.userData.dyes.helmetPaint),g.side=2,g.roughness=p?.32:.72;let b=(t,n,r=0)=>{let i=Math.cos(t),a=Math.max(0,i),o=Math.sin(t),s=n*(p?1.69-.51*i:(f?1.74:1.65)-.67*i-.11*a+.22*Math.exp(-((Math.abs(i)-.25)**2)/.02)*a+(e===2?-.17:e===4?.09:e===5?.12:0)*a+.025*Math.sin(t*6+e)*a+.083*Math.sin(t*2+e)*a+.014*Math.sin(35*t)*a),c=Math.sin(s)*(1+r)*(p?1.17:1)*(n>.94?1-(n-.94)*2.95:1);return[.083*c*o*(f?1:O)+(e===1?.006:0)*o,E+O*((p?.15:.13)*Math.cos(s)+.003),D+(f?.109:.119)*c*i-(f?.068:.081)]},j=[],M=[];for(let e=0;e<=26;e++)for(let t=0;t<=96;t++)if(j.push(...b(t*W/48,e/26)),e&&t){let n=e*97+t;M.push(n-98,n-1,n,n-98,n,n-97)}let N=new c;N.setAttribute(`position`,new t(j,3)),N.setIndex(M),N.computeVertexNormals(),w.add(new m(N,g));let P=k(e===2?0x9c9994:3351838);function F(e,t,n){for(let r=0;r<4;r++)d(w,t,Array.from({length:17},(t,n)=>b(r*W/2+n*W/32,e,.006)),n)}if(p){F(.99,r,.005),F(.87,k(0xe1e5d5),.006),u(w,g,0,E+.057,D+.042,.087,.005,.062);for(let e of[-1,1])d(w,r,[[e*.076,E+.005,D-.052],[e*.059,E-.044,D-.03],[e*.037,E-.115,D-.009],[0,E-.123,D-.011]],.005),u(w,i,e*.094,E+.006,D-.06,.005,.013,.013)}else{let r=(e,n,r)=>{let i=new l(e.map(e=>U(...e))),a=[],o=[],s=U(0,E,D-.071);for(let e=0;e<=16;e++){let t=e/16,r=i.getPoint(t),c=r.clone().sub(s).normalize(),l=i.getTangent(t).cross(c).normalize(),u=n*(.025+Math.sin(Math.PI*(.1+.9*t))**.8);for(let e of[-1,0,1])a.push(...r.clone().addScaledVector(l,e*u).addScaledVector(c,e?0:u*.35).toArray());if(e)for(let t=0;t<2;t++){let n=3*e+t;o.push(n-3,n,n-2,n,n+1,n-2)}}let u=new c;u.setAttribute(`position`,new t(a,3)),u.setIndex(o),u.computeVertexNormals(),r.side=2,w.add(new m(u,r))},i=[0,-.59,.8,.85,-.99,.34][e];for(let t=0;t<178;t++){let a=t*2.4,o=Math.sin(t*36.4),s=Math.max(0,Math.cos(a)),c=.884+.038*o+.022*Math.cos(t*3);r(Array.from({length:10},(n,r)=>{let l=r/9,u=a+i*(l-1)+.021*Math.sin(t+l*7),d=b(u,.044+l*c,.011+.01*o);return d[1]+=.006*s*Math.sin(l*W),l>.79&&(d[1]-=(l-.79)*s*(e===5?.028:e===3?.022:.013)),d}),(.0026+.0015*o)*O,t%7==0?P:n)}for(let e of[-1,1])for(let t=0;t<11;t++){let i=e*(1.04+t*.035);r([b(i,.68),b(i,.91),[e*.077*O,E+.014,D-.025-t*.003],[e*.071*O,E-.004-.008*Math.sin(t*.6),D-.022-t*.003]],.0027,t%4?n:P)}if(e===3||e===5||e===4){let t=e===4?-1:1;for(let i=0;i<36;i++){let a=i/35;r([b(-t*.42,.46+a*.19),b(-t*.19,.82+.1*a),[t*.034,E+O*(.089-a*(e===4?.019:e===3?.031:.047)),D+.031+a*.002],[t*.066,E+O*(.054-a*.04),D+.006],[t*.073,E+O*(.018-a*.042),D-.022-a*.01]],.0038,i%6?n:P)}}}if(f)for(let t of e===5?[-1,1]:[1]){let r=e===5?t*.041:0;u(w,n,r,E+(e===1?.064:.013),D-.164,.041,.04,.04),e!==1&&(u(w,n,r,E-.078,D-.166,.029,.108,.033).rotation.x=.28,u(w,k(e===5?2307154:9911602),r,E-.025,D-.178,.039,.01,.04))}A=B(w,a,u);for(let t of[-1,1]){let n=t*T;if(e===2||e===3){let e=new m(new s(1,.041,6,42),r);e.position.set(n,E,D+.032),e.scale.set(.026,.019,.026),w.add(e),d(w,r,[[0,E+.003,D+.034],[t*.006,E+.003,D+.032]],.0012),d(w,r,[[n+t*.026,E,D+.032],[t*.068,E,D],[t*.072,E-.003,D-.065]],.0013)}let i=t>0?`l`:`r`,o=`foot_`+i;H(e,t,x[o],U(...a.bones[`ball_`+i][2]),a.bottom,S,C(o),k,d)}for(let e of[w,...Object.values(h).flatMap(e=>e.children.filter(e=>e.isGroup&&e!==w))]){let t=new Map;for(let n of e.children){if(!n.isMesh)continue;let e=n.material.type+n.material.color.getHexString();t.has(e)||t.set(e,[]),t.get(e).push(n)}for(let n of t.values())if(n.length>1){let t=n.map(e=>(e.updateMatrix(),e.geometry.deleteAttribute(`uv`),e.geometry.applyMatrix4(e.matrix))),r=_(t);e.remove(...n),e.add(new m(r,n[0].material)),t.forEach(e=>e.dispose())}}}let j=(e,t,n,r)=>{let i=h[e],o=U(...a.bones[e][2]).sub(x[e]).normalize(),s=new b().setFromUnitVectors(o,U(t,n,r).normalize());i.quaternion.copy(i.parent.getWorldQuaternion(new b).invert().multiply(s))};function M(t,n=`Natural`){if(r)return;let i=t+e*.89,a=(t+1.21+.46*e)%(4.77-e*.14),s=Math.exp(-(((a-.8)/.074)**2)),c=[.33,.66,.38,.49,.23,.58][e],l=n===`Smile`?1:n===`Neutral`?0:c+.19*Math.sin(t*1.44+e);o.morphTargetInfluences[0]=l,o.morphTargetInfluences[1]=s,A(i,s)}return p.traverse(e=>{e.isMesh&&(e.castShadow=e.receiveShadow=!0)}),{root:p,meta:a,bones:h,rest:x,scale:S,mesh:o,expression:M,pose:function(t,n,r=`Natural`){M(n,r);let i=Math.sin(n*1.45+e);p.position.y=.018-a.bottom*S,h.spine_02.rotation.x=(t?.115:.014)+i*.009,h.head.rotation.set(.018+.025*Math.sin(n*1.2),.14*Math.sin(n*.77+e),.018*i);for(let n of[-1,1]){let r=n>0?`l`:`r`;j(`upperarm_`+r,n*(.22+.045*Math.cos(e*7+n)),-1,t?.36:-.09+n*.046),j(`lowerarm_`+r,t?-n*.25:n*.063,t?-.51+.09*n:-1,t?1:.21+.12*Math.cos(e*7+n)),j(`hand_`+r,-n*.11,t?-.32:-1,t?1:.18),j(`thigh_`+r,n*.094,t?.025:-1,t?1:.048+n*.065),j(`calf_`+r,n*.02,-1,t?.15:-.044);let i=h[`foot_`+r];i.quaternion.copy(i.parent.getWorldQuaternion(new b).invert()),i.rotateY(n*.115)}let o=h.foot_l.getWorldPosition(U()).y;p.position.y+=.01-o+(x.foot_l.y-a.bottom)*S,p.updateMatrixWorld(!0)},eyes:()=>w.localToWorld(U(0,E,D)),seat:()=>h.thigh_l.getWorldPosition(U()).y-.087*S}}export{X as actor,Z as buildActor,J as load};