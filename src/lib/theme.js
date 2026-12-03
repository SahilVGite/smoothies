import { useEffect } from 'react'
import { gsap } from './gsap'

const vars = {
  center: '--bg-center',
  edge: '--bg-edge',
  ink: '--ink',
  accent: '--accent',
  accentInk: '--accent-ink',
  panel: '--panel',
  word: '--word',
}

let pendingBackground = null

function setVars(theme, keys) {
  keys.forEach((k) => document.documentElement.style.setProperty(vars[k], theme[k]))
}

function clearReveals() {
  pendingBackground?.kill()
  pendingBackground = null
  document.querySelectorAll('[data-reveal-layer]').forEach((n) => {
    gsap.killTweensOf(n)
    n.remove()
  })
}

/**
 * Swaps the colour theme. Colours cross-fade through registered CSS properties;
 * pass `origin` to also pour the new background out of that point as a circle.
 */
export function applyTheme(theme, origin) {
  const host = document.querySelector('[data-app-bg]')
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.edge)
  if (!origin || !host) {
    clearReveals()
    setVars(theme, Object.keys(vars))
    return
  }
  pendingBackground?.kill()
  setVars(theme, ['ink', 'accent', 'accentInk', 'panel', 'word'])

  const layer = document.createElement('div')
  layer.dataset.revealLayer = ''
  layer.className = 'absolute inset-0'
  layer.style.background = `radial-gradient(ellipse 80% 75% at 50% 42%, ${theme.center}, ${theme.edge})`
  host.appendChild(layer)
  gsap.fromTo(
    layer,
    { clipPath: `circle(0% at ${origin.x} ${origin.y})` },
    {
      clipPath: `circle(150% at ${origin.x} ${origin.y})`,
      duration: 1.15,
      ease: 'power3.inOut',
      onComplete: () => {
        setVars(theme, ['center', 'edge'])
        pendingBackground = gsap.delayedCall(0.95, clearReveals)
      },
    },
  )
}

export function useTheme(theme) {
  useEffect(() => {
    applyTheme(theme)
  }, [theme])
}
