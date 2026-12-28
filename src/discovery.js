import {strokes} from './monogram'
import {ids,names,quiz,lines,layers} from './data'
import {axes,preferences,rank,strongest,petals,perfumes} from './profile'
const questions=[...quiz,
 ['Que presença você procura?','Um traço rente à pele','Um rastro intenso','Uma brisa quase invisível','Uma presença funda','Um calor luminoso'],
 ['Qual lembrança você guardaria?','Flores no lençol','Uma carta perfumada','Chuva no jardim','Uma biblioteca antiga','Sol no pomar']]

// The first ten photographs belong to the answer, independently of scoring.
const essay = [
 { 'Jardim de lírios':'jardim', 'Salão antigo':'sala', 'À beira do lago':'lago',
   'Bosque de cedros':'cedros', 'Pomar mediterrâneo':'pomar' },
 { 'Manhã clara':'manha', 'Luz de velas':'velas', 'Alvorada cinzenta':'cinza',
   'Lua entre ramos':'lua', 'Sol poente':'poente' }
]
const traits=v=>strongest(v).map(t=>t.name.toLowerCase()).join(' · ')
async function printProfile(v,name,portrait){
 const card=document.createElement('canvas')
 card.width=card.height=420
 await portrait.decode()
 card.getContext('2d').drawImage(portrait,0,0,420,420)
 const picture=card.toDataURL('image/jpeg',.92)
 const title='AMILLI · '+name
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 540 675"><rect width="540" height="675" fill="#192b21"/><g fill="#f0e9db" text-anchor="middle" font-family="Georgia,serif"><g transform="translate(240 20) scale(.84)" stroke="#c5a66d">${strokes.map((d,k)=>'<path d="'+d+'" fill="'+(k===1?'#c5a66d':'none')+'" stroke-width="'+(k===2?.75:1.3)+'"/>').join('')}</g><text x="270" y="133" font-size="33">${title}</text><image href="${picture}" x="35" y="215" width="210" height="210"/><g transform="translate(387 320) scale(1.17)">${petals(v)}</g><text x="270" y="559" font-size="23">${traits(v)}</text><text x="270" y="617" font-size="13" letter-spacing="4">PARFUMS BOTANIQUES</text></g></svg>`
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}))
 a.download='amilli-perfil.svg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
export function discovery(test,image){
 function question(answers=[]){
  const k=answers.length,q=questions[k]
  test.parentElement.classList.toggle('essay',!!essay[k])
  test.innerHTML='<small>Encontre sua fragrância</small>'
  if(q){
   test.innerHTML+=`<h2 tabindex="-1">${q[0]}</h2><div class="choices">${ids.map((id,i)=>`<button><img loading="lazy" alt="" src="${image(essay[k]?.[q[i+1]] ?? id)}"><span>${q[i+1]}</span></button>`).join('')}</div>
   <small>0${k+1} / 07</small> ${k?'<button id="prev">Voltar</button><button id="restart">Reiniciar</button>':''}${k>=5?'<button id="skip">Pular</button>':''}`
   test.querySelectorAll('.choices button').forEach((b,i)=>b.onclick=()=>question([...answers,i]))
   if(k)test.querySelector('#prev').onclick=()=>question(answers.slice(0,-1))
   if(k>=5)test.querySelector('#skip').onclick=()=>question([...answers,null])
  }else{
   const v=preferences(answers),[{i:a},{i:b}]=rank(v)
   const common=i=>traits(v.map((x,j)=>x*perfumes[i][j]))
   test.innerHTML+=`<h2 tabindex="-1">${names[a]}</h2><p>${lines[a]}</p>
   <div class="profile"><svg viewBox="-96 -96 192 192" role="img" aria-label="Perfil em dez pétalas, descrito ao lado">${petals(v)}</svg>
   <div><h3>Seu perfil</h3><p>${traits(v)}</p><details><summary>Comparar intensidades</summary><p>De 0 a 10, a partir do topo, no sentido horário.</p><table><thead><tr><th>Traço</th><th>Você</th><th>${names[a]}</th><th>${names[b]}</th></tr></thead><tbody>${axes.map((s,i)=>`<tr><th>${s}</th>${[v,perfumes[a],perfumes[b]].map(row=>'<td>'+Math.round(row[i]*10)+'</td>').join('')}</tr>`).join('')}</tbody></table></details>
   <a class="link match" href="#${ids[a]}"><img alt="" src="${image(ids[a])}">Conhecer ${names[a]} →</a><div>Em comum · ${common(a)}</div>
   <a class="link match" href="#${ids[b]}"><img alt="" src="${image(ids[b])}">Outra opção · ${names[b]} →</a><div>Em comum · ${common(b)}</div></div></div>
   <p>O acorde escolhido tem mais peso que a luz ou a textura. A afinidade é uma leitura artística.</p><button id="export">Guardar imagem</button><button id="prev">Voltar</button><button id="restart">Refazer</button>`
   test.querySelector('#export').onclick=()=>printProfile(v,names[a],test.querySelector('.match img'))
   test.querySelector('#prev').onclick=()=>question(answers.slice(0,-1))
  }
  if(k || test.dataset.started){
   test.dataset.started='true'
   if(k)test.querySelector('#restart').onclick=()=>question()
   test.querySelector('h2').focus({preventScroll:true})
   if(test.parentElement.getBoundingClientRect().top<0)test.parentElement.scrollIntoView({block:'start'})
  }
 }
 question()
}
const palette=[
 [['Bergamota',1,3],['Pera',4,3],['Folhas verdes',7,3],['Mandarina',1,6]],
 [['Lírio branco',0,9],['Rosa escura',0,6],['Lótus',3,0],['Cedro',2,7]],
 [['Almíscar branco',9,3],['Âmbar suave',8,6],['Sândalo',2,8],['Mel',4,6]]
]
export function accord(root,read,save){
 const stored=read('accord',[])
 root.innerHTML='<article><small>Estudo de matérias</small><h2>Seu acorde</h2><p>Escolha três impressões para compor uma memória.</p>'+palette.map((row,i)=>`<label>${['Saída','Coração','Fundo'][i]} <select>${row.map(([n])=>'<option>'+n+'</option>').join('')}</select></label>`).join('')+'<button>Guardar neste dispositivo</button><output></output></article><article id="composition" aria-live="polite"></article>'
 const fields=[...root.querySelectorAll('select')]
 fields.forEach((s,i)=>{if(Number.isInteger(stored?.[i])&&palette[i][stored[i]])s.selectedIndex=stored[i]})
 const current=()=>fields.map(s=>s.selectedIndex)
 function show(){
  const ix=current(),v=axes.map(()=>0),chosen=ix.map((x,i)=>palette[i][x])
  chosen.forEach(([,a,b],i)=>{v[a]+=[.68,.98,.8][i];v[b]+=.36})
  const norm=v.map(x=>x/Math.max(...v)),[{i}]=rank(norm)
  const title=['Luz','Orvalho','Sombra','Sol'][ix[0]]+' de '+['Seda','Veludo','Água','Madeira'][ix[1]]
  root.querySelector('output').textContent=''
  root.querySelector('#composition').innerHTML=`<svg viewBox="-110 -122 220 237" aria-hidden="true"><g transform="translate(0 14)">${petals(norm)}</g><path d="M-18 -112h36v28q0 9 31 14t31 24V79q0 20-20 20H-60Q-80 99-80 79V-46q0-19 31-24t31-14Z" stroke="#c5a66d" fill="none"/></svg><h3>${title}</h3><p>${chosen[0][0]} abre o caminho para ${chosen[1][0].toLowerCase()}. Fica um rastro de ${chosen[2][0].toLowerCase()}.</p><small>Traço dominante · ${strongest(norm)[0].name}</small><br><a class="link" href="#${ids[i]}">Mais próximo · ${names[i]} →</a>`
 }
 root.onchange=show
 root.querySelector('button').onclick=()=>{root.querySelector('output').textContent=save('accord',current())?'Acorde salvo.':'Armazenamento indisponível.'}
 show()
}
