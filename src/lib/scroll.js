import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './gsap'

let lenis = null
const locks = new Set()

export function startSmoothScroll() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}
  lenis = new Lenis({ lerp: 0.095, wheelMultiplier: 1 })
  lenis.on('scroll', ScrollTrigger.update)
  const raf = (time) => lenis?.raf(time * 1000)
  gsap.ticker.add(raf)
  gsap.ticker.lagSmoothing(0)
  if (locks.size) lenis.stop()
  return () => {
    gsap.ticker.remove(raf)
    lenis.destroy()
    lenis = null
  }
}

/** Page scrolling stays frozen while any overlay holds a lock. */
export function lockScroll(name, locked) {
  if (locked) locks.add(name)
  else locks.delete(name)
  if (locks.size) lenis?.stop()
  else lenis?.start()
  // Lenis already blocks the wheel while stopped, so the scrollbar can stay put (no layout jump).
  // Touch screens and reduced-motion visitors also need the native lock.
  const native = !lenis || window.matchMedia('(pointer: coarse)').matches
  document.documentElement.style.overflow = locks.size && native ? 'hidden' : ''
}

export function scrollToTop(immediate = false) {
  lenis?.scrollTo(0, { immediate, force: true })
  // for instant jumps also move the window itself, in case the smooth scroller was out of sync
  if (immediate) window.scrollTo({ top: 0, behavior: 'instant' })
  else if (!lenis) window.scrollTo({ top: 0, behavior: 'smooth' })
}

export function scrollToElement(element) {
  if (lenis) lenis.scrollTo(element, { duration: 1.4 })
  else element.scrollIntoView({ behavior: 'smooth' })
}
