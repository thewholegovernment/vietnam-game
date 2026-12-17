import {mkdirSync} from 'node:fs'
mkdirSync('captures',{recursive:true})
import {chromium} from 'playwright-core'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
const p=await b.newPage({viewport:{width:1000,height:670}})
p.on('pageerror',console.log)
p.on('console',m=>console.log(m.text().slice(-800)))
await p.goto('http://localhost:5173')
await p.waitForTimeout(1400)
await p.screenshot({path:'captures/view.jpg'})
import {writeFileSync} from "node:fs"
for(let [name,x,z,y,pitch] of [['side',0,0,-1.57,.05],['lane',-.35,6.8,-.12,.13],['north',.15,-7,3.09,.12]]){
 const data=await p.evaluate(async([x,z,y,pitch])=>{
 const {camera,renderer,scene}=await import('/main.js')
 camera.position.set(x,1.59,z);camera.rotation.set(pitch,y,0)
 renderer.render(scene,camera)
 console.log(renderer.info.render.triangles)
 return renderer.domElement.toDataURL('image/jpeg',.92)
 },[x,z,y,pitch])
 writeFileSync('captures/'+name+'.jpg',Buffer.from(data.split(',')[1],'base64'))
}
await b.close()
