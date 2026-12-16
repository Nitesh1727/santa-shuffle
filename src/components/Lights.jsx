const COLORS = ['#ff3b4a', '#f7d774', '#34c759', '#5ac8fa', '#ff9f0a']

// A gently sagging string of twinkling bulbs across the top of the page.
export default function Lights({ count = 18 }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-16 overflow-hidden">
      <svg viewBox="0 0 1000 60" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-10 w-full">
        <path d="M0 6 Q 125 40 250 10 T 500 10 T 750 10 T 1000 6" fill="none" stroke="rgba(255,255,255,.25)" strokeWidth="1.5" />
      </svg>
      <div className="absolute inset-x-0 top-0 flex justify-between px-2">
        {Array.from({ length: count }, (_, i) => {
          const t = i / (count - 1)
          const y = 8 + Math.abs(Math.sin(t * Math.PI * 4)) * 18
          const color = COLORS[i % COLORS.length]
          return (
            <span
              key={i}
              className="bulb block h-3.5 w-2.5 rounded-b-full rounded-t-sm"
              style={{ marginTop: y, background: color, color, animationDelay: `${(i % 5) * 0.35}s` }}
            />
          )
        })}
      </div>
    </div>
  )
}
