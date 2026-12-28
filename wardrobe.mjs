// Stable outfits. A named resident changes at a threshold, never because
// the camera moved or a different mesh resolution was selected.
export const looks = {
  bare: { bare: true, shorts: true, tank: true, shoe: 1 },
  roll: { top: 0x7e9299, roll: true, shorts: true, shoe: 1, tee: true },
  singlet: { top: 0xe6e1d4, shorts: true, tank: true, shoe: 1, tee: true },
  old: { top: 0xbca887, open: true, print: 6, shorts: true, shoe: 2 },
  worn: { top: 0x8a928c, tee: true, loose: true, shorts: true, shoe: 0, print: 12 },
  sport: { top: 0x50719a, print: 9, shorts: true, tee: true, shoe: 1, sport: true },
  floral: { top: 0x853d55, print: 0, set: true, clip: true, shoe: 0 },
  jade: { top: 0x21736d, print: 1, set: true, clip: true, shoe: 1 },
  lotus: { top: 0x623e7b, print: 2, set: true, clip: true, shoe: 2 },
  dot: { top: 0x394676, print: 3, set: true, clip: true, shoe: 1 },
  diamond: { top: 0x955343, print: 4, set: true, clip: true, shoe: 0 },
  batik: { top: 0x3a576c, print: 5, set: true, clip: true, shoe: 1 },
  home: { top: 0xc9a588, tee: true, loose: true, wide: true, shoe: -1, print: 7 },
  graphic: {
    top: 0xe3dccc,
    print: 8,
    loose: true,
    tee: true,
    wide: true,
    jeans: true,
    shoe: 3,
    bag: 'sling',
  },
  street: { top: 0x5b605d, print: 10, tee: true, loose: true, shorts: true, cap: true, shoe: 3, bag: 'pack' },
  polo: { top: 0xb9967b, polo: true, wide: true, shoe: 5, bag: 'purse' },
  student: { top: 0xb0ae9f, hood: true, jeans: true, wide: true, bag: 'pack', shoe: 3 },
  office: { top: 0xe2e7e1, open: true, shoe: 4, print: 6 },
  skirt: { top: 0xe2d9c7, open: true, skirt: true, shoe: 5, bag: 'purse' },
  school: { top: 0xf1f2ed, shorts: true, school: true, bag: 'pack', shoe: 3 },
  mechanic: { top: 0x46606b, print: 11, shorts: true, open: true, shoe: 1 },
  trafficOfficer: { top: 0xf2c45e, pants: 0xd3a34b, helmet: 0xffce51, guard: true, shoe: 4 },
  guard: { top: 0x83b1ce, guard: true, pants: 0x222e43, shoe: 4 },
  cook: { top: 0xb3a286, apron: true, tee: true, shoe: 1 },
  sell: { top: 0x763751, print: 0, set: true, clip: true, apron: true, shoe: 1 },
  worker: { top: 0x88846c, print: 11, cap: true, long: true, shoe: 4 },
  courier: { top: 0x187653, delivery: true, print: 13, hood: true, shoe: 3 },
  express: { top: 0xc85530, delivery: true, print: 13, hood: true, shoe: 3 },
  break: { top: 0x187653, long: true, open: true, shoe: 3 },
  sun: { top: 0xb6a9bd, print: 3, hood: true, wrap: true, protect: true, shoe: 2 },
  zip: { top: 0x7886a0, hood: true, protect: true, shoe: 3 },
  sand: { top: 0xdbc6a0, hood: true, protect: true, wrap: true, shoe: 5 },
  commute: { top: 0xc2cbd1, open: true, long: true, shoe: 4 },
}
const riders = ['courier', 'sun', 'worn', 'zip', 'commute', 'sand', 'express', 'sport']
export function staticLook(id, pose) {
  if (pose === 'ride') return riders[id % 8]
  if (pose === 'passenger') return id % 2 ? 'sun' : 'student'
  if (pose === 'seated')
    return ['sport', 'dot', 'worn', 'polo', 'old', 'graphic', 'singlet', 'floral'][id % 8]
  if (id >= 17) return id % 2 ? 'jade' : 'diamond'
  return [
    'cook',
    'sell',
    'cook',
    'lotus',
    'cook',
    'batik',
    'worker',
    'sell',
    'old',
    'floral',
    'cook',
    'dot',
    'worker',
    'jade',
    'polo',
    'diamond',
    'sell',
  ][id % 17]
}
export function look(a) {
  if (a.p?.look) return a.p.ride && a.action === 'travel' ? 'zip' : a.p.look
  const i = a.i,
    k = a.action
  const home = a.place === 'h' && k !== 'travel'
  if (a.p?.address === '47/37') return home ? 'jade' : 'graphic'
  if (a.ownChassis && k === 'buy') {
    if (i === 35) return 'batik'
    if (i === 30) return 'break'
  }
  if (a.ownChassis) return riders[a.p.bike] || 'zip'
  if (i >= 20) return ['graphic', 'street', 'office', 'worker', 'polo', 'student'][i - 20]
  if (i === 0) {
    if (k === 'hammock' || k === 'sweep') return 'bare'
    if (k === 'fan' || k === 'chess') return 'roll'
    return home ? 'singlet' : k === 'stretch' ? 'sport' : 'old'
  }
  if (i === 14) return k === 'chess' ? 'singlet' : k === 'stretch' ? 'sport' : 'old'
  if (i === 3) return k === 'travel' ? 'courier' : home ? 'worn' : 'break'
  if (i === 11) return k === 'travel' ? 'zip' : home ? 'sport' : 'worker'
  if (i === 6) return k === 'smoke' || k === 'nap' ? 'bare' : k === 'sweep' ? 'singlet' : 'mechanic'
  if (home) {
    if (i === 2 || i === 4) return 'home'
    if (i === 13) return 'worn'
    if (i === 12) return 'lotus'
  }
  return [
    'old',
    'floral',
    'office',
    'courier',
    'skirt',
    'school',
    'mechanic',
    'sell',
    'jade',
    'cook',
    'guard',
    'worker',
    'polo',
    'office',
    'old',
    'student',
  ][i]
}
