import { AnimationMixer } from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'

// The cache owns geometry, textures and materials. Instances own pose and time.
export function disposeAsset(root) {
  const resources = new Set()
  root.traverse((o) => {
    if (o.skeleton) resources.add(o.skeleton)
    if (o.geometry) resources.add(o.geometry)
    for (const m of [o.material].flat())
      if (m) {
        resources.add(m)
        for (const v of Object.values(m)) if (v?.isTexture) resources.add(v)
      }
  })
  resources.forEach((r) => r.dispose())
}
export class Assets {
  cache = new Map()
  async acquire({ id, urls, build, fallback }, lod = 0) {
    const key = id + ':' + lod
    let entry = this.cache.get(key)
    if (!entry) {
      const load = async () => {
        try {
          if (build) return { scene: await build(lod), animations: [] }
          const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js')
          return await new GLTFLoader().loadAsync(urls[lod] || urls[0])
        } catch (e) {
          if (!fallback) throw e
          return { scene: await fallback(e), animations: [] }
        }
      }
      entry = { promise: load(), count: 0 }
      this.cache.set(key, entry)
    }
    entry.count++
    let asset
    try {
      asset = await entry.promise
    } catch (e) {
      if (!--entry.count) this.cache.delete(key)
      throw e
    }
    const root = clone(asset.scene),
      mixer = new AnimationMixer(root)
    let released = false,
      action
    return {
      root,
      mixer,
      clips: asset.animations,
      play(name, fade = 0.2) {
        const clip = asset.animations.find((c) => c.name === name)
        if (!clip) return
        const next = mixer.clipAction(clip)
        if (action !== next) {
          action?.fadeOut(fade)
          next.reset().fadeIn(fade).play()
          action = next
        }
      },
      release: () => {
        if (released) return
        released = true
        root.removeFromParent()
        mixer.stopAllAction()
        mixer.uncacheRoot(root)
        root.traverse((o) => o.skeleton?.dispose())
        if (!--entry.count) {
          this.cache.delete(key)
          disposeAsset(asset.scene)
        }
      },
    }
  }
}
