export default function GiftBox({ opening }) {
  return (
    <svg viewBox="0 0 200 200" className="h-52 w-52 drop-shadow-[0_30px_40px_rgba(0,0,0,0.35)]">
      <defs>
        <linearGradient id="box" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ff3b4a" />
          <stop offset="1" stopColor="#b8000f" />
        </linearGradient>
        <linearGradient id="lid" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ff5763" />
          <stop offset="1" stopColor="#d70015" />
        </linearGradient>
        <linearGradient id="ribbon" x1="0" x2="1">
          <stop offset="0" stopColor="#f7d774" />
          <stop offset="1" stopColor="#d9a520" />
        </linearGradient>
      </defs>
      <g className={opening ? 'box-out' : ''} style={{ transformOrigin: '100px 150px' }}>
        <rect x="35" y="88" width="130" height="92" rx="10" fill="url(#box)" />
        <rect x="90" y="88" width="20" height="92" fill="url(#ribbon)" />
      </g>
      <g className={opening ? 'lid-off' : ''} style={{ transformOrigin: '100px 80px' }}>
        <rect x="26" y="66" width="148" height="28" rx="8" fill="url(#lid)" />
        <rect x="90" y="66" width="20" height="28" fill="url(#ribbon)" />
        <path d="M100 66 C 70 30, 48 46, 62 62 C 70 70, 90 68, 100 66 Z" fill="url(#ribbon)" />
        <path d="M100 66 C 130 30, 152 46, 138 62 C 130 70, 110 68, 100 66 Z" fill="url(#ribbon)" />
        <circle cx="100" cy="64" r="8" fill="#e6b93a" />
      </g>
    </svg>
  )
}
