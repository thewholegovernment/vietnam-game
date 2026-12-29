import { translate } from '../language.mjs'
import { catalog, registration } from '../catalog.mjs'
import { vehicleProfile } from '../ownership.mjs'
import { balance } from '../economy.mjs'
import { fresh } from '../day.mjs'
import { customers, streets, locations, offer } from '../missions.mjs'
import { locals } from '../routines.mjs'
import { wake, restAnchors, height, floor } from '../building.mjs'
import { lanes } from '../network.mjs'
import { compatible } from '../worlds.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
export const cm = ({ x, y = 0, z, yaw = 0 }, bike = false) => ({
  X: -100 * z,
  Y: 100 * x,
  Z: 100 * y,
  Yaw: (bike ? 180 : 0) - (yaw * 180) / Math.PI,
})
export function convert(w) {
  if (!compatible(w) || !Number.isSafeInteger(w.state.cash)) throw Error('Invalid world')
  const s = w.state,
    v = vehicleProfile(s.vehicle?.modelId, s.vehicle?.colorId)
  if (s.vehicle && (v.modelId !== s.vehicle.modelId || v.colorId !== s.vehicle.colorId))
    throw Error('Unknown bike')
  return {
    schema: 1,
    sourceId: w.id,
    name: w.name,
    cash: s.cash,
    day: s.day,
    time: s.time,
    seconds: w.seconds,
    player: s.player ? cm({ ...s.player, y: s.inside ? height(s.player.x, s.player.z) : 0 }) : null,
    bike: v,
    parked: s.bikes?.[2] ? cm(s.bikes[2], true) : null,
    legacy: w,
  }
}
if (process.argv[2] === 'convert') {
  const result = convert(JSON.parse(readFileSync(process.argv[3], 'utf8')))
  writeFileSync(process.argv[4], JSON.stringify(result, null, 2), { flag: 'wx' })
} else if (process.argv[2] === 'export') {
  const shops = locations([])
  const dialogue = Object.fromEntries(
    Array.from(readFileSync('language.mjs', 'utf8').matchAll(/^  (\w+):/gm), ([, key]) => [
      key,
      { vi: translate(true, key), en: translate(false, key) },
    ]),
  )
  const data = {
    dialogue,
    registration,
    balance,
    catalog,
    locals,
    lanes,
    streets,
    customers,
    restAnchors,
    wake: cm({ ...wake, y: floor }),
    first: offer(fresh(), shops),
    shops,
  }
  writeFileSync('Migration/legacy.json', JSON.stringify(data, null, 2))
  const rows = Object.values(catalog).map(
    (m) =>
      '{"' +
      m.id +
      '",' +
      m.price +
      ',' +
      m.base / 20 +
      ',' +
      (m.headlight === 'Steering') +
      ',' +
      m.colors.length +
      ',{' +
      m.colors.join(',') +
      '},' +
      [m.handling.usage, m.handling.accel, m.handling.brakes, m.handling.max].join(',') +
      '},',
  )
  writeFileSync('Unreal/Hem47/Source/Hem47/Catalog.inl', rows.join('\n') + '\n')
  console.log(data.first, locals.length)
}
