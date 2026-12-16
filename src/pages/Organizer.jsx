import { useEffect, useRef, useState } from 'react'
import { drawNames, encodeAssignment, linkFor } from '../lib/santa.js'
import Snow from '../components/Snow.jsx'
import Lights from '../components/Lights.jsx'
import { sparkle } from '../lib/sparkle.js'

const STORAGE_KEY = 'santa-shuffle:v1'
const EMAIL_RE = /[^\s<>,;()"']+@[^\s<>,;()"']+\.[a-z]{2,}/i

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {}
    // older saves stored plain names
    if (!s.people && Array.isArray(s.names)) s.people = s.names.map((name) => ({ name, email: '' }))
    return s
  } catch {
    return {}
  }
}

function nameFromEmail(email) {
  const first = email.split('@')[0].split(/[._-]/)[0]
  return first.charAt(0).toUpperCase() + first.slice(1)
}

/* "Priya priya@x.com", "Priya <priya@x.com>", "priya@x.com" or just "Priya". */
function parseEntry(raw) {
  const email = raw.match(EMAIL_RE)?.[0] ?? ''
  const name = raw.replace(email, '').replace(/[<>()"',;:|\t]/g, ' ').replace(/\s+/g, ' ').trim()
  return { name: name || (email ? nameFromEmail(email) : ''), email }
}

/* A pasted list: one person per line, or a single line of comma-separated names. */
function parseList(text) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  if (lines.length === 1) {
    const line = lines[0]
    const emails = line.match(new RegExp(EMAIL_RE, 'gi')) ?? []
    if (emails.length <= 1 && (emails.length === 1 || !/[,;]/.test(line))) return [parseEntry(line)]
    return line.split(/[,;]/).map((t) => t.trim()).filter(Boolean).map(parseEntry)
  }
  return lines.map(parseEntry)
}

export default function Organizer() {
  const saved = load()
  const [event, setEvent] = useState(saved.event ?? '')
  const [people, setPeople] = useState(saved.people ?? [])
  const [links, setLinks] = useState(saved.links ?? null)
  const [mailer, setMailer] = useState(saved.mailer ?? 'gmail')
  const [nameDraft, setNameDraft] = useState('')
  const [emailDraft, setEmailDraft] = useState('')
  const [error, setError] = useState('')
  const nameRef = useRef(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ event, people, links, mailer }))
    } catch {
      /* storage unavailable — the page still works, it just won't remember */
    }
  }, [event, people, links, mailer])

  function addPeople(entries) {
    const seen = new Set(people.map((p) => p.name.toLowerCase()))
    const fresh = []
    let err = ''
    for (const e of entries) {
      if (!e.name) continue
      if (seen.has(e.name.toLowerCase())) {
        err = `${e.name} is already on the list.`
        continue
      }
      seen.add(e.name.toLowerCase())
      fresh.push(e)
    }
    if (fresh.length) setPeople([...people, ...fresh])
    setError(err)
  }

  function submit(e) {
    e.preventDefault()
    const typed = parseEntry(nameDraft)
    if (!typed.name) return
    const email = emailDraft.trim()
    if (email && !EMAIL_RE.test(email)) {
      setError('That email doesn’t look right.')
      return
    }
    addPeople([{ name: typed.name, email: email || typed.email }])
    setNameDraft('')
    setEmailDraft('')
    nameRef.current?.focus()
  }

  function onPaste(e) {
    const text = e.clipboardData.getData('text')
    if (/[\n,;]/.test(text) || EMAIL_RE.test(text)) {
      e.preventDefault()
      addPeople(parseList(text))
    }
  }

  function shuffle() {
    const meta = { e: event.trim() }
    const emailOf = Object.fromEntries(people.map((p) => [p.name, p.email]))
    const pairs = drawNames(people.map((p) => p.name))
    setLinks(
      pairs.map(({ giver, receiver }) => ({
        giver,
        email: emailOf[giver] ?? '',
        sent: false,
        token: encodeAssignment({ ...meta, g: giver, r: receiver }),
      })),
    )
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function reset() {
    if (!confirm('Start over? This creates brand-new pairs, so any links you already sent will no longer match. Only do this before sending.')) return
    setLinks(null)
  }

  function updateLink(giver, patch) {
    setLinks((ls) => ls.map((l) => (l.giver === giver ? { ...l, ...patch } : l)))
    if ('email' in patch) setPeople((ps) => ps.map((p) => (p.name === giver ? { ...p, email: patch.email } : p)))
  }

  if (links) {
    return <Links links={links} event={event} mailer={mailer} setMailer={setMailer} updateLink={updateLink} onReset={reset} />
  }

  const canShuffle = people.length >= 3

  return (
    <Shell>
      <header className="rise text-center">
        <div className="text-5xl">🎅🎄🦌</div>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-6xl">
          Santa <span className="text-gold">Shuffle</span>
        </h1>
        <p className="mx-auto mt-3 max-w-md text-lg text-white/70">
          Add your team, shuffle, and email everyone a private link. Only they will see who they're gifting.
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
          <span className="text-sm text-muted">
            {people.length} {people.length === 1 ? 'person' : 'people'}
          </span>
        </div>

        <form className="mt-5 grid gap-2 sm:grid-cols-[1fr_1.2fr_auto]" onSubmit={submit}>
          <input ref={nameRef} value={nameDraft} onChange={(e) => setNameDraft(e.target.value)} onPaste={onPaste} placeholder="Name" autoComplete="off" className={inputCls} />
          <div className="flex gap-2">
            <input
              type="email"
              inputMode="email"
              autoCapitalize="off"
              autoComplete="off"
              value={emailDraft}
              onChange={(e) => setEmailDraft(e.target.value)}
              onPaste={onPaste}
              placeholder="Email (optional)"
              className={`${inputCls} min-w-0 flex-1`}
            />
            <button type="submit" disabled={!nameDraft.trim()} className="shrink-0 rounded-xl bg-pine px-5 font-medium text-white transition hover:bg-[#086a40] disabled:opacity-30 sm:hidden">
              Add
            </button>
          </div>
          <button type="submit" disabled={!nameDraft.trim()} className="hidden rounded-xl bg-pine px-5 font-medium text-white transition hover:bg-[#086a40] disabled:opacity-30 sm:block">
            Add
          </button>
        </form>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          Tip: paste a whole list at once — one person per line, like <span className="font-medium text-ink/70">Priya priya@company.com</span>
        </p>
        {error && <p className="mt-2 text-sm text-santa">{error}</p>}

        {people.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {people.map((p) => (
              <li key={p.name} className="flex min-w-0 max-w-full items-center gap-2 rounded-full bg-canvas py-1.5 pl-1.5 pr-2 text-[15px]">
                <Avatar name={p.name} small />
                <span className="min-w-0 truncate">
                  {p.name}
                  {p.email && <span className="ml-1.5 text-xs text-muted">{p.email}</span>}
                </span>
                <button
                  onClick={() => setPeople(people.filter((x) => x.name !== p.name))}
                  aria-label={`Remove ${p.name}`}
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-muted transition hover:bg-black/10 hover:text-ink"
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

const MAILERS = [
  { id: 'gmail', label: 'Gmail' },
  { id: 'outlook', label: 'Outlook' },
  { id: 'mail', label: 'Mail app' },
]

function composeUrl(mailer, to, subject, body) {
  const q = (o) => Object.entries(o).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')
  if (mailer === 'gmail') return `https://mail.google.com/mail/?${q({ view: 'cm', fs: 1, to, su: subject, body })}`
  if (mailer === 'outlook') return `https://outlook.office.com/mail/deeplink/compose?${q({ to, subject, body })}`
  return `mailto:${encodeURIComponent(to)}?${q({ subject, body })}`
}

function message(l, event) {
  const subject = `🎅 Your Secret Santa match${event ? ` — ${event}` : ''}`
  const body = [
    `Hi ${l.giver}! 🎄`,
    '',
    `The names${event ? ` for ${event}` : ''} have been drawn, and Santa has a secret just for you.`,
    '',
    'Open your private link and scratch the golden ticket to find out who you’re gifting:',
    linkFor(l.token),
    '',
    'This link is only for you, so please don’t share it. 🤫',
    '',
    'Ho ho ho!',
  ].join('\n')
  return { subject, body }
}

function Links({ links, event, mailer, setMailer, updateLink, onReset }) {
  const [copied, setCopied] = useState(null)
  const canShare = typeof navigator !== 'undefined' && !!navigator.share
  const sentCount = links.filter((l) => l.sent).length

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
    const { body } = message(l, event)
    if (canShare) {
      navigator.share({ title: 'Secret Santa', text: body }).then(() => updateLink(l.giver, { sent: true })).catch(() => {})
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(body)}`, '_blank')
      updateLink(l.giver, { sent: true })
    }
  }

  function email(l) {
    const { subject, body } = message(l, event)
    const url = composeUrl(mailer, l.email, subject, body)
    if (mailer === 'mail') window.location.href = url
    else window.open(url, '_blank', 'noopener')
    updateLink(l.giver, { sent: true })
  }

  return (
    <Shell>
      <header className="rise text-center">
        <div className="text-5xl">🛷</div>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white">Names are drawn.</h1>
        <p className="mx-auto mt-3 max-w-md text-lg text-white/70">
          Tap <span className="font-semibold text-white">Send</span> next to each person — your email opens with their private link ready. Just hit send.
        </p>
      </header>

      <Card className="rise mt-8 p-2 sm:p-2" style={{ animationDelay: '.1s' }}>
        <div className="flex flex-wrap items-center justify-between gap-3 px-3 pb-2 pt-3 sm:px-4">
          <div className="flex rounded-full bg-canvas p-1 text-sm font-medium" role="radiogroup" aria-label="Send with">
            {MAILERS.map((m) => (
              <button
                key={m.id}
                role="radio"
                aria-checked={mailer === m.id}
                onClick={() => setMailer(m.id)}
                className={`rounded-full px-3 py-1.5 transition ${mailer === m.id ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'}`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <span className="text-sm text-muted">
            <span className="font-semibold text-pine">{sentCount}</span> of {links.length} sent
          </span>
        </div>
        <div className="mx-3 h-1 overflow-hidden rounded-full bg-canvas sm:mx-4">
          <div className="h-full rounded-full bg-pine transition-all duration-500" style={{ width: `${(sentCount / links.length) * 100}%` }} />
        </div>

        <ul className="mt-1 divide-y divide-black/5">
          {links.map((l) => (
            <li key={l.giver} className="flex items-center gap-2.5 px-3 py-3 sm:gap-3 sm:px-4">
              <div className="relative">
                <Avatar name={l.giver} />
                {l.sent && (
                  <span className="absolute -bottom-0.5 -right-0.5 grid h-4 w-4 place-items-center rounded-full bg-pine text-[10px] text-white ring-2 ring-white">✓</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[16px] font-medium">{l.giver}</div>
                <input
                  type="email"
                  inputMode="email"
                  autoCapitalize="off"
                  value={l.email ?? ''}
                  onChange={(e) => updateLink(l.giver, { email: e.target.value.trim() })}
                  placeholder="+ add email"
                  aria-label={`${l.giver}'s email`}
                  className="w-full truncate rounded bg-transparent text-[13px] text-muted outline-none placeholder:text-santa/70 focus:text-ink"
                />
              </div>
              <button
                onClick={() => share(l)}
                aria-label={`Share ${l.giver}'s link`}
                title={canShare ? 'Share' : 'WhatsApp'}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted transition hover:bg-black/5 hover:text-ink"
              >
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
                </svg>
              </button>
              <button
                onClick={() => copy(l)}
                aria-label={`Copy ${l.giver}'s link`}
                title="Copy link"
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition ${copied === l.giver ? 'bg-pine text-white' : 'text-muted hover:bg-black/5 hover:text-ink'}`}
              >
                {copied === l.giver ? (
                  <span className="text-sm">✓</span>
                ) : (
                  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="9" y="9" width="12" height="12" rx="2" />
                    <path d="M5 15V5a2 2 0 0 1 2-2h10" />
                  </svg>
                )}
              </button>
              <button
                onClick={() => email(l)}
                disabled={!EMAIL_RE.test(l.email ?? '')}
                className={`w-[4.5rem] shrink-0 rounded-full py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-30 ${
                  l.sent ? 'bg-pine/10 text-pine hover:bg-pine/15' : 'bg-santa text-white hover:bg-[#b8000f]'
                }`}
              >
                {l.sent ? 'Resend' : 'Send'}
              </button>
            </li>
          ))}
        </ul>
      </Card>

      <p className="rise mx-auto mt-6 max-w-md text-center text-sm leading-relaxed text-white/60" style={{ animationDelay: '.2s' }}>
        No email? Use share or copy and send it on WhatsApp or Slack. Everything is saved in this browser, so you can come back any time.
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
      onPointerDown={(e) => {
        if (e.target.closest('button, a, input, section')) return
        sparkle(e.clientX, e.clientY, { count: 10, spread: 70 })
      }}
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
