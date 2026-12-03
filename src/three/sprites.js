// Renders every cup and ingredient once into a transparent PNG, so cards, lists and
// floating decorations get the 3D look without needing a WebGL context each.
import * as THREE from 'three'
import { flavors } from '../data/flavors'
import { createCup } from './cup'
import { ingredientBuilders, ingredientPose } from './ingredients'
import { createRenderer, createScene, disposeObject } from './utils'

const cache = new Map()
const blank = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

export const cupSprite = (id) => cache.get(`cup:${id}`) ?? blank
export const ingSprite = (key) => cache.get(`ing:${key}`) ?? blank

const pause = () => new Promise((resolve) => setTimeout(resolve, 0))

async function loadFonts() {
  if (!document.fonts?.load) return
  await Promise.allSettled([
    document.fonts.load('104px Anton'),
    document.fonts.load('700 29px "Manrope Variable"'),
    document.fonts.load('italic 80px "Instrument Serif"'),
  ])
}

async function build(onProgress) {
  await loadFonts()
  let renderer
  try {
    renderer = createRenderer(document.createElement('canvas'), { preserveDrawingBuffer: true })
  } catch (error) {
    console.warn('WebGL is unavailable; 3D artwork is disabled.', error)
    onProgress(1)
    return
  }
  renderer.setPixelRatio(1)
  const scene = createScene(renderer)

  const cupCamera = new THREE.PerspectiveCamera(26, 5 / 7, 0.1, 100)
  cupCamera.position.set(0, 1.55, 12.4)
  cupCamera.lookAt(0, -0.1, 0)
  const ingCamera = new THREE.PerspectiveCamera(26, 1, 0.1, 100)
  ingCamera.position.set(0, 0, 5.4)
  ingCamera.lookAt(0, 0, 0)

  const jobs = [
    ...Object.keys(ingredientBuilders).map((key) => ({
      key: `ing:${key}`,
      size: [360, 360],
      camera: ingCamera,
      make() {
        const item = ingredientBuilders[key]()
        item.rotation.set(...ingredientPose[key])
        return item
      },
    })),
    ...flavors.map((flavor) => ({
      key: `cup:${flavor.id}`,
      size: [560, 784],
      camera: cupCamera,
      make() {
        const cup = createCup(flavor)
        cup.rotation.y = 0.06
        return cup
      },
    })),
  ]
  const total = jobs.length * 2
  let done = 0
  const step = async () => {
    onProgress(++done / total)
    await pause()
  }

  // 1. model everything
  for (const job of jobs) {
    try {
      job.object = job.make()
      scene.add(job.object)
    } catch (error) {
      console.warn('Model failed', job.key, error)
    }
    await step()
  }
  // 2. compile all shaders together, in parallel where the GPU allows it
  try {
    await renderer.compileAsync(scene, cupCamera)
  } catch (error) {
    console.warn('Shader pre-compile skipped', error)
  }
  jobs.forEach((job) => job.object && scene.remove(job.object))
  // 3. photograph each model on its own
  for (const job of jobs) {
    if (job.object) {
      renderer.setSize(...job.size, false)
      scene.add(job.object)
      renderer.render(scene, job.camera)
      const blob = await new Promise((resolve) => renderer.domElement.toBlob(resolve, 'image/png'))
      if (blob) cache.set(job.key, URL.createObjectURL(blob))
      scene.remove(job.object)
    }
    await step()
  }

  // disposed last: freeing materials earlier would throw away their compiled shaders
  jobs.forEach((job) => job.object && disposeObject(job.object))
  scene.userData.dispose()
  renderer.dispose()
  renderer.forceContextLoss()
}

let pending
const listeners = new Set()
let progress = 0

export function buildSprites(onProgress) {
  listeners.add(onProgress)
  onProgress(progress)
  pending ??= build((p) => {
    progress = p
    listeners.forEach((fn) => fn(p))
  })
  return pending.finally(() => listeners.delete(onProgress))
}
