import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
import { V, createMan } from './model.js'
import { choreograph, clips } from './movement.js'
import { motorcycle } from '../fleet.js'
globalThis.fetch = async (url) => new Response(readFileSync(url))
const man = await createMan()
const bike = motorcycle('Vision')
const props = {
  bike,
  steer: bike.getObjectByName('Steering'),
  wheels: [],
  stool: {},
  table: {},
  cup: new T.Group(),
  scroll: { value: 0 },
}
const pose = choreograph(man, props)
const pos = (key) => man.bones[key].getWorldPosition(V())
for (const mode in clips) {
  let first,
    previous,
    delta = 0,
    min = Infinity,
    max = 0
  for (let i = 0; i <= 100; i++) {
    const t = i / 100
    pose(mode, t)
    const joints = Object.keys(man.bones).map(pos)
    if (!i) first = joints
    for (const [k, p] of joints.entries()) {
      assert(p.toArray().every(Number.isFinite), mode)
      if (previous) delta = Math.max(delta, previous[k].distanceTo(p))
      if (i === 100) assert(p.distanceTo(first[k]) < 0.0001, mode + ' loop ' + k)
    }
    previous = joints
    for (const s of [-1, 1]) {
      const side = s === 1 ? '_l' : '_r'
      if (mode === 'ride') {
        const target = V(s * 275, 1057, -268).applyMatrix4(props.steer.matrixWorld)
        max = Math.max(max, target.distanceTo(pos('middle_01' + side)))
      }
      if (mode === 'reach' && s === -1 && t >= 0.36 && t <= 0.67) {
        const d = props.cup.position.distanceTo(pos('middle_01_r'))
        min = Math.min(min, d)
        max = Math.max(max, d)
      }
      if (mode === 'walk' || mode === 'stand') {
        const f = man.bones['foot' + side]
        const height = Math.min(...[-0.066, 0.18].map((z) => V(0, -0.092, z).applyMatrix4(f.matrixWorld).y))
        min = Math.min(min, height)
        if ((t + (s < 0 ? 0.5 : 0)) % 1 < 0.59) max = Math.max(max, height)
      }
    }
  }
  assert(delta < 0.08, mode + ' sudden joint movement')
  if (mode === 'stand' || mode === 'walk') assert(min > -0.002 && max < 0.003)
  if (mode === 'reach') assert(min > 0.025 && max < 0.05)
  if (mode === 'ride') assert(max < 0.045)
  console.log(mode, 'passed · peak displacement per 1% of cycle', delta.toFixed(3), 'm')
}
