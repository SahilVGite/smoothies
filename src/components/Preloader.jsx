import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsap'
import { buildSprites } from '../three/sprites'
import { lockScroll } from '../lib/scroll'

const steps = ['Washing the berries', 'Whisking the matcha', 'Crushing the ice', 'Blending it smooth', 'Topping with cream']
const MINIMUM_MS = 2200

/** Fills a cup while the 3D artwork renders, then lifts away. */
export default function Preloader({ onReady, onDone }) {
  const root = useRef(null)
  const liquid = useRef(null)
  const [percent, setPercent] = useState(0)
  const callbacks = useRef({ onReady, onDone })
  callbacks.current = { onReady, onDone }

  useEffect(() => {
    let alive = true
    let real = 0
    let loaded = false
    const started = performance.now()
    const shown = { value: 0 }
    lockScroll('preloader', true)

    buildSprites((p) => (real = p)).then(() => (loaded = true))

    const tick = setInterval(() => {
      const timeShare = Math.min((performance.now() - started) / MINIMUM_MS, 1)
      const goal = Math.min(real, timeShare) * 100
      shown.value += (goal - shown.value) * 0.25 + (goal > shown.value ? 0.4 : 0)
      shown.value = Math.min(shown.value, goal)
      setPercent(Math.round(shown.value))
      liquid.current?.setAttribute('transform', `translate(0 ${210 - shown.value * 2.05})`)
      if (loaded && timeShare >= 1 && shown.value > 99.4) {
        clearInterval(tick)
        setPercent(100)
        if (!alive) return
        callbacks.current.onReady()
        // give the first page a moment to mount underneath
        setTimeout(() => {
          if (!alive) return
          gsap
            .timeline()
            .to('[data-load-cup]', { scale: 1.12, duration: 0.25, ease: 'power2.out' })
            .to('[data-load-cup], [data-load-text]', { y: -90, opacity: 0, duration: 0.45, stagger: 0.06, ease: 'power3.in' })
            .add(() => {
              lockScroll('preloader', false)
              callbacks.current.onDone()
            }, '+=0.05')
            .to(root.current, { clipPath: 'ellipse(120% 0% at 50% 0%)', duration: 0.95, ease: 'power4.inOut' }, '<')
            .set(root.current, { display: 'none' })
        }, 350)
      }
    }, 40)

    return () => {
      alive = false
      clearInterval(tick)
      lockScroll('preloader', false)
    }
  }, [])

  return (
    <div ref={root} className="fixed inset-0 z-[100] grid place-content-center justify-items-center bg-[#2a0710] text-[#ffe9ec]" style={{ clipPath: 'ellipse(160% 160% at 50% 0%)' }}>
      <svg data-load-cup viewBox="0 0 160 230" className="h-60" aria-hidden="true">
        <defs>
          <clipPath id="loader-cup">
            <path d="M24 66h112l-15 142a12 12 0 0 1-12 11H51a12 12 0 0 1-12-11Z" />
          </clipPath>
        </defs>
        <path d="M86 8 82 62" stroke="#ff5d73" strokeWidth="9" strokeLinecap="round" />
        <g clipPath="url(#loader-cup)">
          <g ref={liquid} transform="translate(0 210)">
            <path className="loader-wave" d="M-160 10q20-12 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0v240h-480Z" fill="#ff5d73" />
            <path className="loader-wave loader-wave-slow" d="M-160 18q20-12 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0v240h-480Z" fill="#e11d3c" />
          </g>
        </g>
        <path d="M24 66h112l-15 142a12 12 0 0 1-12 11H51a12 12 0 0 1-12-11Z" fill="none" stroke="currentColor" strokeWidth="4" />
        <path d="M18 66h124M27 66c0-62 106-62 106 0" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <div data-load-text className="mt-6 text-center">
        <p className="font-display text-4xl uppercase tracking-wide">smoothies</p>
        <p className="mt-2 text-xs font-bold uppercase tracking-[0.3em] opacity-70">{steps[Math.min(steps.length - 1, Math.floor((percent / 100) * steps.length))]}</p>
        <p className="mt-4 font-serif text-5xl italic tabular-nums">{percent}%</p>
      </div>
    </div>
  )
}
