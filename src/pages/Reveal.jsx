import { useEffect, useState } from 'react'
import { nextQuote } from '../lib/quotes.js'
import { decodeAssignment } from '../lib/santa.js'
import Scene from '../components/Scene.jsx'
import Snow from '../components/Snow.jsx'
import Bells from '../components/Bells.jsx'
import GiftBox from '../components/GiftBox.jsx'
import Confetti from '../components/Confetti.jsx'

/* Font size that keeps the longest word on one line inside the card:
   shrinks with screen width and with how long the name is. */
function fitSize(text, maxRem, minRem) {
  const longest = Math.max(...text.split(/\s+/).map((w) => w.length), 1)
  // Fraunces italic is about 0.5em per character; card inner width ≈ 100vw - 5rem, capped at the card's max width.
  return `clamp(${minRem}rem, calc(min(100vw - 5rem, 23rem) / ${(longest * 0.6).toFixed(2)}), ${maxRem}rem)`
}

function useThemeColor(color) {
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]')
    const prev = meta?.content
    const prevBg = document.documentElement.style.background
    if (meta) meta.content = color
    document.documentElement.style.background = color // iOS overscroll shows this, not white
    return () => {
      if (meta && prev) meta.content = prev
      document.documentElement.style.background = prevBg
    }
  }, [color])
}

export default function Reveal({ token }) {
  const data = decodeAssignment(token)
  const [stage, setStage] = useState('closed') // closed → opening → open

  if (!data?.g || !data?.r) {
    return (
      <Night>
        <div className="rise text-center text-white">
          <div className="text-6xl">🦌</div>
          <h1 className="mt-5 font-serif text-4xl italic">Oh, deer.</h1>
          <p className="mt-3 text-white/70">This link looks broken. Ask your organizer to send it again.</p>
        </div>
      </Night>
    )
  }

  function open() {
    if (stage !== 'closed') return
    setStage('opening')
    navigator.vibrate?.(40)
    setTimeout(() => setStage('open'), 700)
  }

  return (
    <Night>
      <div className="w-full min-w-0 max-w-md text-center text-white">
        {data.e && (
          <p className="rise text-[10px] font-semibold uppercase tracking-[.22em] text-gold/90 sm:text-[11px] sm:tracking-[.35em]">
            ✦ &nbsp;{data.e}&nbsp; ✦
          </p>
        )}

        {stage !== 'open' ? (
          <>
            <h1 className="rise mt-5 break-words font-serif leading-[1.05]" style={{ animationDelay: '.08s', fontSize: fitSize(`Hello, ${data.g}`, 3.25, 2) }}>
              Hello, <span className="gold-text italic">{data.g}</span>
            </h1>
            <p className="rise mx-auto mt-4 max-w-xs text-[17px] leading-relaxed text-white/70" style={{ animationDelay: '.16s' }}>
              Santa left something under the tree with your name on it.
            </p>

            <button
              onClick={open}
              aria-label="Open your gift"
              className="rise group relative mx-auto mt-8 block cursor-pointer outline-none [@media(max-height:700px)]:mt-4 [@media(max-height:500px)]:mt-1"
              style={{ animationDelay: '.24s' }}
            >
              <span className="absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,214,120,.35),transparent_65%)] blur-xl" />
              <span className={`relative block transition-transform duration-300 group-hover:scale-105 group-active:scale-95 ${stage === 'closed' ? 'float' : ''}`}>
                <span className={`block ${stage === 'closed' ? 'wiggle' : ''}`}>
                  <GiftBox opening={stage === 'opening'} />
                </span>
              </span>
              <span className="mx-auto -mt-3 block h-3 w-36 rounded-[50%] bg-black/40 blur-md" />
            </button>

            <div className="rise mt-8 [@media(max-height:700px)]:mt-2" style={{ animationDelay: '.32s' }}>
              <span className="relative inline-flex">
                <span className="ping-soft absolute inset-0 rounded-full ring-1 ring-gold/60" />
                <span className="relative rounded-full bg-white/10 px-5 py-2.5 text-sm font-medium tracking-wide text-white ring-1 ring-white/20 backdrop-blur-md">
                  Tap the gift to unwrap
                </span>
              </span>
            </div>
          </>
        ) : (
          <div className="relative mt-6">
            <Confetti />
            <div className="rise relative overflow-hidden rounded-[2rem] bg-white/[.07] px-5 pb-6 pt-8 sm:rounded-[2.25rem] sm:px-7 sm:pb-8 sm:pt-10 shadow-[0_40px_100px_-30px_rgba(0,0,0,.8)] ring-1 ring-white/15 backdrop-blur-2xl">
              <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent" />

              <p className="break-words text-[10px] font-semibold uppercase tracking-[.25em] text-white/60 sm:text-[11px] sm:tracking-[.35em]">{data.g}, you're gifting</p>
              <p className="gold-text mt-5 break-words pb-2 font-serif italic leading-[1.05]" style={{ fontSize: fitSize(data.r, 4.5, 1.75) }}>
                {data.r}
              </p>

              <div className="mx-auto mt-6 flex max-w-[14rem] items-center gap-3 text-gold/80">
                <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/50" />
                <span className="text-lg">🎄</span>
                <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/50" />
              </div>
              <p className="mt-4 text-[15px] text-white/70">Find something that makes them smile.</p>

              <Quote />
            </div>

            <p className="rise mt-7 text-sm tracking-wide text-white/60" style={{ animationDelay: '.5s' }}>
              Shh… it's a secret 🤫
            </p>
          </div>
        )}
      </div>
    </Night>
  )
}

function Night({ children }) {
  const small = typeof window !== 'undefined' && window.innerWidth < 640
  useThemeColor('#050b1a')
  return (
    <main
      className="sky relative grid min-h-[100svh] place-items-center overflow-hidden px-4 pb-[max(22vh,8rem)] [@media(max-height:700px)]:pb-[18vh] pt-32 sm:px-5 sm:pt-28 [@media(max-height:500px)]:pb-8 [@media(max-height:500px)]:pt-6"
      style={{ paddingLeft: 'max(1rem, env(safe-area-inset-left))', paddingRight: 'max(1rem, env(safe-area-inset-right))' }}
    >
      <Scene />
      <Snow count={small ? 30 : 55} />
      <Bells side="left" />
      <Bells side="right" />
      <div className="relative flex w-full min-w-0 justify-center">{children}</div>
    </main>
  )
}

function Quote() {
  const [quote, setQuote] = useState('')
  const [loading, setLoading] = useState(true)

  async function refresh() {
    setLoading(true)
    setQuote(await nextQuote())
    setLoading(false)
  }

  useEffect(() => {
    refresh()
  }, [])

  return (
    <figure className="rise mt-8 rounded-2xl bg-black/20 px-5 py-4 text-left ring-1 ring-white/10" style={{ animationDelay: '.35s' }}>
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-[.25em] text-gold/90">Holiday giggle</span>
        <button
          onClick={refresh}
          disabled={loading}
          aria-label="Show another joke"
          className="-mr-2 grid h-8 w-8 place-items-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
        >
          <svg viewBox="0 0 24 24" className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12a9 9 0 1 1-2.64-6.36" />
            <path d="M21 3v6h-6" />
          </svg>
        </button>
      </div>
      <blockquote className={`mt-1.5 min-h-[3rem] font-serif text-[17px] italic leading-relaxed text-white/90 transition-opacity ${loading ? 'opacity-40' : ''}`}>
        {quote || 'Warming up the sleigh…'}
      </blockquote>
    </figure>
  )
}
