import { visitor } from './patrons.js'
import { diner } from './diner.js'
import { seatedCamera } from './seated-camera.js'
import { spendTime } from './seated.mjs'
import { ease } from './motion.js'
import { sound, clink } from './feedback.js'

export function dining({ scene, camera, s, shops, root, clock, tr, persist }) {
  const bar = document.createElement('div')
  bar.id = 'breakBar'
  root.append(bar)
  let extra,
    actor,
    shot,
    t = 0,
    exit,
    skip,
    cycle,
    labels,
    seat
  function start() {
    actor ??= diner()
    seat = shops[s.activity.venue].seat
    const g = actor.root
    if (seat.matrix) seat.matrix.decompose(g.position, g.quaternion, g.scale)
    else {
      g.position.set(1.56, 0, 3.36)
      g.rotation.set(0, 0.08, 0)
      g.scale.setScalar(1)
    }
    g.updateMatrixWorld(true)
    shot = seatedCamera(scene, camera, g, seat, s.firstPerson)
    if (!seat.matrix) {
      extra ??= visitor()
      scene.add(extra.guest)
    }
    scene.add(g)
    g.visible = false
    t = cycle = 0
    exit = null
    skip = false
    labels = ''
    document.body.classList.add('dining')
    sound('cloth')
  }
  function control(k) {
    if (!shot || exit !== null || skip) return
    if (k === 'speed') s.activity.speed = s.activity.speed === 1 ? 4 : 1
    if (k === 'view') s.firstPerson = shot.next()
    if (k === 'leave') exit = t
    if (k === 'finish') skip = true
  }
  function update(dt, hot) {
    const a = s.activity
    if (!shot) start()
    t += dt
    const blend = Math.min(1, t / 1.18) * (exit === null ? 1 : 1 - ease(t - exit, 0, 0.88))
    const first = shot.frame(t, blend, dt)
    actor.root.visible = blend > 0.39
    const phase = actor.pose(a.item, seat.height, Math.max(0, t - 1.18), first, blend)
    if (cycle < 3.93 && phase >= 3.93) clink(actor.root.position, camera, a.item === 'meal')
    cycle = phase
    if (!seat.matrix) extra.walk(t)
    actor.root.updateMatrixWorld(true)
    if (exit === null && (t >= 1.18 || skip) && spendTime(s, skip ? 100 : dt, hot)) exit = t
    const mode = document.body.dataset.input
    // Keep the same touch targets between minute boundaries and input changes.
    if (!bar.childElementCount)
      bar.innerHTML =
        '<time></time>' +
        ['speed', 'view', 'finish', 'leave'].map((key) => '<button data-do="' + key + '"></button>').join('')
    const stamp = clock()
    if (bar.firstChild.textContent !== stamp) bar.firstChild.textContent = stamp
    const layout = mode + a.speed
    if (labels !== layout) {
      labels = layout
      const hint = (key, pad) => (mode === 'touch' ? '' : (mode === 'pad' ? pad : key) + ' · ')
      bar.children[1].textContent = hint('T', '✕') + a.speed + '×'
      bar.children[2].textContent = hint('V', '△') + tr('View', 'Góc nhìn')
      bar.children[3].textContent = hint('F', '□') + tr('Finish', 'Xong')
      bar.children[4].textContent = hint('Esc', '○') + tr('Leave', 'Rời đi')
    }
    bar.style.setProperty('--progress', (100 * a.elapsed) / a.total + '%')
    if (exit !== null && t - exit >= 0.88) {
      extra?.guest.removeFromParent()
      actor.root.removeFromParent()
      shot = null
      delete s.activity
      document.body.classList.remove('dining')
      bar.replaceChildren()
      persist()
      sound('cloth')
    }
  }
  return {
    control,
    update,
    get position() {
      return actor?.root.position
    },
  }
}
