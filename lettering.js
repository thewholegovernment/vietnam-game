// Painted copy in normalized coordinates. Fit actual ink bounds so Vietnamese
// stacked accents stay inside the panel on different browser fallback fonts.
export function lettering(c, W, H, title, sub, bg, fg, { number, kind, street = 'ĐƯỜNG SỐ 8' }) {
  const red = '#c11513',
    blue = '#103880',
    yellow = '#ffdc38',
    white = '#fffdf0'
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color
    c.fillRect(x * W, y * H, w * W, h * H)
  }
  function line(str, x, y, w, h, color, font = 'bold 100px Arial', outline = '', depth = false) {
    if (!str) return
    c.save()
    c.font = font
    c.lineJoin = 'round'
    const m = c.measureText(str)
    c.translate(x * W, y * H)
    c.scale(
      (w * W) / (m.actualBoundingBoxRight + m.actualBoundingBoxLeft || 1),
      (h * H) / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent || 1),
    )
    c.translate(m.actualBoundingBoxLeft, m.actualBoundingBoxAscent)
    if (depth) {
      c.fillStyle = '#30170899'
      c.fillText(str, 3, 6)
    }
    if (outline) {
      c.strokeStyle = outline
      c.lineWidth = 6
      c.strokeText(str, 0, 0)
    }
    c.fillStyle = color
    c.fillText(str, 0, 0)
    c.restore()
  }
  const script = 'italic bold 100px Georgia, serif',
    sans = 'bold 100px Arial'
  rect(0, 0, 1, 1, bg)
  const address = number + ' ' + street + ', P. 11, Q. GÒ VẤP'
  const names = {
    'CƠM TẤM': 'Ba Lẹ',
    'BÚN THỊT NƯỚNG': 'BẢY HƯƠNG',
    'HỦ TIẾU MÌ': 'TÂN PHÁT',
    'TẠP HÓA': sub.split(' •')[0],
    'NHÀ MAY': 'Kim Chi',
    'TÓC NAM': 'Tuấn',
    'SINH TỐ': 'Kim Ngân',
    'GIẶT SẤY': 'Sạch Nhanh',
    'ĐIỆN THOẠI': 'MINH TÂM',
    'MẮT KÍNH': 'SÀI GÒN',
    'BÚN BÒ': 'Cô Tư',
    'NƯỚC ÉP': 'Thảo',
    'BÁNH MÌ': number === '47/3' ? 'Cô Ba' : 'Dì Năm',
    'SỬA XE MINH': 'MINH',
    'NHÀ THUỐC': 'AN KHANG',
    'CÀ PHÊ MỘC': 'Mộc',
    'CÀ PHÊ': number === '47/23' ? 'Ngõ Nhỏ' : 'Hẻm',
    'PHỞ  GIA ĐỊNH': 'Gia Định',
    'BÁNH MÌ  ÚT': 'Dì Út',
    'GẠO  CÔ BA': 'Cô Ba',
  }
  const name = names[title] || title
  const trade = title.split('  ')[0].replace(' MỘC', '').replace(' MINH', '')
  const location = String(number).includes('/') ? number + ' ĐƯỜNG SỐ 8 • GÒ VẤP' : address
  if (kind === 'blade') {
    const words = trade.split(' ')
    if (words.length === 1) words.push(...name.split(' '))
    const warm = /BÚN|CƠM|BÁNH|HỦ|PHỞ|SỬA/.test(title)
    if (warm) rect(0, 0, 1, 1, yellow)
    const color = warm ? red : fg
    words.forEach((word, i) =>
      line(
        word,
        0.09,
        0.055 + (i * 0.61) / words.length,
        0.82,
        0.49 / words.length,
        color,
        'bold 100px Georgia, serif',
      ),
    )
    rect(0.04, 0.625, 0.92, 0.012, color)
    line(trade.includes(' ') ? names[title] || sub : 'Kính Mời', 0.1, 0.68, 0.8, 0.13, color, script)
    line('▼', 0.29, 0.85, 0.42, 0.11, color)
  } else if (kind === 'plate') {
    c.strokeStyle = fg
    c.lineWidth = 1.8
    c.strokeRect(4, 4, W - 8, H - 8)
    line(title, 0.13, 0.15, 0.74, sub ? 0.44 : 0.68, fg)
    if (sub) line(sub, 0.12, 0.72, 0.76, 0.15, fg)
  } else if (title === 'MẮT KÍNH') {
    rect(0, 0, 1, 1, '#182b41')
    c.strokeStyle = white
    c.lineWidth = H * 0.033
    c.beginPath()
    for (const x of [0.108, 0.234]) {
      c.moveTo((x + 0.055) * W, 0.49 * H)
      c.ellipse(x * W, 0.49 * H, 0.055 * W, 0.185 * H, 0, 0, Math.PI * 2)
    }
    c.moveTo(0.153 * W, 0.39 * H)
    c.lineTo(0.189 * W, 0.39 * H)
    c.stroke()
    line(trade, 0.32, 0.09, 0.31, 0.21, white)
    line(name, 0.32, 0.34, 0.62, 0.53, yellow, sans, '', true)
  } else if (/HỦ TIẾU|BÚN THỊT|TẠP HÓA|GIẶT|ĐIỆN THOẠI/.test(title)) {
    const accent = title.startsWith('TẠP') ? (bg === '#f7e8ba' ? blue : bg) : '#008548'
    rect(0, 0, 1, 1, white)
    line(trade, 0.24, 0.065, 0.52, 0.225, accent, sans, '', true)
    line(name, 0.075, 0.345, 0.85, 0.39, red, sans, '', true)
    rect(0, 0.8, 1, 0.2, accent)
    line(location, 0.05, 0.835, 0.61, 0.12, white)
    line('MỞ CỬA: 6h - 21h', 0.71, 0.835, 0.24, 0.12, white)
  } else if (title === 'NHÀ THUỐC') {
    rect(0.042, 0.32, 0.162, 0.17, '#39bd60')
    rect(0.102, 0.06, 0.042, 0.69, '#39bd60')
    line('NHÀ THUỐC ĐẠT CHUẨN GPP', 0.27, 0.07, 0.64, 0.195, white)
    line(name, 0.245, 0.34, 0.69, 0.38, white, sans, '', true)
    rect(0, 0.8, 1, 0.2, white)
    line(location, 0.18, 0.83, 0.64, 0.135, blue)
  } else if (/CÀ PHÊ|NHÀ MAY|TÓC NAM/.test(title)) {
    for (let i = 0; i < 90; i++) rect(i / 90, 0, 0.002, 1, '#00000030')
    line(trade, 0.043, 0.27, 0.31, 0.24, fg)
    line(sub.split(' •')[0], 0.05, 0.61, 0.29, 0.11, fg)
    line(name, 0.41, 0.105, 0.54, 0.74, fg, script, '', true)
  } else {
    const bright = /PHỞ|BÁNH|BÚN|SỬA/.test(title)
    const paint = bright ? red : fg
    if (bright) rect(0, 0, 1, 1, yellow)
    line(trade, 0.03, 0.085, 0.54, 0.55, paint, sans, bright ? white : '#6c150a', true)
    line(name, 0.615, 0.105, 0.35, 0.49, bright ? blue : yellow, script, '', true)
    rect(0, 0.7, 1, 0.3, bright ? red : '#761210')
    line(sub === name.toUpperCase() ? 'GIÒ HEO - CHẢ CUA' : sub, 0.034, 0.756, 0.54, 0.173, white)
    line(location, 0.605, 0.79, 0.36, 0.109, yellow)
  }
  // Rolled edges, dirt under the top rail, and occasional streaks.
  const shade = c.createLinearGradient(0, 0, 0, H)
  for (const [offset, color] of [
    [0, '#160e0899'],
    [0.09, '#30211812'],
    [0.47, '#fffde813'],
    [0.97, '#502b090f'],
    [1, '#140f0680'],
  ])
    shade.addColorStop(offset, color)
  rect(0, 0, 1, 1, shade)
  for (let i = 1; i < 45; i++)
    rect((i * 13.617 + title.length * 0.013) % 1, 0, 0.003, (i * 0.729) % 1, '#381c0710')
}
