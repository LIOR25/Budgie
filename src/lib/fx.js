import { CONFETTI } from './constants'
import { reduced } from './format'

// Imperative particle effects drawn into the #fx layer (see index.html).
const layer = () => document.getElementById('fx')

export const center = (el) => {
  const r = el.getBoundingClientRect()
  return [r.left + r.width / 2, r.top + r.height / 2]
}

// Re-trigger a CSS animation class on an element.
export function flash(el, cls, ms = 700) {
  if (!el) return
  el.classList.remove(cls)
  void el.offsetWidth
  el.classList.add(cls)
  setTimeout(() => el.classList.remove(cls), ms)
}

function particle(tag, cls, x, y, text) {
  const el = document.createElement(tag)
  if (cls) el.className = cls
  if (text) el.textContent = text
  el.style.left = x + 'px'
  el.style.top = y + 'px'
  layer().appendChild(el)
  return el
}

export function coins(x, y, n = 4) {
  if (reduced()) return
  for (let i = 0; i < n; i++) {
    const c = particle('i', 'coin', x, y, '₪')
    const dx = (Math.random() - 0.5) * 90
    c.animate([
      { transform: 'translate(-50%,-50%) scale(.5)', opacity: 0 },
      { transform: `translate(calc(-50% + ${dx * 0.4}px),calc(-50% - 34px)) scale(1)`, opacity: 1, offset: 0.25 },
      { transform: `translate(calc(-50% + ${dx}px),calc(-50% + 150px)) scale(.7) rotate(${dx * 3}deg)`, opacity: 0 },
    ], { duration: 850 + i * 80, delay: i * 55, easing: 'cubic-bezier(.3,0,.7,1)', fill: 'backwards' }).onfinish = () => c.remove()
  }
}

export function floatText(x, y, text, up) {
  if (reduced()) return
  const f = particle('i', `fx-float ${up ? 'up' : ''}`, x, y)
  const s = document.createElement('span')
  s.className = 'num'
  s.textContent = text
  f.appendChild(s)
  f.animate([
    { transform: 'translate(-50%,-50%) scale(.6)', opacity: 0 },
    { transform: 'translate(-50%,-90%) scale(1.15)', opacity: 1, offset: 0.25 },
    { transform: 'translate(-50%,-230%) scale(1)', opacity: 0 },
  ], { duration: 1000, easing: 'ease-out' }).onfinish = () => f.remove()
}

export function confetti(x, y, n = 38) {
  if (reduced()) return
  for (let i = 0; i < n; i++) {
    const s = 6 + Math.random() * 7
    const p = particle('i', '', x, y)
    p.style.width = s + 'px'
    p.style.height = s * (Math.random() < 0.5 ? 1 : 0.45) + 'px'
    p.style.background = CONFETTI[i % CONFETTI.length]
    p.style.borderRadius = Math.random() < 0.4 ? '50%' : '2px'
    const ang = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.15
    const v = 170 + Math.random() * 260, rot = (Math.random() - 0.5) * 900
    const dx = Math.cos(ang) * v, dy = Math.sin(ang) * v, fall = 260 + Math.random() * 200
    p.animate([
      { transform: 'translate(0,0) rotate(0)', opacity: 1 },
      { transform: `translate(${dx * 0.6}px,${dy * 0.75}px) rotate(${rot * 0.5}deg)`, opacity: 1, offset: 0.4 },
      { transform: `translate(${dx}px,${dy + fall}px) rotate(${rot}deg)`, opacity: 0 },
    ], { duration: 1100 + Math.random() * 600, easing: 'cubic-bezier(.2,.6,.4,1)' }).onfinish = () => p.remove()
  }
}
