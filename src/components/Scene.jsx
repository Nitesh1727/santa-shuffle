import { useMemo } from 'react'

const rand = (a, b) => a + Math.random() * (b - a)

/* A quiet winter night: stars, moon, a passing sleigh, drifting gifts & bells,
   snowy hills with pine trees. Purely decorative. */
export default function Scene() {
  const stars = useMemo(
    () => Array.from({ length: 90 }, (_, i) => ({ id: i, x: rand(0, 100), y: rand(0, 62), s: rand(1, 2.4), d: rand(2, 6), delay: rand(-6, 0) })),
    [],
  )
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      {stars.map((s) => (
        <span
          key={s.id}
          className="star absolute rounded-full bg-white"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animationDuration: `${s.d}s`, animationDelay: `${s.delay}s` }}
        />
      ))}

      {/* moon */}
      <div className="absolute right-[22%] top-[6%] h-16 w-16 rounded-full bg-[radial-gradient(circle_at_35%_35%,#fffaf0,#f3e3bf_60%,#d9c28e)] shadow-[0_0_80px_30px_rgba(255,236,190,.22)] sm:h-32 sm:w-32 [@media(max-height:500px)]:h-14 [@media(max-height:500px)]:w-14" />

      {/* sleigh crossing the sky */}
      <div className="sleigh absolute left-0 top-0 whitespace-nowrap text-2xl opacity-80 brightness-0 invert-[.85] sm:text-3xl">
        🛷🦌🦌🦌
      </div>

      <Drifters count={typeof window !== 'undefined' && window.innerWidth < 640 ? 9 : 14} />
      <Hills />
    </div>
  )
}

const ITEMS = ['🎁', '🔔', '🎁', '🍬', '⭐', '🎁', '🔔', '❄️', '🎀', '🍭']

function Drifters({ count = 14 }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const depth = Math.random() // 0 = far away, 1 = close
        return {
          id: i,
          icon: ITEMS[i % ITEMS.length],
          left: rand(2, 95),
          size: 16 + depth * 26,
          blur: depth < 0.3 ? 1.5 : depth > 0.85 ? 1 : 0,
          op: 0.25 + depth * 0.45,
          dur: 34 - depth * 14 + rand(-3, 3),
          delay: -rand(0, 34),
          sway: `${rand(-90, 90)}px`,
          rot0: `${rand(-25, 25)}deg`,
          rot1: `${rand(-40, 40)}deg`,
        }
      }),
    [count],
  )
  return items.map((it) => (
    <span
      key={it.id}
      className="drifter absolute"
      style={{
        left: `${it.left}%`,
        top: '105vh',
        fontSize: it.size,
        filter: it.blur ? `blur(${it.blur}px)` : undefined,
        animationDuration: `${it.dur}s`,
        animationDelay: `${it.delay}s`,
        '--op': it.op,
        '--sway': it.sway,
        '--rot0': it.rot0,
        '--rot1': it.rot1,
      }}
    >
      {it.icon}
    </span>
  ))
}

function tree(x, base, h) {
  const w = h * 0.42
  let d = ''
  for (let k = 0; k < 3; k++) {
    const top = base - h + k * h * 0.22
    const bw = w * (0.55 + k * 0.25)
    const bottom = top + h * 0.45
    d += `M${x} ${top} L${x + bw} ${bottom} L${x - bw} ${bottom} Z `
  }
  return d + `M${x - h * 0.04} ${base - h * 0.08} h${h * 0.08} v${h * 0.12} h-${h * 0.08} Z`
}

function Hills() {
  const far = useMemo(() => Array.from({ length: 22 }, (_, i) => tree(i * 70 + rand(-15, 15), 235 + rand(-8, 8), rand(38, 60))).join(''), [])
  const near = useMemo(() => Array.from({ length: 12 }, (_, i) => tree(i * 130 + rand(-30, 30), 285 + rand(-6, 6), rand(60, 95))).join(''), [])
  return (
    <svg viewBox="0 0 1440 320" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-[30vh] min-h-[130px] [@media(max-height:700px)]:h-[20vh] [@media(max-height:500px)]:h-[16vh] [@media(max-height:500px)]:min-h-[60px] w-full">
      <defs>
        <linearGradient id="snowFar" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#a9c4d6" />
          <stop offset="1" stopColor="#6d8ea6" />
        </linearGradient>
        <linearGradient id="snowNear" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#f4f8fb" />
          <stop offset="1" stopColor="#c7d7e3" />
        </linearGradient>
      </defs>
      <path d={far} fill="#123a33" opacity=".85" />
      <path d="M0 240 C 240 190 420 250 720 215 S 1200 190 1440 235 V320 H0 Z" fill="url(#snowFar)" opacity=".55" />
      <path d={near} fill="#0b2a24" />
      <path d="M0 290 C 300 250 560 300 860 272 S 1260 255 1440 285 V320 H0 Z" fill="url(#snowNear)" />
    </svg>
  )
}
