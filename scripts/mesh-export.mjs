// CPU proof of framing using the production meshes. No approximation of WebGL materials.
import { build } from 'esbuild'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import fs from 'node:fs'
const bundle = await build({
  plugins: [
    {
      name: 'mock',
      setup(b) {
        b.onResolve({ filter: /^virtual:/ }, () => ({
          path: 'fabric',
          namespace: 'mock',
        }))
        b.onLoad({ filter: /fabric/, namespace: 'mock' }, () => ({
          contents: 'export const fabrics={}',
        }))
      },
    },
  ],
  entryPoints: ['src/studio.js'],
  bundle: true,
  format: 'esm',
  write: false,
  loader: { '.svg': 'text' },
})
const { studio } = await import(
  'data:text/javascript;base64,' +
    Buffer.from(bundle.outputFiles[0].contents).toString('base64')
)
const noop = () => {}
const context = new Proxy(
  { createLinearGradient: () => ({ addColorStop: noop }) },
  { get: (o, k) => o[k] ?? noop },
)
globalThis.document = { createElement: () => ({ getContext: () => context }) }
globalThis.Image = class {}
globalThis.innerWidth = 390
globalThis.innerHeight = 844
globalThis.devicePixelRatio = 1
let time = 0
globalThis.performance = { now: () => time }
const dir = process.argv[2] || '/tmp/amilli-rays'
fs.mkdirSync(dir, { recursive: true })
let file
const types = {
  'Cristal 1712': 1,
  'Lírio esculpido': 2,
  Champagne: 3,
  'Ouro acetinado': 4,
  'Aresta polida': 5,
  'Gravação AM': 6,
  Colar: 5,
  Marfim: 7,
  Tubo: 8,
  Saída: 9,
}
function render(scene) {
  scene.updateMatrixWorld()
  const fd = fs.openSync(dir + '/' + file + '.bin', 'w')
  scene.traverseVisible((o) => {
    if (!o.isMesh || o.material.isShaderMaterial) return
    const part =
      o.parent.name === 'Tampa 1712'
        ? 'cap'
        : o.name === 'Válvula' ||
            o.parent.name === 'Válvula' ||
            o.name === 'Haste'
          ? 'pump'
          : 'body'
    if (['body', 'cap', 'pump'].includes(file) && file !== part) return
    const m = o.material,
      kind =
        types[o.name] ||
        (m.map
          ? m.map.image.width === 600
            ? 12
            : 13
          : m.metalness > 0.6
            ? 5
            : m.roughness > 0.8
              ? 10
              : 11)
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    g.applyMatrix4(o.matrixWorld)
    const { position: p, normal: n, uv } = g.attributes
    const a = new Float32Array((p.count / 3) * 25)
    for (let i = 0; i < p.count; i++) {
      const k = Math.floor(i / 3) * 25
      a[k] = kind
      a.set(
        [
          p.getX(i),
          p.getY(i),
          p.getZ(i),
          n.getX(i),
          n.getY(i),
          n.getZ(i),
          uv?.getX(i) || 0,
          uv?.getY(i) || 0,
        ],
        k + 1 + (i % 3) * 8,
      )
    }
    fs.writeSync(fd, a)
    g.dispose()
  })
  fs.closeSync(fd)
}
const m = studio({ clientWidth: 680, clientHeight: 850 }, noop, {
  render,
  setSize: noop,
  setPixelRatio: noop,
  dispose: noop,
})
m.variant(0, 'Nº 1712')
for (const [name, params] of [
  ['body', {}],
  ['cap', {}],
  ['pump', {}],
  ['front', {}],
  ['open', { open: 1 }],
  ['case', { unbox: 1 }],
]) {
  file = name
  time += 100
  m.draw({ ...params, still: true })
}
m.dispose()
for (const [id, bg, fg, lines] of [
  [
    7,
    '#f4e2c2',
    '#152215',
    [
      ['A M I L L I', 308, 174],
      ['Nº 1712', 508, 150],
      ['E A U   D E   P A R F U M', 690, 62],
      ['100 ml', 848, 84],
    ],
  ],
  [
    12,
    '#f0dfc4',
    '#273528',
    [
      ['A M I L L I', 332, 118],
      ['A memória de um jardim', 540, 68],
      ['antes de amanhecer.', 659, 68],
    ],
  ],
  [
    13,
    '#173529',
    '#c59c57',
    [
      ['AM', 520, 312],
      ['A M I L L I', 750, 85],
    ],
  ],
]) {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" fill="' +
    bg +
    '"/><rect x="16" y="16" width="992" height="992" stroke="#b07c34" fill="none" stroke-width="9"/><rect x="30" y="30" width="964" height="964" stroke="#c29550" fill="none" stroke-width="3"/>' +
    lines
      .map(
        ([text, y, size]) =>
          '<text font-family="Times New Roman" x="512" text-anchor="middle" y="' +
          y +
          '" font-size="' +
          size +
          '" fill="' +
          fg +
          '">' +
          text +
          '</text>',
      )
      .join('') +
    '</svg>'
  fs.writeFileSync(
    dir + '/' + id + '.rgb',
    await sharp(Buffer.from(svg)).removeAlpha().raw().toBuffer(),
  )
}
