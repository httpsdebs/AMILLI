import { build } from 'esbuild'
import assert from 'node:assert/strict'
import * as T from 'three'
import { surface } from '../src/optics.js'
const bundle = await build({
  entryPoints: ['src/heritage.js'],
  bundle: true,
  format: 'esm',
  write: false,
})
const { heritage } = await import(
  'data:text/javascript;base64,' +
    Buffer.from(bundle.outputFiles[0].contents).toString('base64')
)
const noop = () => {}
globalThis.document = {
  createElement: () => ({
    getContext: () => new Proxy({}, { get: () => noop }),
  }),
}
const group = new T.Group()
const { root, jar, cap, ring, liquid, update } = heritage(group, noop)
const bounds = (o) => new T.Box3().setFromObject(o)
const shell = bounds(jar),
  lily = bounds(root.getObjectByName('Lírio esculpido')),
  paper = bounds(root.getObjectByName('Marfim'))
assert(Math.abs(shell.max.x - 1) < 0.0001 && Math.abs(shell.min.x + 1) < 0.0001)
assert(Math.abs(bounds(cap).max.y - shell.min.y - 677 / 210) < 0.0001)
assert(
  lily.max.z > shell.max.z + 0.03 && lily.min.x < -0.7 && paper.min.x > -0.21,
)
const pos = root.getObjectByName('Lírio esculpido').geometry.attributes.position
for (let i = 0; i < pos.count; i++) {
  const x = pos.getX(i),
    y = pos.getY(i)
  assert(
    !(
      x >= paper.min.x &&
      x <= paper.max.x &&
      y >= paper.min.y &&
      y <= paper.max.y
    ),
    'Contato com rótulo',
  )
}
const v = liquid.geometry.attributes.position
for (const hz of [24, 60, 120]) {
  const balance = surface()
  for (let i = 0; i <= hz * 3; i++) {
    const t = i / hz
    update(
      balance(t * 1000, 0.19 * Math.sin(t * 12), t * 6, false, 0.012),
      0,
      0,
      0,
    )
    for (let k = 0; k < v.count; k++) {
      const x = Math.abs(v.getX(k)) * 210,
        z = Math.abs(v.getZ(k)) * 210,
        y = 465 - 210 * v.getY(k)
      if (y > 320) continue
      const rise = Math.max(0, 293 - y)
      assert(x <= 168 - (46 / 59) * rise && z <= 83 - (15 / 59) * rise)
      assert(x + z <= 236 - (63 / 59) * rise + 0.01)
    }
  }
}
update({ a: 0, b: 0, ripple: 0, phase: 0 }, 1, 0, 0)
assert(bounds(cap).min.y > bounds(ring).max.y + 0.5)
console.log(
  'Heritage · dimensões, relevo, rótulo, tampa e líquido a 24/60/120 Hz OK',
)
// Anatomy: three parts (cap, pump, glass) with clear air between them.
update({ a: 0, b: 0, ripple: 0, phase: 0 }, 0, 1, 0)
group.updateMatrixWorld(true)
assert(bounds(ring).min.y > bounds(jar).max.y + 0.3)
assert(bounds(cap).min.y > bounds(root.getObjectByName('Válvula')).max.y)
update({ a: 0, b: 0, ripple: 0, phase: 0 }, 0, 0, 0)
