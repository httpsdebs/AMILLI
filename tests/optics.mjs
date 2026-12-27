import { surface, focus } from '../src/optics.js'
import assert from 'node:assert/strict'
for (const fps of [24, 60, 120]) {
  const update = surface()
  let last
  for (let frame = 0; frame <= fps * 5; frame++) {
    last = update(
      (frame * 1000) / fps,
      frame < fps ? 0.19 : 0,
      frame / fps,
      false,
    )
    assert(0.342 + Math.hypot(last.a, last.b) * 0.91 + last.ripple < 0.6)
  }
  assert(!last.active)
  assert(Math.abs(Math.hypot(last.a, last.b) - Math.tan(0.075)) < 0.0001)
}
const forward = Array.from({ length: 501 }, (_, i) => focus(i / 100))
for (let i = 500; i >= 0; i--) assert.deepEqual(forward[i], focus(i / 100))
console.log('Superfície a 24, 60 e 120 Hz e trajetória reversível OK')
