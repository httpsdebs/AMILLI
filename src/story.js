import { focus as cameraPath } from './optics'
import { retorno } from './retorno'
import { lens as photos } from 'virtual:amilli'
import { waterLens } from './lens'
import { bottle } from './bottle'
const $ = (s) => document.querySelector(s),
  clamp = (x) => Math.min(1, Math.max(0, x)),
  mix = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
export function story(state, layers) {
  const frame = $('.frame'),
    stage = $('#stage'),
    canvas = $('#model'),
    hero = $('#hero'),
    rail = $('.rail'),
    dew = $('#dew'),
    lens = $('#dew canvas')
  const pack = bottle(stage)
  const petal = retorno($('#retorno'))
  const resizeEnd = new ResizeObserver(schedule)
  for (const el of [document.body, $('#retorno'), $('footer')])
    resizeEnd.observe(el)
  let galleryAngle = 0,
    opened = 0,
    last = 0,
    unbox = -1,
    destination = -1,
    from = -1,
    since = 0
  let volume = 50,
    lid = 0,
    lidTarget = 0,
    lastLid = 0
  function unpack(step) {
    model?.cancel()
    lidTarget = 0
    if (step < 0) lid = 0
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
    model?.cancel()
    failed = true
    stage.dataset.rendering = 'fallback'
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
    if (!model) loading = false
    $('.portrait').onfallback?.()
    schedule()
  })
  function load() {
    if (loading || failed) return
    try {
      if (!canvas.getContext('webgl2', { alpha: true, antialias: false }))
        return fallback()
    } catch (e) {
      console.warn('AMILLI: WebGL indisponível', e)
      return fallback()
    }
    loading = true
    import('./studio')
      .then(({ studio }) => {
        if (failed || !canvas.getContext('webgl2', { alpha: true, antialias: false }))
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
        stage.dataset.rendering = 'webgl'
        $('.portrait').onfallback?.()
        schedule()
      })
      .catch((e) => {
        console.warn(e)
        fallback()
      })
  }
  function draw(options) {
    try {
      return model.draw(options)
    } catch (e) {
      console.warn('AMILLI: falha ao renderizar 3D', e)
      fallback()
      return false
    }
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
    photos.macro || import.meta.env.BASE_URL + 'images/macro.webp',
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
      ? [0, 1.85, 2.9, 3.56, 4.66, 5.8][
          Math.min(5, Math.floor(raw * 0.866 + 0.35))
        ]
      : raw
    const rect = $('#colecao').getBoundingClientRect(),
      gallery = host && rect.top < innerHeight * 0.7 && rect.bottom > 0
    $('header').classList.toggle(
      'over-case',
      small &&
        rect.top > 0 &&
        $('#ensemble').getBoundingClientRect().top < h * 0.15,
    )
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
      canvas.hidden = !model || failed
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
        const now = performance.now()
        const goal = destination === 2 && unbox >= 1.99 ? lidTarget : 0
        lid = still
          ? goal
          : lid +
            (goal - lid) * (1 - Math.exp(-Math.min(70, now - lastLid) * 0.01))
        lastLid = now
        if (Math.abs(goal - lid) > 0.001) schedule()
        else lid = goal
        if (
          draw({
            open: lid,
            volume,
            angle: galleryAngle + 0.52 * mix((lid - 0.48) / 0.52),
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
    if (raw > (still ? 6 : 7)) {
      model?.cancel()
      return
    }
    const intro = 1 - mix((p - 0.08) * 2.22),
      bloom = mix((p - 0.91) / 0.97),
      toMacro = mix((p - 1.87) / 0.34)
    const { t, show, field, focus, caption, travel, distance } = cameraPath(p)
    // Measured on the approved 1536 × 1024 WebP. Keep the axis from the
    // calyx at (1230,695) to the upper lip at (823,151) through the handoff.
    const w = frame.clientWidth
    const travelBud = mix((p - 0.14) / 0.52)
    const scale = Math.max(w / 1536, hero.clientHeight / 1024)
    const baseX = (w - 1536 * scale) * (small ? 0.88 : 0.63) + 1230 * scale
    const baseY =
      hero.offsetTop +
      (hero.clientHeight - 1024 * scale) * (small ? 0 : 0.12) +
      695 * scale
    const span = Math.min(0.53 * h, 0.63 * w)
    const anchorX = w * 0.5 + span * 0.38
    const anchorY = h * 0.47 + span * 0.5
    const shift = 1 + travelBud * (span / (544 * scale) - 1)
    hero.style.transformOrigin = baseX + 'px ' + (baseY - hero.offsetTop) + 'px'
    hero.style.transform = `translate(${(anchorX - baseX) * travelBud}px,${(anchorY - baseY) * travelBud}px) scale(${shift})`
    const usePoster = !model || failed
    const dissolve = usePoster ? mix((p - 0.69) / 0.24) : mix((p - 0.63) / 0.3)
    const budOpacity = 1 - dissolve
    hero.classList.toggle('moving', travelBud > 0)
    hero.style.setProperty('--edgeFade', travelBud * (small ? 10 : 15) + '%')
    hero.style.filter =
      usePoster && dissolve > 0 && dissolve < 1
        ? 'blur(' + Math.sin(Math.PI * dissolve) * 10 + 'px)'
        : 'none'
    frame.style.setProperty('--garden', travelBud * (1 - toMacro))
    frame.style.setProperty('--bud-opacity', String(budOpacity))
    visible(hero, budOpacity)
    visible($('#intro'), intro)
    visible(rail, intro)
    visible($('#bloom'), mix((p - 0.44) / 0.42) * (1 - toMacro))
    frame.style.setProperty('--forest', toMacro * (1 - focus))
    visible(dew, toMacro * (1 - mix((t - 0.91) / 0.036)))
    dew.style.setProperty('--field', field)
    dew.style.setProperty('--caption', caption)
    dew.querySelector('a').hidden = !(still || failed) || caption < 0.5
    if (toMacro > 0 && t < 0.946) refract(t, w, h, state.low)
    const flower = p < 2.21
    const opacity = flower
      ? usePoster
        ? mix((p - 0.69) / 0.16)
        : mix((p - 0.54) / 0.09)
      : mix((t - 0.68) / 0.14)
    visible(stage, opacity)
    stage.style.clipPath = 'none'
    // One closed bottle, initially below the falling drop. Finish at the
    // untransformed camera of chapter IV, in either direction of travel.
    stage.style.transformOrigin = '50% 11%'
    stage.style.transform =
      flower || t === 1
        ? 'none'
        : 'translate(' +
          (small ? 0 : -0.092) * w * travel +
          'px,' +
          0.98 * h * distance +
          'px) scale(' +
          (1 + (small ? 1.53 : 0.51) * travel) +
          ')'
    stage.style.pointerEvents = p > 3.3 ? 'auto' : 'none'
    stage.style.width = flower ? '100%' : ''
    stage.style.left = flower ? '0' : ''
    stage.style.height = flower ? '100%' : ''
    stage.style.top = flower ? '0' : small ? '6%' : ''
    stage.classList.toggle('flower', flower)
    // Quality changes pixel density and particles, not dimensionality.
    // Keep the original interactive scene on every WebGL2-capable device.
    const live = !!model && !failed
    stage.dataset.rendering = live ? 'webgl' : failed ? 'fallback' : 'loading'
    // CSS owns the entire poster on resize, chapter re-entry and context loss.
    stage.classList.toggle('poster', flower && !live && opacity > 0)
    stage.style.filter =
      flower && usePoster && dissolve > 0 && dissolve < 1
        ? 'blur(' + Math.sin(Math.PI * dissolve) * 10 + 'px)'
        : ''
    if (!flower && t < 1)
      stage.style.filter = 'blur(' + (small ? 5 : 9) * (1 - focus) + 'px)'
    canvas.hidden = !live
    pack.el.hidden = flower || live
    $('#reveal').classList.toggle('flat', !live)
    const split = mix((p - 3.95) / 0.42) * (1 - mix((p - 5) / 0.38)),
      macro = mix((p - 5.25) / 0.46)
    visible(
      $('#reveal'),
      (small && !still ? mix((t - 0.958) / 0.042) : show) *
        (1 - mix((p - 3.87) / 0.32)),
    )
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
    if (t < 0.9 && target) {
      target = 0
      opened = 0
      $('#cap').textContent = 'Retirar tampa'
    }
    const now = performance.now(),
      dt = Math.min(0.05, (now - last) / 1000)
    last = now
    opened = still
      ? target
      : opened + (target - opened) * (1 - Math.exp(-dt * 8))
    if (Math.abs(opened - target) > 0.001) schedule()
    else opened = target
    const open = opened * (1 - split) * (1 - macro) * show
    const zoom = 1 + (+$('#zoom').value - 1) * (1 - split) * (1 - macro) * show
    const framing = zoom > 1 ? 1 + (zoom - 1) * (1 - open) : zoom
    if (!flower && live && opacity > 0) {
      const turn = angle % (Math.PI * 2)
      if (
        draw({
          angle:
            (turn > Math.PI
              ? turn - 2 * Math.PI
              : turn < -Math.PI
                ? turn + 2 * Math.PI
                : turn) *
              (1 - macro) +
            0.74 * macro,
          tilt,
          zoom: framing + macro * 1.45,
          lighting: +$('#light').value,
          open,
          split,
          macro,
          low: state.low,
          still,
          density: state.density,
        })
      )
        schedule()
    } else if (!flower)
      pack.update({ open, split, macro, zoom: framing, still })
    else if (model && !failed && opacity > 0 && toMacro < 1) {
      if (
        draw({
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
    if (+$('#gesture').style.opacity < 0.99 || showGallery) return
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
    flat: () => failed,
    volume(ml) {
      volume = ml
      schedule()
    },
    lift(value) {
      if (!value) model?.cancel()
      lidTarget = Number(value)
      galleryAngle = 0
      schedule()
    },
    scent() {
      if (
        !state.reduced &&
        lidTarget &&
        lid > 0.95 &&
        destination === 2 &&
        unbox >= 1.99
      ) {
        model?.spray()
        schedule()
      }
    },
    unpack,
    gallery(el, i, name, ml) {
      volume = ml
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
