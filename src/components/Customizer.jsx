import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsap'
import { flyToCart } from '../lib/fly'
import { cupSprite } from '../three/sprites'
import { useCart } from '../context/cart'
import { addons, ice, milks, money, sizes, sweetness } from '../data/flavors'
import { Check, Minus, Plus } from './Icons'

function Segmented({ label, options, value, onChange, columns }) {
  const wrap = useRef(null)
  const [pill, setPill] = useState(null)

  useLayoutEffect(() => {
    const measure = () => {
      const el = wrap.current.querySelector('[aria-checked="true"]')
      if (el) setPill({ left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(wrap.current)
    return () => observer.disconnect()
  }, [value])

  return (
    <fieldset className="mt-[clamp(7px,1.4vh,16px)]">
      <legend className="mb-1.5 text-[10px] font-extrabold uppercase tracking-[0.2em] opacity-70">{label}</legend>
      <div ref={wrap} role="radiogroup" aria-label={label} className="relative grid gap-1 rounded-2xl bg-ink/8 p-1" style={{ gridTemplateColumns: `repeat(${columns ?? options.length}, 1fr)` }}>
        {pill && <span className="absolute rounded-xl bg-accent shadow-lg transition-all duration-500 ease-[cubic-bezier(.34,1.45,.5,1)]" style={pill} />}
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={value === o.id}
            onClick={() => onChange(o.id)}
            className={`relative z-10 flex min-h-8 flex-col items-center justify-center rounded-xl px-1 py-[clamp(2px,0.6vh,6px)] text-xs font-bold transition-colors duration-300 ${value === o.id ? 'text-accent-ink' : 'hover:bg-ink/8'}`}
          >
            {o.label}
            {(o.sub || o.extra > 0) && columns !== undefined && <span className="text-[9px] font-medium opacity-70">+{money(o.extra)}</span>}
            {o.sub && <span className="text-[9px] font-medium opacity-70">{o.sub}</span>}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export function Price({ value, className = '' }) {
  const el = useRef(null)
  const shown = useRef({ n: value })
  useEffect(() => {
    const tween = gsap.to(shown.current, {
      n: value,
      duration: 0.55,
      ease: 'power2.out',
      onUpdate: () => el.current && (el.current.textContent = money(shown.current.n)),
    })
    return () => tween.kill()
  }, [value])
  return (
    <span ref={el} className={className}>
      {money(shown.current.n)}
    </span>
  )
}

export function Stepper({ value, onChange, min = 1 }) {
  return (
    <div className="flex items-center gap-1 rounded-full bg-ink/10 p-1">
      <button type="button" aria-label="Decrease quantity" onClick={() => onChange(Math.max(min, value - 1))} className="grid h-8 w-8 place-items-center rounded-full transition hover:bg-ink/15 active:scale-90">
        <Minus size={13} />
      </button>
      <span className="w-5 text-center text-sm font-extrabold tabular-nums">{value}</span>
      <button type="button" aria-label="Increase quantity" onClick={() => onChange(Math.min(20, value + 1))} className="grid h-8 w-8 place-items-center rounded-full transition hover:bg-ink/15 active:scale-90">
        <Plus size={13} />
      </button>
    </div>
  )
}

export default function Customizer({ flavor, sourceRef, className = '' }) {
  const cart = useCart()
  const [size, setSize] = useState('M')
  const [milk, setMilk] = useState('Whole')
  const [sweet, setSweet] = useState('50%')
  const [iceLevel, setIce] = useState('Regular')
  const [extra, setExtra] = useState([])
  const [qty, setQty] = useState(1)
  const [flying, setFlying] = useState(false)

  const chosen = addons.filter((a) => extra.includes(a.id))
  const unit =
    flavor.price +
    sizes.find((s) => s.id === size).extra +
    milks.find((m) => m.id === milk).extra +
    chosen.reduce((n, a) => n + a.extra, 0)

  const toggle = (id) => setExtra((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]))

  const add = async () => {
    const item = {
      key: [flavor.id, size, milk, sweet, iceLevel, ...[...extra].sort()].join('|'),
      id: flavor.id,
      name: flavor.name,
      details: [`${size}`, `${milk} milk`, `${sweet} sweet`, `${iceLevel} ice`, ...chosen.map((a) => a.label)].join(' · '),
      sprite: `cup:${flavor.id}`,
      unit: Math.round(unit * 100) / 100,
      qty,
    }
    setFlying(true)
    await flyToCart(sourceRef.current, cupSprite(flavor.id))
    cart.add(item)
    setFlying(false)
    setQty(1)
  }

  return (
    <div className={`rounded-[26px] border border-ink/10 bg-panel p-[clamp(14px,2vh,22px)] shadow-[0_30px_60px_-25px_rgba(0,0,0,0.45)] backdrop-blur-xl ${className}`}>
      <h2 className="font-display text-xl uppercase leading-none">Make it yours</h2>
      <Segmented label="Size" options={sizes.map((s) => ({ id: s.id, label: s.label, sub: s.sub }))} value={size} onChange={setSize} />
      <Segmented label="Milk" options={milks} value={milk} onChange={setMilk} columns={2} />
      <Segmented label="Sweetness" options={sweetness} value={sweet} onChange={setSweet} />
      <Segmented label="Ice" options={ice} value={iceLevel} onChange={setIce} />

      <fieldset className="mt-[clamp(7px,1.4vh,16px)]">
        <legend className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.2em] opacity-70">Add-ons</legend>
        {addons.map((a) => {
          const on = extra.includes(a.id)
          return (
            <label key={a.id} className="group flex cursor-pointer items-center gap-2.5 py-[clamp(2px,0.45vh,5px)] text-xs font-semibold">
              <input type="checkbox" checked={on} onChange={() => toggle(a.id)} className="peer sr-only" />
              <span className={`grid h-[18px] w-[18px] place-items-center rounded-md border transition-all duration-300 peer-focus-visible:ring-2 peer-focus-visible:ring-ink ${on ? 'scale-110 border-accent bg-accent text-accent-ink' : 'border-ink/40 group-hover:border-ink'}`}>
                {on && <Check size={12} strokeWidth={3.5} />}
              </span>
              <span className="transition-transform group-hover:translate-x-1">{a.label}</span>
              <span className="ml-auto opacity-65">+{money(a.extra)}</span>
            </label>
          )
        })}
      </fieldset>

      <div className="mt-[clamp(8px,1.5vh,16px)] flex items-center gap-2">
        <Stepper value={qty} onChange={setQty} />
        <button type="button" onClick={add} disabled={flying} className="shine flex h-11 flex-1 items-center justify-between rounded-full bg-accent px-5 text-xs font-extrabold text-accent-ink shadow-xl transition hover:-translate-y-0.5 active:scale-95 disabled:opacity-80">
          <span>{flying ? 'ADDING' : 'ADD'}</span>
          <Price value={unit * qty} className="text-sm tabular-nums" />
        </button>
      </div>
    </div>
  )
}
