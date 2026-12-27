const levels=['auto','low','balanced','film']
const names=['Automática','Econômica','Equilibrada','Cinematográfica']
export function quality(preference,reduced){
 const limited=navigator.connection?.saveData||navigator.deviceMemory<=3||navigator.hardwareConcurrency<5
 let tier=limited?0:1,hold=0,samples=[],last=0
 return {
  reduced,profile:levels.includes(preference)?preference:'auto',
  get tier(){return this.profile==='auto'?tier:levels.indexOf(this.profile)-1},
  get low(){return this.tier===0},
  get density(){return [1,.87,1.2][this.tier]},
  get name(){return names[levels.indexOf(this.profile)]},
  next(){this.profile=levels[(levels.indexOf(this.profile)+1)%4];samples=[]},
  software(){tier=0;hold=150},
  sample(now){
   const t=now-last;last=now
   if(this.profile!=='auto'||this.reduced||t<=0||t>180)return
   if(hold){hold--;return}
   samples.push(t)
   if(samples.length<24)return
   const slow=samples.sort((a,b)=>a-b)[18];samples=[]
   const old=tier
   if(slow>36)tier=Math.max(0,tier-1)
   if(slow<19&&!limited)tier=Math.min(2,tier+1)
   if(tier!==old)hold=100
  }
 }
}
