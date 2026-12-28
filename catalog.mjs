// Wheelbase, saddle, front and rear fitments (section/aspect/rim), paint options. Millimetres.
export const fleet = {
  Vision: [1277, 785, [80, 90, 16], [90, 90, 14], [0xb12831, 0xedece7, 0x333541]],
  Wave: [1224, 770, [70, 90, 17], [80, 90, 17], [0x1451a0, 0x99131e, 0x27272e]],
  AirBlade: [1286, 775, [90, 80, 14], [100, 80, 14], [0xeeeef2, 0x222630, 0x841122]],
  SHMode: [1304, 765, [80, 90, 16], [100, 90, 14], [0xeadfcf, 0x81313b, 0x585f65]],
  Exciter: [1290, 780, [90, 80, 17], [120, 70, 17], [0x1534a6, 0x23232b, 0xedece7]],
  Future: [1258, 756, [70, 90, 17], [80, 90, 17], [0x6b1326, 0xf5f3e7, 0x232a31]],
  SH160: [1353, 799, [100, 80, 16], [120, 80, 16], [0xd9d8cf, 0x222329, 0x912331]],
  SH350: [1450, 805, [110, 70, 16], [130, 70, 16], [0x555961, 0xe4e1dc, 0x24252a]],
  Dream: [1210, 750, [63, 100, 17], [70, 100, 17], [0x58182b, 0x14253e, 0x341825]],
}
// Top speeds in km/h, converted to m/s for Drive, mass in kg, consumption in L/100 km.
export const specs = Object.fromEntries(
  [
    ['Future', 'semi', 7.2, 4.1, 87, 104, 0.69, 7, 4.6, 1.6, 0.94, 0.97],
    ['SH160', 'auto', 11, 4.7, 101, 133, 0.64, 7.6, 7.8, 2.3, 0.96, 0.98],
    ['SH350', 'auto', 17, 5.3, 112, 172, 0.57, 8, 9.1, 3.5, 0.97, 0.98],
    ['Dream', 'semi', 6, 3.4, 72, 98, 0.69, 6, 3.8, 1.9, 0.78, 0.91],
    ['Wave', 'semi', 6.1, 3.65, 82, 97, 0.72, 6.2, 3.7, 1.75, 0.88, 0.95],
    ['Vision', 'auto', 6.6, 3.5, 78, 99, 0.74, 6.4, 4.9, 1.85, 0.92, 0.98],
    ['AirBlade', 'auto', 9, 4.1, 96, 113, 0.64, 7, 4.4, 2.2, 0.94, 0.97],
    ['SHMode', 'auto', 8.2, 3.8, 90, 116, 0.66, 6.8, 5.6, 2.15, 0.96, 0.99],
    ['Exciter', 'manual', 13, 5, 115, 121, 0.59, 7.6, 5.4, 2.35, 0.92, 0.96],
  ].map(([name, type, power, accel, max, mass, turn, brakes, tank, usage, condition, reliability]) => [
    name,
    { name, type, power, accel, max: max / 3.6, mass, turn, brakes, tank, usage, condition, reliability },
  ]),
)
// Rear/front limits from the full resolution fleet, steering pivot at front axle.
export const profiles = {
  Vision: [1.011, 0.915, 0.6385],
  Wave: [1.022, 0.892, 0.612],
  AirBlade: [0.994, 0.894, 0.643],
  SHMode: [1.023, 0.929, 0.652],
  Exciter: [1.037, 0.934, 0.645],
  Future: [1.023, 0.909, 0.629],
  SH160: [1.066, 0.961, 0.6765],
  SH350: [1.155, 1.007, 0.725],
  Dream: [1.006, 0.885, 0.605],
}
export const registration = '59-G3 96669'
const models = [
  ['Dream', 'Super Dream', 100, 0, 1890, 974, 'Đỏ đô', 'Xanh đậm', 'Nâu'],
  ['Wave', 'Wave Alpha', 110, 5000000, 1913, 1009, 'Xanh', 'Đỏ', 'Đen'],
  ['Future', 'Future FI', 125, 7000000, 1931, 1025, 'Đỏ đô', 'Trắng', 'Đen'],
  ['Exciter', 'Exciter', 150, 10000000, 1970, 1033, 'Xanh', 'Đen', 'Trắng'],
  ['AirBlade', 'Air Blade', 160, 13000000, 1887, 1019, 'Trắng', 'Đen', 'Đỏ'],
  ['SHMode', 'SH Mode', 125, 14000000, 1950, 1041, 'Kem', 'Đỏ', 'Xám'],
  ['SH160', 'SH 160i', 160, 20000000, 2026, 1090, 'Bạc', 'Đen', 'Đỏ'],
  ['SH350', 'SH 350i', 350, 30000000, 2160, 1114, 'Xám', 'Trắng', 'Đen'],
  ['Vision', 'Vision Sport', 110, 0, 1925, 1058, 'Đỏ', 'Trắng', 'Đen'],
]
export const catalog = Object.fromEntries(
  models.map(([id, label, cc, price, length, h, ...names]) => {
    const handling = specs[id],
      manual = handling.type === 'manual',
      auto = handling.type === 'auto'
    const [base, saddle, front, rear, colors] = fleet[id]
    const body = ['AirBlade', 'SH160', 'SH350'].includes(id)
    return [
      id,
      {
        id,
        manufacturer: manual ? 'Yamaha' : 'Honda',
        label,
        cc,
        price,
        length,
        h,
        base,
        saddle,
        front,
        rear,
        colors,
        names,
        generation: label + ' ' + cc + ' cc',
        category: manual ? 'Côn tay' : auto ? 'Tay ga' : 'Xe số',
        transmission: handling.type,
        handling,
        collision: profiles[id],
        steering: base / 2,
        seat: {
          height: saddle,
          back: manual ? 0.44 : auto ? 0.37 : 0.395,
          foot: auto ? 0.15 : manual ? -0.085 : 0,
        },
        headlight: body ? 'Body' : 'Steering',
        asset: 'fleet.js#' + id,
        license: 'Hẻm 47',
        reference: manual ? 'https://yamaha-motor.com.vn/' : 'https://www.honda.com.vn/',
      },
    ]
  }),
)
