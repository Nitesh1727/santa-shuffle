// Fire a burst of little stars at a screen point. Imperative on purpose:
// particles are short-lived DOM nodes animated with the Web Animations API,
// so dozens can fly without re-rendering React.
let layer

function getLayer() {
  if (!layer || !layer.isConnected) {
    layer = document.createElement('div')
    layer.setAttribute('aria-hidden', 'true')
    layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:60;overflow:hidden'
    document.body.appendChild(layer)
  }
  return layer
}

const GLYPHS = ['✦', '✧', '★', '✶', '❄', '✦']
const COLORS = ['#fff6d8', '#f3d27a', '#ffd166', '#ffffff', '#ff8a95', '#9be7c4']
const pick = (a) => a[Math.floor(Math.random() * a.length)]

export function sparkle(x, y, { count = 14, spread = 90, up = 0, size = [10, 22] } = {}) {
  if (typeof document === 'undefined') return
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (reduced) count = Math.min(count, 4)
  const L = getLayer()
  if (L.childElementCount > 260) return // keep low-end phones smooth

  for (let i = 0; i < count; i++) {
    const s = document.createElement('span')
    const color = pick(COLORS)
    const sz = size[0] + Math.random() * (size[1] - size[0])
    const angle = Math.random() * Math.PI * 2
    const dist = spread * (0.35 + Math.random() * 0.65)
    const dx = Math.cos(angle) * dist
    const dy = Math.sin(angle) * dist - up * (0.5 + Math.random())
    const rot = (Math.random() - 0.5) * 540
    s.textContent = pick(GLYPHS)
    s.style.cssText = `position:absolute;left:${x}px;top:${y}px;font-size:${sz}px;line-height:1;color:${color};text-shadow:0 0 10px ${color};will-change:transform,opacity`
    L.appendChild(s)
    const anim = s.animate(
      [
        { transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(${rot}deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(calc(-50% + ${dx * 1.15}px), calc(-50% + ${dy + 40}px)) scale(.5) rotate(${rot * 1.4}deg)`, opacity: 0 },
      ],
      { duration: 900 + Math.random() * 700, easing: 'cubic-bezier(.15,.8,.3,1)' },
    )
    anim.onfinish = () => s.remove()
  }
}
