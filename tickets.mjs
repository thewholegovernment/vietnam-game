// The board and dispatch tickets share a menu. Existing saves already
// contain the dispatch serial, so reopening the phone cannot reroll a dish.
export const menus = {
  coffee: ['Cà phê sữa đá', 'Cà phê đen đá', 'Bạc xỉu'],
  bread: ['Bánh mì thịt nướng', 'Bánh mì xíu mại', 'Bánh mì trứng'],
  PHỞ: ['Phở tái nạm', 'Phở gầu gân', 'Phở bò viên'],
  'BÚN BÒ': ['Bún bò giò heo', 'Bún bò đặc biệt', 'Bún bò chả cua'],
  'CƠM TẤM': ['Sườn bì chả', 'Sườn trứng', 'Sườn nướng'],
  'HỦ TIẾU MÌ': ['Mì xá xíu', 'Hủ tiếu khô', 'Hoành thánh'],
  'BÚN THỊT NƯỚNG': ['Bún chả giò', 'Bún thịt nướng', 'Bún nem nướng'],
}

export function ticket(job, shop, offset = 0) {
  const n = job.serial
  const menu = menus[shop.type] || menus[shop.name] || menus['BÚN BÒ']
  const dish = (n + Math.floor(n / 3) + offset) % 3
  const number =
    1000 + 9000 * Math.floor(n / 9000) + ((317 * n + 472 + offset * (1 + ((n * 379 + 2471) % 4199))) % 9000)
  return { number, dish: menu[dish] }
}

export function counterTickets(job, shop) {
  const first = (job.serial + Math.floor(job.serial / 7) + 1) % 3
  return [0, 1, 2].map((i) => ticket(job, shop, (i + first) % 3))
}
