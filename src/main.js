import {lens as embedded} from 'virtual:amilli'
import {quality} from './quality'
import {discovery,accord} from './discovery'
import {names,ids,colors,notes,lines,layers,plants,quiz} from './data'
import {story} from './story'
const $=s=>document.querySelector(s), dialog=$('dialog'),panel=$('#panel')
const image=(id,ml=100)=>{
 const sized=(ml===30||ml===50)&&(ids.includes(id)||id.startsWith('case-'))
 const key=(id==='1712'?'retrato':id)+(sized?'-'+ml:innerWidth<=700&&!/^(closed|case)-/.test(id)?'-m':'')
 return embedded[key]||import.meta.env.BASE_URL+'images/'+key+'.webp'
}
const read=(k,v)=>{try{return JSON.parse(localStorage.getItem('amilli.'+k))??v}catch{return v}}
const save=(k,v)=>{try{localStorage.setItem('amilli.'+k,JSON.stringify(v));return true}catch{return false}}
const state=quality(read('quality',read('low',false)?'low':'auto'),read('motion',matchMedia('(prefers-reduced-motion: reduce)').matches))
const chapters=['Início','Desabrochar','Orvalho','Nº 1712','Anatomia','O gesto','Coleção','Herbário','Encontre sua fragrância','Seu acorde','Ateliê','O retorno']
const anchors=['inicio','desabrochar','orvalho','revelacao','anatomia','gesto','colecao','herbario','teste','acorde','atelie','retorno']
const nav=chapters.map((c,i)=>'<a href="#'+anchors[i]+'">'+c+'</a>').join('')
$('footer nav').innerHTML=nav
const hide=()=>$('#loader').hidden=true
$('#loader button').onclick=hide
Promise.allSettled([$('#hero').decode(),document.fonts.ready]).then(hide)
const film=story(state,layers)
const sizes=[30,50,100],oldBag=read('bag',[]),saved=read('volumes',null)
const bag=ids.flatMap((_,i)=>sizes.map((size,j)=>{
 const n=saved?.[3*i+j]??(size===50?oldBag?.[i]:0)
 return Number.isInteger(n)&&n>0&&n<=999?n:0
}))
const storedLikes=read('likes',[])
let likes=Array.isArray(storedLikes)?ids.map((_,i)=>i).filter(i=>storedLikes.includes(i)):[],current=0,view=false
let volume=1,compare=[]
const families=['Floral verde','Floral ambarado','Floral fresco','Amadeirado resinoso','Cítrico solar']
const chords=[['Bergamota, pera, folhas','Lírio, jasmim, magnólia','Almíscar, sândalo, âmbar'],['Ameixa e pimenta rosa','Rosa escura','Patchouli e âmbar'],['Chá branco e bergamota','Jasmim e lótus','Almíscar'],['Cedro','Sândalo e vetiver','Baunilha e resinas'],['Mandarina','Flor de laranjeira e neroli','Mel e âmbar']]
function comparisons(){
 show('<h2>Contrapontos</h2><p>Escolha até três fragrâncias.</p>'+names.map((n,i)=>'<button data-compare="'+i+'" aria-pressed="'+compare.includes(i)+'" '+(compare.length>=3&&!compare.includes(i)?'disabled':'')+'>'+n+'</button>').join('')+compare.map(i=>'<div class="pair"><img src="'+image(ids[i],sizes[volume])+'" alt=""><a href="#'+ids[i]+'">'+names[i]+' →</a><p>'+families[i]+' · intensidade '+[4,9,2,8,6][i]+'/10</p>'+chords[i].map((text,k)=>'<p><em>'+['Saída','Coração','Fundo'][k]+'</em> · '+text+'</p>').join('')+'</div>').join(''))
 panel.querySelectorAll('[data-compare]').forEach(b=>b.onclick=()=>{
  const i=+b.dataset.compare
  compare=compare.includes(i)?compare.filter(x=>x!==i):[...compare,i]
  comparisons()
  panel.querySelector('[data-compare="'+i+'"]').focus()
 })
}
function show(html){panel.innerHTML=html;if(!dialog.open)dialog.showModal()}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.clientX>dialog.offsetWidth)dialog.close()}
$('#menu').onclick=()=>{
show('<nav>'+nav+'</nav><button id="motion"></button><button id="quality"></button>')
function update(){
 $('#motion').textContent=state.reduced?'Ativar animações':'Reduzir movimento'
 $('#quality').textContent='Qualidade • '+state.name
}
update()
$('#motion').onclick=()=>{state.reduced=!state.reduced;save('motion',state.reduced);film.refresh();update()}
$('#quality').onclick=()=>{state.next();save('quality',state.profile);film.refresh();update()}
}
function count(){$('#bag span').textContent=bag.reduce((a,b)=>a+b,0)||'';$('#likes svg').style.fill=likes.length?'var(--gold)':'none'}
count()
function list(fav){
 let rows=''
 bag.forEach((qty,key)=>{
  const i=Math.floor(key/3),j=key%3
  if(fav?j!==1||!likes.includes(i):!qty)return
  rows+=`<div class="pair"><img alt="" src="${image(ids[i],fav?sizes[volume]:sizes[j])}"><a href="#${ids[i]}">${names[i]}</a><br>
   ${fav?'':`<small>${sizes[j]} ml</small> <button aria-label="Diminuir" data-n="-1" data-i="${key}">−</button>${qty} <button aria-label="Aumentar" data-n="1" data-i="${key}">+</button>`}
   <button data-n="0" data-i="${fav?i:key}">Remover</button></div>`
 })
 show('<h2>'+(fav?'Favoritos':'Sacola')+'</h2>'+(fav?'':'<p>Experiência demonstrativa, sem cobranças ou pedidos reais.</p>')+(rows||'<p>Nenhuma fragrância por aqui.</p>')+(!fav&&rows?'<button id="empty">Esvaziar sacola</button>':'')+'<a class="link" href="#colecao">Explorar coleção →</a>')
 if($('#empty'))$('#empty').onclick=()=>{bag.fill(0);save('volumes',bag);count();list(false)}
 panel.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,n=+b.dataset.n
 if(fav){likes=likes.filter(x=>x!==i);save('likes',likes);updateFav()}else{bag[i]=n?Math.min(999,bag[i]+n):0;save('volumes',bag)}
 count();list(fav);(panel.querySelector('[data-i="'+i+'"][data-n="'+n+'"]')||$('#close')).focus()})
}
$('#likes').onclick=()=>list(true);$('#bag').onclick=()=>list(false)
const portrait=$('.portrait'),collection=$('#colecao')
function updateFav(){$('#fav').textContent=likes.includes(current)?'Retirar dos favoritos':'Favoritar'}
const move=d=>location.hash=ids[(current+d+5)%5]
function product(i){
 const prev=current,focus=document.activeElement?.getAttribute('aria-label');current=i
 document.title=names[i]+' · AMILLI — Parfums Botaniques'
 collection.style.setProperty('--tone',colors[i])
 collection.classList.add('heritage')
 collection.style.backgroundColor=i?colors[i]:''
 portrait.classList.remove('stills')
 portrait.removeAttribute('data-pose')
 portrait.innerHTML='<img alt="Frasco de '+names[i]+'" loading="lazy" src="'+image(ids[i],sizes[volume])+'"><button id="view">Explorar 3D</button>'
 portrait.insertAdjacentHTML('beforeend','<button id="gift">Abrir estojo</button><div id="wrap" hidden><button id="spin">Girar</button><button id="lift" hidden>Retirar tampa</button><button id="puff" hidden>Borrifar</button><button id="advance">Abrir tampa</button><button id="rewind">Restaurar</button><button id="exitGift">Sair</button></div>')
 let step=0,uncapped=false
 function display(){
  const flat=film.flat()
  const inBox=!$('#wrap').hidden
  const shot=portrait.querySelector('img')
  portrait.classList.toggle('stills',flat&&inBox)
  $('#view').hidden=flat||inBox
  $('#gift').hidden=inBox
  $('#spin').hidden=flat
  $('#lift').hidden=flat||step!==2
  $('#puff').hidden=flat||step!==2||!uncapped
  if(flat){
   const src=image((!inBox||step>1?'':step?'case-':'closed-')+ids[i],sizes[volume])
   if(shot.getAttribute('src')!==src)shot.src=src
   shot.alt=(!inBox?'Frasco de ':['Estojo fechado de ','Estojo aberto de ','Frasco de ','Rótulo de '][step])+names[i]
   shot.hidden=false
   portrait.dataset.pose=inBox?step:-1
  }
 }
 portrait.onfallback=display
 $('#lift').onclick=()=>{
  uncapped=!uncapped
  film.lift(uncapped)
  $('#lift').textContent=uncapped?'Recolocar':'Retirar tampa'
  display()
 }
 $('#puff').onclick=()=>film.scent()

 function pose(n){
  step=n;uncapped=false;$('#lift').textContent='Retirar tampa';film.unpack(step);display()
  $('#advance').textContent=['Abrir tampa','Retirar frasco','Ver rótulo','Guardar'][n]
 }
 $('#gift').onclick=()=>{
 view=true;toggle();$('#view').hidden=$('#gift').hidden=true;$('#wrap').hidden=false
 pose(0);$('#advance').focus({preventScroll:true})
 }
 $('#advance').onclick=()=>pose((step+1)%4)
 $('#rewind').onclick=()=>pose(0)
 $('#spin').onclick=()=>$('#rotate').click()
 $('#exitGift').onclick=()=>{
 $('#wrap').hidden=true;$('#view').hidden=$('#gift').hidden=false
 view=false;toggle();$('#gift').focus({preventScroll:true})
 }
 if(!state.reduced&&prev!==i)portrait.animate([{transform:'translateX('+Math.sign(i-prev)*8+'%) ',opacity:.3},{transform:'none',opacity:1}],{duration:600})
 $('#colecao article').innerHTML='<small>Coleção · '+families[i]+' · Eau de Parfum</small><h2>'+names[i]+'</h2><p>'+lines[i]+'</p><div>'+notes[i]+'</div><div class="switch"><button aria-label="Anterior">←</button>0'+(1+i)+' / 05<button aria-label="Próxima">→</button></div><div id="sizes" aria-label="Volume"></div><button id="add">Adicionar à sacola</button><button id="fav"></button><button id="compare">Comparar</button><button id="share">Copiar link</button>'
 $('.switch button').onclick=()=>move(-1);$('.switch button:last-child').onclick=()=>move(1)
 updateFav()
 $('#fav').onclick=()=>{likes=likes.includes(i)?likes.filter(x=>x!==i):[...likes,i];save('likes',likes);count();updateFav()}
 $('#sizes').innerHTML=sizes.map((n,j)=>'<button aria-pressed="'+(j===volume)+'">'+n+' ml</button>').join('')
 const sizeButtons=[...$('#sizes').children]
 sizeButtons.forEach((b,j)=>b.onclick=()=>{volume=j;film.volume(sizes[j])
 if(film.flat())display()
 else portrait.querySelector('img').src=image(ids[i],sizes[j])
 sizeButtons.forEach((x,k)=>x.setAttribute('aria-pressed',j===k))})
 $('#compare').onclick=()=>{if(!compare.includes(i))compare=[i,...compare.slice(0,2)];comparisons()}
 if(['Anterior','Próxima'].includes(focus))collection.querySelector('[aria-label="'+focus+'"]').focus({preventScroll:true})
 $('#add').onclick=()=>{const key=i*3+volume;bag[key]=Math.min(999,bag[key]+1);save('volumes',bag);count();list(false)}
 $('#share').onclick=async e=>{const link=location.href.split('#')[0]+'#'+ids[i];try{await navigator.clipboard.writeText(link);e.target.textContent='Link copiado'}catch{show('<p>Link da fragrância</p><input readonly aria-label="Link">');$('dialog input').value=link;$('dialog input').select()}}
 $('#view').onclick=()=>{view=!view;toggle()}
 function toggle(){film.gallery(view?portrait:null,i,names[i],sizes[volume]);display();$('#view').textContent=view?'Ver fotografia':'Explorar 3D'}
 toggle()
}
let x
portrait.ontouchstart=e=>x=e.target.closest('button,input,select')?null:e.touches[0]
portrait.ontouchend=e=>{if(!x)return;const d=x.clientX-e.changedTouches[0].clientX,dy=x.clientY-e.changedTouches[0].clientY;if(!view&&Math.abs(d)>Math.max(48,Math.abs(dy)*1.4))move(Math.sign(d))}
document.addEventListener('keydown',e=>{const r=collection.getBoundingClientRect();if(!e.target.matches('input,select,textarea')&&!dialog.open&&r.top<innerHeight*.4&&r.bottom>innerHeight*.6&&['ArrowLeft','ArrowRight'].includes(e.key)){move(e.key==='ArrowLeft'?-1:1);e.preventDefault()}})
function route(){
 const hash=location.hash.slice(1),i=ids.indexOf(hash)
 if(i>=0||hash==='colecao'){product(Math.max(0,i));collection.scrollIntoView();return}
 document.title='AMILLI — Parfums Botaniques'
 if(anchors.includes(hash))$('#'+hash).scrollIntoView()
}
product(0);window.addEventListener('hashchange',route)
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a){dialog.close();if(a.hash===location.hash)route()}})
function herb(filter='Todos',index=0){
 const [id,name,,latin,i,text]=plants[index]
 $('#filters').innerHTML=['Todos','Floral','Cítrico','Amadeirado'].map(f=>'<button aria-pressed="'+(filter===f)+'">'+f+'</button>').join('')
 $('#filters').querySelectorAll('button').forEach(b=>b.onclick=()=>herb(b.textContent,Math.max(0,plants.findIndex(p=>p[2]===b.textContent))))
 $('#plants').innerHTML=plants.map((p,j)=>filter==='Todos'||p[2]===filter?'<button data-id="'+j+'" aria-pressed="'+(index===j)+'">'+p[1]+'</button>':'').join('')
 $('#plants').querySelectorAll('button').forEach(b=>b.onclick=()=>herb(filter,+b.dataset.id))
 $('.plate').innerHTML='<img loading="lazy" src="'+image(id)+'" alt="Ilustração de '+name+'"><button>Aproximar +</button>'
 $('.plate button').onclick=e=>{const m=$('.plate img');m.style.transform=m.style.transform?'':'scale(1.85)';e.target.textContent=m.style.transform?'Reduzir −':'Aproximar +'}
 $('#specimen').innerHTML='<h3><em>'+latin+'</em></h3><p>'+text+'</p><a class="link" href="#'+ids[i]+'">Em '+names[i]+' →</a>'
}
herb()
discovery($('#teste article'),image)
accord($('#acorde'),read,save)
let audio,master,playing=false
const volumeControl=$('#volume')
volumeControl.value=read('volume',40)
function audioState(){
 const on=playing&&!document.hidden
 $('#sound').setAttribute('aria-pressed',String(playing))
 $('#sound span').textContent=playing?'Som ligado':'Som desligado'
 volumeControl.hidden=!playing
 if(!audio)return
 if(on)audio.resume()
 master.gain.setTargetAtTime(on?volumeControl.value/100:0,audio.currentTime,.05)
 if(!on)setTimeout(()=>{if(!playing||document.hidden)audio.suspend()},260)
}
document.addEventListener('visibilitychange',audioState)
volumeControl.oninput=()=>{save('volume',+volumeControl.value);audioState()}
$('#sound').onclick=()=>{
 if(!audio){audio=new AudioContext()
 const noise=audio.createBuffer(1,audio.sampleRate*5,audio.sampleRate),samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=(Math.random()-.5)*.045
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),wind=audio.createOscillator(),gain=audio.createGain()
 wind.frequency.value=.12;gain.gain.value=340;wind.connect(gain).connect(filter.frequency);wind.start()
 filter.frequency.value=780;src.buffer=noise;src.loop=true;master=audio.createGain();master.gain.value=0
 src.connect(filter).connect(master).connect(audio.destination);src.start()
 }
 playing=!playing;audioState()
}
// Preserve the precise camera when reloading from a chapter link. Native
// fragment routing remains unchanged for new visits and ordinary navigation.
addEventListener('pagehide',()=>{
 const pos=scrollY/$('.frame').clientHeight
 try{
  if(pos>=2.21&&pos<3.5)sessionStorage.setItem('amilli.dew',JSON.stringify([location.href,pos]))
  else sessionStorage.removeItem('amilli.dew')
 }catch{}
})
let restored=false
if(performance.getEntriesByType('navigation')[0]?.type==='reload'){
 try{
  const [url,pos]=JSON.parse(sessionStorage.getItem('amilli.dew')||'[]')
  if(location.href===url&&pos>=2.21&&pos<3.5){
   restored=true
   const restore=()=>scrollTo(0,Math.round(pos*$('.frame').clientHeight))
   restore()
   addEventListener('pageshow',()=>requestAnimationFrame(restore),{once:true})
  }
 }catch{}
}
if(!restored)route()
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{
 if(read('motion',null)===null){state.reduced=e.matches;film.refresh()}
})
