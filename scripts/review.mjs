import fs from 'node:fs'
import sharp from 'sharp'
const root = 'docs/heritage/',
  dir = root + 'renders/',
  out = root + 'preview/'
const title = [
  'Frente',
  'Verso',
  'Esquerda',
  'Direita',
  '45 graus',
  'Topo',
  'Lírio',
  'Tampa',
  'Base',
  'Sem tampa',
  'Estojo',
]
const files = fs
  .readdirSync(dir)
  .filter((f) => /^0[1-9]|^1[01]/.test(f))
  .sort()
if (files.length !== 11) throw Error('Faltam vistas')
const ref = await sharp(root + 'referencia.png')
  .resize(816, 1020)
  .png()
  .toBuffer()
const bar = Buffer.from(
  '<svg width="1632" height="76" xmlns="http://www.w3.org/2000/svg"><g font-family="serif" font-size="29" fill="#eddabb" text-anchor="middle"><text x="408" y="47">Referência aprovada</text><text x="1224" y="47">Modelo 3D · render offline</text></g></svg>',
)
await sharp({
  create: { width: 1632, height: 1096, channels: 3, background: '#13271f' },
})
  .composite([
    { input: ref, left: 0, top: 76 },
    { input: dir + files[0], left: 816, top: 76 },
    { input: bar, top: 0, left: 0 },
  ])
  .png()
  .toFile(dir + '12-comparacao.png')
for (const m of ['', '-m']) {
  await sharp(dir + files[0])
    .resize(m ? 540 : 1020, m ? 540 : 1020, {
      fit: 'contain',
      background: '#302918',
    })
    .webp({ quality: 94 })
    .toFile(out + '1712' + m + '.webp')
  await sharp(dir + files[10])
    .resize(m ? 690 : 1080)
    .webp({ quality: 93 })
    .toFile(out + 'colecao' + m + '.webp')
}
const images = await Promise.all(
  [...files.map((f) => dir + f), dir + '12-comparacao.png'].map(
    async (f) =>
      'data:image/webp;base64,' +
      (await sharp(f).webp({ quality: 94 }).toBuffer()).toString('base64'),
  ),
)
const movie =
  'data:video/mp4;base64,' +
  fs.readFileSync(root + 'giro.mp4').toString('base64')
const html = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AMILLI · Nº 1712</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#101f19;color:#f3e7cd;font:16px Georgia,serif}main{width:min(1180px,96vw);margin:auto;padding:2vh 0}header,footer,nav{display:flex;align-items:center;justify-content:space-between;gap:8px}header{border-bottom:1px solid #766948;padding:12px 0 16px}b{letter-spacing:.24em;font-weight:400;font-size:clamp(17px,3vw,32px)}small,button{font:12px system-ui;letter-spacing:.07em;color:#d8c094}figure{margin:12px 0;display:grid;place-items:center;height:64svh;background:#0c1713}img,video{width:100%;height:64svh;object-fit:contain}button{cursor:pointer;background:transparent;border:1px solid #716548;padding:10px 12px;min-height:42px}button:hover,button[aria-pressed=true]{background:#e4ce9d;color:#112017}nav{flex-wrap:wrap;justify-content:center}footer{margin-bottom:14px}span{text-align:center;font-size:19px}p{text-align:center;color:#baad92;font:13px system-ui} @media(max-width:600px){figure,img,video{height:51svh}button{padding:7px}nav{gap:5px}small{font-size:10px}}
</style><main><header><b>AMILLI</b><small>Nº 1712 · HERITAGE</small></header>
<figure><img id="still"><video playsinline hidden controls loop muted src="${movie}"></video></figure>
<footer><button aria-label="Anterior">←</button><span aria-live="polite"></span><button aria-label="Próxima">→</button></footer><nav></nav>
<p>Malhas do projeto · Renderização offline por CPU · Sem captura WebGL</p></main>
<script>
const pictures=${JSON.stringify(images)},titles=${JSON.stringify([...title, 'Comparação', 'Giro 360°'])},nav=document.querySelector('nav'),v=document.querySelector('video'),img=document.querySelector('img')
let i=0
function show(n){i=(n+13)%13;img.hidden=i===12;v.hidden=i!==12;if(i===12)v.play().catch(()=>{});else{v.pause();img.src=pictures[i];img.alt=titles[i]}
document.querySelector('span').textContent=String(i+1).padStart(2,'0')+'  /  '+titles[i];[...nav.children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j))}
titles.forEach((s,n)=>{const b=document.createElement('button');b.textContent=s;b.onclick=()=>show(n);nav.append(b)})
document.querySelectorAll('footer button').forEach((b,n)=>b.onclick=()=>show(i+2*n-1))
onkeydown=e=>{if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1)}
show(0)
</script></html>`
fs.writeFileSync(root + 'AMILLI-1712.html', html)
