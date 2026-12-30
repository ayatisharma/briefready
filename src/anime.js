// BriefReady 3D tilt + petals. Does not touch app state.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  for (let i = 0; i < 12; i++) {
    const p = document.createElement('i')
    p.className = 'a-petal'
    p.style.cssText = `left:${(i * 9 + 4) % 110}%;animation-duration:${11 + (i % 5) * 3}s;animation-delay:-${i * 2.3}s`
    document.body.appendChild(p)
  }
  if (!matchMedia('(pointer: fine)').matches) return
  let last
  const reset = () => { if (last) last.style.transform = ''; last = null }
  addEventListener('pointermove', (e) => {
    const card = e.target.closest?.('.sheet, .tile')
    if (card !== last) reset()
    if (!card || card.contains(document.activeElement) && document.activeElement.matches('input,textarea,select')) return reset()
    const r = card.getBoundingClientRect()
    const max = Math.min(6, 2200 / Math.max(r.width, r.height))
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    card.style.transform = `perspective(900px) rotateY(${x * max}deg) rotateX(${-y * max}deg)`
    last = card
  })
  document.documentElement.addEventListener('pointerleave', reset)
})()
