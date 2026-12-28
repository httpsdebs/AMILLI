// Macro coordinates are pixels of the approved 941 × 1672 negative.
// Only the water surface changes shape. The lens samples the same negative
// on both sides of the lip, independently of device resolution.
const clamp = (x) => Math.max(0, Math.min(x, 1));
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const bell = (x) => Math.exp(-x * x);
export function waterLens(canvas, src, refresh) {
  const photo = new Image(),
    ctx = canvas.getContext("2d");
  const film = document.createElement("canvas"),
    glass = document.createElement("canvas");
  const lens = glass.getContext("2d");
  let pixels, last;
  photo.onload = () => {
    film.width = photo.width;
    film.height = photo.height;
    const f = film.getContext("2d");
    f.drawImage(photo, 0, 0);
    pixels = f.getImageData(0, 0, film.width, film.height).data;
    refresh();
  };
  photo.src = src;
  // One axisymmetric body of water, described by its half width at every
  // height (canvas px). The same shader serves the drop, the thread and the
  // bead that stays on the petal.
  function water(
    x,
    top,
    length,
    r,
    width,
    opacity,
    scale,
    ax,
    ay,
    glow,
    slant,
  ) {
    if (r < 0.75 || opacity <= 0 || length < 1) return;
    const w = Math.ceil(2.6 * r + 4),
      h = Math.ceil(length + 4);
    if (glass.width < w || glass.height < h) {
      glass.width = w + 8;
      glass.height = h + 8;
    }
    const out = lens.createImageData(w, h);
    for (let j = 0; j < h; j++) {
      const py = j - 1.5;
      if (py <= 0 || py >= length) continue;
      const half = width(py);
      if (half <= 0.35) continue;
      const slope = (width(py + 0.6) - width(py - 0.6)) / 1.2;
      // position inside the main body, used for the refracted image
      const u = clamp((py - (length - 2 * r)) / (2 * r));
      for (let i = 0; i < w; i++) {
        const dx = i + 0.5 - w / 2,
          dist = half - Math.abs(dx);
        if (dist < -0.4) continue;
        const b = dx / r;
        const nx = Math.max(-1, Math.min(1, dx / half));
        const nz = Math.sqrt(1 - nx * nx),
          norm = Math.hypot(1, slope);
        const X = nx / norm,
          Y = -slope / norm,
          Z = nz / norm;
        const f = (1 - Z) ** 2;
        const vx = Math.round(ax - (r / scale) * (b * 0.78 + X * Z * 2.2));
        const vy = Math.round(
          ay + 62 - (r / scale) * ((u - 0.5) * 3.3 + Y * Z * 4),
        );
        const k =
          4 *
          (Math.min(film.width - 1, Math.max(0, vx)) +
            film.width * Math.min(film.height - 1, Math.max(0, vy)));
        const high =
          bell((X + 0.53) * 9) * bell((Y + 0.54) * 14) +
          0.63 * bell((X + 0.62) * 17) * bell((Y + 0.37) * 6);
        const rim =
          143 * f +
          90 * bell((Y - 0.76) * 8) * bell((X + 0.24) * 1.7) +
          66 * bell((X + 0.88) * 10);
        // Against the petal the meniscus follows the slope of the lip.
        // thin water catches more light than a full drop
        const lift = glow + 0.9 * clamp(1 - half / (0.55 * r));
        const along = slant
          ? clamp((py + slant * dx) / Math.max(1, 0.4 * r))
          : clamp(py);
        const shadow = 1 - (slant ? 0.3 * bell((py / r) * 2) : 0);
        const m = 4 * (j * w + i);
        for (let c = 0; c < 3; c++)
          out.data[m + c] =
            shadow *
            ((pixels[k + c] * 0.86 + [19, 22, 19][c] * lift) * (1 - f) +
              rim * lift +
              high * 224);
        out.data[m + 3] = 255 * along * clamp(dist + 0.5) * clamp(length - py);
      }
    }
    // Clear first: scaled drawImage would otherwise bleed older pixels.
    lens.clearRect(0, 0, glass.width, glass.height);
    lens.putImageData(out, 0, 0);
    ctx.globalAlpha = opacity;
    ctx.drawImage(glass, 0, 0, w, h, x - w / 2, top - 1.5, w, h);
    ctx.globalAlpha = 1;
  }
  const sphere = (r, cy) => (y) =>
    Math.sqrt(Math.max(0, r * r - (y - cy) ** 2));
  // Rounds the corner where the thread enters the drop, as surface tension does.
  // The profile is sampled densely and averaged, so no facets show.
  function smooth(d, end, f) {
    const span = Math.ceil(end + d) + 2,
      raw = Float32Array.from({ length: span + 1 }, (_, y) => f(y)),
      n = Math.max(1, Math.round(d));
    const soft = raw.map((_, y) => {
      let sum = 0,
        total = 0;
      for (let k = -n; k <= n; k++) {
        const weight = n + 1 - Math.abs(k);
        sum += weight * raw[Math.max(0, Math.min(span, y + k))];
        total += weight;
      }
      return sum / total;
    });
    return (y) => {
      const blend = clamp((end - y) / d);
      if (!blend || y < 0) return f(y);
      const i = Math.floor(y),
        v = soft[i] + (soft[i + 1] - soft[i]) * (y - i);
      return f(y) + (v - f(y)) * blend;
    };
  }
  return (t, W, H, low) => {
    if (!pixels) return;
    const key = [t, W, H, low, devicePixelRatio].join("/");
    if (last === key) return;
    last = key;
    const d = Math.min(
      devicePixelRatio,
      low ? 1 : 2,
      Math.sqrt(((low ? 1.35 : 2.35) * 1e6) / (W * H)),
    );
    const w = Math.round(W * d),
      h = Math.round(H * d);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.clearRect(0, 0, w, h);
    const mobile = w <= h,
      approach = ease(t / 0.58),
      release = clamp((t - 0.65) / 0.2);
    const follow = ease((t - 0.65) / 0.32),
      pull = ease((t - 0.67) / 0.21);
    const s =
      (mobile
        ? Math.max(w / 941, h / 1672) * 1.06
        : Math.max(h / 1570, Math.min((0.72 * w) / 941, 1.1 * d))) *
      (1 + approach * 0.29);
    const ax = 467,
      ay = 858;
    const x = mobile ? w * (0.497 - 0.028 * approach) : s * ax * 0.925;
    const initial = h * (0.497 + 0.026 * approach),
      y = initial - h * follow * 0.59;
    const left = x - ax * s,
      top = y - ay * s;
    if (follow < 1) {
      ctx.save();
      if (!low && follow > 0.04)
        ctx.filter = "blur(" + Math.min(6, follow * 6 * d) + "px)";
      ctx.drawImage(photo, left, top, 941 * s, 1672 * s);
      ctx.filter = "none";
      ctx.globalCompositeOperation = "destination-in";
      function fade(x1, y1, x2, y2) {
        const g = ctx.createLinearGradient(x1, y1, x2, y2);
        g.addColorStop(0, "#000");
        g.addColorStop(1, "#0000");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
      if (!mobile) fade(left + 583 * s, 0, left + 932 * s, 0);
      fade(0, y + 190 * s, 0, Math.min(y + 740 * s, top + 1660 * s));
      ctx.globalAlpha = 1 - ease((t - 0.815) / 0.106);
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
    if (t < 0.21 || t >= 0.94) return;
    for (const [dx, dy, size, delay] of [
      [-28, -28, 7, 0.21],
      [20, -49, 9, 0.28],
      [-47, -6, 5, 0.33],
    ]) {
      const q = ease((t - delay) / 0.21);
      if (!q || q === 1) continue;
      const r = s * size * (0.83 + 0.17 * q);
      water(
        x + dx * s * (1 - q),
        y + dy * s * (1 - q) - r * 2.4,
        2 * r,
        r,
        sphere(r, r),
        Math.sin(Math.PI * q) * 0.78,
        s,
        ax + dx * (1 - q),
        ay + dy * (1 - q),
        1,
        0,
      );
    }
    const mass = ease((t - 0.29) / 0.27);
    const size =
      (mobile ? Math.min(0.051 * w, 36 * s) : Math.min(0.044 * h, 42 * s)) *
      Math.cbrt(mass);
    if (size < 0.75) return;
    // 1. the drop sags on a thread that thins, 2. the thread snaps,
    // 3. a bead springs back to the petal while the free drop wobbles and falls.
    const SNAP = 0.66;
    const sag = clamp((t - 0.49) / (SNAP - 0.49));
    const after = Math.max(0, t - SNAP);
    const fall = clamp(after / 0.19);
    const r = size * (1 - 0.08 * fall);
    const lip = y - 2;
    const gap = r * (0.04 + 1.5 * sag ** 2.2);
    const appear = ease((t - 0.29) / 0.06);
    // It melts into the rising cap instead of hovering over the bottle.
    const gone = 1 - ease((t - 0.81) / 0.05);
    const glow = 1 + 0.45 * clamp(after / 0.1);
    const xx = x + ease(fall) * ((mobile ? 0.5 : 0.623) * w - x);
    if (t < SNAP) {
      // Half width of the contact patch and of the narrowest point.
      const patch = r * (0.66 - 0.28 * sag);
      const waist = r * 0.5 * (1 - sag) ** 0.7;
      // Gravity stretches the hanging drop into a pear.
      const stretch = 1 + 0.14 * sag ** 2;
      const ry = r * stretch,
        rx = r / Math.sqrt(stretch);
      const cy = gap + ry;
      water(
        x,
        lip,
        cy + ry,
        r,
        smooth(0.3 * r, cy, (py) => {
          const bulb = rx * Math.sqrt(Math.max(0, 1 - ((py - cy) / ry) ** 2));
          if (py >= cy) return bulb;
          const v = clamp(py / cy);
          const thread =
            waist + (patch - waist) * (1 - v) ** 3 + rx * 0.22 * v ** 4;
          // Fillet: the thread melts into the drop without a corner.
          return bulb + thread * (1 - bulb / rx) ** 2;
        }),
        appear,
        s,
        ax,
        ay,
        1 + 0.25 * sag,
        0.6 * (1 - sag),
      );
      return;
    }
    // The bead left behind retracts into the lip and stays with the petal.
    const spring = Math.exp(-after / 0.025);
    const beadR = size * 0.34;
    const beadL = beadR * (0.85 + 1.7 * spring);
    water(
      x,
      lip,
      beadL,
      beadR,
      (py) => beadR * Math.sqrt(Math.max(0, 1 - (py / beadL) ** 2)),
      (1 - ease((t - 0.69) / 0.05)) * 0.95,
      s,
      ax,
      ay,
      1.2,
      0.45,
    );
    // Surface tension pulls the tail in and the free drop rings a few times.
    const wobble = 0.17 * Math.exp(-after / 0.05) * Math.cos(after * 105);
    const tail = r * 0.6 * spring;
    const ry = r * (1 + wobble),
      rx = r / Math.sqrt(1 + wobble);
    // Gravity: starts at rest and keeps accelerating.
    const centre = initial - 2 + r * 2.68 + h * 0.3 * fall ** 2;
    const cy = tail + ry;
    water(
      xx,
      centre - cy,
      cy + ry,
      r,
      (py) => {
        const body = rx * Math.sqrt(Math.max(0, 1 - ((py - cy) / ry) ** 2));
        if (py >= cy || tail < 0.5) return body;
        return Math.max(body, rx * clamp(py / cy) ** 1.7);
      },
      gone,
      s,
      ax,
      ay + release * 65,
      glow,
      0,
    );
  };
}
