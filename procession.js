import * as T from 'three'
import { motorcycle } from './fleet.js'
import { trafficCrew } from './cast.js'

// A private actor in the throwaway street scene, outside every garage and job roster.
export function procession(scene, life, locals) {
  let due = 4,
    x = -16,
    actor,
    wheels,
    pose,
    elapsed = 0
  return (dt) => {
    elapsed += dt
    if (elapsed < due) return
    if (!actor) {
      actor = new T.Group()
      const bike = motorcycle('Dream', { low: true, variant: 1 })
      bike.getObjectByName('Stands')?.removeFromParent()
      wheels = ['Front wheel', 'Rear wheel'].map((name) => bike.getObjectByName(name))
      actor.add(bike)
      pose = trafficCrew({ group: actor, i: 0, variant: 0 })
      actor.rotation.y = Math.PI / 2
      scene.add(actor)
    }
    const z = 0.62
    const blocked =
      locals.roster.some((a) => a.visible && a.x > x - 0.3 && a.x < x + 1.85 && Math.abs(a.z - z) < 0.76) ||
      !life.clear(x + 1.3, z, 0.37)
    const ds = blocked ? 0 : 3.7 * dt
    x += ds
    actor.position.set(x, 0.016, z)
    actor.visible = x < 16
    for (const wheel of wheels) wheel.rotation.x += ds / 0.278
    pose(elapsed, Math.hypot(x, 6), true)
    actor.updateMatrixWorld(true)
    if (!actor.visible) {
      x = -16
      due = elapsed + 20 + 40 * Math.random()
    }
  }
}
