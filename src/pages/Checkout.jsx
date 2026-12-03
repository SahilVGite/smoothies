import { useEffect, useRef, useState } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { useTheme } from '../lib/theme'
import { flyToCart } from '../lib/fly'
import { scrollToTop } from '../lib/scroll'
import { pageThemes } from '../lib/pageThemes'
import { ingSprite } from '../three/sprites'
import { useBooted, useCart } from '../context/cart'
import { boosts, flavors, money } from '../data/flavors'
import DrinkCard from '../components/DrinkCard'
import { Price, Stepper } from '../components/Customizer'
import { Arrow, Check, Close, Plus } from '../components/Icons'
import { itemImage } from '../components/Overlays'
import { SplitHeading } from '../components/Motion'
import { TLink } from '../components/Transition'

const journey = ['Choose', 'Customise', 'Review', 'Pickup', 'Enjoy']
const stages = ['Order received', 'Blending now', 'Ready for pickup']
const field = 'mt-1.5 w-full rounded-2xl border border-ink/20 bg-ink/5 px-4 py-3.5 text-sm font-semibold outline-none transition focus:border-accent focus:bg-ink/10 focus:ring-4 focus:ring-ink/10 [&>option]:text-black'

function Journey({ step }) {
  return (
    <ol className="mx-auto flex max-w-2xl items-center" aria-label="Order progress">
      {journey.map((name, i) => (
        <li key={name} aria-current={i === step ? 'step' : undefined} className="flex flex-1 items-center last:flex-none">
          <span className="flex flex-col items-center gap-1.5">
            <span className={`grid h-9 w-9 place-items-center rounded-full text-xs font-extrabold transition-all duration-500 ${i < step ? 'bg-accent text-accent-ink' : i === step ? 'scale-125 bg-ink text-[var(--bg-edge)]' : 'bg-ink/15'}`}>
              {i < step ? <Check size={15} strokeWidth={3.5} /> : i + 1}
            </span>
            <span className="text-[9px] font-extrabold uppercase tracking-wider sm:text-[10px]">{name}</span>
          </span>
          {i < journey.length - 1 && (
            <span className="mx-1 mb-5 h-0.5 flex-1 bg-ink/15">
              <span className="block h-full origin-left bg-accent transition-transform duration-700" style={{ transform: `scaleX(${i < step ? 1 : 0})` }} />
            </span>
          )}
        </li>
      ))}
    </ol>
  )
}

function Success({ order }) {
  const root = useRef(null)
  const [stage, setStage] = useState(0)

  useEffect(() => scrollToTop(true), [])

  useEffect(() => {
    const timers = [setTimeout(() => setStage(1), 2600), setTimeout(() => setStage(2), 7000)]
    return () => timers.forEach(clearTimeout)
  }, [])

  useGSAP(
    () => {
      gsap.utils.toArray('[data-confetti]').forEach((el) => {
        gsap.fromTo(
          el,
          { x: 0, y: 0, scale: 0, rotation: 0 },
          {
            keyframes: [
              { x: gsap.utils.random(-window.innerWidth / 2, window.innerWidth / 2), y: gsap.utils.random(-380, -80), scale: gsap.utils.random(0.5, 1.2), rotation: gsap.utils.random(-300, 300), duration: 0.85, ease: 'power3.out' },
              { y: window.innerHeight, rotation: '+=240', opacity: 0, duration: gsap.utils.random(1.6, 3), ease: 'power2.in' },
            ],
          },
        )
      })
      gsap.from('[data-tick]', { scale: 0, rotation: -180, duration: 1, ease: 'elastic.out(1, 0.5)' })
      gsap.from('[data-in]', { y: 50, opacity: 0, duration: 0.8, stagger: 0.1, delay: 0.25, ease: 'power3.out' })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative mx-auto max-w-2xl px-5 pb-10 text-center">
      <div className="pointer-events-none fixed left-1/2 top-1/3 z-30" aria-hidden="true">
        {Array.from({ length: 36 }, (_, i) => (
          <img key={i} data-confetti src={ingSprite(['strawberry', 'blueberry', 'mango', 'leaf', 'ice', 'kiwi', 'banana'][i % 7])} alt="" className="absolute -ml-8 -mt-8 h-16 w-16 max-w-none" />
        ))}
      </div>
      <div data-tick className="mx-auto grid h-28 w-28 place-items-center rounded-full bg-accent text-accent-ink shadow-2xl">
        <Check size={56} strokeWidth={3} />
      </div>
      <h1 data-in className="mt-7 font-display text-[clamp(48px,8vw,110px)] uppercase leading-none">Cheers, {order.name}!</h1>
      <p data-in className="mt-3 font-serif text-3xl italic">
        Order #{order.number} · pickup {order.time.toLowerCase()}
      </p>
      <div data-in className="mt-10 rounded-[34px] bg-panel p-7 backdrop-blur">
        <ol className="space-y-4 text-left">
          {stages.map((s, i) => (
            <li key={s} className={`flex items-center gap-4 transition-opacity duration-500 ${i <= stage ? 'opacity-100' : 'opacity-35'}`}>
              <span className={`grid h-10 w-10 place-items-center rounded-full transition-all duration-500 ${i <= stage ? 'bg-accent text-accent-ink' : 'bg-ink/15'} ${i === stage && stage < 2 ? 'animate-pulse' : ''}`}>
                {i <= stage ? <Check size={16} strokeWidth={3.5} /> : i + 1}
              </span>
              <span className="font-display text-2xl uppercase">{s}</span>
            </li>
          ))}
        </ol>
        <p className="mt-6 border-t border-ink/15 pt-5 text-sm font-bold">Pay at the counter: {money(order.total)}</p>
        <p className="mt-1 text-xs opacity-65">Demo site: no order is sent anywhere and no payment is taken.</p>
      </div>
      <TLink data-in to="/drinks" className="shine mt-8 inline-flex h-14 items-center gap-3 rounded-full bg-accent px-9 text-sm font-extrabold uppercase tracking-wider text-accent-ink">
        Order another <Arrow />
      </TLink>
    </section>
  )
}

export default function Checkout() {
  const cart = useCart()
  const booted = useBooted()
  useTheme(pageThemes['/checkout'])
  const root = useRef(null)
  const [order, setOrder] = useState(null)

  useGSAP(
    () => {
      if (!booted) return
      gsap.from('[data-block]', { y: 70, opacity: 0, duration: 0.9, delay: 0.45, stagger: 0.12, ease: 'power3.out', clearProps: 'all' })
    },
    { scope: root, dependencies: [booted] },
  )

  const submit = (e) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    setOrder({
      name: data.get('name').trim().split(' ')[0] || 'friend',
      time: data.get('time'),
      total: cart.total,
      number: String(Math.floor(1000 + Math.random() * 9000)),
    })
    cart.clear()
  }

  const remove = (key, el) => gsap.to(el, { x: -120, opacity: 0, duration: 0.35, ease: 'power2.in', onComplete: () => cart.setQty(key, 0) })

  const addBoost = async (boost, source) => {
    await flyToCart(source, ingSprite(boost.sprite))
    cart.add({ key: boost.id, name: boost.name, details: boost.desc, sprite: `ing:${boost.sprite}`, unit: boost.price, qty: 1 })
  }

  if (order) {
    return (
      <div className="min-h-[100svh] pt-28">
        <Journey step={order ? 4 : 2} />
        <div className="mt-12">
          <Success order={order} />
        </div>
      </div>
    )
  }

  return (
    <div ref={root} className="min-h-[100svh] px-[clamp(14px,4vw,72px)] pt-28">
      <Journey step={cart.items.length ? 2 : 0} />
      <SplitHeading as="h1" delay={0.35} className="mt-12 text-center font-display text-[clamp(54px,10vw,160px)] uppercase leading-[0.95]">
        {cart.items.length ? 'Your order' : 'Empty cup'}
      </SplitHeading>

      {!cart.items.length ? (
        <div data-block className="mt-6">
          <p className="text-center font-serif text-3xl italic">Nothing in here yet. Start with a favourite.</p>
          <div className="mx-auto mt-10 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[flavors[2], flavors[4], flavors[3]].map((f) => (
              <DrinkCard key={f.id} flavor={f} />
            ))}
          </div>
          <div className="mt-10 text-center">
            <TLink to="/drinks" className="shine inline-flex h-14 items-center gap-3 rounded-full bg-accent px-9 text-sm font-extrabold uppercase tracking-wider text-accent-ink">
              Browse all drinks <Arrow />
            </TLink>
          </div>
        </div>
      ) : (
        <div className="mx-auto mt-12 grid max-w-6xl items-start gap-8 lg:grid-cols-[1.3fr_1fr]">
          <div data-block>
            <ul className="space-y-4">
              {cart.items.map((item) => (
                <li key={item.key} className="group flex gap-4 rounded-[30px] bg-panel p-4 backdrop-blur transition-shadow hover:shadow-2xl">
                  <img src={itemImage(item.sprite)} alt="" className="h-28 w-20 shrink-0 object-contain transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110 sm:w-24" />
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-3">
                      <h2 className="font-serif text-2xl italic leading-tight sm:text-3xl">{item.name}</h2>
                      <button type="button" aria-label={`Remove ${item.name}`} onClick={(e) => remove(item.key, e.currentTarget.closest('li'))} className="h-fit opacity-55 transition hover:rotate-90 hover:opacity-100">
                        <Close />
                      </button>
                    </div>
                    <p className="mt-1 text-xs font-semibold opacity-70">{item.details}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <Stepper value={item.qty} onChange={(q) => cart.setQty(item.key, q)} />
                      <span className="font-display text-3xl">{money(item.unit * item.qty)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <h3 className="mt-10 font-display text-2xl uppercase">Add a boost</h3>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {boosts.map((b) => (
                <button key={b.id} type="button" onClick={(e) => addBoost(b, e.currentTarget.querySelector('img'))} className="group rounded-3xl bg-panel p-3 text-center backdrop-blur transition hover:-translate-y-2 active:scale-95">
                  <img src={ingSprite(b.sprite)} alt="" className="mx-auto h-20 w-20 object-contain transition-transform duration-500 group-hover:rotate-45 group-hover:scale-125" />
                  <span className="block text-xs font-extrabold">{b.name}</span>
                  <span className="mt-1 flex items-center justify-center gap-1 text-xs opacity-70">
                    <Plus size={11} /> {money(b.price)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <form data-block onSubmit={submit} className="rounded-[34px] border border-ink/10 bg-panel p-7 shadow-2xl backdrop-blur-xl lg:sticky lg:top-24">
            <h3 className="font-display text-3xl uppercase">Pickup details</h3>
            <label className="mt-5 block text-[11px] font-extrabold uppercase tracking-[0.2em]">
              Name for the cup
              <input name="name" required maxLength={40} autoComplete="given-name" pattern=".*\S.*" className={`${field} normal-case tracking-normal`} placeholder="Your name" />
            </label>
            <label className="mt-4 block text-[11px] font-extrabold uppercase tracking-[0.2em]">
              Pickup time
              <select name="time" className={`${field} normal-case tracking-normal`}>
                {['In 10 minutes', 'In 20 minutes', 'In 45 minutes', 'In an hour'].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label className="mt-4 block text-[11px] font-extrabold uppercase tracking-[0.2em]">
              Note for the blender
              <textarea name="note" rows={3} maxLength={200} className={`${field} resize-none normal-case tracking-normal`} placeholder="Extra thick, please" />
            </label>
            <div className="mt-6 flex items-end justify-between border-t border-ink/20 pt-5">
              <span className="text-xs font-extrabold uppercase tracking-[0.2em]">Total · {cart.count} {cart.count === 1 ? 'item' : 'items'}</span>
              <Price value={cart.total} className="font-display text-5xl leading-none tabular-nums" />
            </div>
            <button type="submit" className="shine group mt-6 flex h-15 w-full items-center justify-center gap-3 rounded-full bg-accent text-sm font-extrabold uppercase tracking-wider text-accent-ink shadow-xl transition hover:-translate-y-1 active:scale-95">
              Place order <Arrow className="transition-transform group-hover:translate-x-2" />
            </button>
            <p className="mt-3 text-center text-[11px] opacity-65">Demo checkout: pay at the counter. No card details needed.</p>
          </form>
        </div>
      )}
    </div>
  )
}
