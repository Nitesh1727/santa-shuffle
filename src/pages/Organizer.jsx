import { useEffect, useRef, useState } from 'react'
import { drawNames, encodeAssignment, linkFor } from '../lib/santa.js'
import Snow from '../components/Snow.jsx'
import Lights from '../components/Lights.jsx'

const STORAGE_KEY = 'santa-shuffle:v1'

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {}
  } catch {
    return {}
  }
}

export default function Organizer() {
  const saved = load()
  const [event, setEvent] = useState(saved.event ?? '')
  const [names, setNames] = useState(saved.names ?? [])
  const [links, setLinks] = useState(saved.links ?? null)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ event, names, links }))
    } catch {
      /* storage unavailable — the page still works, it just won't remember */
    }
  }, [event, names, links])

  function addNames(text) {
    // Accept one name, or a pasted list separated by commas / new lines.
    const incoming = text.split(/[\n,]/).map((n) => n.trim()).filter(Boolean)
    if (!incoming.length) return
    const seen = new Set(names.map((n) => n.toLowerCase()))
    const fresh = []
    for (const n of incoming) {
      if (seen.has(n.toLowerCase())) {
        setError(`${n} is already on the list.`)
        continue
      }
      seen.add(n.toLowerCase())
      fresh.push(n)
    }
    if (fresh.length) {
      setNames([...names, ...fresh])
      setError('')
    }
    setDraft('')
  }

  function shuffle() {
    const meta = { e: event.trim() }
    const pairs = drawNames(names)
    setLinks(
      pairs.map(({ giver, receiver }) => ({
        giver,
        token: encodeAssignment({ ...meta, g: giver, r: receiver }),
      })),
    )
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function reset() {
    if (!confirm('Start over? The current links will stop being shown here (people who already have them can still open them).')) return
    setLinks(null)
  }

  if (links) {
    return <Links links={links} event={event} onReset={reset} />
  }

  const canShuffle = names.length >= 3

  return (
    <Shell>
      <header className="rise text-center">
        <div className="text-5xl">🎅🎄🦌</div>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-6xl">
          Santa <span className="text-gold">Shuffle</span>
        </h1>
        <p className="mx-auto mt-3 max-w-md text-lg text-white/70">
          Add your team, shuffle, and send everyone a private link. Only they will see who they're gifting.
        </p>
      </header>

      <Card className="rise mt-10" style={{ animationDelay: '.08s' }}>
        <SectionTitle step="1" title="Name your event" />
        <div className="mt-5">
          <Field label="Event name">
            <input value={event} onChange={(e) => setEvent(e.target.value)} placeholder="Office Secret Santa 2026" className={inputCls} />
          </Field>
        </div>
      </Card>

      <Card className="rise mt-5" style={{ animationDelay: '.16s' }}>
        <div className="flex items-baseline justify-between">
          <SectionTitle step="2" title="Who's playing?" />
          <span className="text-sm text-muted">{names.length} {names.length === 1 ? 'person' : 'people'}</span>
        </div>

        <form
          className="mt-5 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            addNames(draft)
            inputRef.current?.focus()
          }}
        >
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onPaste={(e) => {
              const text = e.clipboardData.getData('text')
              if (/[\n,]/.test(text)) {
                e.preventDefault()
                addNames(text)
              }
            }}
            placeholder="Add a name"
            className={`${inputCls} flex-1`}
          />
          <button type="submit" disabled={!draft.trim()} className="rounded-xl bg-pine px-5 font-medium text-white transition hover:bg-[#086a40] disabled:opacity-30">
            Add
          </button>
        </form>
        <p className="mt-2 text-xs text-muted">Tip: paste a list separated by commas or new lines to add everyone at once.</p>
        {error && <p className="mt-2 text-sm text-santa">{error}</p>}

        {names.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {names.map((n) => (
              <li key={n} className="group flex items-center gap-2 rounded-full bg-canvas py-1.5 pl-1.5 pr-3 text-[15px]">
                <Avatar name={n} small />
                {n}
                <button
                  onClick={() => setNames(names.filter((x) => x !== n))}
                  aria-label={`Remove ${n}`}
                  className="ml-0.5 grid h-5 w-5 place-items-center rounded-full text-muted transition hover:bg-black/10 hover:text-ink"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="rise mt-8 text-center" style={{ animationDelay: '.24s' }}>
        <button
          onClick={shuffle}
          disabled={!canShuffle}
          className="rounded-full bg-santa px-8 py-4 text-lg font-semibold text-white shadow-[0_10px_40px_-8px_rgba(255,59,74,.8)] ring-1 ring-white/20 transition hover:scale-[1.02] active:scale-[.98] disabled:scale-100 disabled:opacity-30 disabled:shadow-none"
        >
          Shuffle & create links
        </button>
        {!canShuffle && <p className="mt-3 text-sm text-white/60">Add at least 3 people to shuffle.</p>}
      </div>
    </Shell>
  )
}

function Links({ links, event, onReset }) {
  const [copied, setCopied] = useState(null)
  const canShare = typeof navigator !== 'undefined' && !!navigator.share

  async function copy(l) {
    try {
      await navigator.clipboard.writeText(linkFor(l.token))
      setCopied(l.giver)
      setTimeout(() => setCopied((c) => (c === l.giver ? null : c)), 1600)
    } catch {
      prompt('Copy this link:', linkFor(l.token))
    }
  }

  function share(l) {
    const text = `Hi ${l.giver}! 🎅 Your Secret Santa match${event ? ` for ${event}` : ''} is ready. Open your private link:`
    if (canShare) {
      navigator.share({ title: 'Secret Santa', text, url: linkFor(l.token) }).catch(() => {})
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${linkFor(l.token)}`)}`, '_blank')
    }
  }

  return (
    <Shell>
      <header className="rise text-center">
        <div className="text-5xl">🛷</div>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white">Names are drawn.</h1>
        <p className="mx-auto mt-3 max-w-md text-lg text-white/70">
          Send each person their own link. Even you don't know who got whom — so don't peek!
        </p>
      </header>

      <Card className="rise mt-10 p-2 sm:p-2" style={{ animationDelay: '.1s' }}>
        <ul className="divide-y divide-black/5">
          {links.map((l) => (
            <li key={l.giver} className="flex items-center gap-2 px-3 py-3 sm:gap-3 sm:px-4 sm:py-3.5">
              <Avatar name={l.giver} />
              <span className="min-w-0 flex-1 truncate text-[17px] font-medium">{l.giver}</span>
              <button
                onClick={() => share(l)}
                aria-label={`Share ${l.giver}'s link`}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-pine transition hover:bg-pine/10 active:bg-pine/15 sm:h-auto sm:w-auto sm:px-3 sm:py-1.5"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 sm:hidden" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
                </svg>
                <span className="hidden text-sm font-medium sm:inline">{canShare ? 'Share' : 'WhatsApp'}</span>
              </button>
              <button
                onClick={() => copy(l)}
                className={`w-24 shrink-0 rounded-full py-2 text-sm font-medium transition sm:w-28 sm:py-1.5 ${
                  copied === l.giver ? 'bg-pine text-white' : 'bg-canvas text-ink hover:bg-black/10'
                }`}
              >
                {copied === l.giver ? 'Copied ✓' : 'Copy link'}
              </button>
            </li>
          ))}
        </ul>
      </Card>

      <p className="rise mt-6 text-center text-sm text-white/60" style={{ animationDelay: '.2s' }}>
        Links are saved in this browser, so you can come back and copy them later.
      </p>
      <div className="mt-4 text-center">
        <button onClick={onReset} className="text-sm font-medium text-gold hover:underline">
          Edit people & shuffle again
        </button>
      </div>
    </Shell>
  )
}

/* ---------- small building blocks ---------- */

const inputCls =
  'w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-[17px] outline-none transition placeholder:text-black/30 focus:border-santa/50 focus:ring-4 focus:ring-santa/10'

function Shell({ children }) {
  return (
    <main
      className="night relative min-h-[100svh] overflow-hidden px-4 pb-24 pt-20 sm:pt-24"
      style={{ paddingTop: 'max(5rem, calc(env(safe-area-inset-top) + 4rem))', paddingBottom: 'max(6rem, env(safe-area-inset-bottom))' }}
    >
      <Snow />
      <Lights />
      <div className="relative mx-auto max-w-xl">{children}</div>
      <footer className="relative mt-16 text-center text-xs text-white/40">Ho ho ho · made with ❤️ for the team</footer>
    </main>
  )
}

function Card({ children, className = '', style }) {
  return (
    <section style={style} className={`rounded-3xl bg-white p-6 shadow-[0_20px_60px_-20px_rgba(0,0,0,.6)] ring-1 ring-white/40 backdrop-blur-xl sm:p-8 ${className}`}>
      {children}
    </section>
  )
}

function SectionTitle({ step, title }) {
  return (
    <h2 className="flex items-center gap-3 text-xl font-semibold tracking-tight">
      <span className="grid h-7 w-7 place-items-center rounded-full bg-santa text-sm text-white">{step}</span>
      {title}
    </h2>
  )
}

function Field({ label, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-medium text-muted">{label}</span>
      {children}
    </label>
  )
}

const AVATAR_COLORS = ['#d70015', '#0b7a4b', '#bf5af2', '#0071e3', '#ff9f0a', '#30b0c7']

export function Avatar({ name, small }) {
  const color = AVATAR_COLORS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_COLORS.length]
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full font-semibold text-white ${small ? 'h-6 w-6 text-xs' : 'h-10 w-10 text-base'}`}
      style={{ background: color }}
    >
      {name.trim()[0]?.toUpperCase()}
    </span>
  )
}
