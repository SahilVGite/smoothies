import { useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap'
import { applyTheme } from '../../lib/theme'
import { flyToCart } from '../../lib/fly'
import { heroMemory } from '../../lib/pageThemes'
import { cupSprite, ingSprite } from '../../three/sprites'
import { useCart } from '../../context/cart'
import { heroFlavors as list, money } from '../../data/flavors'
import CupCanvas, { createMotion } from '../CupCanvas'
import { quickItem } from '../DrinkCard'
import { Plus } from '../Icons'
import { TLink } from '../Transition'

const ORBIT = 9
const last = list.length - 1

/** Pinned stage: scrolling turns the cup on its Y axis; each full turn serves the next drink. */
export default function Showcase() {
  const cart = useCart()
  const root = useRef(null)
  const pin = useRef(null)
  const cupArea = useRef(null)
  const motion = useRef(createMotion())
  const [index, setIndex] = useState(0)
  const indexRef = useRef(0)
  const flavor = list[index]

  useGSAP(
    () => {
      const turn = { value: 0 }
      const orbiters = gsap.utils.toArray('[data-orbit]')
      const bar = pin.current.querySelector('[data-bar]')
      const hero = () => applyTheme(list[heroMemory.index].theme)
      const mine = () => applyTheme(list[indexRef.current].theme)

      ScrollTrigger.create({
        trigger: root.current,
        pin: pin.current,
        start: 'top top',
        end: () => `+=${window.innerHeight * last * 0.85}`,
        invalidateOnRefresh: true,
        onUpdate(self) {
          const segment = self.progress * last
          const k = Math.min(Math.floor(segment), last - 1)
          const f = gsap.utils.clamp(0, 1, (segment - k - 0.14) / 0.72)
          const eased = k + f * f * (3 - 2 * f)
          turn.value = eased
          motion.current.scroll = eased * Math.PI * 2
          motion.current.scale = 1 - Math.sin(f * Math.PI) * 0.13
          bar.style.transform = `scaleY(${self.progress})`
          const next = Math.round(eased)
          if (next !== indexRef.current) {
            indexRef.current = next
            setIndex(next)
            if (self.isActive) applyTheme(list[next].theme)
          }
        },
      })
      ScrollTrigger.create({ trigger: root.current, start: 'top 55%', onEnter: mine, onLeaveBack: hero })
      ScrollTrigger.create({ trigger: root.current, start: 'top top', end: () => `+=${window.innerHeight * last * 0.85}`, onEnterBack: mine })

      const visible = ScrollTrigger.create({ trigger: root.current, start: 'top bottom', end: () => `+=${window.innerHeight * (last * 0.85 + 2)}` })
      const orbit = (time) => {
        if (!visible.isActive) return
        const w = window.innerWidth
        const rx = Math.min(w * (w < 1024 ? 0.42 : 0.25), 440)
        const ry = window.innerHeight * 0.13
        orbiters.forEach((el, i) => {
          const a = (i / ORBIT) * Math.PI * 2 + turn.value * 2.2 + time * 0.22
          const depth = Math.sin(a)
          gsap.set(el, {
            x: Math.cos(a) * rx,
            y: depth * ry + Math.sin(time * 1.3 + i * 2) * 14 + 30,
            scale: 0.72 + depth * 0.34,
            rotation: Math.sin(time * 0.6 + i) * 24 + turn.value * 90,
            opacity: 0.72 + depth * 0.28,
            zIndex: depth > 0 ? 4 : 1,
          })
        })
      }
      gsap.ticker.add(orbit)
      return () => gsap.ticker.remove(orbit)
    },
    { scope: root },
  )

  useGSAP(
    () => {
      gsap.fromTo('[data-show]', { y: 46, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: 'power3.out', overwrite: true })
      gsap.fromTo('[data-big] span', { yPercent: 45, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.85, stagger: 0.04, ease: 'power4.out' })
      gsap.fromTo('[data-orbit] img', { scale: 0, rotation: -180 }, { scale: 1, rotation: 0, duration: 0.75, stagger: 0.035, ease: 'back.out(1.8)', overwrite: true })
    },
    { scope: root, dependencies: [index] },
  )

  const add = async () => {
    const item = quickItem(flavor)
    await flyToCart(cupArea.current, cupSprite(flavor.id))
    cart.add(item)
  }

  return (
    <section ref={root} aria-label="Spin through the range">
      <div ref={pin} className="relative h-[100svh] min-h-[620px] overflow-hidden">
        <p className="absolute inset-x-0 top-[88px] text-center text-[10px] font-extrabold uppercase tracking-[0.34em] opacity-70">Scroll to spin the blend</p>

        <div data-big className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-center whitespace-nowrap font-display text-[28vw] leading-none text-word" aria-hidden="true">
          {[...flavor.word].map((c, i) => (
            <span key={`${flavor.id}-${i}`} className="inline-block">
              {c}
            </span>
          ))}
        </div>

        {Array.from({ length: ORBIT }, (_, i) => (
          <div key={i} data-orbit className="pointer-events-none absolute left-1/2 top-[calc(50%-48px)] -ml-12 h-24 w-24 lg:-ml-16 lg:h-32 lg:w-32">
            <img src={ingSprite(flavor.ingredients[i % flavor.ingredients.length])} alt="" className="h-full w-full object-contain" />
          </div>
        ))}

        <div ref={cupArea} className="absolute inset-x-0 bottom-[24%] top-[104px] z-[2] mx-auto lg:bottom-[3%] lg:w-[44vw]">
          <CupCanvas flavorId={flavor.id} transition="instant" motionRef={motion} preload={list.map((f) => f.id)} className="h-full w-full" />
        </div>

        <div className="absolute bottom-6 left-5 z-[5] max-w-[58%] lg:bottom-auto lg:left-[clamp(20px,5vw,96px)] lg:top-1/2 lg:max-w-[22vw] lg:-translate-y-1/2">
          <p data-show className="font-display text-xl text-accent">
            {String(index + 1).padStart(2, '0')} <span className="opacity-50">/ {String(list.length).padStart(2, '0')}</span>
          </p>
          <h2 data-show className="mt-2 font-serif text-[clamp(36px,4.6vw,86px)] italic leading-[0.95]">
            {flavor.name}
          </h2>
          <p data-show className="mt-3 font-display text-[clamp(16px,1.5vw,26px)] uppercase text-accent">
            {flavor.tagline}
          </p>
          <p data-show className="mt-3 hidden text-sm leading-relaxed opacity-80 lg:block">
            {flavor.desc}
          </p>
        </div>

        <div className="absolute bottom-6 right-5 z-[5] flex flex-col items-end gap-4 lg:bottom-auto lg:right-[clamp(40px,5vw,96px)] lg:top-1/2 lg:w-[20vw] lg:-translate-y-1/2 lg:items-stretch">
          <dl className="hidden grid-cols-2 gap-3 lg:grid">
            {[
              ['Energy', flavor.nutrition.kcal, 'kcal'],
              ['Protein', flavor.nutrition.protein, 'g'],
              ['Sugar', flavor.nutrition.sugar, 'g'],
              ['Fibre', flavor.nutrition.fibre, 'g'],
            ].map(([label, value, unit]) => (
              <div data-show key={label} className="rounded-3xl border border-ink/15 bg-panel p-4 backdrop-blur-lg transition-transform hover:-translate-y-1.5">
                <dt className="text-[10px] font-extrabold uppercase tracking-[0.2em] opacity-65">{label}</dt>
                <dd className="mt-1 font-display text-3xl">
                  {value}
                  <span className="ml-1 text-sm opacity-60">{unit}</span>
                </dd>
              </div>
            ))}
          </dl>
          <p data-show className="font-display text-4xl lg:text-5xl">
            {money(flavor.price)}
          </p>
          <div data-show className="flex flex-col items-end gap-3 lg:items-stretch">
            <button type="button" onClick={add} className="shine flex h-12 items-center justify-center gap-2 rounded-full bg-accent px-6 text-xs font-extrabold uppercase tracking-wider text-accent-ink shadow-xl transition hover:-translate-y-1 active:scale-95">
              <Plus size={14} /> Add to order
            </button>
            <TLink to={`/drinks/${flavor.id}`} className="grid h-12 place-items-center rounded-full border border-ink/30 px-6 text-xs font-extrabold uppercase tracking-wider transition hover:bg-ink hover:text-[var(--bg-edge)]">
              Customise it
            </TLink>
          </div>
        </div>

        <div className="absolute right-3 top-1/2 z-[5] h-40 w-1 -translate-y-1/2 overflow-hidden rounded-full bg-ink/20 lg:right-5 lg:h-64">
          <div data-bar className="h-full w-full origin-top scale-y-0 bg-ink" />
        </div>
      </div>
    </section>
  )
}
