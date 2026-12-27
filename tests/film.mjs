import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const dir='docs/'+(process.argv[2]||'filme'),errors=[],rows=[]
fs.mkdirSync(dir,{recursive:true})
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
for(const [width,height] of [[1366,768],[390,844]]){
const p=await b.newPage({viewport:{width,height},hasTouch:width<500})
p.on('pageerror',e=>errors.push(String(e)))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
await p.route('http://localhost:5173/**',r=>r.fulfill({path:'dist'+(new URL(r.request().url()).pathname.replace(/^\/$/,'/index.html'))}))
await p.goto('http://localhost:5173')
await p.waitForSelector('#loader',{state:'hidden'})
const steps=[0,.65,1.12,1.52,1.88,2.11,2.45,2.86,3.07,3.2,3.36,3.6,4.5,5.8,3.6,1.52,0]
for(const [i,t] of steps.entries()){
 await p.evaluate(t=>scrollTo(0,t*innerHeight),t)
 await p.waitForTimeout(i===1?1400:300)
 const file=width+'-'+(i===0?'0':i===16?'retorno':String(i).padStart(2,'0'))+'.png'
 await p.screenshot({path:dir+'/'+file})
 const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
 if(overflow>1)errors.push({width,t,overflow})
 rows.push({file,t,overflow,media:[0,0,width,height],title:[0,0,width,height],controls:[]})
}
await p.close()
console.log(width,errors.length)
fs.writeFileSync(dir+'/quadros.json',JSON.stringify(rows))
}
assert.deepEqual(errors,[])
}finally{await b.close()}
