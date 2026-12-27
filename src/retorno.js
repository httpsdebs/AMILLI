// The end of the scroll range depends on the footer, fonts and viewport.
// Start the fall when the sepal is visible, finish just above the footer.
export function retorno(section) {
  const petal = section.querySelector('i')
  return function paint(still) {
    const { top, height, width } = section.getBoundingClientRect()
    const h = innerHeight,
      narrow = width <= h
    const more = Math.min(
      0.56 * h,
      Math.max(0, document.documentElement.scrollHeight - scrollY - top - h),
    )
    const start = (narrow ? 0.77 : 0.58) * h
    const t = still
      ? 1
      : Math.max(0, Math.min(1, (start - top) / (start + more)))
    const u = t * t * (3 - 2 * t),
      arc = Math.sin(Math.PI * t)
    const x = narrow
      ? 0.61 - 0.28 * u + 0.15 * Math.sin(2 * Math.PI * u)
      : 0.746 - 0.132 * u + 0.1 * Math.sin(2 * Math.PI * u)
    const y = narrow
      ? Math.min(width * 0.42, height * 0.29) +
        u *
          (Math.min(
            0.54 * height,
            section.querySelector('article').offsetTop - 38,
          ) -
            Math.min(width * 0.42, height * 0.29))
      : height * (0.395 + 0.49 * u)
    petal.style.transform =
      'translate3d(' +
      x * width +
      'px,' +
      y +
      'px,0) translate(-50%,-50%) rotate(' +
      (18 + 202 * u - 27 * arc) +
      'deg) rotateY(' +
      57 * Math.sin(3 * Math.PI * t) +
      'deg)'
    petal.style.opacity = still ? 1 : Math.min(1, t * 8)
  }
}
