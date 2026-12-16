import { useEffect, useRef, useState } from 'react'
import { READ_MINUTES, STORY } from '../lib/story.js'
import { startJingle, stopJingle } from '../lib/jingle.js'
import Snow from './Snow.jsx'
import Bells from './Bells.jsx'

/* Floating button that opens the storybook. */
export function StoryButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      data-solid
      className="rise pointer-events-auto fixed left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-white/10 py-2 pl-2.5 pr-4 text-[13px] font-medium text-white shadow-[0_8px_30px_-8px_rgba(0,0,0,.6)] ring-1 ring-gold/40 backdrop-blur-md transition hover:bg-white/15 hover:ring-gold/70 active:scale-95 sm:text-sm"
      style={{ top: 'max(14px, env(safe-area-inset-top))', animationDelay: '.6s' }}
    >
      <span className="grid h-6 w-6 place-items-center rounded-full bg-gold/90 text-[13px]">📖</span>
      The Story of Christmas
    </button>
  )
}

/* Full-screen storybook: a cover, then one chapter per page. */
export default function StoryReader({ onClose }) {
  const [page, setPage] = useState(-1) // -1 = cover
  const [music, setMusic] = useState(true)
  const scroller = useRef(null)
  const swipe = useRef(null)
  const last = STORY.length - 1

  // music on while open (opening was a tap, so the browser allows sound)
  useEffect(() => {
    if (music) startJingle()
    else stopJingle()
  }, [music])
  useEffect(() => () => stopJingle(), [])

  // lock page scroll behind the book
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 })
  }, [page])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setPage((p) => Math.min(p + 1, last))
      if (e.key === 'ArrowLeft') setPage((p) => Math.max(p - 1, -1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [last, onClose])

  const go = (d) => setPage((p) => Math.min(Math.max(p + d, -1), last))

  function onPointerDown(e) {
    swipe.current = { x: e.clientX, y: e.clientY }
  }
  function onPointerUp(e) {
    if (!swipe.current) return
    const dx = e.clientX - swipe.current.x
    const dy = e.clientY - swipe.current.y
    swipe.current = null
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1)
  }

  const chapter = page >= 0 ? STORY[page] : null

  return (
    <div
      data-solid
      role="dialog"
      aria-modal="true"
      aria-label="The Story of Christmas"
      className="velvet pointer-events-auto fixed inset-0 z-50 flex flex-col text-white"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
    >
      <Snow count={40} />
      <Bells side="left" />
      <Bells side="right" />

      {/* top bar */}
      <div className="relative z-10 mx-auto w-full max-w-2xl px-4 sm:px-6" style={{ paddingTop: 'max(14px, env(safe-area-inset-top))' }}>
        <div className="flex items-center justify-between gap-3 pl-16 pr-16 sm:pl-24 sm:pr-24">
          <button
            onClick={() => setMusic((m) => !m)}
            aria-label={music ? 'Mute music' : 'Play music'}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-base ring-1 ring-white/15 transition hover:bg-white/20"
          >
            {music ? '🔔' : '🔕'}
          </button>
          <div className="flex flex-1 gap-1" aria-hidden>
            {STORY.map((_, i) => (
              <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-white/15">
                <span className={`block h-full rounded-full bg-gold transition-all duration-500 ${i <= page ? 'w-full' : 'w-0'}`} />
              </span>
            ))}
          </div>
          <button
            onClick={onClose}
            aria-label="Close the story"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-lg leading-none ring-1 ring-white/15 transition hover:bg-white/20"
          >
            ×
          </button>
        </div>
      </div>

      {/* page */}
      <div
        ref={scroller}
        className="relative z-10 flex-1 overflow-y-auto overscroll-contain"
        style={{ maskImage: "linear-gradient(to bottom, transparent 0, black 56px)", WebkitMaskImage: "linear-gradient(to bottom, transparent 0, black 56px)" }}
      >
        <div className="mx-auto max-w-[36rem] px-5 pb-10 pt-14 sm:px-6 sm:pt-16">
          {chapter ? <Chapter key={page} chapter={chapter} /> : <Cover onStart={() => setPage(0)} />}
        </div>
      </div>

      {/* bottom nav */}
      {page >= 0 && (
        <div className="relative z-10 border-t border-white/10 bg-black/20 backdrop-blur-md" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
          <div className="mx-auto flex max-w-[36rem] items-center justify-between gap-3 px-5 py-3 sm:px-6">
            <button onClick={() => go(-1)} className="rounded-full px-4 py-2.5 text-sm font-medium text-white/70 transition hover:bg-white/10 hover:text-white">
              ← {page === 0 ? 'Cover' : 'Back'}
            </button>
            <span className="text-xs tabular-nums text-white/50">
              {page + 1} / {STORY.length}
            </span>
            {page < last ? (
              <button onClick={() => go(1)} className="rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-[#3a0a10] shadow-[0_6px_20px_-6px_rgba(230,185,58,.7)] transition hover:brightness-110 active:scale-95">
                Next →
              </button>
            ) : (
              <button onClick={onClose} className="rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-[#3a0a10] transition hover:brightness-110 active:scale-95">
                Back to my match 🎁
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function Cover({ onStart }) {
  return (
    <div className="rise flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="float text-7xl drop-shadow-[0_10px_30px_rgba(230,185,58,.35)]">📖</div>
      <p className="mt-8 text-[11px] font-semibold uppercase tracking-[.35em] text-gold/90">A short read · about {READ_MINUTES} minutes</p>
      <h1 className="mt-4 font-serif text-5xl leading-[1.05] sm:text-6xl">
        The Story of <span className="gold-text italic">Christmas</span>
      </h1>
      <p className="mx-auto mt-5 max-w-sm text-[17px] leading-relaxed text-white/75">
        The science, the myths, the history and the fun facts behind the most wonderful time of the year.
      </p>
      <ul className="mx-auto mt-8 grid max-w-sm grid-cols-3 gap-2 text-xs text-white/70">
        {['🌍 Science', '🔥 Mythology', '⭐ History', '🎅 Santa', '🌏 The world', '🔍 Myth vs fact'].map((t) => (
          <li key={t} className="rounded-full bg-white/[.07] px-2 py-1.5 ring-1 ring-white/10">
            {t}
          </li>
        ))}
      </ul>
      <button onClick={onStart} className="mt-10 rounded-full bg-gold px-8 py-3.5 text-base font-semibold text-[#3a0a10] shadow-[0_10px_40px_-8px_rgba(230,185,58,.8)] transition hover:brightness-110 active:scale-95">
        Start reading
      </button>
      <p className="mt-4 text-xs text-white/45">Swipe or use ← → to turn pages</p>
    </div>
  )
}

function Chapter({ chapter }) {
  const [first, ...rest] = chapter.paras
  return (
    <article className="rise">
      <div className="text-5xl">{chapter.icon}</div>
      <p className="mt-5 text-[11px] font-semibold uppercase tracking-[.35em] text-gold/90">{chapter.kicker}</p>
      <h2 className="mt-2 font-serif text-4xl leading-tight sm:text-5xl">{chapter.title}</h2>
      <div className="mt-3 h-px w-16 bg-gradient-to-r from-gold to-transparent" />

      <div className="mt-6 space-y-5 text-[17px] leading-[1.75] text-white/85 sm:text-[18px]">
        <p>
          <span className="float-left mr-2 mt-1 font-serif text-[3.4rem] italic leading-[.85] text-gold">{first[0]}</span>
          {first.slice(1)}
        </p>
        {rest.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      {chapter.facts.map((f, i) => (
        <aside key={i} className="mt-6 rounded-2xl bg-black/25 p-5 ring-1 ring-gold/30">
          <p className="text-[11px] font-semibold uppercase tracking-[.25em] text-gold">✦ Did you know?</p>
          <p className="mt-2 font-serif text-[17px] italic leading-relaxed text-white/90">{f}</p>
        </aside>
      ))}

      {chapter.closing && (
        <p className="mt-8 rounded-2xl bg-gradient-to-br from-gold/20 to-transparent p-5 text-center font-serif text-lg italic leading-relaxed text-white ring-1 ring-gold/30">
          {chapter.closing}
        </p>
      )}
    </article>
  )
}
