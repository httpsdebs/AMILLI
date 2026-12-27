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
const review = process.argv.includes('--review')
const W = review ? 720 : 300,
  H = W,
  canvas = { clientWidth: W, clientHeight: H }
const frames = []
let shot = {}
function render(scene, camera) {
  if (review) {
    camera.up.set(0, 1, 0)
    if (shot.top) camera.up.set(0, 0, -1)
    if (shot.eye) camera.position.set(...shot.eye)
    camera.lookAt(...(shot.target ?? [0, camera.position.y, 0]))
  }
  const heritage = scene.getObjectByName('Heritage')
  assert(heritage.visible)
  assert.equal(
    heritage.getObjectByName('Cristal 1712').geometry.type,
    'BufferGeometry',
  )
  assert(
    heritage.getObjectByName('Lírio esculpido').geometry.attributes.position
      .count > 10000,
  )
  assert(heritage.getObjectByName('Marfim').position.x > 0)
  scene.updateMatrixWorld()
  camera.updateMatrixWorld()
  const pixels = Buffer.alloc(W * H * 3),
    depth = new Float32Array(W * H).fill(2)
  pixels.fill(Buffer.from([47, 49, 37]))
  const objects = []
  scene.traverseVisible((o) => {
    if (o.isMesh && !o.material.isShaderMaterial) objects.push(o)
  })
  objects.sort(
    (a, b) =>
      Number(a.name === 'Cristal 1712') - Number(b.name === 'Cristal 1712'),
  )
  for (const o of objects) {
    const { position: p, normal: n } = o.geometry.attributes,
      idx = o.geometry.index
    const pts = Array.from({ length: p.count }, (_, i) => {
      const v = o.position
        .clone()
        .fromBufferAttribute(p, i)
        .applyMatrix4(o.matrixWorld)
        .project(camera)
      assert(Number.isFinite(v.x + v.y + v.z))
      const normal = o.position
        .clone()
        .fromBufferAttribute(n, i)
        .transformDirection(o.matrixWorld)
      return [
        ((1 + v.x) * W) / 2,
        ((1 - v.y) * H) / 2,
        v.z,
        0.57 + 0.42 * (normal.z * 0.68 + normal.y * 0.5 - normal.x * 0.48),
      ]
    })
    const color = o.material.map
      ? [235, 217, 184]
      : o.material.color
          .clone()
          .convertLinearToSRGB()
          .toArray()
          .map((x) => x * 255)
    const glass = o.name === 'Cristal 1712'
    if (o.name === 'Champagne') {
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i),
          rise = Math.max(0, 210 * y - 172)
        assert(Math.abs(p.getX(i)) * 210 <= 168 - rise * 0.77 + 0.01)
        assert(Math.abs(p.getZ(i)) * 210 <= 83 - rise * 0.246 + 0.01)
      }
    }
    if (o.name === 'Perfume')
      assert(Math.max(...pts.map((_, i) => p.getY(i))) < 0.61)
    for (let i = 0; i < (idx?.count ?? p.count); i += 3) {
      const [a, b, c] = [0, 1, 2].map((j) => pts[idx ? idx.getX(i + j) : i + j])
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        ex = c[0] - a[0],
        ey = c[1] - a[1],
        det = dx * ey - dy * ex
      if (det >= -1e-8) continue
      for (
        let y = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1])));
        y <= Math.min(H - 1, Math.max(a[1], b[1], c[1]));
        y++
      )
        for (
          let x = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0])));
          x <= Math.min(W - 1, Math.max(a[0], b[0], c[0]));
          x++
        ) {
          const u = ((x - a[0]) * ey - (y - a[1]) * ex) / det,
            v = ((y - a[1]) * dx - (x - a[0]) * dy) / det,
            r = 1 - u - v
          if (Math.min(r, u, v) < 0) continue
          const k = y * W + x,
            z = r * a[2] + u * b[2] + v * c[2]
          if (depth[k] < z) continue
          depth[k] = z
          for (let j = 0; j < 3; j++) {
            const light = r * a[3] + u * b[3] + v * c[3]
            pixels[k * 3 + j] =
              pixels[k * 3 + j] * (glass ? 0.81 : 0) +
              color[j] * light * (glass ? 0.19 : 1)
          }
        }
    }
  }
  scene.traverseVisible((o) => {
    if (!o.isPoints) return
    const p = o.geometry.attributes.position
    const tip = scene.getObjectByName('Saída')
    const origin = tip.getWorldPosition(tip.position.clone())
    assert(origin.distanceTo(origin.clone().fromBufferAttribute(p, 0)) < 0.1)
    for (let i = 0; i < o.geometry.drawRange.count; i++) {
      if (o.geometry.attributes.age.getX(i) <= 0) continue
      const v = origin.clone().fromBufferAttribute(p, i).project(camera)
      const x = Math.round(((v.x + 1) * W) / 2),
        y = Math.round(((1 - v.y) * H) / 2)
      if (x >= 0 && x < W && y >= 0 && y < H)
        pixels.fill(245, 3 * (y * W + x), 3 * (y * W + x + 1))
    }
  })
  frames.push(pixels)
}
const m = studio(canvas, noop, {
  render,
  setSize: noop,
  setPixelRatio: noop,
  dispose: noop,
})
m.variant(0, 'Nº 1712')
if (review) {
  const dir = fs.mkdtempSync('docs/provas/cpu-')
  const raw = { width: W, height: H, channels: 3 }
  async function save(name, options = {}) {
    shot = options
    m.draw({ ...options, still: true })
    await sharp(frames.pop(), { raw })
      .png()
      .toFile(dir + '/' + name + '.png')
  }
  const q = Math.PI / 2
  for (const [name, opts] of [
    ['01-frente', {}],
    ['02-verso', { angle: Math.PI }],
    ['03-esquerda', { angle: q }],
    ['04-direita', { angle: -q }],
    ['05-obliqua', { angle: q / 2 }],
    ['06-topo', { eye: [0, 6, 0], target: [0, 0, 0], top: true }],
    ['07-relevo', { eye: [-0.86, 0.42, 2.85], target: [-0.46, 0.22, 0.64] }],
    ['08-tampa', { eye: [0.6, 3.4, 1.8], target: [0, 1.52, 0] }],
    ['09-base', { eye: [0.63, -0.97, 3.9], target: [0, -1.1, 0.52] }],
    ['10-sem-tampa', { open: 1 }],
    ['11-estojo', { unbox: 1 }],
  ])
    await save(name, opts)
  if (process.argv.includes('--spin')) {
    for (let i = 0; i < 120; i++)
      await save('giro-' + String(i).padStart(3, '0'), {
        angle: (2 * Math.PI * i) / 120,
      })
  }
  m.dispose()
  console.log('Provas de geometria CPU sem materiais WebGL', dir)
} else {
  for (const options of [
    { bloom: 0.25 },
    { bloom: 1 },
    {},
    { open: 1 },
    { split: 1 },
    { macro: 1, angle: 0.74, zoom: 2.45 },
    ...[0, 0.55, 1, 1.5, 2, 3].map((unbox) => ({ unbox })),
  ]) {
    if (options.macro) m.spray()
    time += options.macro ? 80 : 100
    m.draw({ ...options, still: true })
  }
  m.dispose()
  const raw = { width: W, height: H, channels: 3 }
  fs.mkdirSync('docs/provas', { recursive: true })
  await sharp({
    create: { width: W * 4, height: H * 3, channels: 3, background: '#fff' },
  })
    .composite(
      frames.map((input, i) => ({
        input,
        raw,
        left: (i % 4) * W,
        top: Math.floor(i / 4) * H,
      })),
    )
    .png()
    .toFile('docs/provas/geometria.png')
  console.log(frames.length, 'quadros de geometria')
}
