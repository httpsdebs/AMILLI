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
import { names } from '../src/data.js'
import * as T from 'three'
import { fits } from '../src/encaixe.js'
// Cut at actuator height, project every remaining triangle onto XZ. Include
// edge interiors and polygons crossing the centre, even on angled stoppers.
function checkClearance(cap, valve, id) {
  const [x, y, , , r, h] = fits[id]
  assert.equal(cap.parent, valve.parent)
  assert(!cap.parent.getObjectByName('Haste'))
  assert(cap.getObjectByName('Interior'))
  assert(Math.abs(valve.position.y - y) < 1e-6)
  let bottom = Infinity,
    min = Infinity
  const centre = new T.Vector3(x, 0, 0),
    closest = new T.Vector3()
  for (const mesh of cap.children) {
    const g = mesh.geometry,
      pos = g.attributes.position
    for (let j = 0; j < (g.index?.count ?? pos.count); j += 3) {
      const tri = [0, 1, 2].map((k) =>
        new T.Vector3()
          .fromBufferAttribute(pos, g.index ? g.index.getX(j + k) : j + k)
          .applyMatrix4(mesh.matrix),
      )
      const points = []
      let a = tri[2]
      for (const b of tri) {
        bottom = Math.min(bottom, b.y)
        if (b.y <= y + h !== a.y <= y + h)
          points.push(a.clone().lerp(b, (y + h - a.y) / (b.y - a.y)))
        if (b.y <= y + h) points.push(b)
        a = b
      }
      for (const v of points) v.y = 0
      for (let k = 2; k < points.length; k++) {
        const face = new T.Triangle(points[0], points[k - 1], points[k])
        if (face.getArea() > 1e-12) assert(!face.containsPoint(centre))
        for (const [a, b] of [
          [face.a, face.b],
          [face.b, face.c],
          [face.c, face.a],
        ]) {
          if (a.equals(b)) closest.copy(a)
          else new T.Line3(a, b).closestPointToPoint(centre, true, closest)
          min = Math.min(min, closest.distanceTo(centre))
        }
      }
    }
  }
  assert(Math.abs(bottom - y) < 1e-5, 'assentamento ' + bottom + ' vs ' + y)
  const maxRadius = Math.hypot(r + 0.002 + r * 0.023, r * 0.219)
  console.log(
    names[id],
    '· raio interno mínimo',
    min.toFixed(4),
    '· folga radial',
    (min - maxRadius).toFixed(4),
  )
  assert(min > maxRadius)
}
let phase, id, closedTip
const fixed = new Map()
const cameraCanvas = { clientWidth: 510, clientHeight: 470 }
function render(scene, camera) {
  scene.updateMatrixWorld()
  camera.updateMatrixWorld()
  const model = scene.getObjectByName(id === 0 ? 'Heritage' : names[id])
  assert(model.visible)
  const valve = model.getObjectByName('Válvula')
  const cap = scene.getObjectByName(
    id === 0 ? 'Tampa 1712' : 'Tampa ' + names[id],
  )
  const box = scene.getObjectByName('Berço ' + names[id])
  assert(box)
  assert.equal(
    box.parent.visible,
    phase === 'case' ||
      phase === 'closed' ||
      phase === 'pull' ||
      phase === 'restore',
  )
  const origin = valve.getWorldPosition(valve.position.clone())
  if (phase === 'case') {
    fixed.set(id, origin.z)
    const label = model.getObjectByName(id === 0 ? 'Marfim' : 'Rótulo')
    assert(label.material.map)
    model.traverse((m) => {
      if (!m.isMesh) return
      m.geometry.computeBoundingBox()
      const { min, max } = m.geometry.boundingBox
      assert(Number.isFinite(min.length() + max.length()))
    })
  }
  if (phase === 'body') {
    assert(origin.z > fixed.get(id) + 2.5)
    closedTip = cap.position.y
    checkClearance(cap, valve, id)
  }
  if (phase === 'open') {
    assert.equal(valve.position.y, fits[id][1])
    assert(Math.abs(cap.position.y - closedTip - fits[id][8]) < 1e-6)
  }
  if (phase === 'spray') {
    assert(valve.position.y < fits[id][1] - 0.02)
    assert.equal(cap.position.y, fits[id][8])
    assert.equal(valve.parent.getObjectByName('Colar').position.y, 0)
  }
  if (phase === 'restore') assert.equal(valve.position.y, fits[id][1])
  if (phase === 'spray') {
    let plume = false
    scene.traverseVisible((o) => {
      if (o.isPoints && o.geometry.attributes.age) {
        const p = o.geometry.attributes.position
        for (let j = 0; j < 100; j++)
          if (
            o.geometry.attributes.age.getX(j) > 0 &&
            Number.isFinite(p.getZ(j))
          )
            plume = true
      }
    })
    assert(plume)
  }
}
const app = studio(cameraCanvas, noop, {
  render,
  setSize: noop,
  setPixelRatio: noop,
  dispose: noop,
})
for (id = 0; id < 5; id++) {
  app.variant(id, names[id])
  for (const [step, unbox, open, angle] of [
    ['closed', 0],
    ['case', 1],
    ['pull', 1.42],
    ['body', 2],
    ['mid', 2, 0.29],
    ['back', 2, 0.14],
    ['open', 2, 1],
    ['spray', 2, 1, 0.52],
    ['label', 3],
    ['spin', -1, 0, 1.57],
    ['restore', 0],
  ]) {
    phase = step
    if (step === 'spray') {
      assert(app.spray())
      assert(!app.spray())
    }
    time += 135
    app.draw({ unbox, open, angle })
    if (!open || open < 0.95) assert(!app.spray())
  }
  console.log(
    names[id],
    '· berço, retirada, tampa, borrifada, rótulo, giro e retorno OK',
  )
  time += 2000
}
app.dispose()
