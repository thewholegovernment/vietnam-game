import * as T from 'three'
import { catalog } from './catalog.mjs'

// Only called from the dev=1 overlay. Select the closest visible rig in
// front of the eye, preferring the bike in use. No traversal while closed.
export function assetInspector(scene, camera, ride, refresh) {
  let label,
    next = 0,
    selected
  const helpers = [],
    delta = new T.Vector3(),
    forward = new T.Vector3()
  function clear() {
    for (const h of helpers) {
      h.removeFromParent()
      h.dispose()
    }
    helpers.length = 0
    selected = null
  }
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.code !== 'F6') return
    e.preventDefault()
    if (label) {
      clear()
      label.remove()
      label = null
    } else {
      label = document.createElement('pre')
      label.style.cssText =
        'position:fixed;bottom:12%;left:1%;max-width:93vw;max-height:46vh;overflow:auto;background:#081e28e8;color:white;padding:9px;z-index:9998;font:12px monospace;white-space:pre-wrap'
      document.body.append(label)
      next = 0
    }
    refresh()
  })
  return () => {
    if (!label) return
    for (const h of helpers) h.updateMatrixWorld(true)
    if (performance.now() < next) return
    next = performance.now() + 250
    const rig = ride.rig
    let target = rig?.root,
      meta = ride.current,
      score = Infinity
    if (!rig) {
      camera.getWorldDirection(forward)
      function candidate(node, info) {
        if (!node.visible) return
        node.getWorldPosition(delta).sub(camera.position)
        const d = delta.length(),
          alignment = delta.normalize().dot(forward)
        const cost = d + 8 * (1 - alignment)
        if (d < 10 && alignment > 0.45 && cost < score) {
          score = cost
          target = node
          meta = info
        }
      }
      for (const b of ride.garage) candidate(b.root, b)
      scene.traverseVisible((o) => {
        if (o.isSkinnedMesh || o.userData.isDealershipDisplay) candidate(o, o.userData)
      })
    }
    if (selected !== target) {
      clear()
      selected = target
      if (target?.skeleton) {
        const bones = new T.SkeletonHelper(target)
        for (const bone of target.skeleton.bones) {
          if (!/^hand_[lr]$/.test(bone.name)) continue
          const axis = new T.AxesHelper(0.13 / Math.max(0.001, bone.getWorldScale(delta).x))
          bone.add(axis)
          helpers.push(axis)
        }
        helpers.push(bones)
        scene.add(bones)
      }
      if (rig)
        for (const pivot of [rig.steering, rig.front, rig.rear, ...rig.anchors.head, ...rig.wrists]) {
          const axes = new T.AxesHelper(170)
          pivot.add(axes)
          axes.updateMatrixWorld(true)
          helpers.push(axes)
        }
    }
    if (!target) {
      label.textContent = 'F6 · Hướng về nhân vật hoặc xe'
      return
    }
    let triangles = 0
    const materials = new Set(),
      textures = new Set(),
      size = new T.Vector3()
    function count(o) {
      if (!o.isMesh) return
      triangles += (o.geometry.index || o.geometry.attributes.position).count / 3
      for (const m of [o.material].flat()) {
        materials.add(m)
        for (const v of Object.values(m)) if (v?.isTexture) textures.add(v)
      }
    }
    target.traverseVisible(count)
    for (const part of rig?.parts || []) if (part.mesh.visible) count(part.mesh)
    const model = catalog[meta.name]
    const details = [meta.name || target.name || 'Nhân vật', model?.asset || 'cast.js']
    if (model) {
      details.push(
        'Chủ xe · ' + meta.owner + ' ' + (meta.registration || ''),
        '10 tiết diện · ' + model.length / 1000 + ' m · LOD ' + (meta.lod || (rig ? 'gần' : 'đỗ')),
        'Đèn · ' + model.headlight + ' · trục lái ' + model.steering + ' mm',
        'Yên ' + model.saddle + ' mm · mắt lùi ' + model.seat.back + ' m',
      )
      if (rig)
        details.push(
          'Góc lái ' + T.MathUtils.radToDeg(rig.steering.rotation.y).toFixed(1) + '° · trục Z xanh',
        )
    } else {
      target.geometry.computeBoundingBox()
      target.geometry.boundingBox.getSize(size).multiply(target.getWorldScale(delta))
      details.push(
        size
          .toArray()
          .map((n) => n.toFixed(2))
          .join(' × ') + ' m',
      )
      for (let o = target; o; o = o.parent) {
        if (o.name) details.push(o.name)
        if (o.userData.source) details.push(o.userData.source)
        if (o.userData.level) details.push('LOD ' + o.userData.level)
        if (o.userData.activity) {
          details.push(o.userData.activity)
          for (const prop of o.children)
            if (prop.isMesh && prop.name && prop.visible)
              details.push(
                prop.name +
                  ' · ' +
                  prop.position
                    .toArray()
                    .map((x) => x.toFixed(2))
                    .join(' ') +
                  ' m',
              )
        }
      }
      details.push(target.skeleton.bones.map((b) => b.name + '←' + (b.parent?.name || '•')).join(' '))
    }
    details.splice(
      1,
      0,
      Math.round(triangles) + ' tam giác · ' + materials.size + ' vật liệu · ' + textures.size + ' ảnh',
    )
    label.textContent = details.join('\n')
  }
}
