import{B as e,D as t,F as n,G as r,I as i,L as a,M as o,O as s,P as c,R as l,U as u,V as d,Y as f,b as p,ct as m,d as h,dt as g,et as _,f as v,ft as y,g as b,h as x,i as S,it as C,lt as w,m as T,n as E,nt as D,ot as O,p as k,pt as A,q as j,r as M,rt as N,t as P,tt as ee,ut as te,w as ne,x as re,y as ie,z as ae}from"./fleet-BLNX_wu1.js";var oe;function se(){let e=document.createElement(`canvas`);e.width=e.height=1024;let t=e.getContext(`2d`),n=723,r=()=>(n=Math.imul(n,1664525)+0x3c6ef35f>>>0)/4294967296;function i(e,n,r){t.strokeStyle=e,t.lineWidth=n,t.stroke(new Path2D(r))}function a(e,n){t.fillStyle=e,t.fill(new Path2D(n))}function o(e,n,r,i,a){t.save(),t.translate(e,n),t.scale(r,i);let o=t.createRadialGradient(0,0,0,0,0,1);o.addColorStop(0,a),o.addColorStop(1,a.slice(0,7)+`00`),t.fillStyle=o,t.fillRect(-1,-1,2,2),t.restore()}for(let e=0;e<4;e++){let n=e>=2,s=e%2;t.save(),t.translate(e%2*512+256,Math.floor(e/2)*448+192),t.scale(2,2),t.fillStyle=s?`#dfaa86`:`#ce936d`,t.fillRect(-128,-96,256,224),o(0,70,85,62,`#78412f47`),o(0,72,51,33,s?`#aa58521f`:`#383e4252`),o(0,71,17,5,`#5c302975`),o(0,83,21,10,`#ffe2ae65`),o(0,41,22,8,`#5d2b22bb`),o(0,28,17,16,`#ce604d62`),o(0,30,6,4,`#ffdcafb0`),o(0,9,4,21,`#ffe4c373`),o(0,49,3,7,`#7f473856`);for(let e of[-1,1]){t.save(),t.scale(e,1),o(64,7,24,91,`#5d342f59`),o(49,24,28,21,`#b234302b`),o(41,17,20,8,`#ffdda330`),o(31,-3,26,17,`#582f24a7`),o(20,-2,13,19,`#602e2670`),o(32,7,16,5,`#6b303480`),o(11,19,6,21,`#72322465`),o(9,38,5,2.5,`#301614fa`),i(`#47291f7a`,.8,`M6 39 Q10 35 13 37 M14 38 Q21 36 15 29`),o(19,46,5,12,`#8b453b52`),o(21,58,5,4,`#51262699`),n&&(i(`#66372958`,.85,`M16 37 Q26 46 27 64 M21 7 Q32 16 43 8 M45 2 L54 4 M46 0 L54 -2 M0 -33 Q12 -31 31 -35 M0 -40 Q17 -39 37 -43`),o(31,10,20,6,`#79433758`)),t.save(),t.clip(new Path2D(`M17 2 Q28 -7 45 -2 Q34 8 17 2Z`)),t.fillStyle=`#b69a87`,t.fillRect(14,-9,35,20),o(31,3,14,7,`#eee2d0ff`),t.fillStyle=`#241b18`,t.beginPath(),t.arc(30.5,0,5.8,0,7),t.fill(),o(30.5,2,5,4,`#784733fd`),o(30.5,0,3.6,4,`#09090aff`),o(31,-3,18,6,`#170e0bd4`),o(30.5-2*e,-.85,1.25,1.15,`#fffffaff`),t.restore(),i(`#6f332969`,.8,`M18 3 Q34 9 45 -1`),i(`#f6c79c99`,.85,`M24 5 Q35 8 43 2`),i(`#3b241edb`,s?1.4:1.05,`M17 2 Q28 -7 46 -2`),i(`#55251f96`,.85,`M19 -1 Q30 -10 45 -4`),o(33,-16,23,6,`#40251b75`);for(let e=0;e<150;e++){let e=r(),t=14+36*e,a=-14-4*Math.sin(e*3.25)+(r()-.5)*(s?4:6)*(1-e*.7);i(n?`#392c2560`:`#231c1a74`,.6,`M`+t+` `+a+`q2 `+(e*4-3)+` 5 `+(e*7-4))}t.restore()}a(s?`#a95449`:`#a05c49`,`M-21 58 Q-7 53 -4 54 L0 55 L4 54 Q8 53 21 58 Q0 63 -21 58`),a(s?`#bf6960`:`#b76e5c`,`M-21 58 Q0 61 21 58 Q0 73 -21 58`),i(`#5f3029`,1.1,`M-21 58 Q-11 58 -5 59 Q0 60 5 59 Q11 58 21 58`),o(0,62,12,2,`#ffe2cc80`);for(let e=0;e<1600;e++)o(r()*142-71,r()*152-60,r()*2,r()*2,`#813d2920`);t.restore()}t.fillStyle=`#231f1e`,t.fillRect(0,896,1024,128);for(let e=0;e<3100;e++){let e=r()*1024;i(r()<.5?`#91797051`:`#070605a0`,r()*2,`M`+e+` 896 q`+(r()*20-10)+` 65 0 128`)}let s=new T(e);return s.colorSpace=D,s}function ce(){let e=S(!1,`
 // Negative Y reserves two finish channels for the shared skin/hair atlas.
 bool painted=surface.y<0.;
 if(surface.z<0. && !painted){
   vec2 weave=localSite.xy+vec2(localSite.z*.45,localSite.z*.11);
   float stripe=sin(weave.y*195.);
   float crossThread=sin(weave.x*183.);
   float fade=1.-smoothstep(.003,.014,length(fwidth(weave)));
   float pattern=surface.z<-.5?stripe*crossThread*.12+.11*(stripe+crossThread):.115*stripe;
   diffuseColor.rgb*=1.+fade*pattern;
 }
 float metalnessFactor=max(0.,surface.y);
 if(painted){
   vec3 tex=texture2D(pigment,vec2(-surface.y,surface.z)).rgb;
   diffuseColor.rgb*=tex;
   roughnessFactor=surface.x;
 }
 `),t=e.onBeforeCompile;return e.customProgramCacheKey=()=>`portrait-v1`,e.onBeforeCompile=e=>{t(e),e.uniforms.pigment={value:oe??=se()},e.fragmentShader=`uniform sampler2D pigment;
`+e.fragmentShader.replace(`#include <opaque_fragment>`,`
 if(painted && surface.z>.125){
   float wrap=1.-max(0.,dot(normal,normalize(vViewPosition)));
   outgoingLight+=diffuseColor.rgb*vec3(.16,.054,.024)*wrap*min(1.,length(outgoingLight)*4.);
 }
 #include <opaque_fragment>`)},e}var F=(e,t)=>Math.exp(-e*e/(t*t));function le(e,t,n,r,i,a,o){let{rings:s,oval:c,cord:u}=t(e),d=n%5==4||n%7==3,f=(r?.938:1)+.045*Math.sin(n*7.8),p=(r?.91:1)+.084*Math.cos(n*5),m=[[-108,3,48,49],[-105,22,22,76],[-98,35,3,83],[-88,47,-20,85],[-73,59,-44,84],[-60,65,-66,89],[-41,70,-85,91],[-21,76,-99,92],[0,77,-105,89],[18,76,-107,93],[44,78,-106,91],[65,75,-101,85],[84,68,-91,72],[101,51,-76,55],[113,29,-54,30],[119,1,-19,-17]],h=a?[-108,-98,-88,-73,-60,-41,-31,-21,0,18,44,65,84,101,113,119]:[-108,-105,-98,-88,-76,-71,-67,-64,-61,-59,-57,-54,-50,-46,-43,-40,-38,-36,-33,-30,-27,-23,-19,-15,-11,-8,-5,-3,0,3,5,8,11,15,19,24,39,59,69,80,91,101,114,119],_=[],v=a?24:40,y=new b(i),x=new b(r?0xdfaa86:0xce936d);y.setRGB(y.r/x.r,y.g/x.g,y.b/x.b);let S=s(y,h.map(e=>[e/1e3,1]),v,(e,t,i)=>{let a=h[i],o=Math.max(1,m.findIndex(e=>e[0]>=a)),s=m[o-1],c=m[o],u=e=>l.lerp(s[e],c[e],(a-s[0])/(c[0]-s[0])),g=t>Math.PI?t-2*Math.PI:t,v=g-.625*Math.sin(g),y=Math.cos(v),b=u(1)*Math.sin(v),x=Math.abs(b),S=(u(2)+u(3))/2+(u(3)-u(2))*.5*y;if(y>0){let e=(e,t,n,r)=>F(x-e,n)*F(a-t,r);S+=Math.min(1,y*3)*(8*e(43,-18,24,22)+4*e(34,16,27,9)-6*e(30,0,21,12)+3*e(31,0,12,6)+2*e(31,5,14,2)-e(30,-7,15,2)+(r?11:14)*e(0,-14,9,24)+(r?14:16)*e(0,-30,11,10)+8*e(13,-34,7,6)-2*e(9,-38,4,2)-3*e(0,-42,15,4)+3*e(6,-51,5,7)+3*e(0,-55,16,3)-2*e(0,-59,17,1.6)+3*e(0,-62,16,3.5)-3*e(0,-70,16,4)+2*e(0,-86,19,10)-(d?1.7:.6)*e(21-(a+49)*.38,-49,4,14))}e.set(b*f*(1+(p-1)*F(a+74,25)),a+(.8+1.7*Math.sin(n*4))*F(a+57,10)*F(x-21,10),S).multiplyScalar(.001),_.push(-((r?768:256)+2*(y<0?Math.sign(b)*76:b))/1024,1-((d?640:192)-2*(y<0?24:Math.min(a,90)))/1024)},.64);S.geometry.userData.paint=_,S.geometry.userData.tint=e=>{let t=h[Math.floor(e/v)];return(.99-.37*F(t+108,14)-.16*F(t-65,20))*(o?.82:1)};let C=d?3748658:2103832;for(let e of[-1,1]){let t=e*f*.076;c(i,t,-.013,-.006,.014,.029,.017).rotation.z=-e*.15,a||(c(new b(i).multiplyScalar(.54),t+e*.009,-.011,-.005,.003,.018,.011),u(i,.0028,[t+e*.01,-.024,-.004],[t+e*.012,-.009,.002],[t+e*.01,.002,-.008],[t+e*.008,-.015,-.016]),r&&c(0xe6bd78,t+e*.008,-.035,.001,.003,.003,.003))}let w=a?26:52,T=[],E=n%3,D=!r&&(d||E===1);function O(e,t,i=0){let a=Math.cos(e),s=r?.17:-.36,c=(r?.008*F(Math.sin(e)-s,.23):D?.014*F(a-.68,.24):-.009*F(Math.sin(e)+.34,.38))+(r?.063:.056)*Math.tanh(4*(a-.33))+.066*F(a,.24)-.018*F(a-.29,.105)+(d?.009:0)+.006*Math.sin(3*e+n)+.003*Math.sin(13*e+n)+.006*F(Math.sin(e)-s,.13),u=c+(.119-c)*Math.sin(t*Math.PI*.5),p=Math.max(1,m.findIndex(e=>e[0]>=u*1e3-.001)),h=m[p-1],_=m[p],v=e=>l.lerp(h[e],_[e],(u*1e3-h[0])/(_[0]-h[0]))*.001,y=(.0045+(D?.002:.008)*Math.sin(t*3)+i)*Math.min(1,(1-t)*5),b=e+.48*t*(r?Math.sin(e-.16):E===1?1:-1);return new g(f*(v(1)+y)*Math.sin(b),u+t*(o||D?.006:.015)+.003*Math.cos(7*e+n)*Math.sin(t*6),(v(2)+v(3))*.5+((v(3)-v(2))*.5+y)*Math.cos(b))}let k=a?[0,.22,.46,.75,1]:[0,.054,.13,.23,.35,.48,.68,.86,1],A=s(d?0xfff4ef:0xb9afa8,k.map(e=>[e,1]),w,(e,t,n)=>{e.copy(O(t,k[n],n===0?-.005:0)),T.push(-(.49+.45*Math.sin(t)),.01+k[n]*.1)},.84);if(A.geometry.userData.paint=T,!a&&!o)for(let e=0;e<17;e++){let t=(e-8)*.142+.037*Math.sin(e*4+n),i=r?Math.sign(t-.15):E===1?-1:1,a=(r||D?.001:E===0?.018:.007)*(.65+.35*Math.sin(5*e+n)),o=[],c=s(d?0xe9dacf:0xada399,[[0,.015],[.06,.067],[.18,.104],[.31,.108],[.58,.063]],6,(n,s,c)=>{let l=n.y,u=t+n.x+i*(r?-.05:.19)*Math.exp(-l*10),d=8e-4+.0012*Math.cos(s)+.001*Math.sin(l*8)-.021*l*l;n.copy(O(u,l,d)),n.y-=a*Math.max(0,1-l*9),o.push(-(.065+e*.053+.037*Math.sin(s)),.011+l*.176)},.82);c.geometry.userData.paint=o}r&&(c(C,0,-.037,-.106,.052,.055,.054),o||n%4==1)&&(c(C,0,-.116,-.129,.036,.104,.032).rotation.x=.28)}var I=g,ue=Math.PI,de=2170139,L=0xe9e6d9;function R(t){let n=t.userData.simple;function r(n,r,i=.78){let a=new e(r,new u({color:n,roughness:i}));return t.add(a),a}function i(e,t,n=14,i,a=.8){let o=[],s=[];t.forEach(([e,t,r=t,a=0],c)=>{for(let l=0;l<n;l++){let u=2*ue*l/n,d=c*n+l,f=c*n+(l+1)%n,p=new I(t*Math.sin(u),e,a+r*Math.cos(u));i&&i(p,u,c),o.push(p.x,p.y,p.z),c&&s.push(d-n,f-n,d,d,f-n,f)}});let c=new k;return c.setAttribute(`position`,new ne(o,3)),c.setIndex(s),c.computeVertexNormals(),r(e,c,a)}return{oval:function(e,t,i,a,o,s,c,l=.76){let u=n||Math.max(o,s,c)<.042,d=r(e,new O(1,u?5:9,u?4:6),l);return d.position.set(t,i,a),d.scale.set(o,s,c),d},rings:i,sleeve:function(e,t,r,a,o=9){let s=r.clone().sub(t),c=s.length(),l=i(e,(n?a.filter((e,t)=>t%2==0||t===a.length-1):a).map(([e,t])=>[e*c,t]),n?6:o,(e,t,n)=>{let r=Math.sin(3*t+n*.8)*.031;e.x*=1+r,e.z*=1+r,n>1&&n<a.length-2&&(e.y+=.09*e.x)});return l.position.copy(t),l.quaternion.setFromUnitVectors(new I(0,1,0),s.normalize()),l},cord:function(e,t,...i){r(e,new m(new x(i.map(e=>new I(...e))),i.length*(n||t<.005?1:2),t,n||t<.005?3:5,!1))}}}function et(e,t,n,r,i,a,o){let{oval:s,rings:c,cord:l}=R(e);if(le(e,R,t,a,n,o,r),r){c(r,[[0,.105,.124],[.013,.109,.13],[.079,.106,.123],[.114,.088,.103],[.141,.049,.06],[.15,.001,.001]],22,(e,t,n)=>{n<3&&(e.y+=(.045*Math.cos(t)-.008)*(1-n*.38))},.28),s(r,0,.047,.112,.106,.011,.068,.29).rotation.x=.095;for(let e of[-1,1])l(de,.006,[e*.102,.023,.04],[e*.08,-.045,.026],[e*.044,-.104,.047],[0,-.111,.046]),s(5723732,e*.107,.041,.007,.005,.011,.011)}if(i){c(t%2?0xe2e2df:9355205,[[-.103,.039,.022,.049],[-.081,.068,.043,.066],[-.047,.079,.056,.066],[-.021,.073,.048,.065]],20,(e,t,n)=>{n===3&&(e.y+=.013*Math.cos(t)),Math.cos(t)<0&&(e.z=.061)});for(let e of[-1,1])l(L,.0018,[e*.068,-.068,.072],[e*.088,.006,-.011],[e*.069,-.021,.072])}}function tt(e,n,r,i,a,o=!1){e.userData.simple=o;let{rings:s,cord:c,oval:l,sleeve:u}=R(e),d=r===`ride`,f=r===`passenger`,p=d||f,m=r===`vendor`,h=!p&&n>=9,g=f||n%2==1,_=[0xb87851,0xd29a73,0xbf845d,0xd69e75][n%4],v=n%2?3420217:3160392,y=[1414231,0xf0e6dd,2372436,0xb82726,3618104][n%5],x=new I(0,i+.085,f?-.489:d?-.117:0),S=(e,t,n)=>new I(e,t,n).add(x),C=h?[.04,.136,.08,.154][n%4]:d?.106:f?.02:m?.048:n===2?.128:.081,w=(g?.935:1.015)+.05*Math.cos(n*3.6),T=1+.085*Math.sin(n*4.2),E=.013*(1+Math.cos(n*2.1)),D=(g?.94:1)*T,O=.463*w,k=new b(a).multiplyScalar(.58);l(v,0,x.y,x.z,.158,.094,.132);let A=s(a,[[-.051,.165,.126],[-.041,.17,.131],[.034,.167,.128],[.062,.174,.135],[.09,.157,.124],[.125,.163,.125],[.187,.149,.113],[.26,.16,.121],[.343,.18,.133],[.394,.19,.122],[.44,.19,.104],[.469,.138,.087],[.494,.069,.063]],24,(e,t,r)=>{let i=.005*Math.sin(t*8+r*.53+n)+.002*Math.cos(t*13-r);e.x=(e.x+i*Math.sin(t))*D,e.z+=i*Math.cos(t)+C*e.y/.463+E*Math.exp(-(((e.y-.15)/.119)**2))*Math.max(0,Math.cos(t)),e.y+=.009*Math.sin(2*t+n)+.006*Math.cos(t*4+r),r>1&&r<7&&(e.y+=.009*Math.sin(t*3+r*.5)),e.y*=w});A.position.copy(x),A.geometry.userData.tint=e=>[.56,.73,.89,1,.72,.94,.83,.93,1,.98,.91,.83,.58][Math.floor(e/24)]*(1+.045*Math.sin(e*1.6));let j=(e,t,n=.003)=>new I().fromBufferAttribute(A.geometry.attributes.position,e*24+(t+24)%24).add(x).add(new I(0,0,n)).toArray();if(!o){!p&&n%3!=0&&(c(k,.002,j(8,1),j(8,2),j(8,3)),c(k,.0014,j(8,1),j(7,1),j(7,2),j(7,3),j(8,3)));for(let e of[-1,1])c(k,.002,j(12,e*2),j(11,e*2),j(10,e),j(9,0));if(c(d?L:k,.0025,...[2,3,4,5,6,7,8,9,10,11].map(e=>j(e,0))),!p)for(let e of[5,7,9])l(L,...j(e,0,.005),.004,.004,.002)}let M=S(0,O,C);if(u(_,M,S(0,O+.15,C+.022),[[0,.061],[.62,.052],[1,.06]],12),s(k,[[.023,.08,.077],[.04,.079,.075],[.071,.066,.069],[.072,.054,.058]],18,(e,t)=>{e.y-=(p?.026:.033)*Math.cos(t)}).position.copy(M),m&&n!==11&&n<17){let e=h?n===10?1791823:8464438:4208685;s(e,[[-.16,.202,.16],[.01,.2,.171],[.17,.182,.161],[.21,.174,.151]],20,e=>{e.z+=C*e.y/O}).position.copy(x);for(let t of[-1,1])c(e,.011,S(t*.117,.193,C*.47+.082).toArray(),S(t*.09,.34,C*.75+.123).toArray(),S(t*.09,O+.023,C+.062).toArray(),S(t*.095,O+.028,C-.065).toArray())}let N=new t;if(N.position.copy(S(0,O+.185,C+.041)),N.rotation.set(h?.16+.14*Math.cos(n):d?.045:m?.21:.099,h?.49*Math.sin(n*2):p?f?-.21:.015:m?.18:n===2?.71:n===5?-.68:.18,.026*Math.sin(n)),e.userData.eye=N.position.y,e.userData.depth=N.position.z,N.userData.simple=o,e.add(N),et(N,n,_,p&&y,p&&n%3!=2,g,o),h&&(n===9||n===15)){let e=R(N);e.rings(0xdab983,[[.057,.252],[.066,.254],[.23,.014],[.234,.001]],32),e.rings(0xb39567,[[.056,.252],[.23,.012]].reverse(),32);for(let t=0;t<5;t++)e.rings(0x9b764b,[[.057+t*.031,.255-t*.045],[.062+t*.031,.251-t*.045]],32);for(let t of[-1,1])e.cord(7680582,.008,[t*.174,.061,.01],[t*.066,-.114,.059],[0,-.128,.056])}if(d&&(n===0||n===6))for(let e of[-1,1])c(L,.01,S(0,O-.084,C+.12).toArray(),S(.132*e,O-.084,C+.077).toArray(),S(.186*e,O-.084,C).toArray(),S(.136*e,O-.084,C-.097).toArray(),S(0,O-.084,C-.14).toArray());for(let i of[-1,1]){let s=S(.086*i,0,0),g=S((p?.194:.137)*i,m?-.396:p?-.152:-.062,m?.021+.028*i:f?.213:p?.344:.365+.024*i),y=S((p?.19:.147)*i,(p?f?.343:.246:.077)-x.y,m?.082*i:f?.073:p?.23:.348+.089*i);u(v,s,g,[[-.1,.055],[0,.093],[.28,.098],[.68,.081],[.94,.074],[1.06,.064],[1.15,.026],[1.16,.001]]),u(v,g,y,[[-.14,.014],[-.08,.063],[.1,.074],[.25,.067],[.44,.069],[.77,.051],[.84,.058],[.88,.051],[.96,.057],[1,.055],[1,.028]]);let b=new t;b.position.copy(y),b.rotation.y=i*.16,b.userData.simple=o,e.add(b);let w=R(b);w.rings(2367779,[[-.076,.05,.116,.048],[-.057,.055,.125,.048],[-.041,.054,.12,.047],[-.039,.001,.001]],14),w.oval(p||n%4==0?4275769:_,0,-.032,.045,.049,.034,.111),w.oval(p?de:3681317,0,-.024,.076,.055,.04,p||n%4==0?.088:.042),o||w.cord(k,.004,[-.05,-.024,.057],[0,.017,.066],[.05,-.024,.057]);let T=S(i*.159*D,O-.063+i*.009*Math.sin(n),C),E=S(i*(d?.227:.217*D),.155+.016*i,f?.011:d?.139:.094),A=d?new I(i*.275,[1.058,1.009,1.019,1.041,1.033,.974][n%6],.369):S(i*(f?.18:.122),m?.181:f?.124:.119+.04*i,.32);if(r===`seated`&&(E.z+=.05+.026*i,A.copy(S(i*.129,.037+.012*i,.329+.026*i))),h&&m){let e=i===(n%2?1:-1);A.copy(S(i*(e?.098:.195),e?.032:.17,e?.441:.217)),E.z+=e?.107:.014,E.y-=e?.054:0}if(h&&m&&n>=17&&i===-1){A.copy(S(-.235,-.062,.083)),E.copy(S(-.203,.152,.009));let e=n===17?9320773:4157773;for(let t of[-1,1])c(e,.011,A.toArray(),A.clone().add(new I(0,-.14,t*.084)).toArray());l(e,A.x,A.y-.238,A.z,.119,.164,.136)}r===`seated`&&(n===2||n===5)&&((n===2?i===1:i===-1)?A.copy(S(i*.197,.077,.299)):A.copy(S(i*.122,.041,.244)));let j=!p&&n%2==0;u(a,T,E,[[-.28,.006],[-.2,.046],[-.04,.069],[.1,.072],[.26,.065],[.51,.061],[.56,.066],[.59,.06],[j?.61:.98,.057],[j?.63:1.13,.042],[j?.63:1.17,.002]]),j&&u(_,T,E,[[.52,.043],[.82,.047],[1,.044],[1.12,.026]]),u(j?_:a,E,A,[[-.13,.015],[0,.052],[.18,.052],[.52,.043],[.72,.039],[.78,j?.033:.043],[.86,.034],[.9,.034],[.94,.033],[.98,.025]]);let M=new t;M.position.copy(A),M.rotation.set(d?.31:.16,-i*.27,i*.23),h&&m&&n>=17&&i===-1&&(M.rotation.x=1.32),M.userData.simple=o,e.add(M);let N=R(M);if(N.oval(_,0,.009,0,.039,.023,.061),!o)for(let e=0;e<4;e++)N.oval(_,(e-1.5)*.016,-.004,.058+(e===1?.005:0),.008,.012,.037-.004*Math.abs(e-1)).rotation.x=d?1.04:.36+e*.084;N.oval(_,-i*.034,-.004,.007,.014,.014,.039).rotation.y=-i*.38}e.traverse(e=>{e.isMesh&&(e.material.color.getHex()===a&&!p&&n%3!=0&&(e.geometry.userData.weave=n%3==1?-.6:-.25),e.material.color.getHex()===_&&(e.material.roughness=.66,e.geometry.userData.tint||(e.geometry.userData.tint=e=>.88+.04*Math.sin(e*.71))),e.material.color.getHex()===v&&(e.geometry.userData.tint=e=>.83+.09*Math.sin(e*.68)+.08*Math.cos(e*.13)))})}function nt(e,t){let n=e.onBeforeCompile;return e.customProgramCacheKey=()=>`resident-motion`,e.onBeforeCompile=e=>{n(e),e.uniforms.localTime=t,e.vertexShader=`uniform float localTime;
`+e.vertexShader.replace(`#include <project_vertex>`,`
 float phase=modelMatrix[3].z*3.7+modelMatrix[3].x;
 float breath=sin(localTime*1.69+phase);
 float waist=position.y-residentHip;
 float body=smoothstep(.15,.48,waist);
 transformed.y+=body*.004*breath;
 transformed.z+=body*(.004*breath+.009*sin(localTime*.78+phase));
 float shift=sin(localTime*.74+phase)*sin(localTime*.31+phase*1.71);
 transformed.x+=.019*shift*smoothstep(-.34,.32,waist);
 float turn=smoothstep(.48,.56,waist)*(.18*shift+.052*sin(phase+localTime*1.35));
 vec2 pivot=vec2(0.,.102);
 transformed.xz=pivot+mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*(transformed.xz-pivot);
 #include <project_vertex>`),e.vertexShader=`attribute float residentHip;
`+e.vertexShader},e}var z=2104608;function rt(t,n){let r=new O(1,n?5:12,n?4:8);function i(n,i,a,o,s,c,l,d=.81){let f=new e(r.clone(),new u({color:n,roughness:d}));return f.position.set(i,a,o),f.scale.set(s,c,l),t.add(f),f}return{oval:i,limb:function(e,t,n,r){let a=new g().subVectors(n,t);i(e,(t.x+n.x)/2,(t.y+n.y)/2,(t.z+n.z)/2,r,a.length()/2+r*.57,r).quaternion.setFromUnitVectors(new g(0,1,0),a.normalize())}}}var B=[1341522,8816554,3691895,0xeadcc2,9909047,3561560,0xce6633,0xead6cb];function it(e,t,n,r,i){if(!r)return tt(e,t,n,i,B[t%B.length]);let{oval:a,limb:o}=rt(e,r),s=n===`passenger`,c=n===`ride`||s,l=n===`vendor`,u=[0xb57852,0xdca47b,0xc78962][t%3],d=t%2?3158073:3424337,f=B[t%B.length],p=[1414231,0xf0e6dd,2372436,0xb82726,3618104][t%5],m=s?-.486:c?-.112:0,h=i+.088,_=n===`ride`?.085:.033,v=(e,t,n)=>new g(e,h+t,m+n);a(d,0,h,m,.164,.105,.14),a(f,0,h+.263,m+_*.5,.191,.302,.132).rotation.x=_*1.85,a(f,0,h+.433,m+_,.214,.113,.123),a(u,0,h+.55,m+_,.072,.113,.073);let y=h+(t%2?.595:.638),b=m+_+.027;a(u,0,y,b,.092,.125,.104),a(z,0,y+.038,b-.037,.102,.112,.102),c?(a(p,0,y+.065,b-.012,.125,.109,.143,.3),a(p,0,y+.047,b+.102,.117,.014,.082,.3),t%3!=2&&a(t%2?0xdde7ed:0x9cc5c9,0,y-.046,b+.075,.092,.065,.063),t%2&&(a(z,0,y-.101,b-.123,.047,.114,.05).rotation.x=.4)):t%2&&a(z,0,y,b-.12,.068,.071,.071);for(let e of[-1,1]){let t=v(e*.099,0,0),r=v(e*(c?.204:.145),l?-.39:c?-.159:.025,l?.025:s?.216:.34),p=c?s?.34:.227:.055,h=new g(e*(c?.197:.166),p,m+(l?.05*e:s?.079:c?.213:.31+.043*e));o(d,t,r,.094),o(d,r,h,.066),a(z,h.x,p,h.z+.05,.065,.05,.132);let y=v(e*.169,.432,_),b=v(e*.249,.21,s?.046:c?.18:.084),x=n===`ride`?new g(e*.276,i+.246,.361):v(e*.16,l?.176:s?.135:.105,l?.278:.31);o(f,y,b,.071),o(f,b,x,.053),a(u,x.x,x.y,x.z,.049,.044,.065)}}function V(t,n){t.userData.age=0;let r=new e(M(t)[0],n);return r.receiveShadow=!0,Object.assign(r.userData,t.userData),r}var H=new Map;function at(n,r,i){function a(e){let a=n+`:`+r+`:`+e;if(H.has(a))return H.get(a);let o=new t;tt(o,n,r,r===`vendor`?.79:.345,B[n%B.length],e);let s=V(o,i).geometry,c=new Float32Array(s.attributes.position.count).fill(r===`vendor`?.875:.43);return s.setAttribute(`residentHip`,new v(c,1)),Object.assign(s.userData,o.userData),H.set(a,s),s}let o=a(!0),s=new e(o,i);return s.receiveShadow=s.castShadow=!0,Object.assign(s.userData,o.userData),s.userData.select=e=>{e<2.8&&s.geometry===o?s.geometry=a(!1):e>3.35&&(s.geometry=o)},s}function ot(n,r,i){let a=new t,o=Object.keys(P)[n%6],[s,c,,,l]=P[o],d=n%3,{oval:f,limb:p}=rt(a,r),m=[];if(r){for(let e of[-1,1])f(z,0,.286,e*s/2e3,.062,.287,.287);f(l[d],0,.545,-.253,.192,.214,.603,.38),f(l[d],0,.697,.452,.194,.374,.132,.38).rotation.x=-.36,f(z,0,.747,-.312,.167,.078,.391),f(0xeeeecc,0,.957,.433,.122,.061,.077)}else{let e=E(o,{variant:d,low:!0});e.getObjectByName(`Stands`).removeFromParent(),e.updateMatrixWorld(!0);let n=new t;for(let t of[`Front wheel`,`Rear wheel`]){let r=e.getObjectByName(t),a=r.getWorldPosition(new g);n.attach(r),r.position.set(0,0,0);let o=V(r,i);o.position.copy(a),m.push(o)}a.add(e)}if(it(a,n,`ride`,r,c/1e3),(n===1||n===4)&&it(a,n+3,`passenger`,r,c/1e3+.048),n===0||n===6){let t=new e(new h(.44,.398,.39),new u({color:B[n]}));t.position.set(0,1.05,-.522),a.add(t),f(0xd9dfb7,0,1.145,-.522,.29,.026,.249)}else if(n===2||n===5){f(0xe6dcb0,-.316,.749,.333,.116,.167,.112);for(let e of[-1,1])p(0xe6dcb0,new g(-.29,1,.36),new g(-.315,.854,.337+e*.057),.01)}let _=V(a,i);return m.length&&_.add(...m),_}var st={value:0},U={value:0},ct={value:0},W={value:0},G={value:0},lt={clear:[0,0,0],overcast:[0,0,.86],shower:[.46,.78,.69],downpour:[1,1,1],after:[0,.87,.36]};function ut(){let e=new Uint8Array(262144);for(let t=0;t<e.length;t++)e[t]=Math.random()*256;let t=new p(e,256,256);return t.wrapS=t.wrapT=ee,t.minFilter=i,t.magFilter=n,t.generateMipmaps=t.needsUpdate=!0,t}var dt=`
uniform float wet,rain,seconds;
uniform mat4 world,proj;
uniform sampler2D runoff;
uniform vec3 skyTint;
vec3 wetRoad(vec3 base,vec3 p,vec3 n){
 vec3 site=(world*vec4(p,1.)).xyz;
 vec3 up=vec3(world[0].y,world[1].y,world[2].y);
 if(abs(site.y)>.046 || dot(n,up)<.63 || -p.z>44.)return base;
 vec2 x=site.xz;
 vec2 uv=x/256.;
 float edge=x.y< -35.8?abs(x.y+41.)/5.2:min(min(abs(abs(x.x)-25.)/1.8,abs(x.x)/1.72),abs(x.y)/1.55);
 float depression=.51*textureLod(runoff,uv*1.37,0.).r+.31*textureLod(runoff,uv*3.89,0.).g+.18*textureLod(runoff,uv*17.,0.).b;
 float pool=smoothstep(.61,.665,depression+.108*min(edge,1.)-.23*(1.-wet));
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
 for(int j=0;j<STEPS;j++){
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
 float fresnel=pow(1.-abs(dot(normalize(p),up)),3.);
 vec3 env=mix(skyTint*.37,reflected,confidence);
 vec3 result=mix(base*.59,env,(.105+.39*pool)*(.53+.76*fresnel));
 result+=splash*(.07+.17*pool)*(skyTint+.21);
 return mix(base,result,wet*(1.-smoothstep(28.,44.,-p.z)));
}`;function en(e,t,n){let r=n===`Mobile`?3200:n===`Laptop`?5700:8400,i=new Float32Array(6*r);for(let e=0;e<r;e++){let t=e*6;for(let e=0;e<3;e++)i[t+e]=i[t+e+3]=Math.random()}let a=new k;a.setAttribute(`position`,new v(i,3));let o=new C({uniforms:{seconds:W,rain:U},transparent:!0,depthWrite:!1,vertexShader:`
 uniform float seconds,rain;varying float opacity;
 void main(){
 float end=float(gl_VertexID%2);
 float h=fract(position.y-seconds*(.88+.35*position.x))*9.;
 vec2 xz=mod(position.xz*24.-cameraPosition.xz+12.,24.)-12.+cameraPosition.xz;
 xz+=vec2(-.12,.035)*h;
 float ax=abs(xz.x);
 bool open=(abs(ax-(24.+clamp((-xz.y-12.)*.25,0.,2.)))<1.7&&xz.y<12.)||
 (abs(xz.x-36.)<1.62&&xz.y<0.&&xz.y> -18.)||(xz.x>25.&&xz.x<37.&&abs(xz.y+18.)<1.67)||abs(xz.x)<1.25||abs(xz.y)<1.23||abs(xz.y+41.)<5.25;
 float d=length(cameraPosition.xz-xz);
 float lengthM= .116+position.z*.154;
 vec3 pos=vec3(xz.x,h,xz.y)+end*vec3(-.12,1.,.035)*lengthM;
 opacity=(open?1.:0.)*smoothstep(.48,1.55,d)*(1.-smoothstep(5.,11.9,d))*(.295-.208*end)*rain;
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,fragmentShader:`varying float opacity;void main(){gl_FragColor=vec4(.69,.81,.92,opacity);}`}),s=new c(a,o);s.frustumCulled=!1,s.renderOrder=10,e.add(s);let l=document.querySelector(`#weather`),u=new URL(location.href).searchParams.get(`weather`);l.value=Object.hasOwn(lt,u)?u:`clear`;function d(){let[e,t,n]=lt[l.value];G.value=n,U.value=e,ct.value=t,s.visible=e>0,a.setDrawRange(0,2*Math.round(r*Math.sqrt(e))),document.querySelector(`#hour`).dispatchEvent(new Event(`weather`))}return l.onchange=()=>{d();let e=new URL(location.href);e.searchParams.set(`weather`,l.value),history.replaceState(null,``,e)},d(),e=>(W.value=(W.value+e)%3600,s.visible)}function tn(){let e=new Float32Array(262144),t=331;for(let n=4,r=.48;n<=256;n*=2,r*=.61){let i=new Float32Array(n*n);for(let e=0;e<i.length;e++)i[e]=(t=Math.imul(t,1664525)+0x3c6ef35f|0)/4294967296;for(let t=0;t<512;t++){let a=t*n/512,o=Math.floor(a),s=o*n,c=(o+1)%n*n,u=l.smoothstep(a-o,0,1);for(let a=0;a<512;a++){let o=a*n/512,d=Math.floor(o),f=(d+1)%n,p=l.smoothstep(o-d,0,1);e[t*512+a]+=r*((1-u)*(i[s+d]*(1-p)+i[s+f]*p)+u*(i[c+d]*(1-p)+i[c+f]*p))}}}let r=Uint8Array.from(e,e=>l.clamp(Math.round((e+.5)*255),0,255)),i=new p(r,512,512,_);return i.wrapS=i.wrapT=ee,i.magFilter=n,i.minFilter=a,i.generateMipmaps=i.needsUpdate=!0,i}function K(e,t){let n=Math.PI*(e<5.7?(e-5.7)/11.5:e>18.2?1+(e-18.2)/11.5:(e-5.7)/12.5);return t.set(Math.cos(n),.828*Math.sin(n),-.56*Math.sin(n)).normalize()}function nn(t,n,r){let i={value:new g},a={value:0},o={value:0},s=new e(new O(1,20,10),new C({side:1,depthWrite:!1,uniforms:{horizon:n,zenith:r,solarDir:i,light:a,seconds:o,cover:G,field:{value:tn()}},vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=p.xyww;
      }`,fragmentShader:`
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
      }`}));return s.frustumCulled=!1,s.renderOrder=1e3,t.add(s),{set(e,t){K(e,i.value),a.value=t},advance(e){o.value+=e}}}var q={value:new y},J={value:0},Y={value:0},X=l.smoothstep,rn=192,an=32,Z=new Uint8Array(4227072),Q=new ie(Z,rn,an,172);Q.minFilter=Q.magFilter=n,Q.needsUpdate=!0;var on=[1,.55,.22],$=[.68,.91,1];function sn(e,t){let n=[],r=[];function i(e,n,r,i,a,o){let s=new g(e,n,r).applyMatrix4(t()),c=(s.x+48)*2-.5,l=s.y*2-.5,u=(s.z+52)*2-.5,d=2*i;for(let e=Math.max(0,Math.floor(u-d));e<=Math.min(171,u+d);e++)for(let t=Math.max(0,Math.floor(l-d));t<=Math.min(31,l+d);t++)for(let n=Math.max(0,Math.floor(c-d));n<=Math.min(191,c+d);n++){let r=((e-u)**2+(t-l)**2+(n-c)**2)/(d*d);if(r>=1)continue;let i=o*60*(1-r)**2/(1+4*r),s=(n+rn*(t+e*an))*4;for(let e=0;e<3;e++)Z[s+e]=Math.min(255,Z[s+e]+Math.round(a[e]*i))}}function a(e,n,r,i,a,o,s){let c=t().clone().multiply(new ae().makeScale(a,o,1).setPosition(n,r,i));e.push({matrix:c,c:s})}return{windowPane:function(e,t,r,o,s,c){if(Math.sin(c*73.32)<-.18)return;let l=c%4==0?$:on;a(n,e,t,r,o,s,l),i(e,t,r+.33,2.34,l,.52)},lamp:function(e,t,n,o,s,c=!1){let l=c?[1,.69,.34]:$;a(r,e,t,n,o,s,l),i(e,t-.4,n,c?11:6.4,l,c?1.32:.89),i(e,.5,n,c?5.9:3.5,l,c?.29:.26)},shop:function(e){i(0,e-.8,-.63,4.6,$,3.9),i(0,1.62,.46,3.42,[1,.78,.51],1.25),i(0,.65,1.08,2.74,$,.52)},house:function(e){i(0,e-.83,-1,4.2,on,3),i(.52,1.14,-1.84,1.45,[1,.093,.018],4.4),a(r,.52,1.47,-2.079,.43,.032,[1,.062,.012])},finish:function(){let t=[n,r].map((t,n)=>{let r=new C({uniforms:{night:J,late:Y},transparent:!0,depthWrite:!1,side:2,vertexShader:`varying vec2 st;varying vec3 hue;varying float seed;
 void main(){st=uv;hue=instanceColor;seed=fract(dot(instanceMatrix[3].xyz,vec3(.173,.346,.257)));
 gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 st;varying vec3 hue;varying float seed;uniform float night,late;
 void main(){
 float f=1.;
 ${n?`f=3.;`:`
 float fold=.54+.14*sin(st.x*35.+seed*4.)+.08*cos(st.x*71.);
 float curtain=smoothstep(.14,.18,abs(st.x-.5)+seed*.22);
 f=(.36+.65*st.y)*mix(1.,fold,curtain)*(.55+.8*seed);
 f*=1.-.77*smoothstep(st.y,st.y+.02,.21+.08*sin(seed*67.+st.x));
 f*=1.-late*step(.4,seed)*.94;
 `}
 gl_FragColor=vec4(hue*f,night*.91);}`}),i=new o(new f,r,t.length);return t.forEach(({matrix:e,c:t},n)=>{i.setMatrixAt(n,e),i.setColorAt(n,new b(...t))}),e.add(i),i.visible=!1,i});return()=>{for(let e of t)e.visible=J.value>.001}}}}function cn(e,t=!1){e.uniforms.riderBeam=q,e.uniforms.night=J,e.uniforms.nightMap={value:Q},e.uniforms.quiet=Y,t||(e.vertexShader=`varying vec3 lampSite;
`+e.vertexShader.replace(`#include <project_vertex>`,`
 lampSite=(modelMatrix*vec4(transformed,1.)).xyz;
 #include <project_vertex>`)),e.fragmentShader=(t?``:`varying vec3 lampSite;
`)+`uniform vec4 riderBeam; uniform float night,quiet; uniform highp sampler3D nightMap;
`+e.fragmentShader.replace(`#include <opaque_fragment>`,`
 if(night>0.){
 vec3 lightPos=${t?`site`:`lampSite`};
 vec3 localGlow=texture(nightMap,(lightPos+vec3(48.,0.,52.))/vec3(96.,16.,86.)).rgb;
 vec2 delta=lightPos.xz-riderBeam.xy;
 float reach=dot(delta,riderBeam.zw)-.53;
 if(reach>0. && reach<8.){
 float crossTrack=dot(delta,vec2(riderBeam.w,-riderBeam.z));
 vec2 cone=vec2(crossTrack,lightPos.y-.97+.205*reach)/(.1+reach*vec2(.31,.238));
 float intensity=(1.-smoothstep(.16,1.,dot(cone,cone)))*(1.-smoothstep(2.,8.,reach));
 localGlow+=vec3(.41,.36,.27)*intensity;
 }
 outgoingLight+=night*localGlow*diffuseColor.rgb*(3.85-quiet*.95)*${t?`(.43+.82*bounce)`:`1.`};
 }
 #include <opaque_fragment>`)}function ln(e){let t=e.onBeforeCompile,n=e.customProgramCacheKey();return e.customProgramCacheKey=()=>n+`-spill`,e.onBeforeCompile=(n,r)=>{t.call(e,n,r),cn(n)},e}function un(e,t,n,r){let i=e.children.find(e=>e.isHemisphereLight),a={value:new b},o={value:new b},s=nn(e,a,o),c=!matchMedia(`(prefers-reduced-motion: reduce)`).matches,l=document.querySelector(`#hour`),u=document.querySelector(`#clock`),d=document.querySelector(`#cycle`),f=e=>new b(e),p=[1516609,0xffab7a,0xdcefff].map(f),m=[2239041,0xe79e78,0xe3e9ee].map(f),h=720,g=-1,_=0;function v(c){h=(Math.round(c)+1440)%1440,l.value=h,u.value=[Math.floor(h/60),h%60].map(e=>String(e).padStart(2,`0`)).join(`:`);let d=h/60,_=Math.min(d-5.7,18.2-d),v=X(_,-.76,.5),y=X(_,-.06,2.7);J.value=1-X(_,-.65,.45),Y.value=1-X(Math.min(d,24-d),1.25,4.85),e.background.copy(p[0]).lerp(p[1],v).lerp(p[2],y),e.fog.color.copy(m[0]).lerp(m[1],v).lerp(m[2],y);let b=d<12,x=(1-y)*v;a.value.copy(e.background).lerp(f(b?0xffe9cb:0xff9158),x*.74),o.value.copy(f(529453)).lerp(f(b?8632035:7433382),v).lerp(f(5279435),y),e.fog.density=.0098+.006*J.value,i.color.setHex(9746687).lerp(f(0xe1eeff),v),i.groundColor.setHex(8550542).lerp(f(0xead0af),v),i.color.lerp(f(b?0xffe3c1:0xffaa6a),x*.87),i.intensity=.19+v*.66+y*.73,t.color.setHex(b?0xffce94:0xff9139).lerp(f(0xffebcc),y),t.intensity=5.1*X(_,-.15,1.55),s.set(d,v);let S=Math.max(U.value,G.value**2);t.intensity*=1-.95*S,i.intensity*=1-.16*S;let C=f(2437963).lerp(f(0x9aaaba),v);e.background.lerp(C,S*.88),a.value.lerp(C,S*.88),o.value.lerp(C,S*.89),e.fog.color.lerp(C,S*.8),e.fog.density+=.015*S;let w=Math.round(d*2)/2;t.intensity>.04&&g!==w&&(g=w,K(g,t.position).multiplyScalar(60),t.updateMatrixWorld(!0),n()),r()}function y(){let e=new URL(location.href);e.searchParams.set(`time`,String(+(h/60).toFixed(4))),history.replaceState(null,``,e)}l.oninput=()=>{d.checked=!1,v(+l.value)},l.addEventListener(`weather`,()=>v(h)),l.onchange=y,d.onchange=y;let x=new URLSearchParams(location.search).get(`time`);return v(x!==null&&Number.isFinite(+x)&&+x>=0&&+x<=24?x*60:720),e=>{c&&s.advance(e),d.checked&&(_+=e*6)>=1&&(v(h+Math.floor(_)),_%=1)}}function dn(e,t,n){let i=new o(new O(1,10,6),new d,64),a=new o(new f,new C({transparent:!0,depthWrite:!1,blending:2,uniforms:{night:J},vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 st;uniform float night;
 void main(){float d=1.-st.y;float x=abs(st.x-.5)/(.055+.49*d);
 float strength=(1.-smoothstep(.08,1.,x))*smoothstep(.02,.3,d)*(1.-smoothstep(.38,1.,d));
 gl_FragColor=vec4(1.,.874,.641,.32*night*strength);}`}),12);for(let t of[a,i])t.frustumCulled=!1,e.add(t);let s=new r,c=new b;function l(e,n,r,o,l,u,d,f){let p=Math.sin(n),m=Math.cos(n);function h(t,a,o,l,u,d,f){let h=t-a*r;s.position.set(e.x+p*o+m*h,a,e.z+m*o-p*h),s.rotation.set(0,n,r,`YXZ`),s.scale.set(l,u,.038),s.updateMatrix(),i.setMatrixAt(i.count,s.matrix),i.setColorAt(i.count++,c.setHex(d).multiplyScalar(f))}let g=[1.058,1.009,.804,1.041,.821,.974][u],_=u===2||u===4?.684:.523;if(d&&t.drive.lights&&q.value.set(e.x,e.z,p,m),(!d||t.drive.lights)&&h(0,g,_,.088,.048,0xfff0c9,4.1*J.value),h(0,.722,-.934,.091,.033,0xff1905,o?4.6:1.2),l&&f%.76<.38&&(h(.146*l,g-.026,_,.037,.033,0xff9307,5),h(.116*l,.705,-.912,.034,.029,0xff9704,5)),d)return;let v=5.2;s.position.set(e.x+p*3.3200000000000003,.025,e.z+m*3.3200000000000003),s.rotation.set(-Math.PI/2,n,0,`YXZ`),s.scale.set(v*.68,v,1),s.updateMatrix(),a.setMatrixAt(a.count++,s.matrix)}return e=>{if(q.value.set(0,0,0,0),i.count=a.count=0,J.value>.025)for(let t of n)t.group.visible&&l(t.p,t.group.rotation.y,t.lean||0,t.braking,t.signal,t.i%6,!1,e);t.mounted&&t.drive.key&&l(t.drive,t.drive.yaw+t.drive.steer*.56,t.drive.lean,t.input.brake,t.drive.signal,[`Vision`,`Wave`,`AirBlade`,`SHMode`,`Exciter`,`Dream`].indexOf(t.current.name),!0,e);for(let e of[i,a])e.visible=e.count>0,e.visible&&(e.instanceMatrix.needsUpdate=!0);i.instanceColor&&(i.instanceColor.needsUpdate=!0)}}function er(t,n,r,a){let o=a===`High`,c={Mobile:8,Laptop:9,Balanced:12,High:16}[a],l=new te,u=new A(1,1,{depthTexture:new re(1,1),generateMipmaps:!0,minFilter:i,samples:o?Math.min(4,t.capabilities.maxSamples):0,type:t.extensions.has(`EXT_color_buffer_float`)?s:w}),d=new N,p=new j(-1,1,1,-1,0,1),m=new C({defines:{STEPS:o?13:a===`Mobile`?6:9,KERNEL:c,EDGE_AA:+(a===`Balanced`||a===`Laptop`)},uniforms:{wet:ct,rain:U,seconds:W,runoff:{value:ut()},world:{value:r.matrixWorld},proj:{value:r.projectionMatrix},skyTint:{value:n.background},source:{value:u.texture},depth:{value:u.depthTexture},size:{value:l},inv:{value:r.projectionMatrixInverse}},vertexShader:`varying vec2 v;
 void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`varying vec2 v;
 uniform sampler2D source,depth;
 uniform vec2 size;
 uniform mat4 inv;
 vec3 point(vec2 q){
 // Symmetric perspective projection. Only four inverse coefficients are nonzero here.
 float w=inv[2].w*(texture2D(depth,q).r*2.-1.)+inv[3].w;
 return vec3((q*2.-1.)*vec2(inv[0].x,inv[1].y),-1.)/w;
 }
 ${dt}
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 void main(){
 vec3 p=point(v);
 vec2 dx=vec2(1./size.x,0.),dy=vec2(0.,1./size.y);
 vec3 a=p-point(v-dx),b=point(v+dx)-p,c=p-point(v-dy),d=point(v+dy)-p;
 vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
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
 if(contrast>.075){
   vec2 offset=.38*slope/(contrast*size);
   vec3 pair=.5*(textureLod(source,v+offset,0.).rgb+textureLod(source,v-offset,0.).rgb);
   col=mix(col,pair,.65*smoothstep(.075,.32,contrast));
 }
 #endif
 float radius=clamp(.38*size.y/(-p.z),6.,100.);
 if(p.z > -149.) for(int i=0;i<KERNEL;i++){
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
 col*=exp(-occ*5.15/float(KERNEL));
 col+=spill*(.044/float(KERNEL));
 if(wet>0.)col=wetRoad(col,p,n);
 vec3 meter=textureLod(source,vec2(.5),log2(max(size.x,size.y))-2.).rgb;
 float light=dot(meter,vec3(.2126,.7152,.0722));
 col*=mix(1.38,1.105,smoothstep(.058,.54,light));
 col=col*(2.2*col+.28)/(col*(2.12*col+.82)+.18);
 col*=1.-.18*dot(v-.5,v-.5);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(jitter-.5)*.012;
 }`});return d.add(new e(new f(2,2),m)),()=>{t.getDrawingBufferSize(l),u.setSize(l.x,l.y),t.setRenderTarget(u),t.render(n,r),t.setRenderTarget(null),t.render(d,p)}}export{Y as a,cn as c,st as d,en as f,ce as g,nt as h,J as i,K as l,ot as m,dn as n,ln as o,at as p,un as r,sn as s,er as t,U as u};