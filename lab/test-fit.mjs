// Check generated footwear in world metres, including the seated pose.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
import { actor } from './actor.js'
globalThis.fetch = async (url) => new Response(readFileSync(url))
for (let i = 0; i < 6; i++) {
  const { pose, root } = await actor(i)
  const body = root.children[0]
  for (const seated of [false, true]) {
    pose(seated, 0)
    for (const side of ['l', 'r']) {
      const file = readFileSync(new URL('./' + i + '.bin', import.meta.url))
      const meta = JSON.parse(file.subarray(4, 4 + file.readUInt32LE(0)))
      const bone = body.skeleton.bones[Object.keys(meta.bones).indexOf('foot_' + side)]
      const shoe = bone.children.find((o) => o.isGroup)
      const box = new T.Box3().setFromObject(shoe, true)
      const length = box.max.z - box.min.z
      assert(length > meta.height * 0.125 && length < meta.height * 0.15)
      assert(Math.abs(box.min.y) < 0.004, 'floor contact ' + i + ' ' + box.min.y)
      if (side === 'l' && !seated) console.log(i, Math.round(length * 1000), 'mm')
    }
  }
  pose(false, 4.77 - i * 0.14 + 0.8 - 1.21 - 0.46 * i)
  assert(body.morphTargetInfluences[1] > 0.99)
}
