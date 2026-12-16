/* A pair of golden jingle bells tied with a red bow, swinging on a ribbon. */
function Bell({ id, x, tilt }) {
  return (
    <g transform={`rotate(${tilt} ${x} 30)`}>
      <circle cx={x} cy="58" r="4.5" fill="#8a5e12" />
      <path
        d={`M${x} 26 C ${x - 12} 26 ${x - 14} 38 ${x - 14} 46 C ${x - 14} 52 ${x - 18} 55 ${x - 20} 57 L ${x + 20} 57 C ${x + 18} 55 ${x + 14} 52 ${x + 14} 46 C ${x + 14} 38 ${x + 12} 26 ${x} 26 Z`}
        fill={`url(#${id})`}
      />
      <path d={`M${x - 20} 57 L ${x + 20} 57`} stroke="#b98a22" strokeWidth="3" strokeLinecap="round" />
      <path d={`M${x - 7} 33 C ${x - 10} 38 ${x - 10} 44 ${x - 10} 48`} stroke="#fff6d8" strokeWidth="2.5" strokeLinecap="round" opacity=".7" fill="none" />
    </g>
  )
}

export default function Bells({ side = 'left' }) {
  const pos = side === 'left' ? 'left-3 sm:left-14' : 'right-3 sm:right-14'
  const id = `bell-${side}`
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute top-0 z-10 ${pos} swing`}
      style={{ animationDelay: side === 'left' ? '0s' : '-2.5s', paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="mx-auto h-8 w-px bg-gradient-to-b from-transparent via-gold/60 to-gold sm:h-20" />
      <div className="jingle" style={{ animationDelay: side === 'left' ? '0s' : '-2s' }}>
        <svg viewBox="0 0 90 70" className="-mt-1 h-12 w-14 drop-shadow-[0_8px_14px_rgba(0,0,0,.45)] sm:h-16 sm:w-20">
          <defs>
            <linearGradient id={id} x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor="#fff1b8" />
              <stop offset=".45" stopColor="#e6b93a" />
              <stop offset="1" stopColor="#9a6c12" />
            </linearGradient>
          </defs>
          <Bell id={id} x={30} tilt={14} />
          <Bell id={id} x={60} tilt={-14} />
          {/* bow */}
          <path d="M45 18 C 33 6 24 12 30 20 C 34 25 42 22 45 18 Z" fill="#d70015" />
          <path d="M45 18 C 57 6 66 12 60 20 C 56 25 48 22 45 18 Z" fill="#b8000f" />
          <path d="M43 20 L 36 34 M47 20 L 54 34" stroke="#d70015" strokeWidth="4" strokeLinecap="round" />
          <circle cx="45" cy="18" r="4.5" fill="#ff3b4a" />
        </svg>
      </div>
    </div>
  )
}
