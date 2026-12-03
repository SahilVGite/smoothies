import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { gsap, useGSAP } from '../lib/gsap'
import { lockScroll } from '../lib/scroll'
import { useBooted, useCart } from '../context/cart'
import { Leaf, Search } from './Icons'
import { Magnetic } from './Motion'
import { TLink } from './Transition'

const links = [
  { to: '/', label: 'Home' },
  { to: '/drinks', label: 'Our Drinks' },
  { to: '/menu', label: 'Menu' },
  { to: '/story', label: 'Our Story' },
]

export default function Header({ onSearch }) {
  const { pathname } = useLocation()
  const cart = useCart()
  const booted = useBooted()
  const root = useRef(null)
  const badge = useRef(null)
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setMenu(false), [pathname])
  useEffect(() => {
    lockScroll('menu', menu)
    return () => lockScroll('menu', false)
  }, [menu])

  useGSAP(
    () => {
      if (booted) gsap.from('[data-head]', { y: -50, opacity: 0, duration: 0.9, stagger: 0.07, delay: 0.25, ease: 'power3.out', clearProps: 'all' })
    },
    { scope: root, dependencies: [booted] },
  )

  useEffect(() => {
    if (cart.count) gsap.fromTo(badge.current, { scale: 1.9, rotation: -30 }, { scale: 1, rotation: 0, duration: 0.7, ease: 'elastic.out(1.2, 0.4)' })
  }, [cart.count])

  const active = (to) => (to === '/' ? pathname === '/' : pathname.startsWith(to))

  return (
    <header ref={root} className="fixed inset-x-0 top-0 z-50">
      <div className={`absolute inset-0 -z-10 border-b border-ink/10 bg-[color-mix(in_srgb,var(--bg-edge)_62%,transparent)] backdrop-blur-xl transition-opacity duration-500 ${scrolled && !menu ? 'opacity-100' : 'opacity-0'}`} />
      <div className="relative z-10 flex h-[74px] items-center justify-between px-[clamp(16px,2.6vw,48px)]">
        <TLink data-head to="/" className="group flex items-center gap-2 font-display text-2xl uppercase leading-none">
          <span className="text-accent transition-transform duration-500 group-hover:rotate-[360deg]">
            <Leaf />
          </span>
          smoothies
        </TLink>

        <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 gap-9 md:flex">
          {links.map((l) => (
            <TLink data-head key={l.to} to={l.to} aria-current={active(l.to) ? 'page' : undefined} className={`group relative py-2 text-sm font-bold transition-opacity ${active(l.to) ? 'opacity-100' : 'opacity-65 hover:opacity-100'}`}>
              <span className="relative block overflow-hidden">
                <span className="block transition-transform duration-400 group-hover:-translate-y-full">{l.label}</span>
                <span className="absolute inset-0 block translate-y-full transition-transform duration-400 group-hover:translate-y-0">{l.label}</span>
              </span>
              <span className={`absolute -bottom-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-accent transition-all duration-500 ${active(l.to) ? 'scale-100' : 'scale-0'}`} />
            </TLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <div data-head>
            <Magnetic>
              <button type="button" onClick={onSearch} aria-label="Search drinks" className="grid h-11 w-11 place-items-center rounded-full border border-ink/20 transition hover:bg-ink hover:text-[var(--bg-edge)]">
                <Search size={16} />
              </button>
            </Magnetic>
          </div>
          <div data-head>
            <button data-cart-target type="button" onClick={() => cart.setOpen(true)} className="shine flex h-11 items-center gap-3 rounded-full bg-accent pl-5 pr-2 text-sm font-extrabold text-accent-ink shadow-lg transition-colors">
              <span className="hidden sm:inline">Order now</span>
              <span className="sm:hidden">Order</span>
              <span ref={badge} className="grid h-7 min-w-7 place-items-center rounded-full bg-accent-ink px-1.5 text-xs text-accent tabular-nums">
                {cart.count}
              </span>
            </button>
          </div>
          <button type="button" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)} className="grid h-11 w-11 place-items-center rounded-full border border-ink/20 md:hidden">
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 h-0.5 w-full bg-current transition-all duration-300 ${menu ? 'top-1.5 rotate-45' : 'top-0'}`} />
              <span className={`absolute left-0 h-0.5 w-full bg-current transition-all duration-300 ${menu ? 'top-1.5 -rotate-45' : 'top-3'}`} />
            </span>
          </button>
        </div>
      </div>

      <div className={`fixed inset-0 flex flex-col justify-center gap-3 bg-[var(--bg-edge)] px-8 transition-[clip-path,visibility] duration-700 ease-[cubic-bezier(.76,0,.24,1)] md:hidden ${menu ? 'visible [clip-path:circle(150%_at_90%_5%)]' : 'invisible [clip-path:circle(0%_at_90%_5%)]'}`}>
        {links.map((l, i) => (
          <TLink key={l.to} to={l.to} onClick={() => setMenu(false)} className={`font-display text-6xl uppercase transition-all duration-500 ${menu ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'} ${active(l.to) ? 'text-accent' : ''}`} style={{ transitionDelay: `${i * 70 + 150}ms` }}>
            {l.label}
          </TLink>
        ))}
      </div>
    </header>
  )
}
