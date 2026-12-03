import { useCallback, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { lockScroll, scrollToTop } from '../lib/scroll'
import { TransitionContext, useGo } from '../context/transition'
import { getFlavor } from '../data/flavors'
import { pageThemes } from '../lib/pageThemes'

function themeFor(path) {
  if (path.startsWith('/drinks/')) return getFlavor(path.split('/')[2])?.theme ?? pageThemes['/drinks']
  return pageThemes[path] ?? pageThemes['/']
}

const coverPath = ({ y, c }) => `M0 ${y} Q50 ${c} 100 ${y} L100 101 L0 101 Z`
const revealPath = ({ y, c }) => `M0 -1 L100 -1 L100 ${y} Q50 ${c} 0 ${y} Z`

export function TransitionProvider({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const root = useRef(null)
  const busy = useRef(false)
  const awaiting = useRef(null)

  const sweep = (path, shape, from, to, bend, delay = 0) => {
    const state = { y: from, c: from }
    path.setAttribute('d', shape(state))
    const update = () => path.setAttribute('d', shape(state))
    return gsap
      .timeline({ delay })
      .to(state, { y: to, duration: 0.72, ease: 'power3.inOut', onUpdate: update }, 0)
      .to(state, { c: bend, duration: 0.4, ease: 'power2.in', onUpdate: update }, 0)
      .to(state, { c: to, duration: 0.34, ease: 'power2.out', onUpdate: update }, 0.4)
  }

  const go = useCallback(
    (to) => {
      const path = to.split('?')[0]
      if (path === window.location.pathname) {
        scrollToTop()
        return
      }
      if (busy.current) return
      busy.current = true
      lockScroll('transition', true)
      const theme = themeFor(path)
      const paths = root.current.querySelectorAll('path')
      const label = root.current.querySelector('[data-label]')
      paths[0].style.fill = theme.accent
      paths[1].style.fill = theme.edge
      label.style.color = theme.ink
      root.current.style.visibility = 'visible'

      sweep(paths[0], coverPath, 100, 0, -22)
      sweep(paths[1], coverPath, 100, 0, -22, 0.12).eventCallback('onComplete', () => {
        awaiting.current = path
        navigate(to)
      })
      gsap.fromTo(label, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.5, delay: 0.45, ease: 'back.out(1.8)' })
    },
    // eslint-disable-next-line
    [navigate],
  )

  useLayoutEffect(() => {
    scrollToTop(true)
    if (!awaiting.current) {
      const refresh = gsap.delayedCall(0.15, () => ScrollTrigger.refresh())
      return () => refresh.kill()
    }
    awaiting.current = null
    const paths = root.current.querySelectorAll('path')
    const label = root.current.querySelector('[data-label]')
    // not killed on cleanup: the curtain must always lift
    gsap.delayedCall(0.22, () => {
      scrollToTop(true)
      ScrollTrigger.refresh()
      gsap.to(label, { opacity: 0, y: -50, duration: 0.3, ease: 'power2.in' })
      sweep(paths[1], revealPath, 101, -1, 122, 0.08)
      sweep(paths[0], revealPath, 101, -1, 122, 0.2).eventCallback('onComplete', () => {
        paths.forEach((p) => p.setAttribute('d', ''))
        root.current.style.visibility = 'hidden'
        busy.current = false
        lockScroll('transition', false)
      })
    })
  }, [location.pathname])

  return (
    <TransitionContext.Provider value={go}>
      {children}
      <div ref={root} className="invisible fixed inset-0 z-[80]" aria-hidden="true">
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path />
          <path />
        </svg>
        <div data-label className="absolute inset-0 grid place-items-center font-display text-[11vw] uppercase leading-none opacity-0">
          smoothies
        </div>
      </div>
    </TransitionContext.Provider>
  )
}

export function TLink({ to, onClick, children, ...props }) {
  const go = useGo()
  return (
    <a
      href={to}
      {...props}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
        event.preventDefault()
        go(to)
      }}
    >
      {children}
    </a>
  )
}
