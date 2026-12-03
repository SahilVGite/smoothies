import Floaters from './Floaters'
import { Arrow } from './Icons'
import { Magnetic, SplitHeading } from './Motion'
import { TLink } from './Transition'

const slots = [
  { x: '6%', y: '16%', size: '130px', blur: 0, depth: 0.8, pick: 0 },
  { x: '82%', y: '12%', size: '150px', blur: 0, depth: 1.1, pick: 1 },
  { x: '14%', y: '66%', size: '110px', blur: 3, depth: 1.5, pick: 2 },
  { x: '76%', y: '64%', size: '170px', blur: 5, depth: 1.8, pick: 3 },
  { x: '66%', y: '8%', size: '70px', blur: 0, depth: 0.5, pick: 4 },
]
const ingredients = ['strawberry', 'mangoSlice', 'blueberry', 'kiwi', 'ice']

export default function CallToAction({ title = 'Thirsty yet?', to = '/drinks', label = 'Start your order' }) {
  return (
    <section className="relative mx-[clamp(10px,2vw,32px)] grid min-h-[72svh] place-content-center justify-items-center overflow-hidden rounded-[44px] bg-panel px-5 text-center backdrop-blur-sm">
      <Floaters ingredients={ingredients} slots={slots} scrollDrift={false} className="max-md:opacity-60" />
      <SplitHeading className="relative z-[4] max-w-5xl font-display text-[clamp(54px,11vw,180px)] uppercase leading-[0.95]">{title}</SplitHeading>
      <p className="relative z-[4] mt-4 font-serif text-2xl italic md:text-3xl">Build it your way. We blend it the moment you ask.</p>
      <Magnetic className="relative z-[4] mt-10">
        <TLink to={to} className="shine group flex h-16 items-center gap-4 rounded-full bg-accent px-10 text-sm font-extrabold uppercase tracking-widest text-accent-ink shadow-2xl">
          {label}
          <Arrow className="transition-transform group-hover:translate-x-2" />
        </TLink>
      </Magnetic>
    </section>
  )
}
