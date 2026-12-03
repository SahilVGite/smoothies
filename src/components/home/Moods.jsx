import { useState } from 'react'
import { cupSprite, ingSprite } from '../../three/sprites'
import { flavors, getFlavor } from '../../data/flavors'
import { Reveal, SplitHeading } from '../Motion'
import { TLink } from '../Transition'

const moods = [
  { mood: 'Energise', lead: 'mango-sunrise', line: 'For slow starts and long afternoons.' },
  { mood: 'Refresh', lead: 'dragon-glow', line: 'Cold, bright and gone in a minute.' },
  { mood: 'Indulge', lead: 'salted-caramel', line: 'Dessert that comes with a straw.' },
  { mood: 'Focus', lead: 'matcha-ritual', line: 'Calm, green and steady.' },
]

export default function Moods() {
  const [open, setOpen] = useState(0)
  return (
    <section className="px-[clamp(16px,4vw,72px)] py-28">
      <p className="text-[11px] font-extrabold uppercase tracking-[0.3em] opacity-70">Find yours</p>
      <SplitHeading className="mt-3 font-display text-[clamp(44px,7vw,120px)] uppercase leading-[0.95]">Pick your mood</SplitHeading>
      <Reveal className="mt-10 flex flex-col gap-3 md:h-[560px] md:flex-row">
        {moods.map((m, i) => {
          const lead = getFlavor(m.lead)
          const on = open === i
          const matches = flavors.filter((f) => f.mood === m.mood)
          return (
            <div
              key={m.mood}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(i)}
              onClick={() => setOpen(i)}
              onFocus={() => setOpen(i)}
              className={`relative cursor-pointer overflow-hidden rounded-[34px] transition-[flex-grow,height] duration-700 ease-[cubic-bezier(.7,0,.2,1)] md:h-auto md:basis-0 ${on ? 'h-[520px] md:grow-[3.4]' : 'h-28 md:grow'}`}
              style={{ background: `radial-gradient(circle at 70% 40%, ${lead.theme.center}, ${lead.theme.edge})`, color: lead.theme.ink }}
            >
              <button type="button" aria-expanded={on} className={`absolute left-6 top-6 whitespace-nowrap font-display text-4xl uppercase leading-none transition-transform duration-700 ${on ? 'md:text-6xl' : 'md:bottom-6 md:left-1/2 md:top-auto md:-translate-x-1/2 md:rotate-180 md:[writing-mode:vertical-rl]'}`}>
                {m.mood}
              </button>
              <img src={cupSprite(lead.id)} alt="" className={`pointer-events-none absolute transition-all duration-700 ease-[cubic-bezier(.34,1.4,.64,1)] ${on ? 'bottom-[4%] right-[-4%] h-[76%] rotate-6 opacity-100 md:right-[2%]' : 'right-3 top-1 h-28 rotate-0 opacity-90 md:right-[-30%] md:top-6 md:h-60'}`} />
              <img src={ingSprite(lead.ingredients[0])} alt="" className={`bob pointer-events-none absolute right-[40%] top-[22%] w-24 transition-all duration-700 ${on ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`} />
              <div className={`absolute bottom-6 left-6 max-w-[58%] transition-all duration-500 ${on ? 'translate-y-0 opacity-100 delay-200' : 'pointer-events-none invisible translate-y-8 opacity-0'}`}>
                <p className="font-serif text-2xl italic leading-tight md:text-3xl">{m.line}</p>
                <ul className="mt-4 space-y-1.5">
                  {matches.map((f) => (
                    <li key={f.id}>
                      <TLink to={`/drinks/${f.id}`} className="underline-grow text-sm font-extrabold">
                        {f.name} →
                      </TLink>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )
        })}
      </Reveal>
    </section>
  )
}
