import { registration } from './catalog.mjs'
export function plateText(id) {
  return id === 2
    ? registration
    : '59-' + String.fromCharCode(75 + (id % 9)) + '2 ' + (231 + id * 9) + String(31 + id).slice(-2)
}
export function paintPlate(ctx, w, h, id) {
  const [region, digits] = plateText(id).split(' ')
  ctx.fillStyle = '#efeee9'
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = '#424443'
  ctx.lineWidth = w * 0.011
  ctx.strokeRect(w * 0.015, w * 0.015, w * 0.97, h - w * 0.03)
  ctx.textAlign = 'center'
  ctx.fillStyle = '#161718'
  ctx.font = 'bold ' + h * 0.39 + 'px Arial'
  ctx.fillText(region, w / 2, h * 0.41, w * 0.81)
  ctx.fillText(digits.slice(0, 3) + '.' + digits.slice(3), w / 2, h * 0.87, w * 0.91)
  for (const x of [0.07, 0.93]) {
    ctx.beginPath()
    ctx.arc(w * x, h * 0.12, w * 0.018, 0, Math.PI * 2)
    ctx.fill()
  }
}
