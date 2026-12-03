import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { scrollToTop } from '../lib/scroll'
import { flavors } from '../data/flavors'
import { TLink } from './Transition'

const columns = [
  { title: 'Explore', links: [['/', 'Home'], ['/drinks', 'Our Drinks'], ['/menu', 'Menu'], ['/story', 'Our Story'], ['/checkout', 'Your order']] },
  { title: 'Favourites', links: flavors.slice(0, 5).map((f) => [`/drinks/${f.id}`, f.name]) },
]

export default function Footer() {
  const root = useRef(null)
  useGSAP(
    () => {
      gsap.from('[data-giant] span', {
        yPercent: 105,
        stagger: 0.05,
        ease: 'power3.out',
        scrollTrigger: { trigger: '[data-giant]', start: 'top bottom', end: 'bottom bottom', scrub: 0.8 },
      })
    },
    { scope: root },
  )

  return (
    <footer ref={root} className="relative mt-24 overflow-hidden bg-[#150b0d] px-[clamp(20px,4vw,72px)] pt-20 text-[#fff4ee]">
      <div className="grid gap-12 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div>
          <p className="font-serif text-4xl italic leading-tight md:text-5xl">
            Blended to order.
            <br />
            <span className="text-accent">Smiled over twice.</span>
          </p>
          <button type="button" onClick={() => scrollToTop()} className="mt-8 rounded-full border border-white/25 px-6 py-3 text-xs font-extrabold uppercase tracking-widest transition hover:bg-white hover:text-black">
            Back to top ↑
          </button>
        </div>
        {columns.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h3 className="text-xs font-extrabold uppercase tracking-[0.25em] opacity-50">{c.title}</h3>
            <ul className="mt-5 space-y-2.5 text-sm font-semibold">
              {c.links.map(([to, label]) => (
                <li key={to}>
                  <TLink to={to} className="underline-grow">
                    {label}
                  </TLink>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-[0.25em] opacity-50">Visit</h3>
          <p className="mt-5 text-sm font-semibold leading-7 opacity-85">
            Your street address
            <br />
            Mon–Fri · 7am – 8pm
            <br />
            Sat–Sun · 8am – 9pm
          </p>
        </div>
      </div>
      <p data-giant className="mt-16 flex justify-center overflow-hidden font-display text-[19.5vw] uppercase leading-[0.95]" aria-label="smoothies">
        {'smoothies'.split('').map((c, i) => (
          <span key={i} className="inline-block transition-colors duration-300 hover:text-accent" aria-hidden="true">
            {c}
          </span>
        ))}
      </p>
      <p className="border-t border-white/10 py-5 text-center text-xs opacity-50">© {new Date().getFullYear()} smoothies. Prices and nutrition shown are sample values.</p>
    </footer>
  )
}
