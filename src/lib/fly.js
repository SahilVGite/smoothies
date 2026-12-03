import { gsap } from './gsap'

/** Makes a copy of the product jump along an arc into the "Order now" button. */
export function flyToCart(fromElement, image) {
  return new Promise((resolve) => {
    const target = document.querySelector('[data-cart-target]')
    if (!fromElement || !target) return resolve()

    const from = fromElement.getBoundingClientRect()
    const to = target.getBoundingClientRect()
    const size = gsap.utils.clamp(120, 270, from.height * 0.75)
    const start = { x: from.left + from.width / 2 - size / 2, y: from.top + from.height / 2 - size / 2 }
    const end = { x: to.left + to.width / 2 - size / 2, y: to.top + to.height / 2 - size / 2 }
    const peak = { x: start.x + (end.x - start.x) * 0.45, y: Math.max(Math.min(start.y, end.y) - 150, -size * 0.2) }

    const flyer = document.createElement('img')
    flyer.src = image
    flyer.alt = ''
    flyer.style.cssText = `position:fixed;left:0;top:0;width:${size}px;height:${size}px;object-fit:contain;z-index:90;pointer-events:none;filter:drop-shadow(0 18px 24px rgba(0,0,0,.35))`
    document.body.appendChild(flyer)

    gsap
      .timeline({
        onComplete: () => {
          flyer.remove()
          burst(to.left + to.width / 2, to.top + to.height / 2)
          gsap.fromTo(target, { scale: 0.82 }, { scale: 1, duration: 0.8, ease: 'elastic.out(1.4, 0.35)', clearProps: 'transform' })
          resolve()
        },
      })
      .fromTo(flyer, { x: start.x, y: start.y, scale: 0.4, opacity: 0 }, { scale: 1.08, opacity: 1, y: start.y - 36, duration: 0.28, ease: 'back.out(2)' })
      .to(flyer, { motionPath: { path: [{ x: start.x, y: start.y - 36 }, peak, end], curviness: 1.5 }, duration: 0.9, ease: 'power2.inOut' })
      .to(flyer, { scale: 0.12, rotation: 380, duration: 0.9, ease: 'power2.in' }, '<')
      .to(flyer, { opacity: 0, duration: 0.12 }, '-=0.12')
  })
}

function burst(x, y) {
  for (let i = 0; i < 14; i++) {
    const dot = document.createElement('span')
    const size = gsap.utils.random(5, 11)
    dot.style.cssText = `position:fixed;left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;border-radius:99px;z-index:91;pointer-events:none;background:${i % 2 ? 'var(--accent)' : '#fff'}`
    document.body.appendChild(dot)
    const angle = (i / 14) * Math.PI * 2
    const reach = gsap.utils.random(38, 86)
    gsap.to(dot, {
      x: Math.cos(angle) * reach,
      y: Math.sin(angle) * reach + 14,
      scale: 0,
      duration: gsap.utils.random(0.5, 0.85),
      ease: 'power3.out',
      onComplete: () => dot.remove(),
    })
  }
}
