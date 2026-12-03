import { useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { useTheme } from '../lib/theme'
import { pageThemes } from '../lib/pageThemes'
import { cupSprite, ingSprite } from '../three/sprites'
import { useBooted } from '../context/cart'
import { flavors } from '../data/flavors'
import CallToAction from '../components/CallToAction'
import Floaters from '../components/Floaters'
import { Marquee, Reveal, SplitHeading } from '../components/Motion'
import { TLink } from '../components/Transition'

const slots = [
  { x: '5%', y: '18%', size: '11vw', blur: 0, depth: 0.9, pick: 0 },
  { x: '78%', y: '14%', size: '9vw', blur: 0, depth: 0.7, pick: 1 },
  { x: '12%', y: '68%', size: '13vw', blur: 7, depth: 1.8, pick: 2 },
  { x: '80%', y: '62%', size: '12vw', blur: 0, depth: 1.3, pick: 3 },
]
const heroIngredients = ['caramel', 'peanut', 'strawberry', 'mangoSlice']

const manifesto =
  'smoothies started with a simple idea: a drink should taste like the thing it is named after. So we blend real fruit, pour honest milk, crush the ice fresh and make every cup only once you have asked for it.'

const chapters = [
  { title: 'The orchard', body: 'We look for fruit at its peak. Flavour decides what gets onto the board, and the board changes with it.', sprite: 'mangoSlice', flavor: 'mango-sunrise' },
  { title: 'The whisk', body: 'Matcha is whisked, caramel is cooked slow and chocolate is melted in warm. Small steps you can taste.', sprite: 'leaf', flavor: 'matcha-ritual' },
  { title: 'The blender', body: 'High speed, short time. Cold stays cold, colours stay loud and the texture stays thick.', sprite: 'ice', flavor: 'berry-dream' },
  { title: 'The handover', body: 'Cream piped by hand, straw in, name called. The best part of the job.', sprite: 'strawberry', flavor: 'strawberry-crush' },
]

const values = [
  ['Real first', 'Whole ingredients you can name, listed on every drink.', 'strawberry'],
  ['Your rules', 'Size, milk, sweetness, ice and extras. Change anything.', 'banana'],
  ['Less waste', 'We blend to order, so nothing sits around waiting.', 'leaf'],
]

const ring = flavors.slice(0, 10)
const STEP = 360 / ring.length

function Carousel() {
  const root = useRef(null)
  const pin = useRef(null)
  const [front, setFront] = useState(0)

  useGSAP(
    () => {
      const wheel = pin.current.querySelector('[data-wheel]')
      const items = gsap.utils.toArray('[data-spoke]')
      const turn = { angle: 0 }
      const draw = () => {
        const radius = Math.max(210, Math.min(window.innerWidth * 0.4, 600))
        wheel.style.transform = `translateZ(${-radius}px) rotateX(-4deg) rotateY(${-turn.angle}deg)`
        items.forEach((el, i) => {
          const facing = (Math.cos(((i * STEP - turn.angle) * Math.PI) / 180) + 1) / 2
          el.style.transform = `rotateY(${i * STEP}deg) translateZ(${radius}px)`
          el.style.opacity = 0.12 + Math.pow(facing, 2.2) * 0.88
        })
        setFront(Math.round(turn.angle / STEP) % ring.length)
      }
      gsap.to(turn, {
        angle: STEP * (ring.length - 1),
        ease: 'none',
        onUpdate: draw,
        scrollTrigger: {
          trigger: root.current,
          pin: pin.current,
          start: 'top top',
          end: '+=320%',
          scrub: 0.8,
          invalidateOnRefresh: true,
          onRefresh: draw,
        },
      })
      draw()
    },
    { scope: root },
  )

  const current = ring[front]

  return (
    <section ref={root} aria-label="The family">
      <div ref={pin} className="relative flex h-[100svh] min-h-[640px] flex-col items-center justify-center overflow-hidden">
        <h2 className="absolute top-[92px] text-center font-display text-[clamp(34px,5vw,80px)] uppercase leading-none">
          Meet the <span className="font-serif normal-case italic text-accent">family</span>
        </h2>
        <div className="grid h-[52svh] w-full place-items-center [perspective:1500px]">
          <div data-wheel className="relative h-full w-[min(250px,44vw)] [transform-style:preserve-3d]">
            {ring.map((f) => (
              <div data-spoke key={f.id} className="absolute inset-0 grid place-items-center [backface-visibility:hidden]">
                <img src={cupSprite(f.id)} alt={f.name} className="h-full object-contain drop-shadow-[0_30px_26px_rgba(0,0,0,0.35)]" />
              </div>
            ))}
          </div>
        </div>
        <div key={current.id} className="pop-in absolute bottom-8 text-center">
          <p className="font-serif text-4xl italic md:text-6xl">{current.name}</p>
          <TLink to={`/drinks/${current.id}`} className="underline-grow mt-2 inline-block text-xs font-extrabold uppercase tracking-[0.24em] text-accent">
            Meet this one →
          </TLink>
        </div>
      </div>
    </section>
  )
}

export default function Story() {
  const booted = useBooted()
  useTheme(pageThemes['/story'])
  const root = useRef(null)

  useGSAP(
    () => {
      if (!booted) return
      gsap.from('[data-title] > span', { yPercent: 120, rotation: 8, duration: 1.2, delay: 0.35, stagger: 0.12, ease: 'power4.out' })
    },
    { scope: root, dependencies: [booted] },
  )

  useGSAP(
    () => {
      gsap.fromTo('[data-w]', { opacity: 0.12 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '[data-manifesto]', start: 'top 78%', end: 'bottom 48%', scrub: true } })
      const cards = gsap.utils.toArray('[data-chapter]')
      cards.forEach((card, i) => {
        if (i === cards.length - 1) return
        gsap.to(card.firstElementChild, {
          scale: 0.9 - (cards.length - 2 - i) * 0.025,
          rotationX: -9,
          filter: 'brightness(0.72)',
          transformPerspective: 1100,
          ease: 'none',
          scrollTrigger: { trigger: cards[i + 1], start: 'top 85%', end: 'top 22%', scrub: true },
        })
      })
      gsap.utils.toArray('[data-spin]').forEach((el) => {
        gsap.fromTo(el, { rotation: -50, y: 50 }, { rotation: 40, y: -30, ease: 'none', scrollTrigger: { trigger: el.closest('[data-chapter]'), start: 'top bottom', end: 'bottom top', scrub: 0.6 } })
      })
      ScrollTrigger.refresh()
    },
    { scope: root },
  )

  return (
    <div ref={root}>
      <section className="relative grid min-h-[100svh] place-content-center overflow-hidden px-5 text-center">
        <Floaters ingredients={heroIngredients} slots={slots} />
        <h1 data-title className="relative z-[4] font-display text-[clamp(70px,15vw,250px)] uppercase leading-[0.98]">
          {['Real fruit.', 'Loud flavour.'].map((line, i) => (
            <span key={line} className="block overflow-hidden">
              <span className={`inline-block ${i ? 'text-accent' : ''}`}>{line}</span>
            </span>
          ))}
        </h1>
        <p className="relative z-[4] mt-6 font-serif text-3xl italic">Our story, told one cup at a time ↓</p>
      </section>

      <section data-manifesto className="mx-auto max-w-6xl px-6 py-32">
        <p className="font-serif text-[clamp(34px,5vw,76px)] italic leading-[1.18]">
          {manifesto.split(' ').map((w, i) => (
            <span data-w key={i}>
              {w}{' '}
            </span>
          ))}
        </p>
      </section>

      <section className="px-[clamp(12px,5vw,96px)] pb-24">
        {chapters.map((c, i) => {
          const flavor = flavors.find((f) => f.id === c.flavor)
          return (
            <div data-chapter key={c.title} className="sticky mb-[16vh] last:mb-0" style={{ top: `${96 + i * 22}px` }}>
              <article className="relative grid min-h-[62svh] origin-top items-center gap-6 overflow-hidden rounded-[44px] p-8 shadow-[0_-20px_60px_-20px_rgba(0,0,0,0.45)] md:grid-cols-2 md:p-16" style={{ background: `radial-gradient(circle at 75% 45%, ${flavor.theme.center}, ${flavor.theme.edge})`, color: flavor.theme.ink }}>
                <div className="relative z-10">
                  <p className="font-display text-6xl" style={{ color: flavor.theme.accent }}>0{i + 1}</p>
                  <h3 className="mt-2 font-display text-[clamp(44px,5.5vw,92px)] uppercase leading-none">{c.title}</h3>
                  <p className="mt-5 max-w-md font-serif text-2xl italic leading-snug md:text-3xl">{c.body}</p>
                </div>
                <div className="relative grid h-[34svh] place-items-center md:h-[50svh]">
                  <img src={cupSprite(flavor.id)} alt="" className="h-full object-contain drop-shadow-2xl" />
                  <img data-spin src={ingSprite(c.sprite)} alt="" className="absolute left-0 top-0 w-36 md:w-52" />
                  <img data-spin src={ingSprite(c.sprite)} alt="" className="absolute bottom-0 right-0 w-24 md:w-32" />
                </div>
              </article>
            </div>
          )
        })}
      </section>

      <div className="bg-accent py-4 font-display text-4xl uppercase leading-none text-accent-ink">
        <Marquee items={['Whole fruit', 'Fresh ice', 'Hand whisked', 'Made to order']} reverse />
      </div>

      <Carousel />

      <section className="px-[clamp(16px,5vw,96px)] py-24">
        <SplitHeading className="text-center font-display text-[clamp(44px,7vw,120px)] uppercase leading-[0.98]">What we stand for</SplitHeading>
        <Reveal className="mt-14 grid gap-6 md:grid-cols-3" stagger={0.16}>
          {values.map(([title, body, sprite]) => (
            <div key={title} tabIndex={0} className="flip-card h-80">
              <div className="flip-inner">
                <div className="flip-face rounded-[34px] bg-panel backdrop-blur">
                  <img src={ingSprite(sprite)} alt="" className="bob h-44 w-44 object-contain" />
                  <h3 className="font-display text-4xl uppercase">{title}</h3>
                </div>
                <div className="flip-face flip-back rounded-[34px] bg-accent p-8 text-center text-accent-ink">
                  <p className="font-serif text-3xl italic leading-snug">{body}</p>
                </div>
              </div>
            </div>
          ))}
        </Reveal>
      </section>

      <CallToAction title="Taste it" />
    </div>
  )
}
