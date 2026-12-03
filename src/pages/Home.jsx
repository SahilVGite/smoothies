import Hero from '../components/home/Hero'
import Showcase from '../components/home/Showcase'
import BlendStory from '../components/home/BlendStory'
import Lineup from '../components/home/Lineup'
import Moods from '../components/home/Moods'
import CallToAction from '../components/CallToAction'
import { Marquee } from '../components/Motion'

export default function Home() {
  return (
    <>
      <Hero />
      <div className="relative z-[6] mt-5 -rotate-1 scale-[1.02] bg-accent py-4 font-display text-[clamp(26px,3.6vw,56px)] uppercase leading-none text-accent-ink">
        <Marquee items={['Blended to order', 'Real fruit', 'Your milk your way', 'Hand-piped cream']} />
      </div>
      <Showcase />
      <BlendStory />
      <Lineup />
      <div className="py-6 font-serif text-[clamp(44px,7vw,120px)] italic leading-tight">
        <Marquee items={['Strawberry Crush', 'Berry Dream', 'Mango Sunrise']} />
        <Marquee reverse items={['Matcha Ritual', 'Midnight Mocha', 'Dragon Glow']} className="text-accent" />
      </div>
      <Moods />
      <CallToAction />
    </>
  )
}
