import sharp from 'sharp'
import fs from 'node:fs'
const [dir,prefix='',size='250']=process.argv.slice(2)
const files=fs.readdirSync('docs/'+dir).filter(x=>x.startsWith(prefix)&&/jpg|png/.test(x)).sort()
console.log(files.join(' '))
const width=+size,height=Math.floor(width*.66),cols=4
await sharp({create:{width:cols*width,height:height*Math.ceil(files.length/cols),channels:3,background:'#888'}}).composite(await Promise.all(files.map(async (file,i)=>({input:await sharp('docs/'+dir+'/'+file).resize(width,height,{fit:'contain'}).png().toBuffer(),top:Math.floor(i/cols)*height,left:i%cols*width})))).jpeg().toFile('/tmp/sheet.jpg')
