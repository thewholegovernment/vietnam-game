const cacheName='hem47-1798512336674'
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(["index.html","assets/inspection-8fHFiKec.js","assets/main-C_HGK-fX.js","assets/residents-CKN9rOjF.js","assets/BufferGeometryUtils-CebyxtvN.js","assets/GLTFLoader-CC5wHSAG.js","assets/actor-Bnpchw4P.js","assets/light-Cd-mbVhV.js","assets/local-model-CfDf6CxJ.js","assets/modulepreload-polyfill-BonPLR5H.js","assets/motion-B6mFJA_B.js","assets/patina-BYQNaONX.js","assets/rain-BfaAO85J.js","assets/0-CYTzp0am.bin","assets/1-BQVBNW1L.bin","assets/2-D3g2L6bz.bin","assets/3-C19i8yuc.bin","assets/4-CAOeeE7b.bin","assets/5-C-IPLGR5.bin","assets/bike-worker-BZ1Uh_hM.js","assets/cover-CH62vUSt.jpg","assets/far0-BP5KN4Fw.bin","assets/far1-Dx_26GXL.bin","assets/far2-D8ga3XIt.bin","assets/far3-L_cV58pN.bin","assets/far4-BX_ENmjO.bin","assets/far5-x6wEwqEH.bin","assets/main-C15ZGrEE.css","assets/rider-worker-DCMNSkWL.js","assets/street-kK70xON1.mp3","assets/street0-Ce1rYuRb.bin","assets/street1-B5QrM-WL.bin","assets/street2-CnD5z5pE.bin","assets/street3-DPYk1BSh.bin","assets/street4-CHCgHLrg.bin","assets/street5-CkjTMJl0.bin","manifest.webmanifest","icon-192.png","icon-512.png"]))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('hem47-')&&k!==cacheName).map(k=>caches.delete(k))))))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith((async()=>{
 const cache=await caches.open(cacheName)
 if(e.request.mode==='navigate'){
 try{return await fetch(e.request)}catch{return (await cache.match('./index.html'))||Response.error()}
 }
 return (await cache.match(e.request))||fetch(e.request)
 })())
})
