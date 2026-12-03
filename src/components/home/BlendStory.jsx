import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap'
import { applyTheme } from '../../lib/theme'
import { cupSprite, ingSprite } from '../../three/sprites'
import { getFlavor, heroFlavors } from '../../data/flavors'
import { Magnetic } from '../Motion'
import { TLink } from '../Transition'

const steps = [
  ['Pick it ripe', 'Whole fruit, picked for flavour first. If it is not sweet on its own, it does not go in.'],
  ['Pour the base', 'Cold milk, oat, almond, coconut or cultured yoghurt. Your call, every time.'],
  ['Crush and blend', 'Real ice and high speed until the ribbons fold through without losing their colour.'],
  ['Crown it', 'Hand-piped cream, a ribbon of syrup and something worth chewing on top.'],
]

const pieces = [
  ['strawberry', '12%', '16%', 150],
  ['leaf', '76%', '12%', 120],
  ['blueberry', '86%', '44%', 130],
  ['ice', '68%', '74%', 105],
  ['mangoSlice', '14%', '72%', 165],
  ['strawberry', '60%', '14%', 100],
  ['banana', '40%', '78%', 110],
  ['ice', '32%', '16%', 90],
  ['strawberry', '84%', '74%', 135],
  ['mango', '8%', '44%', 105],
]

export default function BlendStory() {
  const root = useRef(null)
  const pin = useRef(null)
  const flavor = getFlavor('strawberry-crush')

  useGSAP(
    () => {
      const items = gsap.utils.toArray('[data-piece]')
      const copy = gsap.utils.toArray('[data-step]')
      gsap.set(copy.slice(1), { autoAlpha: 0, y: 60 })

      ScrollTrigger.create({
        trigger: root.current,
        start: 'top 55%',
        onEnter: () => applyTheme(flavor.theme),
        onLeaveBack: () => applyTheme(heroFlavors[heroFlavors.length - 1].theme),
      })

      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, pin: pin.current, start: 'top top', end: '+=330%', scrub: 0.8, invalidateOnRefresh: true },
      })

      items.forEach((el, i) => {
        const dx = () => pin.current.offsetWidth * 0.5 - el.offsetLeft - el.offsetWidth / 2
        const dy = () => pin.current.offsetHeight * 0.42 - el.offsetTop - el.offsetHeight / 2
        tl.to(el, { x: dx, duration: 0.9, ease: 'power1.inOut' }, 0.25 + i * 0.26)
          .to(el, { y: dy, duration: 0.9, ease: 'back.in(1.7)' }, '<')
          .to(el, { scale: 0.2, rotation: i % 2 ? 420 : -420, duration: 0.9, ease: 'power2.in' }, '<')
          .to(el, { opacity: 0, duration: 0.12 }, '>-0.12')
          .to('[data-cup-wrap]', { scale: 1.045, duration: 0.08, yoyo: true, repeat: 1 }, '<')
      })

      tl.fromTo('[data-fill]', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 2.9, ease: 'none' }, 0.9)
      tl.fromTo('[data-progress]', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 4, ease: 'none' }, 0)

      copy.forEach((el, i) => {
        if (i === 0) return
        tl.to(copy[i - 1], { autoAlpha: 0, y: -60, duration: 0.25 }, i)
        tl.to(el, { autoAlpha: 1, y: 0, duration: 0.25 }, i + 0.2)
      })

      tl.to('[data-cup-wrap]', { rotation: -6, scale: 1.1, duration: 0.3, ease: 'power2.out' }, 3.85)
        .to('[data-cup-wrap]', { rotation: 0, duration: 0.35, ease: 'elastic.out(1.5, 0.4)' }, 4.15)
        .fromTo('[data-ring]', { scale: 0.3, opacity: 0.9 }, { scale: 1.9, opacity: 0, duration: 0.6, stagger: 0.12, immediateRender: false }, 3.85)
        .fromTo('[data-done]', { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'back.out(2.5)' }, 4.05)
        .to({}, { duration: 0.4 })
    },
    { scope: root },
  )

  return (
    <section ref={root} aria-label="How we blend">
      <div ref={pin} className="relative h-[100svh] min-h-[620px] overflow-hidden">
        <p className="absolute inset-x-0 top-[90px] text-center font-display text-[clamp(30px,4vw,64px)] uppercase leading-none">
          From fruit <span className="font-serif normal-case italic text-accent">to</span> cup
        </p>

        <svg viewBox="0 0 100 100" className="absolute left-1/2 top-[44%] h-[min(74svh,92vw)] w-[min(74svh,92vw)] -translate-x-1/2 -translate-y-1/2 -rotate-90 lg:top-[55%]" aria-hidden="true">
          <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeOpacity="0.14" strokeWidth="0.3" />
          <circle data-progress cx="50" cy="50" r="48" fill="none" stroke="var(--accent)" strokeWidth="0.7" strokeLinecap="round" pathLength="1" strokeDasharray="1" />
        </svg>

        {[0, 1, 2].map((i) => (
          <span key={i} data-ring className="absolute left-1/2 top-[50%] -ml-40 -mt-40 h-80 w-80 rounded-full border-4 border-accent opacity-0" />
        ))}

        <div className="absolute inset-x-0 top-[22%] flex justify-center lg:top-[23%]">
          <div data-cup-wrap className="relative h-[min(52svh,115vw)] lg:h-[66svh]">
            <img src={cupSprite(flavor.id)} alt="" className="h-full opacity-20 grayscale" />
            <img data-fill src={cupSprite(flavor.id)} alt="A finished strawberry smoothie" className="absolute inset-0 h-full" />
          </div>
        </div>

        {pieces.map(([key, left, top, size], i) => (
          <img key={i} data-piece src={ingSprite(key)} alt="" className="pointer-events-none absolute z-[3] max-lg:scale-75" style={{ left, top, width: size, height: size }} />
        ))}

        <div className="absolute bottom-5 left-5 right-5 z-[4] h-40 lg:bottom-auto lg:left-[clamp(20px,5vw,96px)] lg:right-auto lg:top-1/2 lg:h-56 lg:w-[22vw] lg:-translate-y-1/2">
          {steps.map(([title, body], i) => (
            <div data-step key={title} className="absolute inset-0 rounded-3xl bg-panel p-5 backdrop-blur-lg lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
              <p className="font-display text-3xl text-accent lg:text-6xl">0{i + 1}</p>
              <h3 className="font-serif text-3xl italic leading-none lg:mt-2 lg:text-5xl">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed opacity-80 lg:mt-4">{body}</p>
            </div>
          ))}
        </div>

        <div data-done className="invisible absolute right-5 top-[22%] z-[5] lg:right-[clamp(40px,8vw,150px)] lg:top-1/2">
          <Magnetic>
            <TLink to="/drinks/strawberry-crush" className="shine grid h-28 w-28 place-items-center rounded-full bg-accent text-center font-display text-lg uppercase leading-tight text-accent-ink shadow-2xl transition hover:scale-110 lg:h-40 lg:w-40 lg:text-2xl">
              Make
              <br />
              mine →
            </TLink>
          </Magnetic>
        </div>
      </div>
    </section>
  )
}
