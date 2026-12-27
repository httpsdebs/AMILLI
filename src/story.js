import { retorno } from './retorno'
import { lens as photos } from 'virtual:amilli'
import { focus } from './optics'
import { waterLens } from './lens'
import { bottle } from './bottle'
const $ = (s) => document.querySelector(s),
  clamp = (x) => Math.min(1, Math.max(0, x)),
  mix = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
export function story(state, image, layers) {
  const frame = $('.frame'),
    stage = $('#stage'),
    canvas = $('#model'),
    hero = $('#hero'),
    rail = $('.rail'),
    dew = $('#dew'),
    lens = $('#dew div')
  const pack = bottle(stage)
  const petal = retorno($('#retorno'))
  const resizeEnd = new ResizeObserver(schedule)
  for(const el of [document.body,$('#retorno'),$('footer')]) resizeEnd.observe(el)
  let galleryAngle = 0,
    opened = 0,
    last = 0,
    unbox = -1,
    destination = -1,
    from = -1,
    since = 0
  let lid=0,lidTarget=0,lastLid=0
  function unpack(step) {
    lid=lidTarget=0
    from = unbox < 0 ? 0 : unbox
    destination = step
    since = performance.now()
    if (step < 0) unbox = -1
    else if (unbox < 0) unbox = 0
    galleryAngle = tilt = 0
    schedule()
  }
  let model,
    loading,
    failed = false,
    scheduled = false,
    angle = 0,
    tilt = 0,
    target = 0,
    layer = -1,
    mode = 0,
    host = null,
    index = 0,
    title = '',
    drag,
    showGallery = false
  function schedule() {
    if (!scheduled && !document.hidden) {
      requestAnimationFrame(render)
      scheduled = true
    }
  }
  function fallback() {
    failed = true
    $('.portrait').onfallback?.()
    canvas.hidden = true
    $('#view')?.setAttribute('hidden', '')
    $('.portrait img').hidden = false
    schedule()
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    fallback()
  })
  canvas.addEventListener('webglcontextrestored', () => {
    failed = false
    canvas.hidden = false
    if (unbox >= 0) $('#exitGift').click()
    $('#view').hidden = false
    $('.portrait').onfallback?.()
    stage.classList.remove('poster')
    schedule()
  })
  function load() {
    if (loading || failed) return
    if (!canvas.getContext('webgl2', { alpha: true, antialias: false }))
      return fallback()
    loading = true
    import('./studio')
      .then(({ studio }) => {
        if (!canvas.getContext('webgl2', { alpha: true, antialias: false }))
          return fallback()
        const gl = canvas.getContext('webgl2'),
          ext = gl.getExtension('WEBGL_debug_renderer_info')
        if (
          ext &&
          /swiftshader|llvmpipe/i.test(
            gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
          ) &&
          state.profile === 'auto'
        )
          state.software()
        model = studio(canvas, schedule)
        model.variant(showGallery ? index : 0, showGallery ? title : 'Nº 1712')
        schedule()
      })
      .catch((e) => {
        console.warn(e)
        fallback()
      })
  }
  function visible(el, a) {
    el.style.opacity = clamp(a)
    el.style.visibility = a <= 0 ? 'hidden' : 'visible'
    el.inert = a < 0.45
  }
  function note(n) {
    layer = n
    $('#notes em').textContent = ['saída', 'coração', 'fundo'][n]
    $('#notes div').innerHTML = layers[n]
      .map(([name]) => '<button>' + name + '</button>')
      .join('')
    const buttons = $('#notes div').querySelectorAll('button')
    buttons.forEach(
      (b, j) =>
        (b.onclick = () => {
          buttons.forEach((a) => a.setAttribute('aria-pressed', a === b))
          $('#notes p').textContent = layers[n][j][1]
        }),
    )
    buttons[0].click()
  }
  $('#nextNote').onclick = () => note((layer + 1) % 3)

  const refract = waterLens(
    lens,
    photos.orvalho || import.meta.env.BASE_URL + 'images/orvalho.webp',
    image('1712'),
    schedule,
  )

  function render() {
    scheduled = false
    state.sample(performance.now())
    const h = frame.clientHeight,
      raw = scrollY / h,
      still = state.reduced,
      small = matchMedia('(max-aspect-ratio:1/1)').matches
    petal(still)
    const p = still
      ? [0, 1.85, 2.4, 3.56, 4.66, 5.8][
          Math.min(5, Math.floor(raw * 0.866 + 0.35))
        ]
      : raw
    const rect = $('#colecao').getBoundingClientRect(),
      gallery = host && rect.top < innerHeight * 0.7 && rect.bottom > 0
    $('header').style.background =
      raw > 0.25 ? 'linear-gradient(#09140ff2, #09140f88 65%, transparent)' : ''
    if ((raw > 0.03 && raw < 7) || host) load()
    if (!!gallery !== showGallery) {
      showGallery = !!gallery
      model?.variant(gallery ? index : 0, gallery ? title : 'Nº 1712')
      ;(gallery ? host : stage).append(canvas)
      if (!gallery) $('.portrait img').hidden = false
    }
    if (gallery) {
      canvas.hidden = failed
      if (unbox >= 0) {
        const f = still
          ? 1
          : mix(
              (performance.now() - since) /
                Math.max(540, Math.abs(destination - from) * 990),
            )
        unbox = from + (destination - from) * f
        if (f < 1) schedule()
      }
      if (model && !failed) {
        $('.portrait img').hidden = true
        const now=performance.now()
        lid=still?lidTarget:lid+(lidTarget-lid)*(1-Math.exp(-Math.min(70,now-lastLid)*.01))
        lastLid=now
        if(Math.abs(lidTarget-lid)>.001)schedule()
        else lid=lidTarget
        if (
          model.draw({
            open:lid,
            angle:galleryAngle+.52*lid,
            tilt,
            unbox,
            low: state.low,
            still,
            density: state.density,
          })
        )
          schedule()
      }
      return
    }
    if (raw > (still ? 6 : 7)) return
    const intro = 1 - mix((p - 0.08) * 2.22),
      bloom = mix((p - 0.91) / 0.97),
      toMacro = mix((p - 1.87) / 0.34)
    const { fall, iris, x, y, slide } = focus(p),
      show = mix((p - 3.23) / 0.29)
    const cx = small ? x - 17 * fall : x,
      cy = small ? y - 11 * slide : y
    const settle = small ? mix((p - 3.04) / 0.32) : 1
    const rectStage = small
      ? [0, 0.06 + 0.265 * (1 - settle), 1, 0.43]
      : [0.42, 0, 0.58, 1]
    // Measured on the approved 1536 × 1024 WebP. Keep the axis from the
    // calyx at (1230,695) to the upper lip at (823,151) through the handoff.
    const w = frame.clientWidth
    const travelBud = mix((p - .14) / .52)
    const scale = Math.max(w / 1536, hero.clientHeight / 1024)
    const baseX = (w - 1536 * scale) * (small ? .88 : .63) + 1230 * scale
    const baseY = hero.offsetTop + (hero.clientHeight - 1024 * scale) * (small ? 0 : .12) + 695 * scale
    const span = Math.min(.53 * h, .63 * w)
    const anchorX = w * .5 + span * .38
    const anchorY = h * .47 + span * .5
    const shift = 1 + travelBud * (span / (544 * scale) - 1)
    hero.style.transformOrigin = baseX + 'px ' + (baseY - hero.offsetTop) + 'px'
    hero.style.transform = `translate(${(anchorX-baseX)*travelBud}px,${(anchorY-baseY)*travelBud}px) scale(${shift})`
    const usePoster = !model || failed
    const dissolve = usePoster ? mix((p - .69) / .24) : mix((p - .63) / .3)
    const budOpacity = 1 - dissolve
    hero.classList.toggle('moving', travelBud > 0)
    hero.style.setProperty('--edgeFade',travelBud * (small ? 10 : 15) + '%')
    hero.style.filter = usePoster && dissolve > 0 && dissolve < 1
      ? 'blur(' + Math.sin(Math.PI * dissolve) * 10 + 'px)' : 'none'
    frame.style.setProperty('--garden', travelBud * (1-toMacro))
    frame.style.setProperty('--bud-opacity', String(budOpacity))
    visible(hero, budOpacity)
    visible($('#intro'), intro)
    visible(rail, intro)
    visible($('#bloom'), mix((p - 0.44) / 0.42) * (1 - toMacro))
    visible(dew, toMacro * (1 - mix((p - 3.12) / 0.31)))
    lens.style.left = cx + '%'
    lens.style.top = cy + '%'
    lens.style.transform =
      'translate(-50%,-50%) scale(' +
      (1 + 1.45 * fall) +
      ',' +
      (1 + 1.45 * fall + 0.52 * Math.sin(fall * Math.PI)) +
      ')'
    if (toMacro > 0 && iris < 1) refract(cx, cy, frame.clientWidth, h, fall)
    let flower = p < 2.23
    const opacity = flower ? (usePoster ? mix((p - .69) / .16) : mix((p - .54) / .09)) : mix((p - 2.98) / 0.22)
    visible(stage, opacity)
    if (flower && toMacro > 0)
      stage.style.clipPath =
        'ellipse(' +
        (1 - toMacro) * 108 +
        '% ' +
        (1 - toMacro) * 91 +
        '% at 37% 45%)'
    const [sx, sy, sw, sh] = rectStage
    if (!flower || !toMacro)
      stage.style.clipPath =
        flower || iris >= 1
          ? 'none'
          : `circle(${11 + iris * 136}vmin at ${(cx - 100 * sx) / sw}% ${(cy - 100 * sy) / sh}%)`
    stage.style.pointerEvents = p > 3.3 ? 'auto' : 'none'
    stage.style.width = flower ? '100%' : ''
    stage.style.left = flower ? '0' : ''
    stage.style.height = flower ? '100%' : ''
    stage.style.top = flower ? '0' : small ? sy * 100 + '%' : ''
    stage.classList.toggle('flower', flower)
    const live = !!model && !failed && (flower || !state.low)
    // CSS owns the entire poster on resize, chapter re-entry and context loss.
    stage.classList.toggle('poster', flower && !live && opacity > 0)
    stage.style.filter = flower && usePoster && dissolve > 0 && dissolve < 1
      ? 'blur(' + Math.sin(Math.PI * dissolve) * 10 + 'px)' : ''
    canvas.hidden = !live
    pack.el.hidden = flower || live
    $('#reveal').classList.toggle('flat', !live)
    const split = mix((p - 3.95) / 0.42) * (1 - mix((p - 5) / 0.38)),
      macro = mix((p - 5.25) / 0.46)
    visible($('#reveal'), show * (1 - mix((p - 3.87) / 0.32)))
    visible($('#notes'), mix((p - 4.19) / 0.22) * (1 - mix((p - 5.02) / 0.3)))
    visible($('#gesture'), mix((p - 5.35) / 0.29))
    const next = p < 4.69 ? 0 : p < 4.91 ? 1 : 2
    if (mode !== next || layer < 0) {
      mode = next
      note(mode)
    }
    $('#fog').style.opacity = still
      ? 0
      : Math.sin(Math.PI * clamp((p - 5.92) / 0.86)) * 0.85
    if (!flower && live && opacity > 0) {
      const now = performance.now(),
        dt = Math.min(0.05, (now - last) / 1000)
      last = now
      opened = still
        ? target
        : opened + (target - opened) * (1 - Math.exp(-dt * 8))
      if (Math.abs(opened - target) > 0.001) schedule()
      else opened = target
      const reveal = mix((p - 3.04) / 0.53),
        turn = angle % (Math.PI * 2)
      const travel = still ? 1 : mix((p - 3.015) / 0.56)
      const flowerPass = 1 - mix((travel - 0.12) / 0.43)
      const capPass =
        mix((travel - 0.22) / 0.27) * (1 - mix((travel - 0.49) / 0.22))
      const labelPass =
        mix((travel - 0.57) / 0.18) * (1 - mix((travel - 0.75) / 0.25))
      const open = opened * (1 - split) * (1 - macro)
      const zoom =
        1 +
        flowerPass * 1.52 +
        capPass * 1.08 +
        labelPass * 0.93 +
        (+$('#zoom').value - 1) * (1 - split) * (1 - macro) +
        macro * 1.45
      if (
        model.draw({
          angle:
            (turn > Math.PI
              ? turn - 2 * Math.PI
              : turn < -Math.PI
                ? turn + 2 * Math.PI
                : turn) *
              (1 - macro) +
            0.74 * macro -
            0.21 * flowerPass +
            0.19 * capPass,
          focusX: -0.37 * flowerPass + 0.24 * labelPass,
          focusY: 0.54 * flowerPass + 1.31 * capPass - 0.15 * labelPass,
          tilt,
          zoom,
          lighting: +$('#light').value + 0.55 * (1 - reveal),
          open,
          split,
          macro,
          still,
          density: state.density,
        })
      )
        schedule()
    } else if (!flower)
      pack.update({
        open: Math.max(target, macro > 0.5 ? 1 : 0),
        split,
        zoom:
          +$('#zoom').value * (1 - split) * (1 - macro) +
          split * (1 - macro) +
          macro,
        still,
      })
    else if (model && !failed && opacity > 0 && toMacro < 1) {
      if (
        model.draw({
          bloom,
          zoom: 1 + 0.32 * toMacro,
          bud: { x: anchorX / w, y: anchorY / h, span: span / h },
          low: state.low,
          still,
          density: state.density,
        })
      )
        schedule()
    }
  }
  canvas.onpointerdown = (e) => {
    drag = e.clientX
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (drag == null) return
    let dx = e.clientX - drag
    if (showGallery) galleryAngle += dx * 0.012
    else angle += dx * 0.012
    tilt = Math.max(-0.19, Math.min(0.19, dx * 0.012))
    drag = e.clientX
    schedule()
  }
  canvas.onlostpointercapture = () => {
    drag = null
    tilt = 0
    schedule()
  }
  $('#cap').onclick = (e) => {
    target = 1 - target
    e.target.textContent = target ? 'Recolocar tampa' : 'Retirar tampa'
    schedule()
  }
  $('#resetView').onclick = () => {
    angle = tilt = target = 0
    $('#zoom').value = 1
    $('#light').value = 0
    $('#cap').textContent = 'Retirar tampa'
    schedule()
  }
  $('#light').oninput = $('#zoom').oninput = schedule
  $('#rotate').onclick = () => {
    if (showGallery) galleryAngle += Math.PI / 4
    else angle += Math.PI / 4
    schedule()
  }
  $('#spray').onclick = () => {
    if (!state.reduced) {
      if (!pack.el.hidden) pack.spray()
      else {
        model?.spray()
        schedule()
      }
    }
    $('output').textContent = 'Uma névoa de lírio e bergamota.'
  }
  canvas.onclick = pack.el.onclick = () => {
    if ($('#gesture').style.opacity > 0.9 && !showGallery) $('#spray').click()
  }
  addEventListener('scroll', schedule, { passive: true })
  addEventListener('resize', schedule)
  document.addEventListener('visibilitychange', () => {
    scheduled = false
    schedule()
  })
  addEventListener('pagehide', (e) => {
    if (!e.persisted) model?.dispose()
  })
  function refresh() {
    document.body.classList.toggle('reduced', state.reduced)
    schedule()
  }
  refresh()
  return {
    refresh,
    flat:()=>failed,
    lift(value){lidTarget=Number(value);galleryAngle=0;schedule()},
    scent(){if(!state.reduced&&lidTarget){model?.spray();schedule()}},
    unpack,
    gallery(el, i, name) {
      unpack(-1)
      host = el
      index = i
      title = name
      if (failed) {
        $('#view').hidden = true
        $('.portrait').onfallback?.()
      }
      if (showGallery && el) {
        host.append(canvas)
        model?.variant(i, name)
      }
      if (!el) $('.portrait img').hidden = false
      if (!el && showGallery) {
        stage.append(canvas)
        model?.variant(0, 'Nº 1712')
        showGallery = false
      }
      if (el) {
        galleryAngle = 0
        tilt = 0
      }
      schedule()
    },
  }
}
