export const equipment = ['phone', 'helmet', 'bag']
export function unpack(s) {
  s.inventory.length = equipment.length
}
export function carry(s, food) {
  unpack(s)
  s.inventory.push(food)
}
