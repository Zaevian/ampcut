import type Lenis from 'lenis'

let lenis: Lenis | null = null

export function setLenis(instance: Lenis | null) {
  lenis = instance
}

export function scrollToSection(id: string) {
  const el = document.getElementById(id)
  if (!el) return

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (lenis && !reduced) {
    lenis.scrollTo(el, { offset: 0, duration: 0.85, force: true })
    return
  }
  el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
}
