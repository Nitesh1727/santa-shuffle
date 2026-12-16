import { useLayoutEffect, useRef, useState } from 'react'
import { sparkle } from '../lib/sparkle.js'

const SANTA_LINES = ['Ho ho ho!', 'Merry Christmas!', 'Been good this year?', 'Jingle all the way!', 'Cookies? 🍪']
const DEER_LINES = ['Wheee!', 'Dasher, away!', 'Jingle jingle!', 'Catch me!', 'Zoom! 🛷']
const pick = (a) => a[Math.floor(Math.random() * a.length)]

/* Playful characters standing on the snowy hills. Tap Santa to make him jump,
   tap the reindeer to make it leap across the screen. Sized for any screen. */
export default function Playground() {
  const [played, setPlayed] = useState({ santa: false, deer: false })
  const [flying, setFlying] = useState(false)
  const mark = (k) => setPlayed((p) => (p[k] ? p : { ...p, [k]: true }))

  // Sit behind the card normally, but come to the front while the reindeer is in the air.
  return (
    <div className={`pointer-events-none fixed inset-x-0 bottom-0 ${flying ? 'z-30' : 'z-[5]'}`} style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <Reindeer hint={!played.deer} onPlay={() => mark('deer')} onFlying={setFlying} />
      <Santa hint={!played.santa} onPlay={() => mark('santa')} />
    </div>
  )
}

const SIZE = 'clamp(3.25rem, 7vw, 6.5rem)'
const BOTTOM = 'clamp(10px, 3.2vh, 34px)'

function Santa({ hint, onPlay }) {
  const ref = useRef(null)
  const timer = useRef(null)
  const [line, setLine] = useState(null)

  function play() {
    onPlay()
    const el = ref.current
    el.getAnimations().forEach((a) => a.cancel())
    el.animate(
      [
        { transform: 'translateY(0) scale(1,1)' },
        { transform: 'translateY(4px) scale(1.12,.85)', offset: 0.15 },
        { transform: 'translateY(-110%) scale(.92,1.1) rotate(-8deg)', offset: 0.5 },
        { transform: 'translateY(0) scale(1.1,.88)', offset: 0.82 },
        { transform: 'translateY(0) scale(1,1)' },
      ],
      { duration: 850, easing: 'cubic-bezier(.3,.7,.4,1)' },
    )
    const r = el.getBoundingClientRect()
    setTimeout(() => sparkle(r.left + r.width / 2, r.top, { count: 26, spread: 120, up: 90 }), 300)
    navigator.vibrate?.(15)
    setLine(pick(SANTA_LINES))
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setLine(null), 1800)
  }

  return (
    <div className="absolute" style={{ right: 'max(4vw, 12px)', bottom: BOTTOM }}>
      <Bubble text={line} hint={hint && !line} side="right" />
      <button
        ref={ref}
        onClick={play}
        aria-label="Make Santa jump"
        className="pointer-events-auto block origin-bottom cursor-pointer select-none leading-none drop-shadow-[0_10px_14px_rgba(0,0,0,.45)] transition-[filter] hover:brightness-110"
        style={{ fontSize: SIZE }}
      >
        🎅
      </button>
    </div>
  )
}

function Reindeer({ hint, onPlay, onFlying }) {
  const ref = useRef(null)
  const wrap = useRef(null)
  const [side, setSide] = useState('left')
  const [line, setLine] = useState(null)
  const from = useRef(null)
  const busy = useRef(false)

  function play() {
    if (busy.current) return
    onPlay()
    busy.current = true
    onFlying(true)
    from.current = wrap.current.getBoundingClientRect()
    setSide((s) => (s === 'left' ? 'right' : 'left'))
    setLine(pick(DEER_LINES))
    navigator.vibrate?.(15)
  }

  // FLIP: after the reindeer moves to its new spot, animate it there in an arc.
  useLayoutEffect(() => {
    if (!from.current) return
    const el = wrap.current
    const to = el.getBoundingClientRect()
    const dx = from.current.left - to.left
    from.current = null
    const height = Math.min(window.innerHeight * 0.32, 260)
    const facing = side === 'right' ? -1 : 1 // the emoji faces left; flip it when heading right
    const anim = el.animate(
      [
        { transform: `translate(${dx}px, 0) scaleX(${facing})` },
        { transform: `translate(${dx * 0.75}px, ${-height * 0.75}px) scaleX(${facing}) rotate(${-12 * facing}deg)`, offset: 0.25 },
        { transform: `translate(${dx * 0.5}px, ${-height}px) scaleX(${facing})`, offset: 0.5 },
        { transform: `translate(${dx * 0.25}px, ${-height * 0.75}px) scaleX(${facing}) rotate(${10 * facing}deg)`, offset: 0.75 },
        { transform: `translate(0, 0) scaleX(${facing})` },
      ],
      { duration: 1400, easing: 'cubic-bezier(.45,.05,.55,.95)' },
    )
    // a trail of stars behind it
    const trail = setInterval(() => {
      const r = ref.current?.getBoundingClientRect()
      if (r) sparkle(r.left + r.width / 2, r.top + r.height / 2, { count: 3, spread: 30, size: [8, 16] })
    }, 70)
    anim.onfinish = () => {
      clearInterval(trail)
      busy.current = false
      onFlying(false)
      const r = ref.current.getBoundingClientRect()
      sparkle(r.left + r.width / 2, r.bottom - 6, { count: 14, spread: 70, up: 30 })
      setTimeout(() => setLine(null), 900)
    }
    return () => clearInterval(trail)
  }, [side, onFlying])

  const pos = side === 'left' ? { left: 'max(4vw, 12px)' } : { right: `calc(max(4vw, 12px) + ${SIZE} + 2.5vw)` }

  return (
    <div ref={wrap} className="absolute" style={{ ...pos, bottom: BOTTOM, transform: `scaleX(${side === 'right' ? -1 : 1})` }}>
      <div style={{ transform: `scaleX(${side === 'right' ? -1 : 1})` }}>
        <Bubble text={line} hint={hint && !line} side="left" />
      </div>
      <button
        ref={ref}
        onClick={play}
        aria-label="Make the reindeer leap"
        className="pointer-events-auto block cursor-pointer select-none leading-none drop-shadow-[0_10px_14px_rgba(0,0,0,.45)] transition-[filter] hover:brightness-110"
        style={{ fontSize: SIZE }}
      >
        🦌
      </button>
    </div>
  )
}

function Bubble({ text, hint, side }) {
  if (!text && !hint) return null
  const align = side === 'right' ? 'right-0' : 'left-0'
  return (
    <div className={`absolute bottom-full mb-2 ${align} whitespace-nowrap`}>
      {text ? (
        <span key={text} className="rise block rounded-2xl bg-white px-3 py-1.5 font-serif text-[15px] italic text-ink shadow-lg sm:text-base">
          {text}
        </span>
      ) : (
        <span className="float block rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white ring-1 ring-white/25 backdrop-blur-md">
          👆 Tap me
        </span>
      )}
    </div>
  )
}
