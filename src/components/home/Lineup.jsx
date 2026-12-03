import { useRef } from 'react'
import { gsap, useGSAP } from '../../lib/gsap'
import { flavors } from '../../data/flavors'
import DrinkCard from '../DrinkCard'
import { Arrow } from '../Icons'
import { TLink } from '../Transition'

const picks = flavors.slice(2).concat(flavors.slice(0, 2)).slice(0, 8)

/** Vertical scroll drives a horizontal shelf; cards turn in 3D as they cross the screen. */
export default function Lineup() {
  const root = useRef(null)
  const pin = useRef(null)

  useGSAP(
    () => {
      const track = pin.current.querySelector('[data-track]')
      const slots = gsap.utils.toArray('[data-slot]')
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth)
      const turn = () => {
        const width = window.innerWidth
        slots.forEach((slot) => {
          const r = slot.parentElement.getBoundingClientRect()
          const offset = gsap.utils.clamp(-1, 1, (r.left + r.width / 2 - width / 2) / (width * 0.62))
          gsap.set(slot, { rotationY: offset * -34, z: -Math.abs(offset) * 110, y: Math.abs(offset) * 34, transformPerspective: 1100 })
        })
      }
      gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: { trigger: root.current, pin: pin.current, start: 'top top', end: () => `+=${distance()}`, scrub: 0.6, invalidateOnRefresh: true, onRefresh: turn },
        onUpdate: turn,
      })
      turn()
    },
    { scope: root },
  )

  return (
    <section ref={root} aria-label="The full lineup">
      <div ref={pin} className="flex h-[100svh] min-h-[660px] flex-col justify-center overflow-hidden pt-[60px]">
        <div className="mb-7 flex items-end justify-between px-[clamp(20px,5vw,96px)]">
          <h2 className="font-display text-[clamp(36px,5.4vw,92px)] uppercase leading-[0.92]">
            The full <span className="font-serif normal-case italic text-accent">lineup</span>
          </h2>
          <TLink to="/drinks" className="group hidden items-center gap-3 rounded-full border border-ink/30 px-6 py-3 text-xs font-extrabold uppercase tracking-widest transition hover:bg-ink hover:text-[var(--bg-edge)] sm:flex">
            All drinks <Arrow className="transition-transform group-hover:translate-x-2" />
          </TLink>
        </div>
        <div data-track className="flex w-max gap-7 px-[clamp(20px,5vw,96px)] will-change-transform">
          {picks.map((f) => (
            <div key={f.id} className="w-[min(320px,78vw)]">
              <div data-slot className="h-full [transform-style:preserve-3d]">
                <DrinkCard flavor={f} className="h-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
