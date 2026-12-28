// Damped free surface. Solve in bottle coordinates, constraining the rim below the shoulder.
export function surface() {
  let x = 0,
    z = 0,
    vx = 0,
    vz = 0,
    last = 0
  return function update(now, tilt, angle, still, pitch = 0.075) {
    const dt = Math.min(0.06, Math.max(0, (now - last) / 1000))
    last = now
    const tx = -Math.tan(tilt),
      tz = Math.tan(pitch)
    if (still) {
      x = tx
      z = tz
      vx = vz = 0
    }
    for (let t = dt; t > 0; t -= 1 / 120) {
      const h = Math.min(t, 1 / 120)
      vx += (120 * (tx - x) - 11 * vx) * h
      vz += (120 * (tz - z) - 11 * vz) * h
      x += vx * h
      z += vz * h
    }
    const k = Math.min(1, 0.245 / Math.max(0.001, Math.hypot(x, z)))
    return {
      a: k * (x * Math.cos(angle) - z * Math.sin(angle)),
      b: k * (x * Math.sin(angle) + z * Math.cos(angle)),
      ripple: Math.min(0.014, 0.009 * Math.hypot(vx, vz)),
      phase: now * 0.011,
      active:
        Math.abs(x - tx) + Math.abs(z - tz) + Math.abs(vx) + Math.abs(vz) >
        0.002,
    }
  }
}
export function focus(p) {
  const clamp = (x) => Math.max(0, Math.min(1, x))
  const mix = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
  const t = clamp((p - 2.21) / 1.29)
  const travel = 1 - mix((t - 0.822) / 0.178)
  return {
    t,
    travel,
    show: mix((t - 0.9) / 0.1),
    field: 1 - mix((t - 0.69) / 0.175),
    focus: mix((t - 0.813) / 0.187),
    caption: 1 - mix((t - 0.59) / 0.11),
    distance: travel * (1 - mix((t - 0.66) / 0.19) * 0.56),
  }
}
