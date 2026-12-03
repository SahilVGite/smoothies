import { useRef } from 'react'
import { gsap } from '../lib/gsap'
import { flyToCart } from '../lib/fly'
import { cupSprite, ingSprite } from '../three/sprites'
import { useCart } from '../context/cart'
import { money, sizes } from '../data/flavors'
import { Plus } from './Icons'
import { TLink } from './Transition'

export function quickItem(flavor) {
  const size = sizes[1]
  return {
    key: [flavor.id, 'M', 'Whole', '50%', 'Regular'].join('|'),
    id: flavor.id,
    name: flavor.name,
    details: 'M · Whole milk · 50% sweet · Regular ice',
    sprite: `cup:${flavor.id}`,
    unit: flavor.price + size.extra,
    qty: 1,
  }
}

export default function DrinkCard({ flavor, className = '' }) {
  const cart = useCart()
  const card = useRef(null)
  const cup = useRef(null)
  const { theme } = flavor

  const tilt = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = card.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    card.current.style.setProperty('--mx', `${x * 100}%`)
    card.current.style.setProperty('--my', `${y * 100}%`)
    gsap.to(card.current, { rotationY: (x - 0.5) * 16, rotationX: (0.5 - y) * 13, duration: 0.5, ease: 'power2.out', transformPerspective: 900 })
    gsap.to(cup.current, { x: (x - 0.5) * 26, rotation: (x - 0.5) * 12, duration: 0.7, ease: 'power2.out' })
  }
  const rest = () => {
    gsap.to(card.current, { rotationY: 0, rotationX: 0, duration: 0.9, ease: 'elastic.out(1, 0.45)' })
    gsap.to(cup.current, { x: 0, rotation: 0, duration: 0.9, ease: 'elastic.out(1, 0.45)' })
  }

  const add = async () => {
    await flyToCart(cup.current, cupSprite(flavor.id))
    cart.add(quickItem(flavor))
  }

  return (
    <article ref={card} onPointerMove={tilt} onPointerLeave={rest} className={`group relative [transform-style:preserve-3d] ${className}`}>
      <div
        className="relative flex h-full flex-col overflow-hidden rounded-[30px] p-5 shadow-[0_26px_50px_-30px_rgba(0,0,0,0.65)] ring-1 ring-white/20"
        style={{ background: `radial-gradient(circle at 50% 32%, ${theme.center}, ${theme.edge} 88%)`, color: theme.ink }}
      >
        <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: 'radial-gradient(circle at var(--mx,50%) var(--my,50%), rgba(255,255,255,.32), transparent 48%)' }} />
        <span className="pointer-events-none absolute inset-x-0 top-14 text-center font-display text-[88px] leading-none transition-transform duration-700 group-hover:scale-125" style={{ color: theme.word }}>
          {flavor.word}
        </span>

        <div className="relative flex items-center justify-between text-[10px] font-extrabold uppercase tracking-[0.18em]">
          <span className="rounded-full border border-current/30 px-3 py-1">{flavor.category}</span>
          <span className="opacity-70">{flavor.nutrition.kcal} kcal</span>
        </div>

        <TLink to={`/drinks/${flavor.id}`} data-cursor="View" className="relative my-1 block h-72" aria-label={`View ${flavor.name}`}>
          {flavor.ingredients.slice(0, 3).map((key, i) => (
            <img
              key={i}
              src={ingSprite(key)}
              alt=""
              className={`absolute w-16 scale-50 opacity-0 transition-all duration-700 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:scale-100 group-hover:opacity-100 ${
                ['left-[44%] top-[44%] group-hover:left-0 group-hover:top-[12%] group-hover:-rotate-[25deg]', 'left-[44%] top-[44%] group-hover:left-[76%] group-hover:top-[26%] group-hover:rotate-[30deg]', 'left-[44%] top-[44%] group-hover:left-[4%] group-hover:top-[66%] group-hover:rotate-[48deg]'][i]
              }`}
            />
          ))}
          <div ref={cup} className="relative h-full w-full">
            <img src={cupSprite(flavor.id)} alt={flavor.name} className="mx-auto h-full object-contain drop-shadow-[0_22px_22px_rgba(0,0,0,0.3)] transition-transform duration-700 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:-translate-y-2 group-hover:scale-[1.09]" />
          </div>
        </TLink>

        <div className="relative mt-auto">
          <h3 className="font-serif text-3xl italic leading-none">
            <TLink to={`/drinks/${flavor.id}`}>{flavor.name}</TLink>
          </h3>
          <p className="mt-1.5 text-xs font-medium opacity-75">{flavor.tags.join(' · ')}</p>
          <div className="mt-4 flex items-center justify-between">
            <span className="font-display text-3xl leading-none">{money(flavor.price)}</span>
            <button type="button" onClick={add} aria-label={`Add ${flavor.name} to order`} className="shine flex h-11 items-center gap-2 rounded-full px-5 text-xs font-extrabold transition hover:scale-105 active:scale-90" style={{ background: theme.accent, color: theme.accentInk }}>
              <Plus size={14} /> Add
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
