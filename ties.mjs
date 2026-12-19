import { tenant, tailor, moveDay } from './tenant.mjs'
import { balance } from './economy.mjs'
import { weather } from './world-time.mjs'

const stamp = (s) => 1440 * s.day + s.time
const day = (s) => Math.floor(stamp(s) / 1440)
export const shopId = (shop) => 'counter:' + shop.counter.x.toFixed(2) + ':' + shop.counter.z.toFixed(2)
export const doorId = (c) => 'door:' + c.name
const residentId = (a) => 'local:' + a.p.name
const phrase = (s, en, vi) => (s.vi ? vi : en)
export function recall(s, id) {
  return s.contacts?.[id]
}
export function remember(s, id, kind, item) {
  const book = (s.contacts ??= {})
  const m = (book[id] ??= { visits: 0, items: {} })
  // Several actions at the counter on the same visit count once.
  if (m.last == null || stamp(s) - m.last >= 30) m.visits++
  m.last = stamp(s)
  m[kind] = (m[kind] || 0) + 1
  if (item) {
    m.items[item] = (m.items[item] || 0) + 1
    if (m.items[item] >= (m.items[m.usual] || 0)) m.usual = item
  }
  return m
}
export function price(s, shop, item) {
  const m = recall(s, shopId(shop))
  return balance[item] - (m?.visits >= 2 && m.favor !== day(s) && m.usual === item ? balance.regular : 0)
}
export function bought(s, shop, item, amount) {
  const m = remember(s, shopId(shop), 'orders', item)
  if (amount < balance[item]) m.favor = day(s)
}
export function welcome(s, shop, label) {
  const m = recall(s, shopId(shop))
  if (!m) return ''
  if (m.usual) {
    const deal = price(s, shop, m.usual) < balance[m.usual]
    return phrase(
      s,
      `Khải, the usual ${label(m.usual).toLowerCase()}?` + (deal ? ' A little off this one.' : ''),
      `Khải, ${label(m.usual).toLowerCase()} như mọi bữa hả em?` +
        (deal ? ' Bữa nay bớt cho em chút nha.' : ''),
    )
  }
  return phrase(s, 'Khải! Got time for a break between orders?', 'Khải hả? Rảnh ghé ăn uống chút đi em.')
}
export function exchange(s, c, pickup, shop) {
  const m = remember(s, pickup ? shopId(c) : doorId(c), pickup ? 'collections' : 'deliveries')
  if (pickup && m.fulfilled >= 2)
    return phrase(
      s,
      'Khải, I started yours early. Ride safe!',
      'Khải ơi, chị làm trước cho em rồi. Chạy cẩn thận nha!',
    )
  if (pickup) return m.visits > 1 ? phrase(s, 'Khải, your order’s ready!', 'Khải ơi, có món rồi nè!') : ''
  const prev = m.from
  m.from = shop.name
  if (m.deliveries < 2) return ''
  return prev === m.from
    ? phrase(s, 'My usual again. Thanks, Khải!', 'Lại món cũ. Cảm ơn Khải nha!')
    : phrase(s, 'Good to see you again, Khải!', 'Lại gặp Khải rồi, cảm ơn nha!')
}

// One shared memory per pair per day, including offscreen meetings.
const pairKey = (a, b) => [a, b].sort().join('|')
export function chessFriends(s, name) {
  if (name !== 'Bác Sáu' && name !== 'Bác Hai') return false
  return s.friendships?.[pairKey('Bác Sáu', 'Bác Hai')]?.count >= 2
}
export function meeting(s, a, b) {
  const names = [a.p.name, b.p.name].sort()
  const friends = (s.friendships ??= {})
  const f = (friends[pairKey(...names)] ??= { names, count: 0 })
  if (f.day !== day(s)) {
    f.day = day(s)
    f.count++
  }
  return f
}
export function friend(s, name) {
  return Object.values(s.friendships || {})
    .filter((f) => f.names.includes(name))
    .sort((a, b) => b.count - a.count || b.day - a.day)[0]
}
export function canChat(a) {
  return (
    a.visible &&
    !a.moving &&
    !['stitch', 'inside', 'travel', 'nap', 'hammock', 'ride', 'shelter'].includes(a.action)
  )
}
// Individual callbacks for familiar faces between contextual lines.
const stories = {
  'Bác Sáu': [
    'Khải, come by number 10 after dinner. I’ll be out playing chess.',
    'Khải, cơm nước xong ghé số 10 coi bác đánh cờ nghen.',
  ],
  'Cô Vân': [
    'Khải, is that delivery bag holding up? Those straps take a beating.',
    'Khải, cái quai túi giao hàng còn chắc không? Đeo hoài dễ đứt lắm.',
  ],
  Huyền: [
    'Khải, have you tried Liên’s coffee? I always take mine to work.',
    'Khải uống cà phê chị Liên chưa? Sáng nào mình cũng mua mang đi làm.',
  ],
  'Anh Phúc': [
    'Khải, I get good runs across the flyover around lunch.',
    'Khải, tầm trưa bên kia cầu vượt hay có đơn ngon lắm.',
  ],
  'Chị Hà': [
    'Khải, go easy by the school. The kids run straight out.',
    'Khải, qua trường chạy chậm nha. Mấy đứa nhỏ hay chạy ù ra lắm.',
  ],
  'Bé An': ['Anh Khải, how many orders have you done today?', 'Anh Khải ơi, nay anh giao được mấy đơn rồi?'],
  'Chú Lâm': [
    'Khải, check the chain on that old Dream before a long run.',
    'Khải, đi xa nhớ coi lại sên chiếc Dream cũ nghen.',
  ],
  'Dì Ba': [
    'Khải, smell this basil. It came in at dawn.',
    'Khải, ngửi thử rau quế coi. Mới về hồi tờ mờ sáng đó.',
  ],
  Trinh: ['Khải, see the new buds? They’ll open tomorrow.', 'Khải thấy mấy cái nụ này không? Mai nở hết đó.'],
  Tấn: ['Khải, keep the broth upright in your bag, okay?', 'Khải nhớ để bịch nước lèo đứng trong túi nghen.'],
  'Chú Tư': [
    'Khải, after ten it’s just me and the dogs around here.',
    'Khải à, sau mười giờ ở đây còn mỗi chú với mấy con chó.',
  ],
  Thành: [
    'Khải, take the turn at 182. My house is number 10.',
    'Khải, quẹo vô hẻm 182 là tới nhà mình, số 10.',
  ],
  'Chị Mỹ': [
    'Khải, take that helmet off once in a while. Your hair’s flat!',
    'Khải, lâu lâu tháo nón ra chút. Tóc xẹp lép rồi kìa!',
  ],
  'Anh Vũ': [
    'Khải, I like that little stool by the street. You can see everyone go by.',
    'Khải, anh khoái cái ghế sát đường. Ai đi ngang cũng thấy.',
  ],
  'Bác Hai': [
    'Khải, don’t tell Sáu I’ve been practicing my openings.',
    'Khải, đừng méc ông Sáu là bác đang tập khai cuộc nha.',
  ],
  Ngọc: [
    'Khải, the market gets busy before lunch. Watch your mirrors.',
    'Khải, gần trưa chợ đông lắm, coi chừng quẹt kiếng xe nha.',
  ],
}

export function conversation(s, a, rain = false, pass = false) {
  const id = residentId(a),
    known = recall(s, id),
    name = a.p.name
  if (pass && (!known || stamp(s) - known.last < 45 || stamp(s) - (known.greeted ?? 0) < 180)) return
  const m = pass ? known : remember(s, id, 'talks')
  if (pass) m.greeted = stamp(s)
  const at = s.time % 1440
  const pick = (en, vi, audio) => ({ text: phrase(s, en, vi), audio })
  if (rain || weather(s) === 'downpour')
    return pick('Take shelter here until it lets up.', 'Mưa rồi, vô đây trú đi!', 'Mưa rồi, vô đây trú đi!')
  if (!pass && a.partner != null) {
    if (a.action === 'dropoff')
      return pick('Trúc’s taking up these trousers for me.', 'Nhờ bé Trúc lên lai cái quần này nè.')
    if (a.action === 'pickupClothes')
      return pick(
        'Just right! I won’t tread on the cuffs anymore.',
        'Vừa y luôn! Hết đạp trúng lai quần rồi.',
      )
    if (a.action === 'receive')
      return pick('Come by around six tonight.', 'Cỡ sáu giờ chiều ghé lấy nghen bác.')
    if (a.action === 'returnClothes')
      return pick(
        'Try them on at home. I left a little extra in the hem.',
        'Bác về mặc thử nha, con chừa lai chút đỉnh đó.',
      )
  }
  const visits = s.friendships?.[pairKey(tenant, tailor)]?.count || 0
  if (name === tenant) {
    if (pass) return pick('Hi Khải! Still on deliveries?', 'Khải ơi! Còn chạy đơn hả?', 'Bữa nay khỏe không?')
    if (m.talks === 1)
      return pick(
        'I’m Trúc, the new seamstress in 47/37. Nice to meet you!',
        'Em là Trúc, thợ may mới dọn vô 47/37. Chào anh nha!',
        'Chào anh!',
      )
    if (s.day === moveDay)
      return pick(
        'The sewing machine was the hardest part to move!',
        'Khiêng cái máy may vô là cực nhất đó anh!',
      )
    if (visits >= 2 && m.talks % 2 === 0)
      return pick(
        'Cô Vân sends me hems now. Bring that delivery bag by if the strap tears.',
        'Cô Vân giao em lên lai quần rồi. Đứt quai túi giao hàng thì đem qua em may cho.',
      )
    if (a.place === 'lien')
      return pick(
        'One iced coffee before I start on the uniforms.',
        'Làm ly cà phê sữa đá rồi về may đồng phục.',
      )
    return pick(
      'Khải, the basil’s taking off in that little window!',
      'Khải ơi, húng quế bên cửa sổ lên tốt ghê!',
    )
  }
  if (name === tailor && visits && !pass && (a.place === 'trucWindow' || m.talks % 2 === 0))
    return visits > 1
      ? pick(
          'Trúc does lovely hems. We’re sharing the school uniform orders.',
          'Con Trúc lên lai khéo lắm. Cô chia đơn đồng phục cho nó rồi.',
        )
      : pick('Just met Trúc in 47/37. She sews too!', 'Cô mới quen bé Trúc ở 47/37. Nó cũng làm nghề may!')
  // A recent visit can come up again when the player meets either person outside.
  if (!pass) {
    const shared = (other, topic) => {
      const f = s.friendships?.[pairKey(name, other)]
      return f?.topic === topic && f.topicDay >= day(s) - 1
    }
    if (name === 'Chị Hà' && shared('Bé An', 'rice'))
      return pick(
        'An has afternoon classes. We try to have lunch together.',
        'Chiều bé An còn đi học, trưa hai mẹ con tranh thủ ăn cơm chung.',
      )
    if (name === 'Bé An' && shared('Chị Hà', 'rice'))
      return pick('Mum kept the crispy rice for me!', 'Mẹ để dành cơm cháy cho em nè!')
    if (name === 'Chị Hà' && shared('Bé An', 'study'))
      return pick(
        'An’s got the six times table down. Sevens tomorrow!',
        'Bé An thuộc bảng sáu rồi. Mai tới bảng bảy!',
      )
    if (name === 'Bé An' && shared('Chị Hà', 'study'))
      return pick(
        'Six sevens are forty-two! Mum just tested me.',
        'Sáu bảy bốn mươi hai! Mẹ mới dò bài cho em đó.',
      )
    if (name === 'Huyền' && shared('Cô Vân', 'rice'))
      return pick(
        'Cô Vân saved me a bowl of soup. I’ll take the bowl back on my way to work.',
        'Cô Vân chừa cho em tô canh. Lát đi làm em ghé trả tô.',
      )
    if (name === 'Cô Vân' && shared('Huyền', 'rice') && m.talks % 2)
      return pick(
        'Huyền came over for lunch. Good thing I cooked extra rice.',
        'Con Huyền qua ăn cơm. Hên cô nấu dư chút đỉnh.',
      )
    if (name === 'Chú Lâm' && shared('Anh Vũ', 'fan'))
      return pick(
        'Vũ’s fan just needed a drop of oil. Quiet as anything now.',
        'Quạt của Vũ tra chút dầu là chạy êm ru à.',
      )
    if (name === 'Anh Vũ' && shared('Chú Lâm', 'fan'))
      return pick('Chú Lâm sorted out the fan for my print shop.', 'Chú Lâm sửa giùm cái quạt ở tiệm in rồi.')
  }
  if (pass && m.visits >= 2 && s.reputation?.prompt >= 3)
    return pick(
      'Khải, I hear you’re the one to call for lunch!',
      'Khải ơi, nghe nói giao cơm nhanh lắm hả em?',
    )
  if (pass) {
    if (s.job) return pick('Khải! Ride safe!', 'Khải ơi, chạy xe cẩn thận nha!', 'Chạy xe cẩn thận nha!')
    if (at < 570) return pick('Khải, had breakfast yet?', 'Khải ăn sáng chưa?', 'Ăn sáng chưa?')
    return pick('Hi Khải! How’s it going?', 'Khải ơi, bữa nay khỏe không?', 'Bữa nay khỏe không?')
  }
  const f = friend(s, name)
  if (stories[name] && (m.talks % 3 === 0 || (m.talks === 2 && !f))) return pick(...stories[name])
  if (m.talks > 1 && f && f.day >= day(s) - 1) {
    const who = f.names.find((n) => n !== name)
    if (f.count > 1)
      return pick(
        `Khải, I keep running into ${who} here. We always have a good chat.`,
        `Khải nè, gặp ${who} ở đây hoài, nói chuyện vui lắm.`,
      )
    return pick(`Met up with ${who} recently.`, `Mới gặp ${who} ở đây đó.`)
  }
  if (s.book.done.length && m.talks > 1)
    return pick(
      'Khải, finished a run? Take a breather.',
      'Khải giao xong rồi hả? Nghỉ chút đi.',
      'Chạy xe cẩn thận nha!',
    )
  if (at >= 1080)
    return pick('Back for dinner? Smells good down the alley.', 'Về ăn cơm hả? Trong hẻm thơm quá trời.')
  if (at >= 660 && at < 850)
    return pick('It’s hot. Bring some water for the road.', 'Trời nóng, nhớ đem nước theo nha.')
  if (m.talks > 1)
    return pick('Khải! How’s work today?', 'Khải ơi, bữa nay chạy đơn được không?', 'Bữa nay khỏe không?')
  if (a.p.age < 15)
    return pick('Hi! I live just down the alley.', 'Chào anh! Nhà em ở trong hẻm nè.', 'Chào anh!')
  return pick(
    'You just moved into room 201, right? I live at ' + a.p.address + '.',
    'Mới dọn vô phòng 201 hả? Nhà bên số ' + a.p.address + ' nè.',
  )
}
