import { useEffect, useRef, useState } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { ingSprite } from '../three/sprites'

/**
 * Ingredients drifting around a scene. Each one bobs and tumbles on its own clock,
 * follows the pointer by its depth, drifts on scroll, and is thrown out and
 * re-served whenever the ingredient list changes.
 *
 * slot: { x, y, size, blur, depth, pick, front }
 */
export default function Floaters({ ingredients, slots, scrollDrift = true, className = '' }) {
  const root = useRef(null)
  const [served, setServed] = useState(ingredients)

  useEffect(() => {
    if (ingredients === served) return
    const items = root.current.querySelectorAll('[data-burst]')
    const exit = gsap.to(items, {
      x: (i) => (parseFloat(slots[i].x) - 50) * 7,
      y: (i) => (parseFloat(slots[i].y) - 50) * 5,
      scale: 0,
      rotation: () => gsap.utils.random(-220, 220),
      opacity: 0,
      duration: 0.42,
      stagger: 0.025,
      ease: 'power2.in',
      overwrite: true,
      onComplete: () => setServed(ingredients),
    })
    return () => exit.kill()
  }, [ingredients, served, slots])

  useGSAP(
    () => {
      gsap.fromTo(
        '[data-burst]',
        { x: (i) => (50 - parseFloat(slots[i].x)) * 9, y: (i) => (50 - parseFloat(slots[i].y)) * 5, scale: 0, rotation: () => gsap.utils.random(-260, 260), opacity: 0 },
        { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, duration: 1.15, stagger: 0.055, ease: 'back.out(1.35)', overwrite: true },
      )
    },
    { scope: root, dependencies: [served] },
  )

  useGSAP(
    () => {
      gsap.utils.toArray('[data-idle]').forEach((el) => {
        const float = (prop, range, min, max) =>
          gsap.fromTo(el, { [prop]: -range }, { [prop]: range, duration: gsap.utils.random(min, max), repeat: -1, yoyo: true, ease: 'sine.inOut' }).progress(Math.random())
        float('y', gsap.utils.random(10, 24), 2.2, 3.8)
        float('x', gsap.utils.random(4, 14), 3, 5.5)
        float('rotation', gsap.utils.random(10, 32), 3.4, 6.5)
        float('rotationY', gsap.utils.random(12, 45), 2.8, 5)
      })

      if (scrollDrift) {
        gsap.utils.toArray('[data-drift]').forEach((el) => {
          const depth = Number(el.dataset.drift)
          gsap.to(el, {
            y: -depth * 280,
            rotation: depth * 70,
            ease: 'none',
            scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.6 },
          })
        })
      }

      const followers = gsap.utils.toArray('[data-follow]').map((el) => ({
        depth: Number(el.dataset.follow),
        x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3' }),
        y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3' }),
      }))
      const move = (e) => {
        const nx = e.clientX / window.innerWidth - 0.5
        const ny = e.clientY / window.innerHeight - 0.5
        followers.forEach((f) => {
          f.x(nx * f.depth * -52)
          f.y(ny * f.depth * -36)
        })
      }
      window.addEventListener('pointermove', move, { passive: true })
      return () => window.removeEventListener('pointermove', move)
    },
    { scope: root },
  )

  return (
    <div ref={root} className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden="true">
      {slots.map((slot, i) => (
        <div key={i} className="absolute" style={{ left: slot.x, top: slot.y, width: slot.size, height: slot.size, zIndex: slot.front ? 3 : 1 }}>
          <div data-drift={slot.depth} className="h-full w-full">
            <div data-follow={slot.depth} className="h-full w-full">
              <div data-burst className="h-full w-full">
                <img
                  data-idle
                  src={ingSprite(served[slot.pick % served.length])}
                  alt=""
                  draggable="false"
                  className="h-full w-full object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,0.18)]"
                  style={slot.blur ? { filter: `blur(${slot.blur}px)`, opacity: 0.85 } : undefined}
                />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
