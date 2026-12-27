import sharp from 'sharp'
import fs from 'node:fs'
let inventory='# Imagens WebP • dimensões em pixels\n\n'
for(let [prefix,n,m,names] of [['1a03',1,1,['inicio']],['57b6',2,1,['orvalho','retorno']],['64fe',3,2,['1712','velours','brume','bois','soleil','atelie']],['9cdc',2,2,['lirio','rosa','mandarina','cedro']]]){
 const file='masters/'+fs.readdirSync('masters').find(x=>x.startsWith('exec-'+prefix))
 const {width,height}=await sharp(file).metadata(),w=Math.floor(width/n),h=Math.floor(height/m),a=n===1?0:3
 inventory+='\n'+file+' ('+width+' × '+height+')\n\n'
 for(let [i,name] of names.entries()){
 for(let mobile of [false,true]){
 const out=name+(mobile?'-m':'')+'.webp'
 const info=await sharp(file).extract({left:i%n*w+a,top:Math.floor(i/n)*h+a,width:w-a*2,height:h-a*2}).resize(mobile?(n===1?1250:460):w-2*a).webp({quality:mobile?81:91}).toFile('public/images/'+out)
 inventory+='- '+out+' '+info.width+' × '+info.height+' • '+({'1a03':'01 botão','57b6':'03 macro e 11 flor aberta','64fe':'04–07 produto, 09 teste ou 10 bancada','9cdc':'08 prancha'}[prefix])+'\n'
 }}}
fs.writeFileSync('docs/imagens.md',inventory)
