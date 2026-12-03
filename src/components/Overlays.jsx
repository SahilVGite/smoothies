import { useEffect, useRef, useState } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { lockScroll } from '../lib/scroll'
import { cupSprite, ingSprite } from '../three/sprites'
import { useCart } from '../context/cart'
import { useGo } from '../context/transition'
import { flavors, money } from '../data/flavors'
import { Arrow, Check, Close, Search } from './Icons'
import { Price, Stepper } from './Customizer'

export const itemImage = (sprite) => {
  const [kind, id] = sprite.split(':')
  return kind === 'cup' ? cupSprite(id) : ingSprite(id)
}

function useOverlay(name, open, close) {
  useEffect(() => {
    lockScroll(name, open)
    if (!open) return
    const key = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('keydown', key)
      lockScroll(name, false)
    }
  }, [name, open, close])
}

export function CartDrawer() {
  const { items, open, setOpen, setQty, total, count } = useCart()
  const go = useGo()
  const root = useRef(null)
  const [close] = useState(() => () => setOpen(false))
  useOverlay('cart', open, close)

  useGSAP(
    () => {
      if (open) gsap.fromTo('[data-line]', { x: 70, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, delay: 0.2, stagger: 0.07, ease: 'power3.out' })
    },
    { scope: root, dependencies: [open] },
  )

  const checkout = () => {
    close()
    go(items.length ? '/checkout' : '/drinks')
  }

  return (
    <div ref={root} className={`fixed inset-0 z-[60] ${open ? 'visible' : 'invisible delay-500'} transition-[visibility]`}>
      <div onClick={close} className={`absolute inset-0 bg-black/45 backdrop-blur-sm transition-opacity duration-500 ${open ? 'opacity-100' : 'opacity-0'}`} />
      <aside role="dialog" aria-modal="true" aria-label="Your order" className={`absolute inset-y-0 right-0 flex w-[min(440px,100%)] flex-col bg-[var(--bg-edge)] shadow-2xl transition-transform duration-600 ease-[cubic-bezier(.76,0,.18,1)] ${open ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex items-center justify-between border-b border-ink/15 p-6">
          <h2 className="font-display text-3xl uppercase leading-none">
            Your order <span className="text-accent">({count})</span>
          </h2>
          <button type="button" onClick={close} aria-label="Close order" className="grid h-10 w-10 place-items-center rounded-full border border-ink/20 transition duration-300 hover:rotate-90">
            <Close size={16} />
          </button>
        </div>

        <div data-lenis-prevent className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-5">
          {items.length === 0 && (
            <div data-line className="grid h-full place-content-center justify-items-center text-center">
              <img src={cupSprite('strawberry-crush')} alt="" className="h-56 opacity-50 grayscale" />
              <p className="mt-3 font-serif text-3xl italic">Your cup is empty</p>
              <p className="mt-1 text-sm opacity-70">Pick a blend and watch it jump in here.</p>
            </div>
          )}
          {items.map((item) => (
            <div data-line key={item.key} className="flex gap-3 rounded-3xl bg-panel p-3">
              <img src={itemImage(item.sprite)} alt="" className="h-24 w-16 shrink-0 object-contain" />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-serif text-xl italic leading-tight">{item.name}</p>
                  <button type="button" onClick={() => setQty(item.key, 0)} aria-label={`Remove ${item.name}`} className="opacity-50 transition hover:rotate-90 hover:opacity-100">
                    <Close size={14} />
                  </button>
                </div>
                <p className="mt-0.5 text-[11px] opacity-70">{item.details}</p>
                <div className="mt-2 flex items-center justify-between">
                  <Stepper value={item.qty} min={0} onChange={(q) => setQty(item.key, q)} />
                  <span className="font-display text-xl">{money(item.unit * item.qty)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-ink/15 p-6">
          <div className="mb-4 flex items-end justify-between">
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] opacity-70">Subtotal</span>
            <Price value={total} className="font-display text-4xl leading-none tabular-nums" />
          </div>
          <button type="button" onClick={checkout} className="shine group flex h-14 w-full items-center justify-center gap-3 rounded-full bg-accent text-sm font-extrabold uppercase tracking-wider text-accent-ink">
            {items.length ? 'Checkout' : 'Browse drinks'}
            <Arrow className="transition-transform group-hover:translate-x-2" />
          </button>
        </div>
      </aside>
    </div>
  )
}

export function SearchOverlay({ open, onClose }) {
  const go = useGo()
  const root = useRef(null)
  const input = useRef(null)
  const [query, setQuery] = useState('')
  useOverlay('search', open, onClose)

  useEffect(() => {
    if (!open) return
    setQuery('')
    const t = setTimeout(() => input.current.focus(), 250)
    return () => clearTimeout(t)
  }, [open])

  const q = query.trim().toLowerCase()
  const results = flavors.filter((f) => [f.name, f.kicker, f.category, ...f.tags].join(' ').toLowerCase().includes(q)).slice(0, 6)

  useGSAP(
    () => {
      if (open) gsap.fromTo('[data-result]', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: 'power3.out', overwrite: true })
    },
    { scope: root, dependencies: [open, q] },
  )

  const pick = (id) => {
    onClose()
    go(`/drinks/${id}`)
  }

  return (
    <div ref={root} role="dialog" aria-modal="true" aria-label="Search" className={`fixed inset-0 z-[65] overflow-y-auto bg-[color-mix(in_srgb,var(--bg-edge)_93%,transparent)] backdrop-blur-2xl transition-[clip-path,visibility] duration-700 ease-[cubic-bezier(.76,0,.24,1)] ${open ? 'visible [clip-path:circle(150%_at_85%_6%)]' : 'invisible [clip-path:circle(0%_at_85%_6%)]'}`} data-lenis-prevent>
      <div className="mx-auto max-w-5xl px-6 py-24">
        <button type="button" onClick={onClose} aria-label="Close search" className="absolute right-6 top-5 grid h-11 w-11 place-items-center rounded-full border border-ink/25 transition duration-300 hover:rotate-90">
          <Close />
        </button>
        <label className="flex items-center gap-4 border-b-2 border-ink/30 pb-3 focus-within:border-accent">
          <Search size={28} />
          <input
            ref={input}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && results[0] && pick(results[0].id)}
            placeholder="Search mango, coffee, green…"
            className="w-full bg-transparent font-serif text-4xl italic outline-none placeholder:text-ink/40 md:text-6xl"
          />
        </label>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {results.map((f) => (
            <button data-result type="button" key={f.id} onClick={() => pick(f.id)} className="group flex items-center gap-4 rounded-3xl p-3 text-left transition-transform hover:scale-[1.04]" style={{ background: f.theme.edge, color: f.theme.ink }}>
              <img src={cupSprite(f.id)} alt="" className="h-24 transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110" />
              <span>
                <span className="block font-serif text-2xl italic leading-none">{f.name}</span>
                <span className="mt-1 block text-xs font-bold opacity-70">{money(f.price)}</span>
              </span>
            </button>
          ))}
        </div>
        {!results.length && <p className="mt-10 text-lg opacity-70">Nothing matches “{query}” yet. Try “berry” or “mocha”.</p>}
      </div>
    </div>
  )
}

export function Toast() {
  const { toast } = useCart()
  const [last, setLast] = useState('')
  useEffect(() => {
    if (toast) setLast(toast.message)
  }, [toast])
  return (
    <div role="status" aria-live="polite" className={`pointer-events-none fixed bottom-5 left-1/2 z-[75] flex w-max max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-full bg-black/85 py-2.5 pl-2.5 pr-5 text-xs font-bold text-white shadow-2xl backdrop-blur transition-all duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] ${toast ? 'translate-y-0 opacity-100' : 'translate-y-24 opacity-0'}`}>
      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent text-accent-ink">
        <Check size={13} strokeWidth={3.5} />
      </span>
      {toast?.message ?? last}
    </div>
  )
}

export function Cursor() {
  const ring = useRef(null)
  const label = useRef(null)

  useGSAP(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    const el = ring.current
    const x = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3' })
    const y = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3' })
    const move = (e) => {
      x(e.clientX)
      y(e.clientY)
      el.dataset.on = 'true'
    }
    const over = (e) => {
      const hit = e.target.closest?.('a, button, label, [data-cursor]')
      const text = hit?.closest('[data-cursor]')?.dataset.cursor
      el.dataset.mode = text ? 'label' : hit ? 'hover' : ''
      label.current.textContent = text ?? ''
    }
    const out = () => (el.dataset.on = 'false')
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerover', over, { passive: true })
    document.documentElement.addEventListener('pointerleave', out)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerover', over)
      document.documentElement.removeEventListener('pointerleave', out)
    }
  })

  return (
    <div ref={ring} className="cursor-ring" aria-hidden="true">
      <span ref={label} />
    </div>
  )
}
