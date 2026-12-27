// CPU proof of framing using the production meshes. No approximation of WebGL materials.
import { build } from 'esbuild'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import fs from 'node:fs'
const bundle = await build({
  plugins: [
    {
      name: 'mock',
      setup(b) {
        b.onResolve({ filter: /^virtual:/ }, () => ({
          path: 'fabric',
          namespace: 'mock',
        }))
        b.onLoad({ filter: /fabric/, namespace: 'mock' }, () => ({
          contents: 'export const fabrics={}',
        }))
      },
    },
  ],
  entryPoints: ['src/studio.js'],
  bundle: true,
  format: 'esm',
  write: false,
  loader: { '.svg': 'text' },
})
const { studio } = await import(
  'data:text/javascript;base64,' +
    Buffer.from(bundle.outputFiles[0].contents).toString('base64')
)
const noop = () => {}
const context = new Proxy(
  { createLinearGradient: () => ({ addColorStop: noop }) },
  { get: (o, k) => o[k] ?? noop },
)
globalThis.document = { createElement: () => ({ getContext: () => context }) }
globalThis.Image = class {}
globalThis.innerWidth = 390
globalThis.innerHeight = 844
globalThis.devicePixelRatio = 1
let time = 0
globalThis.performance = { now: () => time }
import {names} from '../src/data.js'
let phase,id,closedTip
const fixed=new Map()
const cameraCanvas={clientWidth:510,clientHeight:470}
function render(scene,camera){
 scene.updateMatrixWorld()
 camera.updateMatrixWorld()
 const model=scene.getObjectByName(id===0?'Heritage':names[id])
 assert(model.visible)
 const valve=scene.getObjectByName('Válvula')
 const cap=scene.getObjectByName(id===0?'Tampa 1712':'Tampa '+names[id])
 const box=scene.getObjectByName('Berço '+names[id])
 assert(box)
 assert.equal(box.parent.visible,phase==='case'||phase==='closed'||phase==='pull'||phase==='restore')
 const origin=valve.getWorldPosition(valve.position.clone())
 if(phase==='case'){
  fixed.set(id,origin.z)
  const label=model.getObjectByName(id===0?'Marfim':'Rótulo')
  assert(label.material.map)
  model.traverse(m=>{
   if(!m.isMesh)return
   m.geometry.computeBoundingBox()
   const {min,max}=m.geometry.boundingBox
   assert(Number.isFinite(min.length()+max.length()))
  })
 }
 if(phase==='body'){
  assert(origin.z>fixed.get(id)+2.5)
  closedTip=cap.position.y
 }
 if(phase==='open')assert(cap.position.y>closedTip+.7)
 if(phase==='spray'){
  let plume=false
  scene.traverseVisible(o=>{if(o.isPoints&&o.geometry.attributes.age){
   const p=o.geometry.attributes.position
   for(let j=0;j<100;j++)if(o.geometry.attributes.age.getX(j)>0&&Number.isFinite(p.getZ(j)))plume=true
  }})
  assert(plume)
 }
}
const app=studio(cameraCanvas,noop,{render,setSize:noop,setPixelRatio:noop,dispose:noop})
for(id=0;id<5;id++){
 app.variant(id,names[id])
 for(const [step,unbox,open,angle] of [['closed',0],['case',1],['pull',1.42],['body',2],['open',2,1],['spray',2,1,.52],['label',3],['spin',-1,0,1.57],['restore',0]]){
   phase=step
   if(step==='spray')app.spray()
   time+=135
   app.draw({unbox,open,angle})
 }
 console.log(names[id],'· berço, retirada, tampa, borrifada, rótulo, giro e retorno OK')
 time+=2000
}
app.dispose()
