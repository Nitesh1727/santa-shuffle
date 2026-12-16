import { useState } from 'react'
import { decodeAssignment } from '../lib/santa.js'
import Snow from '../components/Snow.jsx'
import Lights from '../components/Lights.jsx'
import GiftBox from '../components/GiftBox.jsx'
import Confetti from '../components/Confetti.jsx'

function formatDate(iso) {
  if (!iso) return ''
  const d = new Date(`${iso}T00:00:00`)
  return isNaN(d) ? iso : d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'long' })
}

export default function Reveal({ token }) {
  const data = decodeAssignment(token)
  const [stage, setStage] = useState('closed') // closed → opening → open

  if (!data?.g || !data?.r) {
    return (
      <Night>
        <div className="rise text-center text-white">
          <div className="text-6xl">🦌</div>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight">This link looks broken.</h1>
          <p className="mt-3 text-white/70">Ask your organizer to send it again — make sure the whole link was copied.</p>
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
      <div className="w-full max-w-md text-center text-white">
        {data.e && <p className="rise text-sm font-medium uppercase tracking-[.2em] text-gold">{data.e}</p>}
        <h1 className="rise mt-3 text-4xl font-semibold tracking-tight sm:text-5xl" style={{ animationDelay: '.08s' }}>
          Ho ho ho, {data.g}!
        </h1>

        {stage !== 'open' ? (
          <>
            <p className="rise mt-3 text-lg text-white/70" style={{ animationDelay: '.16s' }}>
              Santa has a secret for you. Tap the gift to find out who you're gifting.
            </p>
            <button
              onClick={open}
              aria-label="Open your gift"
              className={`rise mx-auto mt-10 block cursor-pointer outline-none transition-transform hover:scale-105 focus-visible:scale-105 ${stage === 'closed' ? 'wiggle' : ''}`}
              style={{ animationDelay: '.24s' }}
            >
              <GiftBox opening={stage === 'opening'} />
            </button>
            <p className="mt-6 text-sm text-white/50">Make sure nobody is looking over your shoulder 👀</p>
          </>
        ) : (
          <div className="relative mt-10">
            <Confetti />
            <div className="rise rounded-[2rem] bg-white/95 px-8 py-10 text-ink shadow-[0_30px_80px_-20px_rgba(0,0,0,.7)] ring-1 ring-white/40">
              <p className="text-sm font-medium uppercase tracking-[.2em] text-muted">You're the Secret Santa for</p>
              <p className="mt-4 break-words text-5xl font-bold tracking-tight text-santa sm:text-6xl">{data.r}</p>
              <div className="mt-6 text-3xl">🎄</div>
              {(data.b || data.d) && (
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {data.b && <Chip icon="💰" label="Budget" value={data.b} />}
                  {data.d && <Chip icon="📅" label="Exchange" value={formatDate(data.d)} />}
                </div>
              )}
            </div>
            <p className="rise mt-8 text-white/70" style={{ animationDelay: '.3s' }}>
              Shh… keep it a secret. 🤫
            </p>
          </div>
        )}
      </div>
    </Night>
  )
}

function Night({ children }) {
  return (
    <main className="night relative grid min-h-screen place-items-center overflow-hidden px-4 py-24">
      <Snow count={60} />
      <Lights />
      <div className="relative flex w-full justify-center">{children}</div>
    </main>
  )
}

function Chip({ icon, label, value }) {
  return (
    <span className="flex items-center gap-2 rounded-full bg-canvas px-4 py-2 text-sm">
      <span>{icon}</span>
      <span className="text-muted">{label}</span>
      <span className="font-semibold">{value}</span>
    </span>
  )
}
