import {names,ids,colors,notes,lines,layers,plants,quiz} from './data'
import {story} from './story'
const $=s=>document.querySelector(s), dialog=$('dialog'),panel=$('#panel')
const image=id=>import.meta.env.BASE_URL+'images/'+id+(innerWidth<=700?'-m':'')+'.webp'
const read=(k,v)=>{try{return JSON.parse(localStorage.getItem('amilli.'+k))??v}catch{return v}}
const save=(k,v)=>{try{localStorage.setItem('amilli.'+k,JSON.stringify(v))}catch{}}
const state={reduced:read('motion',matchMedia('(prefers-reduced-motion: reduce)').matches),low:read('low',innerWidth<701||navigator.hardwareConcurrency<5)}
const chapters=['Início','Desabrochar','Orvalho','Nº 1712','Anatomia','O gesto','Coleção','Herbário','Descubra sua fragrância','Ateliê','O retorno']
const anchors=['inicio','desabrochar','orvalho','revelacao','anatomia','gesto','colecao','herbario','teste','atelie','retorno']
const nav=chapters.map((c,i)=>'<a href="#'+anchors[i]+'">'+c+'</a>').join('')
$('footer nav').innerHTML=nav
const hide=()=>$('#loader').hidden=true
$('#loader button').onclick=hide
Promise.allSettled([$('#hero').decode(),document.fonts.ready]).then(hide)
const film=story(state,image,layers)
let bag=read('bag',[0,0,0,0,0]),likes=read('likes',[]),current=0,view=false
function show(html){panel.innerHTML=html;if(!dialog.open)dialog.showModal()}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.clientX>dialog.offsetWidth)dialog.close()}
$('#menu').onclick=()=>{
show('<nav>'+nav+'</nav><button id="motion"></button><button id="quality"></button>')
function update(){
 $('#motion').textContent=state.reduced?'Ativar animações':'Reduzir movimento'
 $('#quality').textContent='Qualidade • '+(state.low?'Econômica':'Alta')
}
update()
$('#motion').onclick=()=>{state.reduced=!state.reduced;save('motion',state.reduced);film.refresh();update()}
$('#quality').onclick=()=>{state.low=!state.low;save('low',state.low);film.refresh();update()}
}
function count(){$('#bag span').textContent=bag.reduce((a,b)=>a+b,0)||'';$('#likes svg').style.fill=likes.length?'var(--gold)':'none'}
count()
function list(fav){
 let rows=''
 names.forEach((name,i)=>{
 if(fav?!likes.includes(i):!bag[i])return
 rows+='<div><a href="#'+ids[i]+'">'+name+'</a><br>'+(fav?'':'<button aria-label="Diminuir" data-n="-1" data-i="'+i+'">−</button>'+bag[i]+' &nbsp; <button aria-label="Aumentar" data-n="1" data-i="'+i+'">+</button>')+'<button data-n="0" data-i="'+i+'">Remover</button></div>'
 })
 show('<h2>'+(fav?'Favoritos':'Sacola')+'</h2>'+(fav?'':'<p>Experiência demonstrativa, sem cobranças ou pedidos reais.</p>')+(rows||'<p>Nenhuma fragrância por aqui.</p>')+'<a class="link" href="#colecao">Explorar coleção →</a>')
 panel.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,n=+b.dataset.n
 if(fav){likes=likes.filter(x=>x!==i);save('likes',likes);updateFav()}else{bag[i]=n?bag[i]+n:0;save('bag',bag)}
 count();list(fav);(panel.querySelector('[data-i="'+i+'"][data-n="'+n+'"]')||$('#close')).focus()})
}
$('#likes').onclick=()=>list(true);$('#bag').onclick=()=>list(false)
const portrait=$('.portrait'),collection=$('#colecao')
function updateFav(){$('#fav').textContent=likes.includes(current)?'Retirar dos favoritos':'Favoritar'}
const move=d=>location.hash=ids[(current+d+5)%5]
function product(i){
 const prev=current;current=i
 collection.style.setProperty('--tone',colors[i])
 portrait.innerHTML='<img alt="Frasco de '+names[i]+'" loading="lazy" src="'+image(ids[i])+'"><button id="view">Explorar 3D</button>'
 if(!state.reduced&&prev!==i)portrait.animate([{transform:'translateX('+Math.sign(i-prev)*8+'%) rotateY(18deg)',opacity:.3},{transform:'none',opacity:1}],{duration:600})
 $('#colecao article').innerHTML='<small>07 &nbsp; / &nbsp; Coleção · Eau de Parfum</small><h2>'+names[i]+'</h2><p>'+lines[i]+'</p><div>'+notes[i]+'</div><div class="switch"><button aria-label="Anterior">←</button>0'+(1+i)+' / 05<button aria-label="Próxima">→</button></div><button id="add">Adicionar à sacola</button><button id="fav"></button><button id="share">Copiar link</button>'
 $('.switch button').onclick=()=>move(-1);$('.switch button:last-child').onclick=()=>move(1)
 updateFav()
 $('#fav').onclick=()=>{likes=likes.includes(i)?likes.filter(x=>x!==i):[...likes,i];save('likes',likes);count();updateFav()}
 $('#add').onclick=()=>{bag[i]++;save('bag',bag);count();list(false)}
 $('#share').onclick=async e=>{const link=location.href.split('#')[0]+'#'+ids[i];try{await navigator.clipboard.writeText(link);e.target.textContent='Link copiado'}catch{show('<p>Link da fragrância</p><input readonly aria-label="Link">');$('dialog input').value=link;$('dialog input').select()}}
 $('#view').onclick=()=>{view=!view;toggle()}
 function toggle(){film.gallery(view?portrait:null,i,names[i]);$('#view').textContent=view?'Ver fotografia':'Explorar 3D'}
 toggle()
}
let x
portrait.ontouchstart=e=>x=e.touches[0].clientX
portrait.ontouchend=e=>{const d=x-e.changedTouches[0].clientX;if(!view&&Math.abs(d)>48)move(Math.sign(d))}
document.addEventListener('keydown',e=>{const r=collection.getBoundingClientRect();if(!dialog.open&&r.top<innerHeight*.4&&r.bottom>innerHeight*.6&&['ArrowLeft','ArrowRight'].includes(e.key)){move(e.key==='ArrowLeft'?-1:1);e.preventDefault()}})
function route(){
 const hash=location.hash.slice(1),i=ids.indexOf(hash)
 if(i>=0||hash==='colecao'){product(Math.max(0,i));collection.scrollIntoView();return}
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
const test=$('#teste article')
function question(answers=[]){
 const k=answers.length,q=quiz[k]
 test.innerHTML='<small>09 &nbsp; / &nbsp; Descubra sua fragrância</small>'
 if(q){
 test.innerHTML+='<h2>'+q[0]+'</h2><div class="choices">'+ids.map((id,i)=>'<button><img loading="lazy" alt="" src="'+image([['retorno','rosa','brume','cedro','mandarina'],['inicio','velours','brume','bois','soleil'],['orvalho','velours','brume','bois','mandarina']][k]?.[i]||id)+'">'+q[i+1]+'</button>').join('')+'</div><small>0'+(k+1)+' / 05</small>'
 test.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>question([...answers,i]))
 if(k)test.insertAdjacentHTML('beforeend',' <button id="prev">Voltar</button>')
 if(k)$('#prev').onclick=()=>question(answers.slice(0,-1))
 }else{
 const score=i=>answers.filter(a=>a===i).length
 const [a,b]=ids.map((_,i)=>i).sort((a,b)=>score(b)-score(a)||answers.lastIndexOf(b)-answers.lastIndexOf(a)||[2,3,0,1,0][answers[0]]===a&&-1||0)
 test.innerHTML+='<h2>'+names[a]+'</h2><img width="155" alt="" src="'+image(ids[a])+'"><p>'+answers.map((v,j)=>v===a?quiz[j][a+1]:'').filter(Boolean).join(' · ')+'<br>'+lines[a]+'</p><div>Cada escolha vale um ponto. Em empate, prevalece a escolha mais recente.</div><a class="link" href="#'+ids[a]+'">Conhecer '+names[a]+' ('+score(a)+')</a> <a class="link" href="#'+ids[b]+'">Outra opção · '+names[b]+' ('+score(b)+')</a> <button>Refazer</button>'
 $(' #teste button').onclick=()=>question()
 }
 if(k)test.querySelector('button,a').focus({preventScroll:true})
}
question()
let audio
$('#sound').onclick=()=>{
 if(!audio){audio=new AudioContext()
 const noise=audio.createBuffer(1,audio.sampleRate*5,audio.sampleRate),samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=(Math.random()-.5)*.045
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),wind=audio.createOscillator(),gain=audio.createGain()
 wind.frequency.value=.12;gain.gain.value=340;wind.connect(gain).connect(filter.frequency);wind.start()
 filter.frequency.value=780;src.buffer=noise;src.loop=true;src.connect(filter).connect(audio.destination);src.start()
 }else if(audio.state==='running')audio.suspend();else audio.resume()
 audio.onstatechange=sync;function sync(){$('#sound span').textContent=audio.state==='running'?'Som ligado':'Som desligado'}sync()
}
route()
