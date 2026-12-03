import { useEffect, useRef, useState } from 'react'
import { Navigate, useParams } from 'react-router'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { useTheme } from '../lib/theme'
import { flyToCart } from '../lib/fly'
import { cupSprite, ingSprite } from '../three/sprites'
import { useBooted, useCart } from '../context/cart'
import { flavors, getFlavor, money } from '../data/flavors'
import CupCanvas, { createMotion } from '../components/CupCanvas'
import Customizer from '../components/Customizer'
import DrinkCard, { quickItem } from '../components/DrinkCard'
import Floaters from '../components/Floaters'
import { Left, Plus, Right } from '../components/Icons'
import { Marquee, Reveal, SplitHeading } from '../components/Motion'
import { TLink } from '../components/Transition'

const about = {
  strawberry: ['Strawberry', 'Bright, jammy and sharp at the edges.'],
  blueberry: ['Blueberry', 'Deep, wine-dark sweetness.'],
  mango: ['Mango', 'Thick golden flesh, no strings.'],
  mangoSlice: ['Ripe slice', 'Left on the tree a little longer.'],
  peach: ['Peach', 'Soft, perfumed and very juicy.'],
  leaf: ['Fresh leaf', 'Green, clean and aromatic.'],
  ice: ['Real ice', 'Crushed fine so it never turns gritty.'],
  chocolate: ['Dark chocolate', 'Bitter-sweet, melted in warm.'],
  bean: ['Espresso bean', 'Roasted dark, pulled to order.'],
  lavender: ['Lavender', 'Just a whisper, never soapy.'],
  caramel: ['Salted caramel', 'Cooked slow with flaky salt.'],
  dragon: ['Pink pitaya', 'Mild, cool and wildly pink.'],
  banana: ['Banana', 'Frozen ripe for a velvet body.'],
  kiwi: ['Kiwi', 'Tart, green and full of zip.'],
  peanut: ['Roasted peanut', 'Toasty, salty and filling.'],
}

const slots = [
  { x: '6%', y: '14%', size: '19%', blur: 0, depth: 0.7, pick: 0 },
  { x: '76%', y: '16%', size: '18%', blur: 0, depth: 1, pick: 1 },
  { x: '2%', y: '66%', size: '24%', blur: 5, depth: 1.4, pick: 2, front: true },
  { x: '80%', y: '56%', size: '14%', blur: 0, depth: 0.8, pick: 4, front: true },
]

const daily = { kcal: ['Energy', 'kcal', 600], protein: ['Protein', 'g', 25], sugar: ['Sugar', 'g', 50], fibre: ['Fibre', 'g', 10] }

function Detail({ flavor }) {
  const cart = useCart()
  const booted = useBooted()
  useTheme(flavor.theme)
  const root = useRef(null)
  const stage = useRef(null)
  const barCup = useRef(null)
  const motion = useRef(createMotion())
  const [bar, setBar] = useState(false)

  const index = flavors.indexOf(flavor)
  const previous = flavors[(index - 1 + flavors.length) % flavors.length]
  const next = flavors[(index + 1) % flavors.length]
  const related = flavors.filter((f) => f !== flavor).sort((a, b) => (b.category === flavor.category) - (a.category === flavor.category)).slice(0, 3)
  const unique = [...new Set(flavor.ingredients)]

  useEffect(() => {
    const onScroll = () => setBar(window.scrollY > window.innerHeight * 0.9 && window.scrollY < document.body.scrollHeight - window.innerHeight * 1.7)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useGSAP(
    () => {
      if (!booted) return
      gsap
        .timeline({ delay: 0.3 })
        .fromTo(motion.current, { spin: -Math.PI * 2, lift: -4, scale: 0.7 }, { spin: 0, lift: 0, scale: 1, duration: 1.6, ease: 'power3.out' }, 0)
        .from('[data-word]', { scale: 1.4, opacity: 0, duration: 1.3, ease: 'power4.out' }, 0)
        .from('[data-copy]', { x: -60, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out' }, 0.2)
        .from('[data-panel]', { x: 90, opacity: 0, duration: 0.9, ease: 'power3.out' }, 0.35)
    },
    { scope: root, dependencies: [booted] },
  )

  useGSAP(
    () => {
      gsap.to(motion.current, { scroll: Math.PI * 2, ease: 'none', scrollTrigger: { trigger: '[data-top]', start: 'top top', end: 'bottom top', scrub: 0.6 } })
      gsap.to('[data-word]', { xPercent: -18, ease: 'none', scrollTrigger: { trigger: '[data-top]', start: 'top top', end: 'bottom top', scrub: true } })
      gsap.from('[data-meter]', { scaleX: 0, duration: 1.4, stagger: 0.12, ease: 'power4.out', scrollTrigger: { trigger: '[data-nutrition]', start: 'top 75%' } })
      gsap.utils.toArray('[data-count]').forEach((el) => {
        const value = { n: 0 }
        gsap.to(value, { n: Number(el.dataset.count), duration: 1.4, ease: 'power3.out', onUpdate: () => (el.textContent = Math.round(value.n)), scrollTrigger: { trigger: '[data-nutrition]', start: 'top 75%' } })
      })
      ScrollTrigger.refresh()
    },
    { scope: root },
  )

  const quickAdd = async () => {
    await flyToCart(barCup.current, cupSprite(flavor.id))
    cart.add(quickItem(flavor))
  }

  return (
    <div ref={root}>
      <section data-top className="relative overflow-hidden px-[clamp(16px,3.4vw,64px)] pb-10 pt-24 lg:grid lg:min-h-[100svh] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_330px] lg:items-center lg:gap-4">
        <div data-word className="pointer-events-none absolute inset-x-0 top-[22%] whitespace-nowrap text-center font-display text-[30vw] leading-none text-word lg:text-[25vw]" aria-hidden="true">
          {flavor.word}
        </div>

        <div className="relative z-[4] order-1">
          <TLink data-copy to="/drinks" className="underline-grow text-[11px] font-extrabold uppercase tracking-[0.24em] opacity-80">
            ← All drinks
          </TLink>
          <p data-copy className="mt-6 text-[11px] font-extrabold uppercase tracking-[0.24em] text-accent">{flavor.kicker}</p>
          <h1 data-copy className="mt-2 font-serif text-[clamp(54px,5.6vw,108px)] italic leading-[0.92]">{flavor.name}</h1>
          <p data-copy className="mt-4 font-display text-2xl uppercase text-accent">{flavor.tagline}</p>
          <p data-copy className="mt-4 max-w-md text-sm leading-relaxed opacity-80">{flavor.desc}</p>
          <ul data-copy className="mt-5 flex flex-wrap gap-2">
            {flavor.tags.map((t) => (
              <li key={t} className="rounded-full border border-ink/30 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider">{t}</li>
            ))}
          </ul>
          <p data-copy className="mt-7 font-display text-5xl">{money(flavor.price)}</p>
          <div data-copy className="mt-6 flex items-center gap-3">
            <TLink to={`/drinks/${previous.id}`} aria-label={`Previous: ${previous.name}`} className="grid h-11 w-11 place-items-center rounded-full border border-ink/30 transition hover:-translate-x-1 hover:bg-accent hover:text-accent-ink">
              <Left size={16} />
            </TLink>
            <TLink to={`/drinks/${next.id}`} aria-label={`Next: ${next.name}`} className="grid h-11 w-11 place-items-center rounded-full border border-ink/30 transition hover:translate-x-1 hover:bg-accent hover:text-accent-ink">
              <Right size={16} />
            </TLink>
            <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] opacity-60">Next blend</span>
          </div>
        </div>

        <div ref={stage} data-cursor="Spin" className="relative order-2 h-[62svh] lg:h-[calc(100svh-120px)] lg:min-h-[560px]">
          <Floaters ingredients={flavor.ingredients} slots={slots} />
          <CupCanvas flavorId={flavor.id} motionRef={motion} draggable className="relative z-[2] h-full w-full" />
          <p className="pointer-events-none absolute bottom-0 left-1/2 z-[3] -translate-x-1/2 whitespace-nowrap rounded-full bg-panel px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.2em] backdrop-blur">⟲ Drag to spin 360°</p>
        </div>

        <div data-panel className="relative z-[4] order-3 mx-auto mt-8 w-full max-w-md lg:mt-0">
          <Customizer flavor={flavor} sourceRef={stage} />
        </div>
      </section>

      <div className="bg-accent py-4 font-display text-4xl uppercase leading-none text-accent-ink">
        <Marquee items={flavor.tags} />
      </div>

      <section className="px-[clamp(16px,4vw,72px)] py-28">
        <SplitHeading className="font-display text-[clamp(44px,7vw,120px)] uppercase leading-[0.95]">What's inside</SplitHeading>
        <Reveal className="mt-12 grid grid-cols-2 gap-5 lg:grid-cols-4" stagger={0.12}>
          {[...unique, ...['ice', 'leaf', 'banana', 'strawberry'].filter((k) => !unique.includes(k))].slice(0, 4).map((key) => (
            <div key={key} tabIndex={0} className="flip-card h-72 md:h-80">
              <div className="flip-inner">
                <div className="flip-face rounded-[30px] bg-panel">
                  <img src={ingSprite(key)} alt="" className="bob h-40 w-40 object-contain md:h-48 md:w-48" />
                  <h3 className="font-serif text-3xl italic">{about[key][0]}</h3>
                </div>
                <div className="flip-face flip-back rounded-[30px] bg-accent p-6 text-center text-accent-ink">
                  <p className="font-display text-3xl uppercase">{about[key][0]}</p>
                  <p className="mt-3 font-serif text-2xl italic leading-snug">{about[key][1]}</p>
                </div>
              </div>
            </div>
          ))}
        </Reveal>
      </section>

      <section data-nutrition className="mx-[clamp(10px,2vw,32px)] grid gap-10 rounded-[44px] bg-panel px-[clamp(20px,4vw,72px)] py-20 backdrop-blur lg:grid-cols-2">
        <div>
          <SplitHeading className="font-display text-[clamp(40px,5.4vw,92px)] uppercase leading-[0.98]">The good numbers</SplitHeading>
          <p className="mt-4 max-w-md text-sm opacity-75">Sample values for a medium cup with whole milk. Replace these with your lab figures before launch.</p>
        </div>
        <dl className="space-y-7">
          {Object.entries(daily).map(([key, [label, unit, max]]) => (
            <div key={key}>
              <div className="flex items-end justify-between">
                <dt className="text-xs font-extrabold uppercase tracking-[0.2em]">{label}</dt>
                <dd className="font-display text-3xl">
                  <span data-count={flavor.nutrition[key]}>{flavor.nutrition[key]}</span> <span className="text-base opacity-60">{unit}</span>
                </dd>
              </div>
              <div className="mt-2 h-3 overflow-hidden rounded-full bg-ink/15">
                <div data-meter className="h-full origin-left rounded-full bg-accent" style={{ width: `${Math.min(100, (flavor.nutrition[key] / max) * 100)}%` }} />
              </div>
            </div>
          ))}
        </dl>
      </section>

      <section className="px-[clamp(16px,4vw,72px)] pt-28">
        <SplitHeading className="font-display text-[clamp(40px,6vw,100px)] uppercase leading-[0.98]">You may also crave</SplitHeading>
        <Reveal className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" stagger={0.14}>
          {related.map((f) => (
            <div key={f.id}>
              <DrinkCard flavor={f} className="h-full" />
            </div>
          ))}
        </Reveal>
      </section>

      <div className={`fixed bottom-4 left-1/2 z-40 flex w-[min(560px,94vw)] -translate-x-1/2 items-center gap-3 rounded-full border border-ink/15 bg-[color-mix(in_srgb,var(--bg-edge)_80%,transparent)] py-2 pl-3 pr-2 shadow-2xl backdrop-blur-xl transition-all duration-500 ease-[cubic-bezier(.34,1.5,.64,1)] ${bar ? 'translate-y-0 opacity-100' : 'pointer-events-none invisible translate-y-28 opacity-0'}`}>
        <img ref={barCup} src={cupSprite(flavor.id)} alt="" className="h-12 w-9 object-contain" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-serif text-xl italic leading-none">{flavor.name}</p>
          <p className="text-xs font-bold opacity-70">Medium · {money(quickItem(flavor).unit)}</p>
        </div>
        <button type="button" onClick={quickAdd} className="shine flex h-11 items-center gap-2 rounded-full bg-accent px-6 text-xs font-extrabold uppercase text-accent-ink active:scale-95">
          <Plus size={14} /> Add
        </button>
      </div>
    </div>
  )
}

export default function Product() {
  const { id } = useParams()
  const flavor = getFlavor(id)
  if (!flavor) return <Navigate to="/drinks" replace />
  return <Detail key={flavor.id} flavor={flavor} />
}
