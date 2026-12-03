import { useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { useTheme } from '../lib/theme'
import { flyToCart } from '../lib/fly'
import { scrollToElement } from '../lib/scroll'
import { pageThemes } from '../lib/pageThemes'
import { cupSprite, ingSprite } from '../three/sprites'
import { useCart } from '../context/cart'
import { boosts, bowls, flavors, money } from '../data/flavors'
import CallToAction from '../components/CallToAction'
import { quickItem } from '../components/DrinkCard'
import Floaters from '../components/Floaters'
import { Plus } from '../components/Icons'
import { Magnetic, Reveal, SplitHeading } from '../components/Motion'
import { TLink } from '../components/Transition'

const sections = [
  ['smoothies', 'Smoothies'],
  ['bowls', 'Bowls'],
  ['boosts', 'Boosts'],
]

const slots = [
  { x: '8%', y: '22%', size: '9vw', blur: 0, depth: 0.9, pick: 0 },
  { x: '80%', y: '20%', size: '10vw', blur: 0, depth: 1.1, pick: 1 },
  { x: '16%', y: '68%', size: '7vw', blur: 4, depth: 1.5, pick: 2 },
  { x: '74%', y: '66%', size: '12vw', blur: 6, depth: 1.8, pick: 3 },
]
const heroIngredients = ['leaf', 'kiwi', 'blueberry', 'leaf']

const extraItem = (item) => ({ key: item.id, name: item.name, details: item.desc, sprite: `ing:${item.sprite}`, unit: item.price, qty: 1 })

function AddButton({ label, onAdd }) {
  return (
    <Magnetic strength={0.45}>
      <button type="button" aria-label={`Add ${label} to order`} onClick={onAdd} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-accent-ink shadow-lg transition duration-300 hover:rotate-90 hover:scale-110 active:scale-90">
        <Plus />
      </button>
    </Magnetic>
  )
}

export default function Menu() {
  const cart = useCart()
  useTheme(pageThemes['/menu'])
  const root = useRef(null)
  const preview = useRef(null)
  const mover = useRef(null)
  const [hovered, setHovered] = useState(null)
  const [last, setLast] = useState(flavors[0].id)
  const [tab, setTab] = useState('smoothies')

  const add = async (source, image, item) => {
    await flyToCart(source, image)
    cart.add(item)
  }

  useGSAP(
    () => {
      sections.forEach(([id]) => {
        ScrollTrigger.create({ trigger: `#${id}`, start: 'top 45%', end: 'bottom 45%', onToggle: (s) => s.isActive && setTab(id) })
      })
      gsap.utils.toArray('[data-row]').forEach((row) => {
        gsap.from(row, { x: -80, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: row, start: 'top 94%' } })
      })
      gsap.utils.toArray('[data-bowl]').forEach((bowl, i) => {
        gsap.to(bowl, { rotation: i % 2 ? -200 : 200, ease: 'none', scrollTrigger: { trigger: bowl, start: 'top bottom', end: 'bottom top', scrub: 0.8 } })
      })

      const x = gsap.quickTo(preview.current, 'x', { duration: 0.5, ease: 'power3' })
      const y = gsap.quickTo(preview.current, 'y', { duration: 0.5, ease: 'power3' })
      const lean = gsap.quickTo(preview.current, 'rotation', { duration: 0.5, ease: 'power3' })
      let previousX = 0
      mover.current = (e) => {
        // flip to the left of the pointer near the right edge
        x(e.clientX > window.innerWidth - 300 ? e.clientX - 250 : e.clientX + 40)
        y(e.clientY - 150)
        lean(gsap.utils.clamp(-22, 22, (e.clientX - previousX) * 1.3))
        previousX = e.clientX
      }
    },
    { scope: root },
  )

  return (
    <div ref={root}>
      <section className="relative flex min-h-[66svh] flex-col items-center justify-center overflow-hidden px-5 pt-24 text-center">
        <Floaters ingredients={heroIngredients} slots={slots} />
        <p className="text-[11px] font-extrabold uppercase tracking-[0.34em] opacity-70">Made when you order it</p>
        <SplitHeading as="h1" delay={0.35} className="mt-3 font-display text-[clamp(80px,19vw,300px)] uppercase leading-[0.9]">
          The menu
        </SplitHeading>
      </section>

      <nav aria-label="Menu sections" className="sticky top-[82px] z-30 mx-auto flex w-max gap-1 rounded-full border border-ink/15 bg-[color-mix(in_srgb,var(--bg-edge)_75%,transparent)] p-1.5 shadow-xl backdrop-blur-xl">
        {sections.map(([id, label]) => (
          <button key={id} type="button" aria-current={tab === id} onClick={() => scrollToElement(document.getElementById(id))} className={`rounded-full px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider transition-all duration-300 ${tab === id ? 'bg-accent text-accent-ink' : 'hover:bg-ink/10'}`}>
            {label}
          </button>
        ))}
      </nav>

      <section id="smoothies" className="scroll-mt-32 px-[clamp(16px,6vw,120px)] py-24" onPointerMove={(e) => mover.current?.(e)}>
        <h2 className="font-serif text-5xl italic md:text-7xl">Smoothies &amp; shakes</h2>
        <ul className="mt-10 border-t border-ink/25" onPointerLeave={() => setHovered(null)}>
          {flavors.map((f, i) => (
            <li data-row key={f.id} onPointerEnter={(e) => { if (e.pointerType === 'mouse') { setHovered(f.id); setLast(f.id) } }} className="menu-row group relative flex items-center gap-4 border-b border-ink/25 py-5 md:gap-8 md:px-4">
              <span className="hidden w-8 font-display text-lg opacity-50 sm:block">{String(i + 1).padStart(2, '0')}</span>
              <img src={cupSprite(f.id)} alt="" data-cup={f.id} className="h-16 w-12 object-contain md:hidden" />
              <TLink to={`/drinks/${f.id}`} className="min-w-0 flex-1">
                <span className="block font-display text-[clamp(24px,3.8vw,60px)] uppercase leading-none transition-transform duration-500 group-hover:translate-x-4">{f.name}</span>
                <span className="mt-1 block text-xs font-semibold opacity-70 transition-transform duration-500 group-hover:translate-x-4 md:text-sm">{f.tags.join(', ')}</span>
              </TLink>
              <span className="font-serif text-2xl italic md:text-4xl">{money(f.price)}</span>
              <AddButton label={f.name} onAdd={(e) => add(e.currentTarget.closest('li').querySelector('[data-cup]').offsetParent ? e.currentTarget.closest('li').querySelector('[data-cup]') : preview.current, cupSprite(f.id), quickItem(f))} />
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs opacity-65">List price is for a small cup. Quick add serves a medium.</p>
      </section>

      <div ref={preview} className="pointer-events-none fixed left-0 top-0 z-40 hidden h-72 w-52 md:block" aria-hidden="true">
        <img src={cupSprite(hovered ?? last)} alt="" className={`h-full w-full object-contain drop-shadow-2xl transition-all duration-400 ease-[cubic-bezier(.34,1.6,.64,1)] ${hovered ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`} />
      </div>

      <section id="bowls" className="scroll-mt-32 px-[clamp(16px,6vw,120px)] py-20">
        <h2 className="font-serif text-5xl italic md:text-7xl">Spoonable bowls</h2>
        <Reveal className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-4" stagger={0.13}>
          {bowls.map((b) => (
            <article key={b.id} className="group rounded-[34px] bg-panel p-6 text-center backdrop-blur transition-transform duration-500 hover:-translate-y-4">
              <div data-source className="relative mx-auto aspect-square w-full max-w-60">
                <div style={{ background: `radial-gradient(circle at 40% 35%, rgba(255,255,255,0.35), transparent 62%), ${b.colour}` }} className="absolute inset-3 rounded-full shadow-[inset_0_0_0_14px_rgba(255,255,255,0.7),0_26px_36px_-14px_rgba(0,0,0,0.5)] transition-transform duration-500 group-hover:scale-105" />
                <div data-bowl className="absolute inset-0">
                  <div className="relative h-full w-full transition-transform duration-1000 ease-[cubic-bezier(.34,1.3,.64,1)] group-hover:rotate-[140deg]">
                    {[b.sprite, 'banana', b.sprite, 'leaf', b.sprite].map((key, i) => (
                      <img key={i} src={ingSprite(key)} alt="" className="absolute w-[34%]" style={{ left: `${33 + Math.cos((i / 5) * Math.PI * 2) * 22}%`, top: `${33 + Math.sin((i / 5) * Math.PI * 2) * 22}%`, transform: `rotate(${i * 72}deg)` }} />
                    ))}
                    <img src={ingSprite(b.sprite)} alt="" className="absolute left-[29%] top-[29%] w-[42%]" />
                  </div>
                </div>
              </div>
              <h3 className="mt-4 font-display text-2xl uppercase leading-tight">{b.name}</h3>
              <p className="mt-1 text-xs font-semibold opacity-70">{b.desc}</p>
              <div className="mt-4 flex items-center justify-between">
                <span className="font-serif text-3xl italic">{money(b.price)}</span>
                <AddButton label={b.name} onAdd={(e) => add(e.currentTarget.closest('article').querySelector('[data-source]'), ingSprite(b.sprite), extraItem(b))} />
              </div>
            </article>
          ))}
        </Reveal>
      </section>

      <section id="boosts" className="scroll-mt-32 px-[clamp(16px,6vw,120px)] py-20">
        <h2 className="font-serif text-5xl italic md:text-7xl">Boosts &amp; extras</h2>
        <Reveal className="mt-12 grid gap-4 md:grid-cols-2">
          {boosts.map((b) => (
            <div key={b.id} className="group flex items-center gap-4 rounded-full bg-panel py-3 pl-4 pr-4 backdrop-blur transition-transform duration-300 hover:scale-[1.025]">
              <img data-source src={ingSprite(b.sprite)} alt="" className="h-20 w-20 object-contain transition-transform duration-700 group-hover:rotate-[360deg] group-hover:scale-125" />
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-xl uppercase leading-tight">{b.name}</h3>
                <p className="text-xs opacity-70">{b.desc}</p>
              </div>
              <span className="font-serif text-2xl italic">{money(b.price)}</span>
              <AddButton label={b.name} onAdd={(e) => add(e.currentTarget.closest('.group').querySelector('[data-source]'), ingSprite(b.sprite), extraItem(b))} />
            </div>
          ))}
        </Reveal>
      </section>

      <CallToAction title="Hungry too?" to="/checkout" label="Review your order" />
    </div>
  )
}
