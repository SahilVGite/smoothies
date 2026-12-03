import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/** Deterministic random so every cup looks the same on every render. */
export function seeded(seed = 1) {
  let s = 0
  for (const c of String(seed)) s = (s * 31 + c.charCodeAt(0)) >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function canvasTexture(width, height, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  paint(canvas.getContext('2d'), width, height)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

export const glossy = (color, extra = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.12, ...extra })

export const matte = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...extra })

/** Clear plastic: invisible face-on, bright at the edges, with two studio highlights. */
export function plasticMaterial(strength = 1) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uStrength: { value: strength } },
    vertexShader: /* glsl */ `
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uStrength;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vec3 n = normalize(vN);
        float facing = abs(dot(n, normalize(vV)));
        float rim = pow(1.0 - facing, 2.6) * 0.8;
        float stripeA = smoothstep(0.07, 0.0, abs(n.x + 0.66)) * 0.5;
        float stripeB = smoothstep(0.03, 0.0, abs(n.x - 0.78)) * 0.35;
        float stripeC = smoothstep(0.015, 0.0, abs(n.x + 0.52)) * 0.3;
        float a = clamp((0.035 + rim + stripeA + stripeB + stripeC) * uStrength, 0.0, 0.92);
        gl_FragColor = vec4(vec3(1.0), a);
      }
    `,
  })
}

/** A tube whose thickness varies along its length — used for cream, drizzle and splashes. */
export function taperedTube(curve, radiusAt, { segments = 80, radial = 14, ridges = 0, ridgeDepth = 0, twist = 0 } = {}) {
  const frames = curve.computeFrenetFrames(segments, false)
  const positions = []
  const indices = []
  const p = new THREE.Vector3()
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    curve.getPointAt(t, p)
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2
      const ridge = 1 + ridgeDepth * Math.cos(a * ridges + t * twist)
      const r = radiusAt(t) * ridge
      const n = frames.normals[i]
      const b = frames.binormals[i]
      positions.push(
        p.x + r * (Math.cos(a) * n.x + Math.sin(a) * b.x),
        p.y + r * (Math.cos(a) * n.y + Math.sin(a) * b.y),
        p.z + r * (Math.cos(a) * n.z + Math.sin(a) * b.z),
      )
    }
  }
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j
      const b = a + radial + 1
      indices.push(a, a + 1, b, b, a + 1, b + 1)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

export function createRenderer(canvas, options = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, ...options })
  // the error check forces every shader to link synchronously; keep it for development only
  renderer.debug.checkShaderErrors = import.meta.env.DEV
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.NeutralToneMapping
  return renderer
}

export function createScene(renderer) {
  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const env = pmrem.fromScene(room, 0.04)
  pmrem.dispose()
  room.dispose?.()
  scene.environment = env.texture
  scene.environmentIntensity = 0.5

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a6a60, 0.9))
  const key = new THREE.DirectionalLight(0xffffff, 1.5)
  key.position.set(-3, 5, 5)
  scene.add(key)
  const rim = new THREE.DirectionalLight(0xfff1e0, 1.1)
  rim.position.set(5, 2, -3)
  scene.add(rim)

  scene.userData.dispose = () => env.dispose()
  return scene
}

export function disposeObject(root) {
  root.traverse((o) => {
    o.geometry?.dispose()
    const materials = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []
    materials.forEach((m) => {
      m.map?.dispose()
      m.dispose()
    })
  })
}
