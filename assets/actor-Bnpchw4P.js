import{Bn as e,Bt as t,Hn as n,I as r,Kn as i,Rn as a,V as o,X as s,Y as c,ar as l,c as u,d,f,h as p,ht as m,or as h,qn as g,t as _,v,vt as y,wt as b}from"./BufferGeometryUtils-CebyxtvN.js";var x=new URL(`0-CYTzp0am.bin`,import.meta.url).href,S=new URL(`1-BQVBNW1L.bin`,import.meta.url).href,C=new URL(`2-D3g2L6bz.bin`,import.meta.url).href,w=new URL(`3-C19i8yuc.bin`,import.meta.url).href,T=new URL(`4-CAOeeE7b.bin`,import.meta.url).href,E=new URL(`5-C-IPLGR5.bin`,import.meta.url).href,D=new URL(`far0-BP5KN4Fw.bin`,import.meta.url).href,O=new URL(`far1-Dx_26GXL.bin`,import.meta.url).href,k=new URL(`far2-D8ga3XIt.bin`,import.meta.url).href,A=new URL(`far3-L_cV58pN.bin`,import.meta.url).href,j=new URL(`far4-BX_ENmjO.bin`,import.meta.url).href,M=new URL(`far5-x6wEwqEH.bin`,import.meta.url).href,N=new URL(`street0-Ce1rYuRb.bin`,import.meta.url).href,P=new URL(`street1-B5QrM-WL.bin`,import.meta.url).href,F=new URL(`street2-CnD5z5pE.bin`,import.meta.url).href,I=new URL(`street3-DPYk1BSh.bin`,import.meta.url).href,L=new URL(`street4-CHCgHLrg.bin`,import.meta.url).href,R=new URL(`street5-CkjTMJl0.bin`,import.meta.url).href;function z(e){let{rest:t,cloth:n}=e.attributes,r=new Float32Array(t.count*3),i=new Float32Array(r.length),a=e=>Math.exp(-e*e);for(let e=0;e<t.count;e++){let o=t.getX(e),s=Math.abs(o),c=t.getY(e),l=t.getZ(e),u=3*e;if(n.getX(e)||c<.59||l<.082)continue;let d=a((s-.021)/.014)*a((c-.63)/.016)*a((l-.14)/.023),f=a((s-.038)/.026)*a((c-.668)/.024),p=a((s-.03)/.014)*a((c-.695)/.005);r[u]=.0033*Math.sign(o)*d,r[u+1]=.0069*d+.0028*f+.0011*p+.001*a((c-.717)/.01),r[u+2]=-.0029*d+.0019*f;let h=(s-.03)/.016,g=c-.6995;if(Math.abs(h)<1.2&&Math.abs(g)<.016&&l>.111){let e=(1-m.smoothstep(Math.abs(h),.57,1.16))*(1-m.smoothstep(Math.abs(g),.004,.015));i[u+1]=(g>0?-.0058:.0026)*e,i[u+2]=.0011*e}}e.morphTargetsRelative=!0,e.morphAttributes.position=[r,i].map(e=>new d(e,3))}function B(e,t,n){let r=[],i=new l,a=new b({roughness:.32});a.onBeforeCompile=e=>{e.uniforms.gaze={value:i},e.vertexShader=`varying vec3 eyeP;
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
  `)};let[s,c,u]=t.eye;for(let t of[-1,1]){let i=new o;e.add(i),i.position.set(t*s,c,u),n(i,a,0,0,0,.015,.014,.01565),r.push(i)}return(e,t)=>{i.set(.088*Math.tanh(5*Math.sin(.91*e)),-.048+.045*Math.tanh(4*Math.sin(.77*e)));for(let e of r)e.scale.z=1-.34*t}}var V=[[0,.06,.26],[.024,.5,.33],[.08,.71,.34],[.18,.76,.35],[.28,.74,.36],[.38,.72,.338],[.47,.76,.291],[.55,.85,.231],[.66,.96,.18],[.74,1,.165],[.84,.94,.155],[.91,.79,.147],[.962,.53,.127],[.993,.24,.094],[1,.035,.08]];function H(e,t,n,i,a,o,s,c,l){let u=e===0||e===5,d=e===1||e===3,p=(i.z-n.z)*1.29,m=p*(d?.179:.191),h=n.z-.235*p,g=c([2502708,6434089,4600101,2498082,1648949,0xe1ded4][e]),_=c(u?0xc8c4b7:2301467),v=c(u?e===5?2178650:8689302:9728090),b=a-.01/o,x=u?.076:.047,S=(e,r,i)=>[n.x+t*(r*m-.011*p*e),b+i*p,h+e*p];function C(e,t){let n=[],i=[];V.forEach(([e,r,a],o)=>{for(let s=0;s<24;s++){let c=2*Math.PI*s/24,l=Math.cos(c),u=Math.sin(c);if(n.push(...t(e,r,a,l,u)),o){let e=o*24+s,t=o*24+(s+1)%24;i.push(e-24,t-24,e,e,t-24,t)}}});for(let e of[0,n.length/3-24])for(let t=2;t<24;t++)i.push(e,e+t-1,e+t);let a=new f;a.setAttribute(`position`,new r(n,3)),a.setIndex(i),a.computeVertexNormals(),e.side=2,s.add(new y(a,e))}let w=e=>.023*Math.max(0,(e-.78)/.22)**2,T=(e,t)=>Math.sign(e)*Math.abs(e)**t;C(_,(e,t,n,r,i)=>S(e,t*T(r,.49),w(e)+x*(.54+.54*T(i,.41)))),C(g,(e,t,n,r,i)=>{let a=(n-(u?0:.039))*(d?.87:1);return S(e,t*T(r,.78)*(.95-.09*i),w(e)+x*.78+(.5+.5*T(i,.71))*Math.max(.02,a-x))});for(let e of[-1,1])l(s,_,V.map(([t,n])=>S(t,e*n*.955,w(t)+x)),.0014);if(u){for(let t=5;t<9;t++){let[n,r,i]=V[t];l(s,e===5?_:v,[S(n,-.39*r,i-.018),S(n,.02,i),S(n,.39*r,i-.018)],.00165)}for(let e of[-1,1])l(s,v,[S(.21,e*.68,.19),S(.43,e*.68,.115),S(.62,e*.84,.118)],.003)}else l(s,v,[S(.53,-.62,.155),S(.68,-.68,.119),S(.85,-.53,.104),S(.912,0,.1),S(.85,.53,.104),S(.68,.68,.119),S(.53,.62,.155)],.0011)}var U=(...e)=>new h(...e),W=Math.PI,G=[[0xb97550,1603163,2634042],[0xc3825f,8534350,4662070],[0xa36d4c,0xd1c8ad,4804169],[0xd89a79,0xeedfd6,2697270],[0x99593d,4351881,3420471],[0xcc8966,0xf0f3ee,1650257]];function K(e,t){let n=new b({side:2,roughness:.83}),[r,i,a]=G[e].map(e=>new v(e)),o=new v(1203527),s={value:0},c={value:0},l={value:0},u={value:1};return n.userData.dyes={shirt:i,pants:a,helmetPaint:o,stripes:u,build:s,dealer:c,patrol:l},n.onBeforeCompile=n=>{Object.assign(n.uniforms,{skin:{value:r},helmetPaint:{value:o},patrol:l,stripes:u,build:s,dealer:c,shirt:{value:i},pants:{value:a},style:{value:e},sleeve:{value:t.sleeve},hem:{value:t.hem}}),n.vertexShader=`uniform float build;attribute vec3 rest;attribute float cloth;varying vec3 P;varying float fabric;
`+n.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
      P=rest; fabric=cloth;
      float trunk=(1.-smoothstep(.14,.21,abs(P.x)))*smoothstep(-.22,.02,P.y)*(1.-smoothstep(.32,.5,P.y));
      float cheek=exp(-dot((P.yz-vec2(.656,.098))*vec2(27.,21.),(P.yz-vec2(.656,.098))*vec2(27.,21.)));
      transformed.x*=1.+build*(.105*trunk+.048*cheek);
      transformed.z+=.019*build*trunk*smoothstep(.0,.072,P.z);
      if(cloth>.5)transformed.z+=.0027*trunk*sin(91.*P.y+6.*sin(17.*P.x));`),n.fragmentShader=`varying vec3 P;varying float fabric;uniform vec3 skin,shirt,pants,helmetPaint;uniform float patrol,dealer,stripes,style,sleeve,hem;
 float noiseAt(vec3 p){return fract(52.982*fract(dot(floor(p),vec3(.06711,.00584,.0971))));}
 float spot(vec3 p,vec3 r){return exp(-dot(p/r,p/r));}
 `+n.fragmentShader.replace(`#include <color_fragment>`,`
 vec3 p=vec3(abs(P.x),P.yz);
 vec3 tint=skin;
 float grain=noiseAt(P*1220.)-.5;
 if(fabric>.5){
 float waist=style==3.||style==5.?.114:.047;
 bool top=p.y>waist;
 float seam=abs(p.x-.131+.017*cos(p.y*11.));
 float fold=sin(96.*p.y+7.*sin(p.x*19.)+p.z*11.);
 tint=top?shirt:pants;
 tint*=1.+.064*fold*exp(-abs(p.y-waist)*9.)+.025*sin(540.*(p.x+p.y*.35));
 if(!top)tint*=1.-.19*(1.-smoothstep(.001,.004,seam));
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
 if(dealer>.5 && top && P.z>.046){
 if(abs(P.y-.285)<.008)tint=vec3(.96,.23,.04);
 if(abs(P.x-.087)<.038&&abs(P.y-.339)<.018)tint=vec3(.93,.88,.71);
 }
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
 if(patrol>.5){
   if(p.x<.18 && abs(p.y-.088)<.023)tint=p.x<.031&&p.z>.05?vec3(.95,.59,.11):vec3(.045,.028,.015);
   if(top && p.z>.055 && abs(p.y-.329)<.014 && abs(p.x-.081)<.037)
     tint=P.x>0.?vec3(.48,.015,.009):vec3(.018,.052,.11);
   if(p.x>.101 && p.x<.204 && p.y>.444)tint=vec3(.51,.018,.008);
   if(p.x>.245 && abs(arm-(sleeve-.176)*1.45)<.026)tint=vec3(.93,.91,.75);
 }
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
 `)},n}var q=new Map;async function J(e,t){let n=t+e;return q.has(n)||q.set(n,Y(n,t)),q.get(n)}async function Y(e,t){let n=await(await fetch(new URL(Object.assign({"./0.bin":x,"./1.bin":S,"./2.bin":C,"./3.bin":w,"./4.bin":T,"./5.bin":E,"./far0.bin":D,"./far1.bin":O,"./far2.bin":k,"./far3.bin":A,"./far4.bin":j,"./far5.bin":M,"./street0.bin":N,"./street1.bin":P,"./street2.bin":F,"./street3.bin":I,"./street4.bin":L,"./street5.bin":R})[`./${e}.bin`],import.meta.url))).arrayBuffer(),r=new DataView(n).getUint32(0,!0),i=JSON.parse(new TextDecoder().decode(new Uint8Array(n,4,r))),a=new c(new Float32Array(n,4+r,15*i.count),15),o=new f;for(let[e,t,n]of[[`position`,3,0],[`rest`,3,3],[`skinIndex`,4,6],[`skinWeight`,4,10],[`cloth`,1,14]])o.setAttribute(e,new s(a,t,n));o.setIndex(new d(new Uint16Array(n,4+r+60*i.count),1));let l=o.attributes.position;if(!t)for(let e=0;e<l.count;e++){let t=l.getY(e);if(t>i.bottom+.1||o.attributes.cloth.getX(e))continue;let n=i.bones[l.getX(e)>0?`foot_l`:`foot_r`][1],r=m.smoothstep(i.bottom+.081-t,0,.05);l.setX(e,m.lerp(l.getX(e),n[0],.215*r)),l.setZ(e,m.lerp(l.getZ(e),n[2],.59*r)),l.setY(e,t-.021*r)}return t||z(o),o.computeVertexNormals(),{g:o,meta:i}}async function X(e,t=``){return Z(e,t,await J(e,t))}function Z(s,c,{g:l,meta:d}){let m=new e(l,K(s,d)),h=new o,v={},x={};m.frustumCulled=!1,h.add(m);for(let[e,[t,n]]of Object.entries(d.bones))v[e]=new u,x[e]=U(...n);for(let[e,[t]]of Object.entries(d.bones)){let n=v[e];n.position.copy(x[e]),t&&n.position.sub(x[t]),(v[t]||m).add(n)}m.bind(new a(Object.values(v)));let S=d.height/(d.top-d.bottom);h.scale.setScalar(S);function C(e){let t=new o;return t.position.copy(x[e]).negate(),v[e].add(t),t}let w=C(`head`),[T,E,D]=d.eye,O=(d.top-E)/.117,k=e=>new b({color:e,roughness:.73}),A;if(!c){let e=k(s===2?6709855:2103832),t=k(2168851),a=k(2302498);function o(e,t,r,i,a,o,s,c){let l=new y(new n(1,20,14),t);return l.position.set(r,i,a),l.scale.set(o,s,c),e.add(l),l}function c(e,t,n,r){let i=new p(n.map(e=>U(...e))),a=new y(new g(i,14,r,6,!1),t);return e.add(a),a}let l=[1,3,5].includes(s),u=s===0,h=u?k(1203527):e;u&&(h.color=m.material.userData.dyes.helmetPaint),h.side=2,h.roughness=u?.32:.72;let b=(e,t,n=0)=>{let r=Math.cos(e),i=Math.max(0,r),a=Math.sin(e),o=t*(u?1.69-.51*r:(l?1.74:1.65)-.67*r-.11*i+.22*Math.exp(-((Math.abs(r)-.25)**2)/.02)*i+(s===2?-.17:s===4?.09:s===5?.12:0)*i+.025*Math.sin(e*6+s)*i+.083*Math.sin(e*2+s)*i+.014*Math.sin(35*e)*i),c=Math.sin(o)*(1+n)*(u?1.17:1)*(t>.94?1-(t-.94)*2.95:1);return[.083*c*a*(l?1:O)+(s===1?.006:0)*a,E+O*((u?.15:.13)*Math.cos(o)+.003),D+(l?.109:.119)*c*r-(l?.068:.081)]},j=[],M=[];for(let e=0;e<=26;e++)for(let t=0;t<=96;t++)if(j.push(...b(t*W/48,e/26)),e&&t){let n=e*97+t;M.push(n-98,n-1,n,n-98,n,n-97)}let N=new f;N.setAttribute(`position`,new r(j,3)),N.setIndex(M),N.computeVertexNormals(),w.add(new y(N,h));let P=k(s===2?0x9c9994:3351838);function F(e,t,n){for(let r=0;r<4;r++)c(w,t,Array.from({length:17},(t,n)=>b(r*W/2+n*W/32,e,.006)),n)}if(u){F(.99,t,.005),F(.87,k(0xe1e5d5),.006),o(w,h,0,E+.057,D+.042,.087,.005,.062);for(let e of[-1,1])c(w,t,[[e*.076,E+.005,D-.052],[e*.059,E-.044,D-.03],[e*.037,E-.115,D-.009],[0,E-.123,D-.011]],.005),o(w,a,e*.094,E+.006,D-.06,.005,.013,.013)}else{let t=(e,t,n)=>{let i=new p(e.map(e=>U(...e))),a=[],o=[],s=U(0,E,D-.071);for(let e=0;e<=16;e++){let n=e/16,r=i.getPoint(n),c=r.clone().sub(s).normalize(),l=i.getTangent(n).cross(c).normalize(),u=t*(.025+Math.sin(Math.PI*(.1+.9*n))**.8);for(let e of[-1,0,1])a.push(...r.clone().addScaledVector(l,e*u).addScaledVector(c,e?0:u*.35).toArray());if(e)for(let t=0;t<2;t++){let n=3*e+t;o.push(n-3,n,n-2,n,n+1,n-2)}}let c=new f;c.setAttribute(`position`,new r(a,3)),c.setIndex(o),c.computeVertexNormals(),n.side=2,w.add(new y(c,n))},n=[0,-.59,.8,.85,-.99,.34][s];for(let r=0;r<178;r++){let i=r*2.4,a=Math.sin(r*36.4),o=Math.max(0,Math.cos(i)),c=.884+.038*a+.022*Math.cos(r*3);t(Array.from({length:10},(e,t)=>{let l=t/9,u=i+n*(l-1)+.021*Math.sin(r+l*7),d=b(u,.044+l*c,.011+.01*a);return d[1]+=.006*o*Math.sin(l*W),l>.79&&(d[1]-=(l-.79)*o*(s===5?.028:s===3?.022:.013)),d}),(.0026+.0015*a)*O,r%7==0?P:e)}for(let n of[-1,1])for(let r=0;r<11;r++){let i=n*(1.04+r*.035);t([b(i,.68),b(i,.91),[n*.077*O,E+.014,D-.025-r*.003],[n*.071*O,E-.004-.008*Math.sin(r*.6),D-.022-r*.003]],.0027,r%4?e:P)}if(s===3||s===5||s===4){let n=s===4?-1:1;for(let r=0;r<36;r++){let i=r/35;t([b(-n*.42,.46+i*.19),b(-n*.19,.82+.1*i),[n*.034,E+O*(.089-i*(s===4?.019:s===3?.031:.047)),D+.031+i*.002],[n*.066,E+O*(.054-i*.04),D+.006],[n*.073,E+O*(.018-i*.042),D-.022-i*.01]],.0038,r%6?e:P)}}}if(l)for(let t of s===5?[-1,1]:[1]){let n=s===5?t*.041:0;o(w,e,n,E+(s===1?.064:.013),D-.164,.041,.04,.04),s!==1&&(o(w,e,n,E-.078,D-.166,.029,.108,.033).rotation.x=.28,o(w,k(s===5?2307154:9911602),n,E-.025,D-.178,.039,.01,.04))}A=B(w,d,o);for(let e of[-1,1]){let n=e*T;if(s===2||s===3){let r=new y(new i(1,.041,6,42),t);r.position.set(n,E,D+.032),r.scale.set(.026,.019,.026),w.add(r),c(w,t,[[0,E+.003,D+.034],[e*.006,E+.003,D+.032]],.0012),c(w,t,[[n+e*.026,E,D+.032],[e*.068,E,D],[e*.072,E-.003,D-.065]],.0013)}let r=e>0?`l`:`r`,a=`foot_`+r;H(s,e,x[a],U(...d.bones[`ball_`+r][2]),d.bottom,S,C(a),k,c)}for(let e of[w,...Object.values(v).flatMap(e=>e.children.filter(e=>e.isGroup&&e!==w))]){let t=new Map;for(let n of e.children){if(!n.isMesh)continue;let e=n.material.type+n.material.color.getHexString();t.has(e)||t.set(e,[]),t.get(e).push(n)}for(let n of t.values())if(n.length>1){let t=n.map(e=>(e.updateMatrix(),e.geometry.deleteAttribute(`uv`),e.geometry.applyMatrix4(e.matrix))),r=_(t);e.remove(...n),e.add(new y(r,n[0].material)),t.forEach(e=>e.dispose())}}}let j=(e,n,r,i)=>{let a=v[e],o=U(...d.bones[e][2]).sub(x[e]).normalize(),s=new t().setFromUnitVectors(o,U(n,r,i).normalize());a.quaternion.copy(a.parent.getWorldQuaternion(new t).invert().multiply(s))};function M(e,t=`Natural`){if(c)return;let n=e+s*.89,r=(e+1.21+.46*s)%(4.77-s*.14),i=Math.exp(-(((r-.8)/.074)**2)),a=[.33,.66,.38,.49,.23,.58][s],o=t===`Smile`?1:t===`Neutral`?0:a+.19*Math.sin(e*1.44+s);m.morphTargetInfluences[0]=o,m.morphTargetInfluences[1]=i,A(n,i)}return h.traverse(e=>{e.isMesh&&(e.castShadow=e.receiveShadow=!0)}),{root:h,meta:d,bones:v,rest:x,scale:S,mesh:m,expression:M,pose:function(e,n,r=`Natural`){M(n,r);let i=Math.sin(n*1.45+s);h.position.y=.018-d.bottom*S,v.spine_02.rotation.x=(e?.115:.014)+i*.009,v.head.rotation.set(.018+.025*Math.sin(n*1.2),.14*Math.sin(n*.77+s),.018*i);for(let n of[-1,1]){let r=n>0?`l`:`r`;j(`upperarm_`+r,n*(.22+.045*Math.cos(s*7+n)),-1,e?.36:-.09+n*.046),j(`lowerarm_`+r,e?-n*.25:n*.063,e?-.51+.09*n:-1,e?1:.21+.12*Math.cos(s*7+n)),j(`hand_`+r,-n*.11,e?-.32:-1,e?1:.18),j(`thigh_`+r,n*.094,e?.025:-1,e?1:.048+n*.065),j(`calf_`+r,n*.02,-1,e?.15:-.044);let i=v[`foot_`+r];i.quaternion.copy(i.parent.getWorldQuaternion(new t).invert()),i.rotateY(n*.115)}let a=v.foot_l.getWorldPosition(U()).y;h.position.y+=.01-a+(x.foot_l.y-d.bottom)*S,h.updateMatrixWorld(!0)},eyes:()=>w.localToWorld(U(0,E,D)),seat:()=>v.thigh_l.getWorldPosition(U()).y-.087*S}}export{X as actor,Z as buildActor,J as load};