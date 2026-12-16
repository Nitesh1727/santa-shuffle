import { useMemo } from 'react'

const COLORS = ['#d70015', '#0b7a4b', '#f7d774', '#ffffff', '#ff8a95']

export default function Confetti({ count = 70 }) {
  const bits = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = Math.random() * Math.PI * 2
        const dist = 140 + Math.random() * 260
        return {
          id: i,
          color: COLORS[i % COLORS.length],
          x: `${Math.cos(angle) * dist}px`,
          y: `${Math.sin(angle) * dist - 80}px`,
          r: `${Math.random() * 720 - 360}deg`,
          w: 6 + Math.random() * 6,
          delay: Math.random() * 0.15,
        }
      }),
    [count],
  )
  return (
    <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2">
      {bits.map((b) => (
        <span
          key={b.id}
          className="confetti absolute rounded-[2px]"
          style={{
            width: b.w,
            height: b.w * 0.45,
            background: b.color,
            animationDelay: `${b.delay}s`,
            '--x': b.x,
            '--y': b.y,
            '--r': b.r,
          }}
        />
      ))}
    </div>
  )
}
