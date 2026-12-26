import fs from 'node:fs'
import sharp from 'sharp'
const scenes={inicio:'01 fundo, direita',retorno:'02 alternativa e 11 final',orvalho:'03–04 macro da gota',atelie:'10 bancada',colecao:'08 grupo e embalagem',lirio:'09 floral',rosa:'09 floral',mandarina:'09 cítrico',cedro:'09 amadeirado'}
let doc=`# Acervo AMILLI

Criações conceituais por IA via ImageGen. Termos e fontes em licencas.md, correspondência dos recortes em imagens.md. Matrizes sem movimento. A quinta matriz colecao.png foi produzida nesta revisão a partir da referência de 1712. Derivados WebP por Sharp. Pivô central, exceto botão em 68% / 42%. Luz predominante alta à esquerda. Cada WebP é também a alternativa estática de sua cena. Em tela estreita usar -m quando disponível, preservando a macro de orvalho para a lente.

|Arquivo|Formato|Dimensões|Bytes|Alfa|Cena e posição|
|---|---|---|---:|---|---|
`
for(const dir of ['masters','public/images'])for(const file of fs.readdirSync(dir)){
 const path=dir+'/'+file,{format,width,height,hasAlpha}=await sharp(path).metadata()
 const name=file.split('.')[0].replace(/-m$/,'')
 doc+=`|${path}|${format}|${width}×${height}|${fs.statSync(path).size}|${hasAlpha?'sim':'não'}|${scenes[name]||(dir==='masters'?'matriz, ver imagens.md':'05–08 e descoberta, centro do retrato')}|\n`
}
doc+='\n## Materiais em execução\n\nGeração local do projeto. Pivôs no eixo do vidro e na inserção de cada tépala. Luz direcional lateral, reflexos de RoomEnvironment (Three.js MIT). Canvas de rótulo 1024×768, nervuras 512×512, lente RGBA 136×136. Geometria em memória, sem transferência de GLB. Alternativas WebP retorno e 1712.\n'
fs.writeFileSync('docs/ASSET_INVENTORY.md',doc)
