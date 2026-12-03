import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { canvasTexture, glossy, matte, plasticMaterial, seeded, taperedTube } from './utils'

const V = (x, y, z) => new THREE.Vector3(x, y, z)

function strawberry() {
  const g = new THREE.Group()
  const profile = [[0, -0.78], [0.14, -0.72], [0.36, -0.5], [0.54, -0.18], [0.62, 0.15], [0.56, 0.4], [0.38, 0.54], [0.15, 0.56], [0, 0.5]]
  const skin = canvasTexture(512, 512, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h)
    grad.addColorStop(0, '#e32a2f')
    grad.addColorStop(1, '#a8040f')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
    for (let row = 0; row < 11; row++) {
      for (let col = 0; col < 18; col++) {
        const x = (col + (row % 2) * 0.5) * (w / 18)
        const y = 30 + row * 46
        ctx.fillStyle = 'rgba(90,0,5,.55)'
        ctx.beginPath()
        ctx.ellipse(x, y, 7, 11, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#ffd562'
        ctx.beginPath()
        ctx.ellipse(x, y + 1, 3.4, 6, 0, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  })
  g.add(new THREE.Mesh(new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 48), glossy('#ffffff', { map: skin })))
  const green = matte('#3f8a1f', { side: THREE.DoubleSide })
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2
    const curve = new THREE.QuadraticBezierCurve3(V(0, 0.55, 0), V(Math.cos(a) * 0.3, 0.7, Math.sin(a) * 0.3), V(Math.cos(a) * 0.58, 0.48, Math.sin(a) * 0.58))
    const leafMesh = new THREE.Mesh(taperedTube(curve, (t) => Math.sin(Math.PI * Math.min(t * 0.9 + 0.1, 1)) * 0.095 + 0.004, { segments: 20, radial: 8 }), green)
    g.add(leafMesh)
  }
  g.add(new THREE.Mesh(taperedTube(new THREE.QuadraticBezierCurve3(V(0, 0.52, 0), V(0, 0.78, 0), V(0.14, 0.92, 0)), () => 0.045, { segments: 12, radial: 8 }), green))
  return g
}

function blueberry(count = 3) {
  const g = new THREE.Group()
  const spots = [[-0.34, -0.08, 0.1, 0.42], [0.36, 0.1, -0.1, 0.4], [0.04, 0.4, 0.24, 0.32]]
  const skin = glossy('#3b4190', { roughness: 0.55, clearcoat: 0.35 })
  spots.slice(0, count).forEach(([x, y, z, r], i) => {
    const berry = new THREE.Group()
    berry.add(new THREE.Mesh(new THREE.SphereGeometry(r, 36, 28), skin))
    const crown = new THREE.Mesh(new THREE.TorusGeometry(r * 0.24, r * 0.07, 8, 7), matte('#141335'))
    crown.position.z = r * 0.97
    berry.add(crown)
    berry.position.set(x, y, z)
    berry.rotation.set(-0.5 + i * 0.35, 0.4 - i * 0.5, i)
    g.add(berry)
  })
  return g
}

function cube(color, speckle) {
  const map = canvasTexture(256, 256, (ctx, w, h) => {
    const rnd = seeded(color)
    ctx.fillStyle = color
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 40; i++) {
      ctx.strokeStyle = `rgba(255,255,255,${0.05 + rnd() * 0.14})`
      ctx.lineWidth = 1 + rnd() * 3
      const x = rnd() * w
      const y = rnd() * h
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + rnd() * 60 - 30, y + rnd() * 60)
      ctx.stroke()
    }
    if (speckle) {
      ctx.fillStyle = speckle
      for (let i = 0; i < 70; i++) {
        ctx.beginPath()
        ctx.ellipse(rnd() * w, rnd() * h, 3, 4.5, rnd() * 3, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  })
  return new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.95, 0.95, 5, 0.17), glossy('#ffffff', { map, roughness: 0.28 }))
}

function slice(flesh, skinColor) {
  const g = new THREE.Group()
  const shape = new THREE.Shape()
  shape.moveTo(-0.95, -0.15)
  shape.bezierCurveTo(-0.6, 0.82, 0.6, 0.82, 0.95, -0.15)
  shape.bezierCurveTo(0.45, 0.18, -0.45, 0.18, -0.95, -0.15)
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.07, bevelSegments: 4, curveSegments: 36 })
  geometry.translate(0, -0.2, -0.11)
  g.add(new THREE.Mesh(geometry, glossy(flesh, { roughness: 0.3 })))
  const rind = new THREE.CubicBezierCurve3(V(-0.96, -0.37, 0), V(-0.62, 0.65, 0), V(0.62, 0.65, 0), V(0.96, -0.37, 0))
  g.add(new THREE.Mesh(taperedTube(rind, (t) => 0.025 + Math.sin(Math.PI * t) * 0.1, { segments: 60, radial: 12 }), glossy(skinColor)))
  return g
}

export function leaf(base = '#4f9a22', tip = '#9fd14a') {
  const map = canvasTexture(256, 512, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, h, 0, 0)
    grad.addColorStop(0, base)
    grad.addColorStop(1, tip)
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = 'rgba(226,255,180,.65)'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(w / 2, h)
    ctx.lineTo(w / 2, 20)
    ctx.stroke()
    ctx.lineWidth = 2.5
    for (let y = h - 50; y > 60; y -= 46) {
      for (const dir of [-1, 1]) {
        ctx.beginPath()
        ctx.moveTo(w / 2, y)
        ctx.quadraticCurveTo(w / 2 + dir * 60, y - 22, w / 2 + dir * 122, y - 76)
        ctx.stroke()
      }
    }
  })
  const geometry = new THREE.PlaneGeometry(1, 1.85, 24, 40)
  const pos = geometry.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const v = pos.getY(i) / 1.85 + 0.5
    const x = pos.getX(i) * Math.pow(Math.max(Math.sin(Math.PI * Math.min(v, 0.995)), 0), 0.85) * 0.96
    pos.setX(i, x + Math.sin(v * Math.PI) * 0.1)
    pos.setZ(i, x * x * 1.1 + Math.sin(v * Math.PI) * 0.24)
  }
  geometry.computeVertexNormals()
  return new THREE.Mesh(geometry, glossy('#ffffff', { map, side: THREE.DoubleSide, roughness: 0.45, clearcoat: 0.5 }))
}

function iceCube() {
  const g = new THREE.Group()
  g.add(new THREE.Mesh(new RoundedBoxGeometry(1, 1, 1, 6, 0.2), new THREE.MeshPhysicalMaterial({ color: '#e6f6ff', emissive: '#7fa9c4', emissiveIntensity: 0.35, transparent: true, opacity: 0.55, roughness: 0.04, clearcoat: 1, envMapIntensity: 2.6, depthWrite: false })))
  g.add(new THREE.Mesh(new RoundedBoxGeometry(1.01, 1.01, 1.01, 6, 0.2), plasticMaterial(1.7)))
  const inner = new THREE.Mesh(new RoundedBoxGeometry(0.55, 0.55, 0.55, 3, 0.12), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.3, roughness: 0.2, depthWrite: false }))
  inner.rotation.set(0.5, 0.7, 0.2)
  g.add(inner)
  return g
}

function chocolate() {
  const g = new THREE.Group()
  const mat = glossy('#4a2212', { roughness: 0.32, clearcoat: 0.55 })
  g.add(new THREE.Mesh(new RoundedBoxGeometry(1.3, 1.3, 0.2, 3, 0.05), mat))
  for (const x of [-0.31, 0.31]) {
    for (const y of [-0.31, 0.31]) {
      const block = new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.54, 0.24, 3, 0.07), mat)
      block.position.set(x, y, 0.13)
      g.add(block)
    }
  }
  return g
}

function bean() {
  const g = new THREE.Group()
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.7, 48, 32), glossy('#6a3115', { roughness: 0.38 }))
  body.scale.set(0.72, 1, 0.55)
  g.add(body)
  const groove = new THREE.CatmullRomCurve3([V(-0.02, -0.64, 0.17), V(0.1, -0.32, 0.36), V(-0.08, 0, 0.4), V(0.08, 0.34, 0.35), V(0, 0.64, 0.17)])
  g.add(new THREE.Mesh(taperedTube(groove, (t) => Math.sin(Math.PI * t) * 0.05 + 0.006), matte('#1d0a02')))
  return g
}

function lavender() {
  const g = new THREE.Group()
  const stem = new THREE.QuadraticBezierCurve3(V(-0.2, -1.1, 0), V(0.1, -0.2, 0), V(0.22, 1.05, 0))
  g.add(new THREE.Mesh(taperedTube(stem, () => 0.028, { segments: 30, radial: 8 }), matte('#6d8a3c')))
  const rnd = seeded('lavender')
  const bud = new THREE.SphereGeometry(0.09, 14, 10)
  const colors = ['#8e6bd6', '#a98ae8', '#6f4bb8'].map((c) => matte(c))
  for (let i = 0; i < 46; i++) {
    const t = 0.42 + (i / 46) * 0.58
    const p = stem.getPoint(t)
    const a = i * 2.4
    const spread = 0.13 * (1.1 - (t - 0.42))
    const m = new THREE.Mesh(bud, colors[i % 3])
    m.position.set(p.x + Math.cos(a) * spread, p.y + rnd() * 0.04, p.z + Math.sin(a) * spread)
    m.scale.set(0.8, 1.35, 0.8)
    m.rotation.z = -Math.cos(a) * 0.7
    g.add(m)
  }
  return g
}

function disc({ rind, face }) {
  const map = canvasTexture(512, 512, face)
  const geometry = new THREE.CylinderGeometry(0.72, 0.72, 0.24, 56)
  const side = glossy(rind, { roughness: 0.45 })
  const top = glossy('#ffffff', { map, roughness: 0.35 })
  const mesh = new THREE.Mesh(geometry, [side, top, top])
  const g = new THREE.Group()
  mesh.rotation.x = Math.PI / 2
  g.add(mesh)
  return g
}

const bananaFace = (ctx, w) => {
  const c = w / 2
  ctx.fillStyle = '#fff0b8'
  ctx.fillRect(0, 0, w, w)
  ctx.strokeStyle = '#efd47e'
  ctx.lineWidth = 12
  ctx.beginPath()
  ctx.arc(c, c, 200, 0, Math.PI * 2)
  ctx.stroke()
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2
    ctx.strokeStyle = '#e7c66a'
    ctx.beginPath()
    ctx.moveTo(c, c)
    ctx.lineTo(c + Math.cos(a) * 120, c + Math.sin(a) * 120)
    ctx.stroke()
    for (let k = 1; k < 5; k++) {
      ctx.fillStyle = '#7a5a1c'
      ctx.beginPath()
      ctx.arc(c + Math.cos(a + 0.25) * k * 24, c + Math.sin(a + 0.25) * k * 24, 6, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

const kiwiFace = (ctx, w) => {
  const c = w / 2
  const grad = ctx.createRadialGradient(c, c, 30, c, c, 256)
  grad.addColorStop(0, '#f4f8d0')
  grad.addColorStop(0.25, '#d5ec8a')
  grad.addColorStop(0.6, '#82b81e')
  grad.addColorStop(1, '#57870c')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, w)
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * Math.PI * 2
    const r = 100 + (i % 3) * 14
    ctx.strokeStyle = 'rgba(240,250,200,.6)'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(c + Math.cos(a) * 45, c + Math.sin(a) * 45)
    ctx.lineTo(c + Math.cos(a) * 190, c + Math.sin(a) * 190)
    ctx.stroke()
    ctx.fillStyle = '#12200a'
    ctx.beginPath()
    ctx.ellipse(c + Math.cos(a) * r, c + Math.sin(a) * r, 11, 6, a, 0, Math.PI * 2)
    ctx.fill()
  }
}

function peanut() {
  const map = canvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#d29a55'
    ctx.fillRect(0, 0, w, h)
    for (let row = 0; row < 12; row++) {
      for (let col = 0; col < 14; col++) {
        ctx.fillStyle = 'rgba(122,72,24,.5)'
        ctx.beginPath()
        ctx.ellipse((col + (row % 2) * 0.5) * (w / 14), row * 23 + 8, 5, 7, 0, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  })
  const profile = [[0, -0.8], [0.22, -0.76], [0.4, -0.58], [0.44, -0.36], [0.34, -0.12], [0.28, 0.02], [0.33, 0.16], [0.42, 0.4], [0.37, 0.62], [0.2, 0.77], [0, 0.8]]
  const g = new THREE.Group()
  g.add(new THREE.Mesh(new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 40), matte('#ffffff', { map, roughness: 0.75 })))
  return g
}

export const ingredientBuilders = {
  strawberry,
  blueberry,
  mango: () => cube('#ffab14'),
  mangoSlice: () => slice('#ffb81f', '#d9381e'),
  peach: () => slice('#ffa56b', '#d33a3f'),
  leaf: () => leaf(),
  ice: iceCube,
  chocolate,
  bean,
  lavender,
  caramel: () => cube('#bd6c15', 'rgba(255,248,230,.75)'),
  dragon: () => cube('#cf1b76', '#1c0612'),
  banana: () => disc({ rind: '#f1cf55', face: bananaFace }),
  kiwi: () => disc({ rind: '#7a5522', face: kiwiFace }),
  peanut,
}

/** Presentation angle for the still sprite of each ingredient. */
export const ingredientPose = {
  strawberry: [0.25, 0.3, -0.25],
  blueberry: [0.15, 0.2, 0.1],
  mango: [0.55, 0.65, 0.25],
  mangoSlice: [0.3, -0.35, 0.3],
  peach: [0.35, 0.4, -0.35],
  leaf: [0.1, -0.45, -0.65],
  ice: [0.5, 0.7, 0.2],
  chocolate: [-0.45, 0.55, 0.35],
  bean: [0.2, -0.35, -0.7],
  lavender: [0, 0, -0.6],
  caramel: [0.45, 0.75, -0.15],
  dragon: [0.6, 0.5, 0.3],
  banana: [-0.5, 0.4, 0.2],
  kiwi: [-0.35, -0.45, 0.1],
  peanut: [0.2, 0.4, 0.8],
}
