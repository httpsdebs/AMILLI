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
 canvas.addEventListener('webglcontextrestored',()=>{failed=false;canvas.hidden=false;$('.tools').hidden=false;stage.style.background='';schedule()})
 function load(){
 if(loading||failed)return
 loading=true
 import('./studio').then(({studio})=>{if(!canvas.getContext('webgl2',{alpha:true,antialias:false}))return fallback()
 const gl=canvas.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');if(ext&&/swiftshader|llvmpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))&&!localStorage.getItem('amilli.low'))state.low=true;model=studio(canvas);model.variant(showGallery?index:0,showGallery?title:'Nº 1712');schedule()}).catch(e=>{console.warn(e);fallback()})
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
 
const refract=waterLens(lens,import.meta.env.BASE_URL+'images/orvalho.webp')
 const dropImage=document.createElement('div')
 dropImage.className='reflection'
 lens.append(dropImage)
 function render(){
 scheduled=false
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
 if(model&&!failed){$('.portrait img').hidden=true;if(model.draw({angle,tilt,low:state.low}))schedule()}
 return
 }
 const end=$('#retorno').getBoundingClientRect()
 $('#retorno i').style.transform=still?'none':'translateY('+mix(1-end.top/innerHeight)*42+'vh) rotate('+mix(1-end.top/innerHeight)*165+'deg)'
 if(raw>(still?6:7))return
 const intro=1-mix(p*1.6),bloom=mix((p-.74)/1.19),toMacro=mix((p-1.87)/.34),drop=mix((p-2.18)/.62),fall=mix((p-2.73)/.46),show=mix((p-2.97)/.46)
 hero.style.transform='scale('+(1+.14*mix(p))+')'
 visible(hero,1-mix((p-.49)/.44));visible($('#intro'),intro);visible(rail,intro)
 visible($('#bloom'),mix((p-.5)/.39)*(1-toMacro))
 visible(dew,toMacro*(1-show))
 lens.style.left=(32+21*drop+(small?-3:9)*fall)+'%';lens.style.top=(36+20*drop+(small?16:13)*fall)+'%'
 lens.style.transform='translate(-50%,-50%) scale('+(1+1.4*fall)+','+(1+1.1*fall+.45*Math.sin(fall*Math.PI))+')'
if(toMacro>0&&show<1)refract(parseFloat(lens.style.left),parseFloat(lens.style.top),frame.clientWidth,h)
 dropImage.style.opacity=mix((fall-.12)/.77)
 dropImage.style.transform='scale('+(1+.75*fall)+')'
 let flower=p<2.23
 const opacity=flower?mix((p-.55)/.42)*(1-toMacro):mix((p-2.86)/.16)
 visible(stage,opacity)
 stage.style.clipPath=flower||show>=1?'none':'circle('+(4+show*110)+'vmax at '+(small?'50% 100%':'34% 67%')+')'
 stage.style.pointerEvents=p>3.3?'auto':'none'
 stage.style.width=flower?'100%':'';stage.style.left=flower?'0':'';stage.style.height=flower?'100%':'';stage.style.top=flower?'0':''
 if(failed)stage.style.backgroundImage='url('+image(flower?'retorno':'1712')+')'
 const split=mix((p-3.95)/.42)*(1-mix((p-5)/.38)),macro=mix((p-5.25)/.46)
 visible($('#reveal'),show*(1-mix((p-3.87)/.32)));visible($('#notes'),mix((p-4.19)/.22)*(1-mix((p-5.02)/.3)));visible($('#gesture'),mix((p-5.35)/.29))
 const next=p<4.69?0:p<4.91?1:2
 if(mode!==next||layer<0){mode=next;note(mode)}
 $('#fog').style.opacity=still?0:Math.sin(Math.PI*clamp((p-5.92)/.86))*.85
 if(model&&!failed&&opacity>0){
 const dt=performance.now()-lastFrame;lastFrame=performance.now();open=still?target:open+(target-open)*(1-Math.exp(-dt/115))
 const active=model.draw({bloom:flower?bloom:-1,angle:flower?0:angle*(1-macro)+(1-show)*.83-macro*1.08,tilt:tilt*(1-macro),lighting:+$('#light').value,zoom:flower?1+.8*toMacro:((+$('#zoom').value)*(1-split)+split)*(1-macro)+macro*2.15,open:open*(1-split)+macro*1.3,split,macro,low:state.low})
 if(active||Math.abs(open-target)>.01)schedule()
 }
 }
 canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(drag==null)return;let dx=e.clientX-drag;angle+=dx*.012;tilt=Math.max(-.19,Math.min(.19,dx*.012));drag=e.clientX;schedule()}
 canvas.onlostpointercapture=()=>{drag=null;tilt=0;schedule()}
 $('#cap').onclick=e=>{lastFrame=performance.now();target=1-target;e.target.textContent=target?'Recolocar tampa':'Retirar tampa';schedule()}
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
 if(!el&&showGallery){stage.append(canvas);model?.variant(0,'Nº 1712');showGallery=false}
 if(el){angle=0;tilt=0}
 schedule()
 }}
}
