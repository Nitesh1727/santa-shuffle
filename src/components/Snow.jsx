import { useMemo } from 'react'

export default function Snow({ count = 40 }) {
  const flakes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 2 + Math.random() * 4,
        duration: 9 + Math.random() * 12,
        delay: -Math.random() * 20,
        drift: `${(Math.random() - 0.5) * 80}px`,
        opacity: 0.35 + Math.random() * 0.5,
      })),
    [count],
  )
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      {flakes.map((f) => (
        <span
          key={f.id}
          className="flake absolute top-0 rounded-full bg-white"
          style={{
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            opacity: f.opacity,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            '--drift': f.drift,
          }}
        />
      ))}
    </div>
  )
}
