export const axes=['Floral','Cítrico','Madeira','Frescor','Doçura','Intensidade','Calor','Verde','Resina','Almíscar']
export const perfumes=[
 [1,.44,.25,.74,.36,.43,.28,.68,.12,.8],
 [.78,.05,.38,.12,.76,.95,.91,.25,.73,.18],
 [.5,.52,.1,1,.14,.24,.05,.54,.04,.62],
 [.05,.08,1,.22,.34,.86,.72,.42,1,.06],
 [.4,1,.18,.56,.78,.65,.88,.15,.43,.12]
]
export const weights=[1.3,1.2,1.3,1,.8,.75,.85,.85,.95,.85]
export function rank(vector){
 if(!Array.isArray(vector)||vector.length!==axes.length||!vector.every(x=>Number.isFinite(x)&&x>=0&&x<=1))throw RangeError('Perfil inválido')
 const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i]*weights[i],0)
 const norm=dot(vector,vector)
 if(!norm)return []
 return perfumes.map((v,i)=>({i,score:dot(vector,v)/Math.sqrt(norm*dot(v,v))})).sort((a,b)=>b.score-a.score||a.i-b.i)
}
export function preferences(answers){
 const profile=axes.map(()=>0)
 const importance=[1,.75,.85,1.2,1.6,.9,.85]
 let total=0
 answers.forEach((option,q)=>{
  if(option===null)return
  if(!Number.isInteger(option)||!perfumes[option]||q>=importance.length)throw RangeError('Escolha inválida')
  total+=importance[q]
  perfumes[option].forEach((x,i)=>profile[i]+=x*importance[q])
 })
 return profile.map(x=>total?Math.min(1,x/total):0)
}
export function strongest(vector){
 return axes.map((name,i)=>({name,value:vector[i],i})).sort((a,b)=>b.value-a.value||a.i-b.i).slice(0,3)
}
export function petals(vector){
 return vector.map((x,i)=>{
  const r=12+78*x,w=4+17*x
  return `<path transform="rotate(${36*i})" d="M0 -4 Q${w*1.65} -${r*.55} 0 -${r} Q${-w*1.65} -${r*.55} 0 -4Z" fill="${['#f0e9db','#c5a66d','#8b927a'][i%3]}" fill-opacity="${.36+.6*x}" stroke="#ddc799" stroke-width=".65"/>`
 }).join('')
}
