import { useCallback, useEffect, useRef, useState } from 'react'
import { gsap, useGSAP } from '../../lib/gsap'
import { applyTheme } from '../../lib/theme'
import { heroMemory } from '../../lib/pageThemes'
import { cupSprite } from '../../three/sprites'
import { useBooted } from '../../context/cart'
import { heroFlavors, money } from '../../data/flavors'
import CupCanvas, { createMotion } from '../CupCanvas'
import Customizer from '../Customizer'
import Floaters from '../Floaters'
import { Left, Right } from '../Icons'
import { TLink } from '../Transition'

const slots = [
  { x: '6%', y: '17%', size: '6.5vw', blur: 2.5, depth: 0.45, pick: 0 },
  { x: '28%', y: '15%', size: '8vw', blur: 0, depth: 1, pick: 1 },
  { x: '64.5%', y: '13%', size: '8vw', blur: 0, depth: 0.75, pick: 2 },
  { x: '29.5%', y: '53%', size: '8.5vw', blur: 0, depth: 1.25, pick: 3 },
  { x: '2%', y: '73%', size: '15vw', blur: 7, depth: 1.9, pick: 0, front: true },
  { x: '62%', y: '45%', size: '5.4vw', blur: 0, depth: 0.9, pick: 4, front: true },
  { x: '87%', y: '8%', size: '9vw', blur: 8, depth: 1.5, pick: 1 },
]

const total = heroFlavors.length
const pad = (n) => String(n).padStart(2, '0')

function Letters({ text }) {
  return (
    <span aria-label={text}>
      {text.split(' ').map((word, w) => (
        <span key={w} className="mr-[0.22em] inline-block whitespace-nowrap" aria-hidden="true">
          {[...word].map((c, i) => (
            <span key={i} data-letter className="inline-block">
              {c}
            </span>
          ))}
        </span>
      ))}
    </span>
  )
}

export default function Hero() {
  const booted = useBooted()
  const root = useRef(null)
  const cupArea = useRef(null)
  const motion = useRef(createMotion())
  const [active, setActive] = useState(heroMemory.index)
  const [shown, setShown] = useState(heroMemory.index)
  const [direction, setDirection] = useState(1)
  const flavor = heroFlavors[active]
  const text = heroFlavors[shown]
  const activeRef = useRef(active)
  activeRef.current = active

  const slide = useCallback((next, dir, origin) => {
    const index = (next + total) % total
    if (index === activeRef.current) return
    activeRef.current = index
    heroMemory.index = index
    setDirection(dir ?? 1)
    setActive(index)
    applyTheme(heroFlavors[index].theme, origin ?? { x: '50%', y: '55%' })
  }, [])

  useEffect(() => applyTheme(heroFlavors[heroMemory.index].theme), [])

  useEffect(() => {
    const key = (e) => {
      if (window.scrollY > window.innerHeight * 0.4 || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return
      if (e.key === 'ArrowRight') slide(activeRef.current + 1, 1)
      if (e.key === 'ArrowLeft') slide(activeRef.current - 1, -1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [slide])

  // swipe / drag across the cup to change drink
  const dragStart = useRef(null)
  const onDown = (e) => (dragStart.current = e.clientX)
  const onUp = (e) => {
    if (dragStart.current === null) return
    const dx = e.clientX - dragStart.current
    dragStart.current = null
    if (Math.abs(dx) > 50) slide(activeRef.current + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1)
  }

  // text leaves, swaps, then re-enters
  useEffect(() => {
    if (active === shown) return
    const out = gsap.to(root.current.querySelectorAll('[data-copy]'), {
      y: -26,
      opacity: 0,
      duration: 0.28,
      stagger: 0.025,
      ease: 'power2.in',
      overwrite: true,
      onComplete: () => setShown(active),
    })
    return () => out.kill()
  }, [active, shown])

  const firstCopy = useRef(true)
  useGSAP(
    () => {
      if (firstCopy.current) {
        firstCopy.current = false
        return
      }
      gsap.fromTo('[data-copy]', { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, stagger: 0.065, ease: 'power3.out', overwrite: true })
      gsap.fromTo('[data-letter]', { yPercent: 70, rotation: 16, opacity: 0 }, { yPercent: 0, rotation: 0, opacity: 1, duration: 0.8, stagger: 0.028, ease: 'back.out(2)' })
      gsap.fromTo('[data-word] span', { xPercent: 60, opacity: 0, scaleY: 1.4 }, { xPercent: 0, opacity: 1, scaleY: 1, duration: 1, stagger: 0.035, ease: 'power4.out' })
    },
    { scope: root, dependencies: [shown] },
  )

  useGSAP(
    () => {
      if (!booted) return
      const m = motion.current
      gsap
        .timeline({ delay: 0.15 })
        .fromTo(m, { lift: -4.5, spin: -Math.PI * 2, scale: 0.7 }, { lift: 0, spin: 0, scale: 1, duration: 1.7, ease: 'power3.out' }, 0)
        .from('[data-word] span', { yPercent: 60, opacity: 0, duration: 1.1, stagger: 0.05, ease: 'power4.out' }, 0.2)
        .from('[data-copy]', { x: -70, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out' }, 0.35)
        .from('[data-letter]', { yPercent: 80, rotation: 18, opacity: 0, duration: 0.8, stagger: 0.03, ease: 'back.out(2)' }, 0.5)
        .from('[data-panel]', { x: 110, opacity: 0, rotationY: -35, transformPerspective: 900, duration: 1.1, ease: 'power3.out' }, 0.45)
        .from('[data-control]', { y: 60, opacity: 0, duration: 0.7, stagger: 0.045, ease: 'back.out(1.7)' }, 0.7)
    },
    { scope: root, dependencies: [booted] },
  )

  useGSAP(
    () => {
      const scroll = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.6 }
      gsap.to(motion.current, { scroll: Math.PI * 2, ease: 'none', scrollTrigger: { ...scroll } })
      gsap.to('[data-word]', { y: 260, scale: 1.15, ease: 'none', scrollTrigger: { ...scroll } })
      gsap.to('[data-info]', { y: -130, opacity: 0, ease: 'none', scrollTrigger: { ...scroll, end: '75% top' } })
      gsap.to('[data-cup]', { yPercent: 18, ease: 'none', scrollTrigger: { ...scroll } })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative flex flex-col overflow-hidden pt-[74px] lg:block lg:h-[100svh] lg:min-h-[690px] lg:pt-0" aria-roledescription="carousel" aria-label="Featured drinks">
      <div data-word className="pointer-events-none absolute inset-x-0 top-[22svh] flex justify-center whitespace-nowrap font-display text-[34vw] leading-none text-word lg:top-[27%] lg:text-[26vw]" aria-hidden="true">
        {[...text.word].map((c, i) => (
          <span key={`${text.id}-${i}`} className="inline-block">
            {c}
          </span>
        ))}
      </div>

      <Floaters ingredients={flavor.ingredients} slots={slots} className="max-lg:h-[70svh] max-lg:[&>div]:scale-[1.8]" />

      <div ref={cupArea} data-cursor="Drag" onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => (dragStart.current = null)} className="relative z-[2] mx-auto h-[56svh] w-full touch-pan-y select-none lg:absolute lg:bottom-[92px] lg:left-1/2 lg:top-[60px] lg:h-auto lg:w-[48vw] lg:-translate-x-1/2">
        <div data-cup className="h-full">
          <CupCanvas flavorId={flavor.id} direction={direction} motionRef={motion} preload={heroFlavors.map((f) => f.id)} className="h-full w-full" />
        </div>
        <div className="pointer-events-none absolute bottom-[3%] left-1/2 -z-10 h-8 w-2/3 -translate-x-1/2 rounded-full bg-black/25 blur-2xl" />
      </div>

      <div className="relative z-[4] order-3 px-5 py-8 lg:absolute lg:left-[clamp(20px,3.8vw,72px)] lg:top-1/2 lg:w-[min(25vw,400px)] lg:-translate-y-1/2 lg:p-0">
        <div data-info>
          <p data-copy className="flex items-center gap-3 text-[11px] font-extrabold uppercase tracking-[0.22em]">
            <span className="text-accent">{pad(shown + 1)}</span>
            <span className="h-px w-7 bg-ink/40" />
            <span className="opacity-80">{text.kicker}</span>
          </p>
          <h1 className="mt-4 font-serif text-[clamp(52px,4.7vw,92px)] italic leading-[0.92] lg:whitespace-nowrap">
            <Letters key={text.id} text={text.name} />
          </h1>
          <p data-copy className="mt-4 font-display text-[clamp(20px,1.85vw,32px)] uppercase leading-tight text-accent">
            {text.tagline}
          </p>
          <p data-copy className="mt-4 max-w-sm text-sm leading-relaxed opacity-80">
            {text.desc}
          </p>
          <ul data-copy className="mt-5 flex flex-wrap gap-2">
            {text.tags.map((t) => (
              <li key={t} className="rounded-full border border-ink/30 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider transition hover:-translate-y-1 hover:bg-ink hover:text-[var(--bg-edge)]">
                {t}
              </li>
            ))}
          </ul>
          <div data-copy className="mt-7 flex items-end gap-5">
            <p className="flex items-baseline gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] opacity-70">From</span>
              <span className="font-display text-5xl leading-none">{money(text.price)}</span>
            </p>
            <TLink to={`/drinks/${text.id}`} className="underline-grow mb-1 text-xs font-extrabold uppercase tracking-widest">
              Explore →
            </TLink>
          </div>
        </div>
      </div>

      <div className="relative z-[4] order-4 mx-auto w-full max-w-md px-5 pb-10 lg:absolute lg:right-[clamp(16px,2.2vw,44px)] lg:top-[calc(50%+22px)] lg:w-[clamp(262px,21vw,330px)] lg:-translate-y-1/2 lg:p-0">
        <div data-panel>
          <Customizer flavor={flavor} sourceRef={cupArea} />
        </div>
      </div>

      <div className="relative z-[5] order-2 flex flex-col items-center gap-2 lg:absolute lg:bottom-3 lg:left-1/2 lg:-translate-x-1/2">
        <div className="flex items-center gap-2 sm:gap-3">
          <button data-control type="button" aria-label="Previous drink" onClick={() => slide(active - 1, -1)} className="grid h-10 w-10 place-items-center rounded-full border border-ink/30 bg-panel backdrop-blur transition hover:-translate-x-1 hover:bg-accent hover:text-accent-ink active:scale-90">
            <Left size={16} />
          </button>
          <div className="flex items-center gap-1.5 rounded-full bg-panel px-2 py-1.5 backdrop-blur sm:gap-2.5">
            {heroFlavors.map((f, i) => (
              <button
                data-control
                key={f.id}
                type="button"
                aria-label={f.name}
                aria-current={i === active}
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect()
                  slide(i, i > active ? 1 : -1, { x: `${r.left + r.width / 2}px`, y: `${r.top + r.height / 2}px` })
                }}
                className="group relative"
              >
                <span className={`block h-9 w-9 overflow-hidden rounded-full transition-all duration-500 ease-[cubic-bezier(.34,1.6,.64,1)] sm:h-11 sm:w-11 ${i === active ? '-translate-y-1.5 scale-[1.22] ring-2 ring-ink' : 'group-hover:-translate-y-1 group-hover:scale-110'}`} style={{ background: f.theme.center }}>
                  <img src={cupSprite(f.id)} alt="" className="h-full w-full scale-125 object-contain" />
                </span>
                <span className="pointer-events-none absolute bottom-full left-1/2 mb-4 -translate-x-1/2 translate-y-2 whitespace-nowrap rounded-full bg-ink px-3 py-1 text-[10px] font-extrabold text-[var(--bg-edge)] opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100">{f.name}</span>
              </button>
            ))}
          </div>
          <button data-control type="button" aria-label="Next drink" onClick={() => slide(active + 1, 1)} className="grid h-10 w-10 place-items-center rounded-full border border-ink/30 bg-panel backdrop-blur transition hover:translate-x-1 hover:bg-accent hover:text-accent-ink active:scale-90">
            <Right size={16} />
          </button>
        </div>
        <div data-control className="flex items-center gap-3 text-[10px] font-extrabold tracking-[0.2em]">
          <span>{pad(active + 1)}</span>
          <span className="relative h-0.5 w-16 bg-ink/25">
            <span className="absolute inset-0 origin-left bg-ink transition-transform duration-700 ease-out" style={{ transform: `scaleX(${(active + 1) / total})` }} />
          </span>
          <span className="opacity-60">{pad(total)}</span>
          <span className="ml-2 uppercase opacity-70">Drag to explore</span>
        </div>
      </div>
    </section>
  )
}
