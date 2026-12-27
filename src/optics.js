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
  const smooth = (x) => ((x = Math.max(0, Math.min(1, x))), x * x * (3 - 2 * x))
  const slide = smooth((p - 2.19) / 0.56),
    fall = smooth((p - 2.75) / 0.43),
    iris = smooth((p - 3.03) / 0.37)
  return {
    slide,
    fall,
    iris,
    x: 37 + 18 * slide + 12 * fall,
    y: 35 + 15 * slide - 4 * Math.sin(slide * Math.PI) + 15 * fall ** 2,
  }
}
