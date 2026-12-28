import { lens as embedded } from 'virtual:amilli'
// Frasco Nº 1712 pré-renderizado em camadas (corpo, válvula, tampa) no mesmo enquadramento.
const NOZZLE = { x: 0.5, y: 0.207 }
export function bottle(parent) {
  const base = import.meta.env.BASE_URL + 'images/frasco-'
  const part = (name) => embedded['frasco-' + name] || base + name + '.webp'
  const el = document.createElement('div')
  el.id = 'bottle'
  el.hidden = true
  el.setAttribute('role', 'img')
  el.setAttribute(
    'aria-label',
    'Frasco Nº 1712: vidro transparente, líquido dourado, rótulo marfim e tampa dourada',
  )
  el.innerHTML =
    '<div class="pack"><img class="body" src="' +
    part('body') +
    '" alt=""><img class="pump" src="' +
    part('pump') +
    '" alt=""><img class="cap" src="' +
    part('cap') +
    '" alt=""><canvas width="700" height="1100"></canvas></div>'
  parent.append(el)
  const pack = el.firstChild,
    pump = el.querySelector('.pump'),
    cap = el.querySelector('.cap'),
    ctx = el.querySelector('canvas').getContext('2d')
  let shown = 0,
    press = 0,
    apart = 0,
    away = 0,
    raf = 0,
    ready = false,
    last = -Infinity
  function layout() {
    cap.style.transform = 'translateY(' + -shown * 15.5 + '%)'
    // In the anatomy view the cap stays in sight as one of the three parts.
    cap.style.opacity = 1 - (Math.max(0, away - 0.62) / 0.38) * (1 - apart)
    pump.style.transform = 'translateY(' + (press - apart * 7.5) + '%)'
  }
  function spray() {
    if (!ready || performance.now() - last < 370) return
    last = performance.now()
    cancelAnimationFrame(raf)
    const x = NOZZLE.x * 700,
      y = NOZZLE.y * 1100
    const drops = Array.from({ length: 650 }, () => {
      const a = -0.16 + (Math.random() - 0.5) * 0.62,
        v = 170 + Math.random() * 420
      return {
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        born: Math.random() * 0.28,
        size: 1 + Math.random() ** 3 * 5,
      }
    })
    const start = performance.now()
    ;(function frame(now) {
      const t = (now - start) / 1000
      ctx.clearRect(0, 0, 700, 1100)
      press = 1.34 * Math.max(0, Math.min(1, t / 0.075, (0.34 - t) / 0.214))
      layout()
      for (const d of drops) {
        const k = t - d.born - 0.07
        if (k <= 0 || k > 1.25) continue
        const s = ((1 - Math.exp(-3.2 * k)) / 3.2) * 2.1
        ctx.globalAlpha = Math.max(0, 1 - k / 1.25) * (d.size > 3 ? 0.16 : 0.62)
        ctx.fillStyle = '#fff4d6'
        ctx.beginPath()
        ctx.arc(
          x + d.vx * s,
          y + 14 + d.vy * s + 38 * k * k,
          d.size * (1 + k * 2.2),
          0,
          7,
        )
        ctx.fill()
      }
      if (t < 1.6) raf = requestAnimationFrame(frame)
      else ctx.clearRect(0, 0, 700, 1100)
    })(start)
  }
  layout()
  return {
    el,
    spray,
    update({ open, split, macro, zoom, still }) {
      shown = Math.max(open, split, macro)
      apart = split
      away = Math.max(open, macro)
      ready = macro > 0.97 && !still
      if (!ready && raf) {
        cancelAnimationFrame(raf)
        raf = press = 0
        ctx.clearRect(0, 0, 700, 1100)
      }
      pack.style.transform =
        'translateY(' +
        shown * 2 +
        '%) scale(' +
        zoom * (1 - 0.145 * shown) +
        ')'
      layout()
    },
  }
}
