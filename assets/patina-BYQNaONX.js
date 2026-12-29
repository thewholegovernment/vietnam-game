import{On as e,m as t}from"./BufferGeometryUtils-CebyxtvN.js";import{A as n,u as r}from"./rain-BfaAO85J.js";var i;function a(){let n=document.createElement(`canvas`);n.width=n.height=512;let r=n.getContext(`2d`),i=1947,a=()=>(i=Math.imul(1664525,i)+0x3c6ef35f>>>0)/4294967296;r.fillStyle=`#000`,r.fillRect(0,0,512,512),r.globalCompositeOperation=`lighter`;for(let e=0;e<86;e++){r.save(),r.translate(a()*512,a()*512),r.rotate((a()-.5)*1.72);for(let e=0;e<6;e++){let e=a()*42-21,t=a()*18-9;r.strokeStyle=`rgba(0,255,0,`+(.2+a()*.7)+`)`,r.beginPath(),r.moveTo(e,t),r.lineWidth=.45+a()*1.6,r.quadraticCurveTo(e+8,t+a()*2,e+8+a()*32,t+a()*4-2),r.stroke()}for(let e=0;e<48;e++)r.fillStyle=`rgba(0,0,255,`+a()+`)`,r.fillRect((a()-.5)*46,(a()-.5)*19,a()*6,a()*3);r.restore()}let o=r.getImageData(0,0,512,512),s=o.data;for(let e=4;e<=512;e*=2){let t=Float32Array.from({length:e*e},a);for(let n=0;n<512;n++){let r=n*e/512,i=Math.floor(r),a=r-i;for(let r=0;r<512;r++){let o=r*e/512,c=Math.floor(o),l=o-c,u=(c+1)%e,d=i*e,f=(i+1)%e*e;s[4*(n*512+r)]+=32*((t[d+c]*(1-l)+t[d+u]*l)*(1-a)+(t[f+c]*(1-l)+t[f+u]*l)*a)}}}r.putImageData(o,0,0);let c=new t(n);return c.wrapS=c.wrapT=e,c}function o(){let e=n(!1),t=e.onBeforeCompile;return e.customProgramCacheKey=()=>`road-wear-1`,e.onBeforeCompile=e=>{t(e),e.uniforms.abrasionTile={value:i??=a()},e.vertexShader=`attribute vec3 wearSite; varying vec3 bikeSite;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
bikeSite=wearSite;`),e.fragmentShader=`uniform sampler2D abrasionTile; varying vec3 bikeSite;
`+e.fragmentShader.replace(`#include <lights_physical_fragment>`,`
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
   #include <lights_physical_fragment>`),r(e,`(vec4(-vViewPosition,1.)*viewMatrix).xyz + cameraPosition`,.59,.06)},e}export{o as t};