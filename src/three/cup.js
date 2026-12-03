import * as THREE from 'three'
import { canvasTexture, glossy, plasticMaterial, seeded, taperedTube } from './utils'
import { ingredientBuilders } from './ingredients'

const BOTTOM = -1.5
const TOP = 1.02
const R_BOTTOM = 0.69
const R_TOP = 1.0
const radiusAt = (y) => THREE.MathUtils.lerp(R_BOTTOM, R_TOP, (y - BOTTOM) / (TOP - BOTTOM))
const V = (x, y, z) => new THREE.Vector3(x, y, z)

/** Paints on a small canvas and scales it up: a soft blur at a fraction of the cost of ctx.filter. */
function paintSoft(ctx, w, h, scale, paint) {
  const small = document.createElement('canvas')
  small.width = Math.round(w * scale)
  small.height = Math.round(h * scale)
  const soft = small.getContext('2d')
  soft.scale(scale, scale)
  paint(soft)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(small, 0, 0, w, h)
}

function liquidTexture(flavor) {
  const { cup, id } = flavor
  return canvasTexture(1024, 768, (ctx, w, h) => {
    const rnd = seeded(id)
    // draw everything three times so the texture wraps around the cup without a seam
    const wrapped = (fn, target = ctx) => [-w, 0, w].forEach((dx) => { target.save(); target.translate(dx, 0); fn(); target.restore() })

    const base = ctx.createLinearGradient(0, 0, 0, h)
    base.addColorStop(0, cup.main)
    base.addColorStop(0.3, cup.milk)
    base.addColorStop(0.72, cup.milk)
    base.addColorStop(1, cup.main)
    ctx.fillStyle = base
    ctx.fillRect(0, 0, w, h)

    // marbled ribbons: broad soft swirls first, finer ones on top
    ;[[0.07, 34, 16, 64], [0.24, 38, 5, 26]].forEach(([scale, count, thin, thick]) => {
      paintSoft(ctx, w, h, scale, (soft) => {
        soft.lineCap = 'round'
        for (let i = 0; i < count; i++) {
          const x = rnd() * w
          const y = rnd() * h - 60
          const dx = (rnd() - 0.5) * 420
          const dy = 100 + rnd() * 280
          const color = i % 4 === 0 ? cup.deep : i % 5 === 0 ? cup.milk : cup.main
          const width = thin + rnd() * thick
          const alpha = 0.45 + rnd() * 0.5
          wrapped(() => {
            soft.globalAlpha = alpha
            soft.strokeStyle = color
            soft.lineWidth = width
            soft.beginPath()
            soft.moveTo(x, y)
            soft.bezierCurveTo(x + dx, y + dy * 0.2, x - dx, y + dy * 0.7, x + dx * 0.4, y + dy)
            soft.stroke()
          }, soft)
        }
      })
    })

    // ice cubes pressed against the plastic
    for (let i = 0; i < 15; i++) {
      const x = rnd() * w
      const y = 90 + rnd() * (h - 230)
      const s = 55 + rnd() * 60
      const a = rnd() * 1.6
      wrapped(() => {
        ctx.translate(x, y)
        ctx.rotate(a)
        const g = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2)
        g.addColorStop(0, 'rgba(255,255,255,.55)')
        g.addColorStop(0.5, 'rgba(255,255,255,.08)')
        g.addColorStop(1, 'rgba(255,255,255,.3)')
        ctx.fillStyle = g
        ctx.strokeStyle = 'rgba(255,255,255,.55)'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.roundRect(-s / 2, -s / 2, s, s, s * 0.22)
        ctx.fill()
        ctx.stroke()
      })
    }

    if (cup.chunk) {
      for (let i = 0; i < 26; i++) {
        const x = rnd() * w
        const y = 80 + rnd() * (h - 140)
        const r = 18 + rnd() * 32
        const a = rnd() * 3
        const lumps = Array.from({ length: 9 }, () => 0.72 + rnd() * 0.45)
        wrapped(() => {
          ctx.translate(x, y)
          ctx.rotate(a)
          const fruit = ctx.createRadialGradient(-r * 0.2, -r * 0.2, 0, 0, 0, r * 1.15)
          fruit.addColorStop(0, `${cup.chunk}aa`)
          fruit.addColorStop(0.45, cup.chunk)
          fruit.addColorStop(0.72, `${cup.chunk}dd`)
          fruit.addColorStop(1, `${cup.chunk}00`)
          ctx.fillStyle = fruit
          ctx.beginPath()
          lumps.forEach((l, k) => {
            const t = (k / lumps.length) * Math.PI * 2
            const px = Math.cos(t) * r * l * 1.15
            const py = Math.sin(t) * r * l * 0.82
            if (k) ctx.lineTo(px, py)
            else ctx.moveTo(px, py)
          })
          ctx.closePath()
          ctx.fill()
        })
      }
    }

    // syrup running down from the rim
    ctx.globalAlpha = 1
    ctx.fillStyle = cup.drizzle
    ctx.fillRect(0, 0, w, 34)
    let x = 0
    while (x < w - 20) {
      const dw = 14 + rnd() * 30
      const long = rnd() > 0.66
      const len = long ? 190 + rnd() * 400 : 30 + rnd() * 140
      const cx = x
      const sway = (rnd() - 0.5) * 36
      wrapped(() => {
        ctx.strokeStyle = cup.drizzle
        ctx.lineCap = 'round'
        ctx.lineWidth = dw * (long ? 0.55 : 0.9)
        ctx.beginPath()
        ctx.moveTo(cx, 10)
        ctx.quadraticCurveTo(cx + sway, len * 0.5, cx + sway * 0.4, len)
        ctx.stroke()
        ctx.fillStyle = cup.drizzle
        ctx.beginPath()
        ctx.ellipse(cx + sway * 0.4, len, dw * 0.45, dw * 0.58, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = 'rgba(255,255,255,.38)'
        ctx.lineWidth = 2.5
        ctx.beginPath()
        ctx.moveTo(cx - dw * 0.14, 30)
        ctx.quadraticCurveTo(cx + sway - dw * 0.14, len * 0.5, cx + sway * 0.4 - dw * 0.14, len - 4)
        ctx.stroke()
      })
      x += dw + 6 + rnd() * 34
    }

    const shade = ctx.createLinearGradient(0, h - 190, 0, h)
    shade.addColorStop(0, 'rgba(0,0,0,0)')
    shade.addColorStop(1, 'rgba(0,0,0,.16)')
    ctx.fillStyle = shade
    ctx.fillRect(0, h - 190, w, 190)
  })
}

function labelTexture(flavor, back) {
  return canvasTexture(512, 512, (ctx, s) => {
    const c = s / 2
    ctx.fillStyle = flavor.cup.label
    ctx.beginPath()
    ctx.arc(c, c, 250, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#fdf1dc'
    ctx.lineWidth = 9
    ctx.beginPath()
    ctx.arc(c, c, 232, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = '#fdf1dc'
    for (const dir of [-1, 1]) {
      ctx.save()
      ctx.translate(c + dir * 34, 140)
      ctx.rotate(dir * 0.9)
      ctx.beginPath()
      ctx.ellipse(0, 0, 18, 43, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '104px Anton, Impact, sans-serif'
    ctx.fillText(back ? 'FRESH' : 'SMOOTHIES', c, 268, 400)
    ctx.font = '700 29px "Manrope Variable", sans-serif'
    ctx.letterSpacing = '6px'
    ctx.fillText(back ? 'BLENDED TO ORDER' : flavor.word, c, 362, 330)
  })
}

function whippedCream(flavor) {
  const g = new THREE.Group()
  const cream = glossy(flavor.cup.cream, { roughness: 0.55, clearcoat: 0.25 })
  const turns = 3.4
  const spiral = (t, lift = 0, out = 0) => {
    const a = t * turns * Math.PI * 2
    const R = 0.69 * Math.pow(1 - t, 0.85) + 0.02 + out
    return V(Math.sin(a) * R, 0.13 + t * 0.82 + lift, Math.cos(a) * R)
  }
  const thickness = (t) => (0.25 * (1 - t * 0.8) + 0.012) * Math.min(1, 0.35 + t * 14)
  const curve = new THREE.CatmullRomCurve3(Array.from({ length: 90 }, (_, i) => spiral(i / 89)))
  g.add(new THREE.Mesh(taperedTube(curve, thickness, { segments: 300, radial: 42, ridges: 7, ridgeDepth: 0.13, twist: 34 }), cream))

  const mound = new THREE.Mesh(new THREE.SphereGeometry(0.86, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), cream)
  mound.scale.y = 0.52
  g.add(mound)

  const rnd = seeded(flavor.id + 'drizzle')
  const points = Array.from({ length: 110 }, (_, i) => {
    const t = (i / 109) * 0.86
    const k = thickness(t) * (0.68 + Math.sin(i * 0.9) * 0.24)
    return spiral(t, k * 0.82 + (rnd() - 0.5) * 0.02, k * 0.74)
  })
  g.add(new THREE.Mesh(taperedTube(new THREE.CatmullRomCurve3(points), (t) => 0.026 - t * 0.012, { segments: 320, radial: 8 }), glossy(flavor.cup.drizzle)))

  g.userData.surface = (t, angle) => {
    const R = 0.74 * Math.pow(1 - t, 0.85) + 0.07
    return V(Math.sin(angle) * R, 0.24 + t * 0.78, Math.cos(angle) * R)
  }
  return g
}

function toppings(flavor, cream) {
  const g = new THREE.Group()
  const rnd = seeded(flavor.id + 'top')
  const surface = cream.userData.surface
  const place = (key, scale, t, angle, rotation) => {
    const item = ingredientBuilders[key]()
    item.scale.setScalar(scale)
    item.position.copy(surface(t, angle))
    item.rotation.set(...(rotation ?? [rnd() * 2 - 1, angle + rnd() - 0.5, rnd() * 2 - 1]))
    g.add(item)
  }
  const sprinkle = (color, count, size, geometry) => {
    const mesh = new THREE.InstancedMesh(geometry ?? new THREE.IcosahedronGeometry(1, 0), glossy(color, { roughness: 0.55 }), count)
    const o = new THREE.Object3D()
    for (let i = 0; i < count; i++) {
      o.position.copy(surface(0.12 + rnd() * 0.78, rnd() * Math.PI * 2))
      o.position.y += 0.03
      o.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6)
      o.scale.setScalar(size * (0.5 + rnd()))
      o.updateMatrix()
      mesh.setMatrixAt(i, o.matrix)
    }
    g.add(mesh)
  }
  const ring = (key, scale, count, t = 0.3) => {
    for (let i = 0; i < count; i++) place(key, scale, t + (i % 3) * 0.17, (i / count) * Math.PI * 2 + 0.55)
  }

  switch (flavor.cup.topping) {
    case 'matcha':
      sprinkle('#5f7f12', 520, 0.014)
      break
    case 'strawberry':
      place('strawberry', 0.4, 0.46, 0.55, [0.35, 0.3, -0.85])
      ring('strawberry', 0.2, 5, 0.18)
      sprinkle('#c80f1f', 70, 0.018)
      break
    case 'mango':
      ring('mango', 0.2, 8, 0.2)
      place('mango', 0.24, 0.72, 0.2)
      break
    case 'berry':
      ring('blueberry', 0.2, 6, 0.2)
      place('lavender', 0.42, 0.6, 0.85, [0.2, 0, -0.9])
      sprinkle('#8e6bd6', 80, 0.016)
      break
    case 'mocha':
      sprinkle('#3d1a09', 190, 0.03, new THREE.BoxGeometry(1.8, 0.35, 0.8))
      break
    case 'caramel':
      ring('caramel', 0.17, 6, 0.2)
      sprinkle('#fffdf5', 80, 0.014)
      break
    case 'banana':
      ring('banana', 0.24, 5, 0.24)
      sprinkle('#c9932f', 120, 0.02)
      break
    case 'dragon':
      ring('dragon', 0.19, 7, 0.2)
      sprinkle('#2a0718', 90, 0.012)
      break
    case 'lagoon':
      ring('mango', 0.17, 5, 0.22)
      sprinkle('#27b5d4', 110, 0.018)
      break
    case 'kiwi':
      ring('kiwi', 0.25, 5, 0.24)
      place('leaf', 0.28, 0.76, 0.2, [0.4, 0.2, -0.5])
      break
    case 'peach':
      ring('peach', 0.26, 5, 0.26)
      break
    case 'peanut':
      ring('peanut', 0.18, 6, 0.22)
      sprinkle('#4a2508', 120, 0.024, new THREE.BoxGeometry(1.6, 0.4, 0.9))
      break
  }
  return g
}

function splash(flavor) {
  const g = new THREE.Group()
  const rnd = seeded(flavor.id + 'splash')
  const milk = glossy(flavor.cup.splash, { roughness: 0.24 })
  const syrup = glossy(flavor.cup.main, { roughness: 0.2 })

  const pool = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.13, 20, 80), milk)
  pool.rotation.x = Math.PI / 2
  pool.scale.z = 0.7
  pool.position.y = 0.03
  g.add(pool)

  for (let i = 0; i < 13; i++) {
    const a0 = (i / 13) * Math.PI * 2 + rnd() * 0.4
    const sweep = 1.1 + rnd() * 1.2
    const rise = 0.12 + rnd() * (i % 4 === 0 ? 0.82 : 0.36)
    const reach = 0.28 + rnd() * 0.42
    const points = Array.from({ length: 8 }, (_, k) => {
      const t = k / 7
      const a = a0 + sweep * t
      const R = 0.74 + reach * Math.pow(t, 1.4)
      return V(Math.sin(a) * R, -0.02 + rise * Math.pow(t, 1.8) + Math.sin(t * Math.PI) * 0.08, Math.cos(a) * R)
    })
    const curve = new THREE.CatmullRomCurve3(points)
    const girth = (i % 3 === 1 ? 0.065 : 0.105) * (0.75 + rnd() * 0.5)
    g.add(new THREE.Mesh(taperedTube(curve, (t) => girth * Math.pow(1 - t, 0.75) + 0.007, { segments: 48, radial: 12, ridges: 2, ridgeDepth: 0.35, twist: 7 }), i % 3 === 1 ? syrup : milk))
    const tip = curve.getPoint(1)
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.028 + rnd() * 0.03, 16, 12), i % 3 === 1 ? syrup : milk)
    bead.position.copy(tip).multiplyScalar(1.06)
    bead.position.y = tip.y + 0.07
    g.add(bead)
  }

  const drop = new THREE.SphereGeometry(1, 14, 10)
  for (let i = 0; i < 46; i++) {
    const a = rnd() * Math.PI * 2
    const R = 1.05 + rnd() * 0.62
    const m = new THREE.Mesh(drop, i % 3 === 0 ? syrup : milk)
    const s = 0.012 + Math.pow(rnd(), 2) * 0.05
    m.scale.set(s, s * (1 + rnd() * 0.7), s)
    m.position.set(Math.sin(a) * R, -0.05 + rnd() * rnd() * 1.25, Math.cos(a) * R)
    m.rotation.z = (rnd() - 0.5) * 1.4
    g.add(m)
  }
  g.position.y = BOTTOM
  return g
}

/** Builds a full drink. The group is centred so it spins around its own Y axis. */
export function createCup(flavor) {
  const root = new THREE.Group()
  const body = new THREE.Group()
  const height = TOP - BOTTOM

  const liquid = new THREE.Mesh(
    new THREE.CylinderGeometry(R_TOP, R_BOTTOM, height, 96, 1, true),
    new THREE.MeshPhysicalMaterial({ map: liquidTexture(flavor), roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.08 }),
  )
  liquid.position.y = BOTTOM + height / 2
  body.add(liquid)

  const base = new THREE.Mesh(new THREE.CircleGeometry(R_BOTTOM, 64), glossy(flavor.cup.main))
  base.rotation.x = Math.PI / 2
  base.position.y = BOTTOM
  body.add(base)

  const surface = new THREE.Mesh(new THREE.CircleGeometry(R_TOP, 64), glossy(flavor.cup.milk))
  surface.rotation.x = -Math.PI / 2
  surface.position.y = TOP
  body.add(surface)

  // label, front and back
  const labelHeight = 1.16
  const labelY = -0.3
  const arc = labelHeight / radiusAt(labelY)
  ;[0, Math.PI].forEach((turn, i) => {
    const label = new THREE.Mesh(
      new THREE.CylinderGeometry(radiusAt(labelY + labelHeight / 2) + 0.014, radiusAt(labelY - labelHeight / 2) + 0.014, labelHeight, 48, 1, true, turn - arc / 2, arc),
      new THREE.MeshStandardMaterial({ map: labelTexture(flavor, i === 1), transparent: true, alphaTest: 0.05, roughness: 0.55 }),
    )
    label.position.y = labelY
    body.add(label)
  })

  const shell = new THREE.Mesh(new THREE.CylinderGeometry(R_TOP + 0.035, R_BOTTOM + 0.035, height + 0.06, 96, 1, true), plasticMaterial(0.85))
  shell.position.y = liquid.position.y
  shell.renderOrder = 2
  body.add(shell)

  const rimMaterial = new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.62, roughness: 0.08, clearcoat: 1, envMapIntensity: 1.6 })
  ;[[1.04, 0.026, TOP + 0.02], [1.105, 0.034, TOP + 0.1], [1.085, 0.022, TOP + 0.17]].forEach(([r, t, y]) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r, t, 14, 110), rimMaterial)
    rim.rotation.x = Math.PI / 2
    rim.position.y = y
    body.add(rim)
  })

  const cream = whippedCream(flavor)
  cream.position.y = TOP
  cream.add(toppings(flavor, cream))
  body.add(cream)

  const hole = 0.2
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.07, 72, 36, 0, Math.PI * 2, hole, Math.PI / 2 - hole), plasticMaterial(1))
  dome.scale.y = 1.05
  dome.position.y = TOP + 0.17
  dome.renderOrder = 3
  body.add(dome)
  const holeRim = new THREE.Mesh(new THREE.TorusGeometry(Math.sin(hole) * 1.07, 0.018, 10, 48), rimMaterial)
  holeRim.rotation.x = Math.PI / 2
  holeRim.position.y = TOP + 0.17 + Math.cos(hole) * 1.07 * 1.05
  body.add(holeRim)

  const strawMaterial = glossy(flavor.cup.straw, { roughness: 0.2 })
  const straw = new THREE.Group()
  straw.add(new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 2.3, 36, 1, true), strawMaterial))
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.018, 10, 36), strawMaterial)
  lip.rotation.x = Math.PI / 2
  lip.position.y = 1.15
  straw.add(lip)
  straw.position.set(0.07, TOP + 1.02, 0)
  straw.rotation.z = -0.055
  body.add(straw)

  const splashGroup = splash(flavor)
  root.add(body, splashGroup)
  root.userData = { body, splash: splashGroup }
  root.position.y = -0.82

  const holder = new THREE.Group()
  holder.add(root)
  holder.userData = root.userData
  return holder
}
