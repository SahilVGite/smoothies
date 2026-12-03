import { useLayoutEffect, useRef, useState } from 'react'
import { Flip, gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { applyTheme, useTheme } from '../lib/theme'
import { pageThemes } from '../lib/pageThemes'
import { useBooted } from '../context/cart'
import { categories, categoryTheme, flavors, getFlavor } from '../data/flavors'
import CallToAction from '../components/CallToAction'
import DrinkCard from '../components/DrinkCard'
import Floaters from '../components/Floaters'
import { Search } from '../components/Icons'
import { SplitHeading } from '../components/Motion'

const slots = [
  { x: '4%', y: '24%', size: '9vw', blur: 4, depth: 1.2, pick: 0 },
  { x: '73%', y: '14%', size: '8vw', blur: 0, depth: 0.8, pick: 1 },
  { x: '88%', y: '50%', size: '11vw', blur: 6, depth: 1.6, pick: 2 },
  { x: '60%', y: '62%', size: '5vw', blur: 0, depth: 0.6, pick: 3 },
]
const heroIngredients = ['mangoSlice', 'strawberry', 'kiwi', 'ice']

const sorts = {
  featured: { label: 'Featured', fn: () => 0 },
  low: { label: 'Price: low to high', fn: (a, b) => a.price - b.price },
  high: { label: 'Price: high to low', fn: (a, b) => b.price - a.price },
  light: { label: 'Lightest first', fn: (a, b) => a.nutrition.kcal - b.nutrition.kcal },
  protein: { label: 'Most protein', fn: (a, b) => b.nutrition.protein - a.nutrition.protein },
}

export default function Drinks() {
  const booted = useBooted()
  useTheme(pageThemes['/drinks'])
  const grid = useRef(null)
  const flip = useRef(null)
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('featured')
  const [query, setQuery] = useState('')

  const q = query.trim().toLowerCase()
  const list = flavors
    .filter((f) => category === 'All' || f.category === category)
    .filter((f) => [f.name, f.kicker, ...f.tags].join(' ').toLowerCase().includes(q))
    .sort(sorts[sort].fn)
  const signature = list.map((f) => f.id).join()

  const animateNext = () => (flip.current = Flip.getState(grid.current.querySelectorAll('[data-item]')))

  useLayoutEffect(() => {
    if (!flip.current) return
    const items = grid.current.querySelectorAll('[data-item]')
    Flip.from(flip.current, {
      targets: items,
      duration: 0.7,
      ease: 'power3.inOut',
      stagger: 0.02,
      onEnter: (entering) => gsap.fromTo(entering, { opacity: 0, scale: 0.6, rotationY: -60 }, { opacity: 1, scale: 1, rotationY: 0, duration: 0.7, delay: 0.15, stagger: 0.05, ease: 'back.out(1.4)' }),
      onComplete: () => ScrollTrigger.refresh(),
    })
    flip.current = null
  }, [signature])

  useGSAP(
    () => {
      if (!booted) return
      gsap.from('[data-item]', { y: 110, rotationX: -35, opacity: 0, transformPerspective: 900, duration: 1, delay: 0.45, stagger: 0.08, ease: 'power3.out', clearProps: 'all' })
    },
    { scope: grid, dependencies: [booted] },
  )

  const pickCategory = (c) => {
    if (c === category) return
    animateNext()
    setCategory(c)
    applyTheme(getFlavor(categoryTheme[c]).theme, { x: '50%', y: '30%' })
  }

  return (
    <>
      <section className="relative flex min-h-[62svh] flex-col items-center justify-center overflow-hidden px-5 pt-24 text-center">
        <Floaters ingredients={heroIngredients} slots={slots} />
        <p className="text-[11px] font-extrabold uppercase tracking-[0.34em] opacity-70">{flavors.length} blends, endless ways</p>
        <SplitHeading as="h1" delay={0.35} className="relative mt-3 font-display text-[clamp(70px,16vw,260px)] uppercase leading-[0.9]">
          Our drinks
        </SplitHeading>
        <p className="mt-3 max-w-lg font-serif text-2xl italic md:text-3xl">Hover to peek inside. Tap add and watch it jump.</p>
      </section>

      <div className="sticky top-[74px] z-30 px-[clamp(12px,4vw,72px)] py-3">
        <div className="flex flex-col gap-3 rounded-[28px] border border-ink/10 bg-[color-mix(in_srgb,var(--bg-edge)_72%,transparent)] p-2 shadow-xl backdrop-blur-xl lg:flex-row lg:items-center">
          <div role="tablist" aria-label="Categories" className="flex gap-1 overflow-x-auto">
            {categories.map((c) => (
              <button key={c} role="tab" aria-selected={c === category} type="button" onClick={() => pickCategory(c)} className={`whitespace-nowrap rounded-full px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider transition-all duration-300 active:scale-90 ${c === category ? 'bg-accent text-accent-ink shadow-lg' : 'hover:bg-ink/10'}`}>
                {c}
              </button>
            ))}
          </div>
          <label className="flex flex-1 items-center gap-2 rounded-full bg-ink/8 px-4 py-2.5 focus-within:ring-2 focus-within:ring-ink/40 lg:ml-auto lg:max-w-xs">
            <Search size={15} />
            <span className="sr-only">Filter drinks</span>
            <input value={query} onChange={(e) => { animateNext(); setQuery(e.target.value) }} placeholder="Filter by flavour…" className="w-full bg-transparent text-sm font-semibold outline-none placeholder:text-ink/50" />
          </label>
          <label className="rounded-full bg-ink/8 px-4 py-2.5">
            <span className="sr-only">Sort by</span>
            <select value={sort} onChange={(e) => { animateNext(); setSort(e.target.value) }} className="w-full cursor-pointer bg-transparent text-sm font-bold outline-none [&>option]:text-black">
              {Object.entries(sorts).map(([id, s]) => (
                <option key={id} value={id}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <section className="min-h-[60svh] px-[clamp(16px,4vw,72px)] pb-24 pt-8">
        <div ref={grid} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {list.map((f) => (
            <div data-item key={f.id}>
              <DrinkCard flavor={f} className="h-full" />
            </div>
          ))}
        </div>
        {!list.length && <p className="py-24 text-center font-serif text-3xl italic">No blend matches “{query}”. Try another fruit.</p>}
      </section>

      <CallToAction title="Can't pick?" to="/menu" label="See the whole menu" />
    </>
  )
}
