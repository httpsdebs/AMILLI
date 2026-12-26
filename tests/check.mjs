import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[],results=[]
const dir='docs/'+(process.argv[2]||'capturas')
fs.mkdirSync(dir,{recursive:true})
try{
for(const [width,height] of [[320,640],[360,800],[1024,768],[1440,900],[430,932],[768,1024],[1920,1080],[1366,768],[390,844]]){
const p=await browser.newPage({viewport:{width,height},hasTouch:width<900})
p.setDefaultTimeout(60000)
p.on('pageerror',e=>errors.push(e.message))
p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
await p.addInitScript(()=>{window.metrics={cls:0};for(const type of ['largest-contentful-paint','layout-shift'])new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(type==='layout-shift'){if(!e.hadRecentInput)metrics.cls+=e.value}else metrics.lcp=e.startTime})).observe({type,buffered:true})})
await p.addInitScript(()=>localStorage.setItem('amilli.low','true'));await p.route('http://localhost:5173/**',r=>{const path=new URL(r.request().url()).pathname;return r.fulfill({path:'dist'+(path==='/'?'/index.html':path)})});await p.goto('http://localhost:5173')
await p.waitForSelector('#loader',{state:'hidden'})
const snap=async(name,delay=240)=>{
await p.waitForTimeout(delay)
await p.screenshot({path:dir+'/'+width+'-'+name+'.jpg',quality:84})
if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))errors.push([width,name,'overflow'])
}
await snap('00')
results.push([width,await p.evaluate(()=>metrics)])
const go=async x=>p.evaluate(x=>typeof x==='number'?scrollTo(0,x*innerHeight):document.querySelector('#'+x).scrollIntoView(),x)
for(const [i,x] of [1.38,1.86,2.5,3.15,3.6,4.6,5.8,3.6,0].entries()){
await go(x);if(i===0)await p.waitForLoadState('networkidle')
await snap('0'+(i+1),i===0?950:340)
if(i===4&&width===320){await p.click('#cap');await p.click('#rotate');await snap('tampa');await p.click('#cap')}
if(i===6&&width===320){await p.click('#spray');await snap('spray',220)}
}
for(const id of ['1712','velours','brume','bois','soleil']){
await p.evaluate(id=>location.hash=id,id);await snap(id,620)}
await p.click('#fav');await p.click('#add');await p.click('[aria-label=Aumentar]');await snap('sacola')
await p.reload();await p.click('#bag');assert.match(await p.innerText('#panel'),/2/);await p.click('[data-n="0"]');await p.keyboard.press('Escape')
await p.click('#likes');assert.match(await p.innerText('#panel'),/Soleil/i);await p.keyboard.press('Escape')
await go('herbario');await snap('herbario');await p.click('#filters button:last-child');await p.click('.plate button')
await go('teste');await snap('teste');for(let i=0;i<7;i++)await p.click('.choices button:nth-child(2)')
assert.equal(await p.innerText('#teste h2'),'Velours');await snap('resultado')
await go('atelie');await snap('atelie');await go('retorno');await snap('retorno');await go(99);await snap('footer')
await p.close()
console.log(width,errors)
fs.writeFileSync(dir+'/report.json',JSON.stringify({results,errors}))
}
assert.deepEqual(errors,[])
}finally{await browser.close()}
