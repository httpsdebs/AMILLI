import {focus} from './optics'
import {waterLens} from './lens'
const $=s=>document.querySelector(s),clamp=x=>Math.min(1,Math.max(0,x)),mix=x=>clamp(x)**2*(3-2*clamp(x))
export function story(state,image,layers){
 const frame=$('.frame'),stage=$('#stage'),canvas=$('#model'),hero=$('#hero'),rail=$('.rail'),dew=$('#dew'),lens=$('#dew div')
 let lastFrame=0,model,loading,failed=false,scheduled=false,angle=0,tilt=0,open=0,target=0,layer=-1,mode=0,host=null,index=0,title='',drag,showGallery=false
 function schedule(){if(!scheduled&&!document.hidden){requestAnimationFrame(render);scheduled=true}}
 function fallback(){
 failed=true;canvas.hidden=true;$('#view')?.setAttribute('hidden','');$('.tools').hidden=true
 stage.style.background='url('+image('1712')+') center/contain no-repeat';$('.portrait img').hidden=false;schedule()
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()})
 canvas.addEventListener('webglcontextrestored',()=>{failed=false;canvas.hidden=false;$('.tools').hidden=false;$('#view').hidden=false;stage.style.background='';schedule()})
 function load(){
 if(loading||failed)return
 if(!canvas.getContext('webgl2',{alpha:true,antialias:false}))return fallback()
 loading=true
 import('./studio').then(({studio})=>{if(!canvas.getContext('webgl2',{alpha:true,antialias:false}))return fallback()
 const gl=canvas.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');if(ext&&/swiftshader|llvmpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))&&state.profile==='auto')state.software();model=studio(canvas);model.variant(showGallery?index:0,showGallery?title:'Nº 1712');schedule()}).catch(e=>{console.warn(e);fallback()})
 }
 function visible(el,a){el.style.opacity=clamp(a);el.style.visibility=a<=0?'hidden':'visible';el.inert=a<.45}
 function note(n){
 layer=n;$('#notes em').textContent=['saída','coração','fundo'][n]
 $('#notes div').innerHTML=layers[n].map(([name])=>'<button>'+name+'</button>').join('')
 const buttons=$('#notes div').querySelectorAll('button')
 buttons.forEach((b,j)=>b.onclick=()=>{buttons.forEach(a=>a.setAttribute('aria-pressed',a===b));$('#notes p').textContent=layers[n][j][1]})
 buttons[0].click()
 }
 $('#nextNote').onclick=()=>note((layer+1)%3)
 
const refract=waterLens(lens,import.meta.env.BASE_URL+'images/orvalho.webp',image('1712'),schedule)

 function render(){
 scheduled=false
 state.sample(performance.now())
 const h=frame.clientHeight,raw=scrollY/h,still=state.reduced,small=matchMedia('(max-aspect-ratio:1/1)').matches
 const p=still?[0,1.85,2.4,3.56,4.66,5.8][Math.min(5,Math.floor(raw*.866+.35))]:raw
 const rect=$('#colecao').getBoundingClientRect(),gallery=host&&rect.top<innerHeight*.7&&rect.bottom>0
 $('header').style.background=raw>.25?'linear-gradient(#09140ff2, #09140f88 65%, transparent)':''
 if((raw>.03&&raw<7)||host)load()
 if(!!gallery!==showGallery){
 showGallery=!!gallery;model?.variant(gallery?index:0,gallery?title:'Nº 1712')
 ;(gallery?host:stage).append(canvas)
 }
 if(gallery){
 if(model&&!failed){$('.portrait img').hidden=true;if(model.draw({angle,tilt,low:state.low,still,density:state.density}))schedule()}
 return
 }
 const end=$('#retorno').getBoundingClientRect()
 $('#retorno i').style.transform=still?'none':'translateY('+mix(1-end.top/innerHeight)*42+'vh) rotate('+mix(1-end.top/innerHeight)*165+'deg)'
 if(raw>(still?6:7))return
 const intro=1-mix((p-.1)*1.55),bloom=mix((p-.8)/1.08),toMacro=mix((p-1.87)/.34)
 const {fall,iris,x,y,slide}=focus(p),show=mix((p-3.23)/.29)
 const cx=small?x-17*fall:x,cy=small?y-11*slide:y
 const settle=small?mix((p-3.04)/.32):1
 const rectStage=small?[0,.06+.265*(1-settle),1,.43]:[.42,0,.58,1]
 hero.style.transform='scale('+(1+.22*mix(p))+')'
 hero.style.filter=p<1?'blur('+(mix((p-.38)/.52)*6)+'px)':'none'
 visible(hero,1-mix((p-.49)/.44));visible($('#intro'),intro);visible(rail,intro)
 visible($('#bloom'),mix((p-.5)/.39)*(1-toMacro))
 visible(dew,toMacro*(1-mix((p-3.14)/.25)))
 lens.style.left=cx+'%';lens.style.top=cy+'%'
 lens.style.transform='translate(-50%,-50%) scale('+(1+1.45*fall)+','+(1+1.45*fall+.52*Math.sin(fall*Math.PI))+')'
 if(toMacro>0&&iris<1)refract(cx,cy,frame.clientWidth,h,fall)
 let flower=p<2.23
 const opacity=flower?mix((p-.64)/.27):mix((p-3.01)/.11)
 visible(stage,opacity)
 if(flower&&toMacro>0)stage.style.clipPath='ellipse('+(1-toMacro)*108+'% '+(1-toMacro)*91+'% at 37% 45%)'
 const [sx,sy,sw,sh]=rectStage
 if(!flower||!toMacro)stage.style.clipPath=flower||iris>=1?'none':`circle(${11+iris*136}vmin at ${(cx-100*sx)/sw}% ${(cy-100*sy)/sh}%)`
 stage.style.pointerEvents=p>3.3?'auto':'none'
 stage.style.width=flower?'100%':'';stage.style.left=flower?'0':'';stage.style.height=flower?'100%':'';stage.style.top=flower?'0':small?sy*100+'%':'';stage.classList.toggle('flower',flower)
 if(failed)stage.style.backgroundImage='url('+image(flower?'retorno':'1712')+')'
 const split=mix((p-3.95)/.42)*(1-mix((p-5)/.38)),macro=mix((p-5.25)/.46)
 visible($('#reveal'),show*(1-mix((p-3.87)/.32)));visible($('#notes'),mix((p-4.19)/.22)*(1-mix((p-5.02)/.3)));visible($('#gesture'),mix((p-5.35)/.29))
 const next=p<4.69?0:p<4.91?1:2
 if(mode!==next||layer<0){mode=next;note(mode)}
 $('#fog').style.opacity=still?0:Math.sin(Math.PI*clamp((p-5.92)/.86))*.85
 if(model&&!failed&&opacity>0&&(!flower||toMacro<1)){
 const dt=performance.now()-lastFrame;lastFrame=performance.now();open=still?target:open+(target-open)*(1-Math.exp(-dt/115))
 const active=model.draw({bloom:flower?bloom:-1,angle:flower?0:angle*(1-macro)+(1-show)*.09-macro*1.08,tilt:tilt*(1-macro),lighting:+$('#light').value,zoom:flower?1+.32*toMacro+.56*(1-bloom):(((1+.19*(1-iris)) * +$('#zoom').value)*(1-split)+split)*(1-macro)+macro*2.15,open:open*(1-split)*(1-macro)+macro*1.3,split,macro,low:state.low,still,density:state.density})
 if(active||Math.abs(open-target)>.01)schedule()
 }
 }
 canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(drag==null)return;let dx=e.clientX-drag;angle+=dx*.012;tilt=Math.max(-.19,Math.min(.19,dx*.012));drag=e.clientX;schedule()}
 canvas.onlostpointercapture=()=>{drag=null;tilt=0;schedule()}
 $('#cap').onclick=e=>{lastFrame=performance.now();target=1-target;e.target.textContent=target?'Recolocar tampa':'Retirar tampa';schedule()}
 $('#resetView').onclick=()=>{
  angle=tilt=target=0;$('#zoom').value=1;$('#light').value=0
  $('#cap').textContent='Retirar tampa';schedule()
 }
 $('#light').oninput=$('#zoom').oninput=schedule
 $('#rotate').onclick=()=>{angle+=Math.PI/4;schedule()}
 $('#spray').onclick=()=>{
 if(!state.reduced){
 if(model&&!failed)model.spray()
 $('#fog').animate([{opacity:0},{opacity:.66,offset:.34},{opacity:0}],{duration:1650});schedule()
 }
 $('output').textContent='Uma névoa de lírio e bergamota.'
 }
 canvas.onclick=()=>{if($('#gesture').style.opacity>.9&&!showGallery)$('#spray').click()}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);document.addEventListener('visibilitychange',()=>{scheduled=false;schedule()})
 addEventListener('pagehide',e=>{if(!e.persisted)model?.dispose()})
 function refresh(){document.body.classList.toggle('reduced',state.reduced);schedule()}
 refresh()
 return {refresh,gallery(el,i,name){
 host=el;index=i;title=name
 if(failed)$('#view').hidden=true
 if(showGallery&&el){host.append(canvas);model?.variant(i,name)}
 if(!el)$('.portrait img').hidden=false
 if(!el&&showGallery){stage.append(canvas);model?.variant(0,'Nº 1712');showGallery=false}
 if(el){angle=0;tilt=0}
 schedule()
 }}
}
