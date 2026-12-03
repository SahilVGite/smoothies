import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { gsap } from '../lib/gsap'
import { createCup } from '../three/cup'
import { createRenderer, createScene, disposeObject } from '../three/utils'
import { getFlavor } from '../data/flavors'
import { cupSprite } from '../three/sprites'

export const createMotion = () => ({ spin: 0, scroll: 0, drag: 0, velocity: 0, scale: 1, lift: 0, turns: 0 })

const HALF_FOV = Math.tan(THREE.MathUtils.degToRad(13))

/**
 * Live 3D drink. Parents drive it through `motionRef` (see createMotion).
 * transition="spin" whirls the cup while swapping; "instant" swaps immediately.
 */
export default function CupCanvas({ flavorId, direction = 1, transition = 'spin', motionRef, draggable = false, preload, className = '' }) {
  const host = useRef(null)
  const api = useRef(null)
  const ownMotion = useRef(null)
  ownMotion.current ??= createMotion()
  const motion = motionRef ?? ownMotion
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const element = host.current
    const canvas = document.createElement('canvas')
    canvas.className = 'block h-full w-full'
    let renderer
    try {
      renderer = createRenderer(canvas)
    } catch {
      setFailed(true)
      return
    }
    element.appendChild(canvas)
    const scene = createScene(renderer)
    const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100)
    const pivot = new THREE.Group()
    scene.add(pivot)

    const cups = new Map()
    const build = (id) => {
      if (!cups.has(id)) cups.set(id, createCup(getFlavor(id)))
      return cups.get(id)
    }
    let current = null
    let currentId = null
    const show = (id) => {
      if (id === currentId) return
      if (current) pivot.remove(current)
      current = build(id)
      currentId = id
      pivot.add(current)
    }

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = element
      if (!w || !h) return
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      const distance = Math.max(2.76 / HALF_FOV, 1.86 / (HALF_FOV * camera.aspect))
      camera.position.set(0, distance * 0.13, distance)
      camera.lookAt(0, -0.1, 0)
      camera.updateProjectionMatrix()
    }
    resize()
    const sizes = new ResizeObserver(resize)
    sizes.observe(element)

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
    const onPointer = (e) => {
      pointer.tx = e.clientX / window.innerWidth - 0.5
      pointer.ty = e.clientY / window.innerHeight - 0.5
    }
    window.addEventListener('pointermove', onPointer, { passive: true })

    let dragX = null
    const down = (e) => {
      dragX = e.clientX
      motion.current.velocity = 0
      canvas.setPointerCapture(e.pointerId)
    }
    const move = (e) => {
      if (dragX === null) return
      const delta = (e.clientX - dragX) * 0.012
      dragX = e.clientX
      motion.current.drag += delta
      motion.current.velocity = delta
    }
    const up = () => (dragX = null)
    if (draggable) {
      canvas.style.cursor = 'grab'
      canvas.style.touchAction = 'pan-y'
      canvas.addEventListener('pointerdown', down)
      canvas.addEventListener('pointermove', move)
      canvas.addEventListener('pointerup', up)
      canvas.addEventListener('pointercancel', up)
    }

    const born = performance.now()
    const frame = () => {
      if (!current) return
      const t = (performance.now() - born) / 1000
      const m = motion.current
      if (dragX === null) {
        m.drag += m.velocity
        m.velocity *= 0.93
      }
      pointer.x += (pointer.tx - pointer.x) * 0.05
      pointer.y += (pointer.ty - pointer.y) * 0.05
      current.rotation.y = m.spin + m.scroll + m.drag + Math.sin(t * 0.55) * 0.2 + pointer.x * 0.4
      current.rotation.x = pointer.y * 0.07
      current.rotation.z = Math.sin(t * 0.7) * 0.012
      current.position.y = Math.sin(t * 1.15) * 0.055 + m.lift
      current.scale.setScalar(m.scale)
      current.userData.splash.rotation.y = -t * 0.16 - m.spin * 0.4 - m.scroll * 0.3
      renderer.render(scene, camera)
    }
    const visibility = new IntersectionObserver(([entry]) => renderer.setAnimationLoop(entry.isIntersecting ? frame : null), { rootMargin: '120px' })
    visibility.observe(element)

    const timers = []
    api.current = {
      show,
      warm(ids) {
        ids.forEach((id, i) => timers.push(setTimeout(() => build(id), 900 + i * 420)))
      },
    }

    return () => {
      api.current = null
      timers.forEach(clearTimeout)
      renderer.setAnimationLoop(null)
      visibility.disconnect()
      sizes.disconnect()
      window.removeEventListener('pointermove', onPointer)
      cups.forEach(disposeObject)
      scene.userData.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    }
  }, [draggable, motion])

  const first = useRef(true)
  const swap = useRef(null)

  useEffect(() => {
    first.current = true
    if (preload) api.current?.warm(preload)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!api.current) return
    swap.current?.kill()
    if (first.current || transition === 'instant') {
      first.current = false
      api.current.show(flavorId)
      return
    }
    const m = motion.current
    m.turns += direction
    m.drag = 0
    m.velocity = 0
    gsap.to(m, { spin: m.turns * Math.PI * 2, duration: 1.25, ease: 'power3.inOut', overwrite: 'auto' })
    gsap.fromTo(m, { scale: 1 }, { scale: 0.84, duration: 0.55, yoyo: true, repeat: 1, ease: 'power2.inOut' })
    swap.current = gsap.delayedCall(0.58, () => api.current?.show(flavorId))
  }, [flavorId, direction, transition, motion])

  return (
    <div ref={host} className={className}>
      {failed && <img src={cupSprite(flavorId)} alt="" className="h-full w-full object-contain" />}
    </div>
  )
}
