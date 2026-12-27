import {lens as embedded} from 'virtual:amilli'
// Frasco Nº 1712 pré-renderizado em camadas (corpo, válvula, tampa) no mesmo enquadramento.
const NOZZLE={x:.5,y:.201}
export function bottle(parent){
 const base=import.meta.env.BASE_URL+'images/frasco-'
 const part=name=>embedded['frasco-'+name]||base+name+'.webp'
 const el=document.createElement('div');el.id='bottle';el.hidden=true
 el.setAttribute('role','img');el.setAttribute('aria-label','Frasco Nº 1712: vidro transparente, líquido dourado, rótulo marfim e tampa dourada')
 el.innerHTML='<div class="pack"><img class="body" src="'+part('body')+'" alt=""><img class="pump" src="'+part('pump')+'" alt=""><img class="cap" src="'+part('cap')+'" alt=""><canvas width="700" height="1100"></canvas></div>'
 parent.append(el)
 const pack=el.firstChild,pump=el.querySelector('.pump'),cap=el.querySelector('.cap'),ctx=el.querySelector('canvas').getContext('2d')
 let shown=0,target=0,split=0,press=0,raf=0
 function layout(){
  // open: 0 tampa no lugar, 1 tampa retirada
  const away=shown*(1-split)
  cap.style.transform='translate('+away*4+'%,'+(-away*20-split*17)+'%) rotate('+away*7+'deg)'
  cap.style.opacity=1-Math.max(0,away-.5)/.45
  pump.style.visibility=shown>.01||split>.01?'visible':'hidden'
  pump.style.transform='translateY('+(-split*7+press)+'%)'
 }
 function tween(){
  shown+=(target-shown)*.16
  if(Math.abs(target-shown)<.004)shown=target
  layout()
  if(shown!==target)requestAnimationFrame(tween)
 }
 function spray(){
  cancelAnimationFrame(raf)
  const x=NOZZLE.x*700,y=NOZZLE.y*1100
  const drops=Array.from({length:650},()=>{
   const a=-.16+(Math.random()-.5)*.62,v=170+Math.random()*420
   return {vx:Math.cos(a)*v,vy:Math.sin(a)*v,born:Math.random()*.28,size:1+Math.random()**3*5}
  })
  const start=performance.now()
  ;(function frame(now){
   const t=(now-start)/1000
   ctx.clearRect(0,0,700,1100)
   press=t<.34?1.1:0;layout()
   for(const d of drops){
    const k=t-d.born
    if(k<=0||k>1.25)continue
    const s=(1-Math.exp(-3.2*k))/3.2*2.1
    ctx.globalAlpha=Math.max(0,1-k/1.25)*(d.size>3?.16:.62)
    ctx.fillStyle='#fff4d6'
    ctx.beginPath();ctx.arc(x+d.vx*s,y+d.vy*s+38*k*k,d.size*(1+k*2.2),0,7);ctx.fill()
   }
   if(t<1.6)raf=requestAnimationFrame(frame);else ctx.clearRect(0,0,700,1100)
  })(start)
 }
 layout()
 return {el,spray,
  update({open,split:s,zoom,still}){
   split=s;pack.style.transform='scale('+zoom*(1-.14*s)+')'
   if(open!==target){target=open;if(still){shown=open}else requestAnimationFrame(tween)}
   layout()
  }}
}
