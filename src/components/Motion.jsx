import { useRef } from 'react'
import { gsap, SplitText, useGSAP } from '../lib/gsap'
import { useBooted } from '../context/cart'

/** Headline whose words rise out of a mask when scrolled into view. */
export function SplitHeading({ as: Tag = 'h2', children, className = '', delay = 0 }) {
  const ref = useRef(null)
  const booted = useBooted()
  useGSAP(
    () => {
      if (!booted) return
      const split = SplitText.create(ref.current, { type: 'words', mask: 'words', wordsClass: 'split-word' })
      gsap.from(split.words, {
        yPercent: 115,
        rotation: 6,
        duration: 1.05,
        delay,
        stagger: 0.07,
        ease: 'power4.out',
        scrollTrigger: { trigger: ref.current, start: 'top 90%' },
      })
      return () => split.revert()
    },
    { dependencies: [booted, children], revertOnUpdate: true },
  )
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  )
}

/** Fades and lifts its direct children in sequence as they enter the screen. */
export function Reveal({ as: Tag = 'div', children, className = '', stagger = 0.1, y = 60, ...props }) {
  const ref = useRef(null)
  const booted = useBooted()
  useGSAP(
    () => {
      if (!booted) return
      gsap.from(ref.current.children, {
        y,
        opacity: 0,
        duration: 1,
        stagger,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: ref.current, start: 'top 86%' },
      })
    },
    { scope: ref, dependencies: [booted] },
  )
  return (
    <Tag ref={ref} className={className} {...props}>
      {children}
    </Tag>
  )
}

export function Magnetic({ children, strength = 0.35, className = '' }) {
  const ref = useRef(null)
  const move = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = ref.current.getBoundingClientRect()
    gsap.to(ref.current, { x: (e.clientX - r.left - r.width / 2) * strength, y: (e.clientY - r.top - r.height / 2) * strength, duration: 0.4, ease: 'power2.out' })
  }
  const leave = () => gsap.to(ref.current, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.35)' })
  return (
    <div ref={ref} onPointerMove={move} onPointerLeave={leave} className={`inline-block ${className}`}>
      {children}
    </div>
  )
}

/** Endless ticker that speeds up and leans with scroll velocity. */
export function Marquee({ items, reverse = false, className = '' }) {
  const root = useRef(null)
  useGSAP(
    () => {
      const track = root.current.firstElementChild
      const loop = gsap.fromTo(track, { xPercent: reverse ? -50 : 0 }, { xPercent: reverse ? 0 : -50, duration: 28, ease: 'none', repeat: -1 })
      const skew = gsap.quickTo(track, 'skewX', { duration: 0.5, ease: 'power3' })
      gsap.to(
        {},
        {
          scrollTrigger: {
            trigger: root.current,
            start: 'top bottom',
            end: 'bottom top',
            onUpdate(self) {
              const v = self.getVelocity()
              skew(gsap.utils.clamp(-14, 14, v / -220))
              gsap.fromTo(loop, { timeScale: 1 + Math.min(Math.abs(v) / 280, 6) }, { timeScale: 1, duration: 0.9, overwrite: true })
            },
            onLeave: () => skew(0),
            onLeaveBack: () => skew(0),
          },
        },
      )
    },
    { scope: root },
  )
  return (
    <div ref={root} className={`overflow-hidden whitespace-nowrap ${className}`}>
      <div className="inline-flex will-change-transform">
        {[0, 1].map((copy) => (
          <div key={copy} className="inline-flex" aria-hidden={copy === 1}>
            {[...items, ...items].map((item, i) => (
              <span key={i} className="inline-flex items-center gap-8 pr-8">
                {item}
                <span className="inline-block h-3 w-3 rotate-45 bg-current opacity-60" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
