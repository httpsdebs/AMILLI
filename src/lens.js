// Macro coordinates are pixels of the approved 941 × 1672 negative.
// Only the water surface changes shape. The lens samples the same negative
// on both sides of the lip, independently of device resolution.
const clamp = (x) => Math.max(0, Math.min(x, 1))
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const bell = (x) => Math.exp(-x * x)
export function waterLens(canvas, src, refresh) {
  const photo = new Image(),
    ctx = canvas.getContext('2d')
  const film = document.createElement('canvas'),
    glass = document.createElement('canvas')
  const lens = glass.getContext('2d')
  let pixels, last
  photo.onload = () => {
    film.width = photo.width
    film.height = photo.height
    const f = film.getContext('2d')
    f.drawImage(photo, 0, 0)
    pixels = f.getImageData(0, 0, film.width, film.height).data
    refresh()
  }
  photo.src = src
  function water(x, y, r, length, neck, contact, opacity, scale, ax, ay, glow = 1) {
    if (r < 0.75 || opacity <= 0) return
    const w = Math.ceil(2 * r + 4),
      h = Math.ceil(length + 4)
    if (glass.width < w || glass.height < h) {
      glass.width = w + 8
      glass.height = h + 8
    }
    const out = lens.createImageData(w, h)
    // Horizontal cross sections of a suspended drop. The last bridge of
    // water pinches off before surface tension rounds the free end.
    function section(u) {
      const a = clamp((u - neck * 0.28) / (1 - neck * 0.28))
      return Math.max(
        0.001,
        Math.hypot(
          2 * Math.sqrt(a * (1 - a)) * (1 - neck * 0.16 * (1 - a)),
          contact * Math.max(0, 1 - u * 2.8),
          neck * 0.1 * bell((u - 0.21) * 6),
        ),
      )
    }
    for (let j = 0; j < h; j++) {
      const u = (j - 1.5) / length
      if (u <= 0 || u >= 1) continue
      const radius = section(u)
      const slope =
        ((section(u + 0.005) - section(u - 0.005)) * 100 * r) / length
      for (let i = 0; i < w; i++) {
        const b = (i + 0.5 - w / 2) / r,
          dist = (radius - Math.abs(b)) * r
        if (dist < -0.4) continue
        const nx = Math.max(-1, Math.min(1, b / radius))
        const nz = Math.sqrt(1 - nx * nx),
          norm = Math.hypot(1, slope)
        const X = nx / norm,
          Y = -slope / norm,
          Z = nz / norm
        const f = (1 - Z) ** 2
        const vx = Math.round(ax - (r / scale) * (b * 0.78 + X * Z * 2.2))
        const vy = Math.round(
          ay + 62 - (r / scale) * ((u - 0.5) * 3.3 + Y * Z * 4),
        )
        const k =
          4 *
          (Math.min(film.width - 1, Math.max(0, vx)) +
            film.width * Math.min(film.height - 1, Math.max(0, vy)))
        const high =
          bell((X + 0.53) * 9) * bell((Y + 0.54) * 14) +
          0.63 * bell((X + 0.62) * 17) * bell((Y + 0.37) * 6)
        const rim =
          143 * f +
          90 * bell((Y - 0.76) * 8) * bell((X + 0.24) * 1.7) +
          66 * bell((X + 0.88) * 10)
        // The leading edge follows the slope of the lip and dissolves into
        // its penumbra. A rigid horizontal cap would sever the meniscus.
        const along = contact
          ? clamp((u * length + contact * r * (b * 2 - 0.28)) / (0.4 * r))
          : 1
        const shadow = 1 - contact * 0.37 * bell(u * 6)
        const m = 4 * (j * w + i)
        for (let c = 0; c < 3; c++)
          out.data[m + c] =
            shadow *
            ((pixels[k + c] * 0.86 + [19, 22, 19][c] * glow) * (1 - f) +
              rim * glow +
              high * 224)
        out.data[m + 3] =
          255 *
          along *
          clamp(dist + 0.5) *
          clamp(u * length) *
          clamp((1 - u) * length)
      }
    }
    lens.putImageData(out, 0, 0)
    ctx.globalAlpha = opacity
    ctx.drawImage(glass, 0, 0, w, h, x - w / 2, y - 2, w, h)
    ctx.globalAlpha = 1
  }
  return (t, W, H, low) => {
    if (!pixels) return
    const key = [t, W, H, low, devicePixelRatio].join('/')
    if (last === key) return
    last = key
    const d = Math.min(
      devicePixelRatio,
      low ? 1 : 2,
      Math.sqrt(((low ? 1.35 : 2.35) * 1e6) / (W * H)),
    )
    const w = Math.round(W * d),
      h = Math.round(H * d)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    ctx.clearRect(0, 0, w, h)
    const mobile = w <= h,
      approach = ease(t / 0.58),
      release = clamp((t - 0.65) / 0.2)
    const follow = ease((t - 0.65) / 0.32),
      pull = ease((t - 0.67) / 0.21)
    const s =
      (mobile
        ? Math.max(w / 941, h / 1672) * 1.06
        : Math.max(h / 1570, Math.min((0.72 * w) / 941, 1.1 * d))) *
      (1 + approach * 0.29)
    const ax = 467,
      ay = 858
    const x = mobile ? w * (0.497 - 0.028 * approach) : s * ax * 0.925
    const initial = h * (0.497 + 0.026 * approach),
      y = initial - h * follow * 0.59
    const left = x - ax * s,
      top = y - ay * s
    if (follow < 1) {
      ctx.save()
      if (!low && follow > 0.04)
        ctx.filter = 'blur(' + Math.min(6, follow * 6 * d) + 'px)'
      ctx.drawImage(photo, left, top, 941 * s, 1672 * s)
      ctx.filter = 'none'
      ctx.globalCompositeOperation = 'destination-in'
      function fade(x1, y1, x2, y2) {
        const g = ctx.createLinearGradient(x1, y1, x2, y2)
        g.addColorStop(0, '#000')
        g.addColorStop(1, '#0000')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, w, h)
      }
      if (!mobile) fade(left + 583 * s, 0, left + 932 * s, 0)
      fade(0, y + 190 * s, 0, Math.min(y + 740 * s, top + 1660 * s))
      ctx.globalAlpha = 1 - ease((t - 0.815) / 0.106)
      ctx.fillRect(0, 0, w, h)
      ctx.restore()
    }
    if (t < 0.21 || t >= 0.94) return
    for (const [dx, dy, size, delay] of [
      [-28, -28, 7, 0.21],
      [20, -49, 9, 0.28],
      [-47, -6, 5, 0.33],
    ]) {
      const q = ease((t - delay) / 0.21)
      if (!q || q === 1) continue
      const r = s * size * (0.83 + 0.17 * q)
      water(
        x + dx * s * (1 - q),
        y + dy * s * (1 - q) - r * 1.4,
        r,
        1.65 * r,
        0,
        0,
        Math.sin(Math.PI * q) * 0.78,
        s,
        ax + dx * (1 - q),
        ay + dy * (1 - q),
      )
    }
    const mass = ease((t - 0.29) / 0.27),
      stretch = ease((t - 0.47) / 0.18)
    const recovery = ease((t - 0.65) / 0.085),
      neck = stretch * (1 - recovery)
    const contact = (0.64 - 0.13 * stretch) * (1 - ease((t - 0.56) / 0.09))
    const size =
      (mobile ? Math.min(0.051 * w, 36 * s) : Math.min(0.044 * h, 42 * s)) *
      Math.cbrt(mass)
    // The same drop all the way down: it keeps its volume after letting go.
    const r = (size * (1 - 0.08 * pull)) / Math.sqrt(1 + 0.3 * neck)
    const len = 2 * r * (1 + 0.76 * neck - 0.19 * contact + 0.16 * pull)
    const xx = x + pull * ((mobile ? 0.5 : 0.623) * w - x)
    // Screen space: the camera drifts past the petal, but the drop only falls.
    const yy =
      initial +
      h * 0.27 * clamp((t - 0.65) / 0.2) ** 1.6 +
      recovery * size * 0.6
    water(
      xx,
      yy - r * contact * 0.43,
      r,
      len,
      neck,
      contact,
      // It melts into the rising cap instead of hovering over the bottle.
      (1 - ease((t - 0.81) / 0.05)) * ease((t - 0.29) / 0.06),
      s,
      ax,
      ay + release * 65,
      1 + 0.45 * release,
    )
  }
}
