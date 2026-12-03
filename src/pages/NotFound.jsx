import { useTheme } from '../lib/theme'
import { pageThemes } from '../lib/pageThemes'
import { cupSprite } from '../three/sprites'
import { TLink } from '../components/Transition'

export default function NotFound() {
  useTheme(pageThemes['/'])
  return (
    <section className="grid min-h-[100svh] place-content-center justify-items-center px-5 pt-20 text-center">
      <img src={cupSprite('strawberry-crush')} alt="" className="bob h-72 rotate-[115deg]" />
      <h1 className="mt-4 font-display text-[clamp(60px,12vw,180px)] uppercase leading-none">Spilled it</h1>
      <p className="mt-3 font-serif text-3xl italic">That page isn't on the menu.</p>
      <TLink to="/" className="shine mt-8 rounded-full bg-accent px-9 py-4 text-sm font-extrabold uppercase tracking-wider text-accent-ink">
        Back home
      </TLink>
    </section>
  )
}
