// A soft music-box "Jingle Bells" (Pierpont, 1857: public domain) with sleigh-bell
// shimmer, synthesised with the Web Audio API, so no audio file is downloaded.
// Browsers only allow sound after a tap/click, so start() must be called from one.

const N = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 }

// [note, beats] — the chorus, sung an octave up for a music-box sparkle
const CHORUS_A = [
  ['E5', 1], ['E5', 1], ['E5', 2],
  ['E5', 1], ['E5', 1], ['E5', 2],
  ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5],
  ['E5', 4],
  ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5],
  ['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5],
]
const ENDING_1 = [['E5', 1], ['D5', 1], ['D5', 1], ['E5', 1], ['D5', 2], ['G5', 2]]
const ENDING_2 = [['G5', 1], ['G5', 1], ['F5', 1], ['D5', 1], ['C5', 4]]
const MELODY = [...CHORUS_A, ...ENDING_1, ...CHORUS_A, ...ENDING_2]

// gentle bass on each bar (4 beats): C C C C F C D/G C | C C C C F C G C
const BASS = ['C4', 'C4', 'C4', 'C4', 'F4', 'C4', 'D4', 'G4', 'C4', 'C4', 'C4', 'C4', 'F4', 'C4', 'G4', 'C4'].map((n) => N[n] / 2)

const BEAT = 0.3 // seconds per beat
const LOOP_GAP = 2 // beats of rest before the tune repeats

let ctx, master, timer, nextLoopAt, noise

function tone(freq, at, dur, gain, type = 'sine') {
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.value = freq
  g.gain.setValueAtTime(0, at)
  g.gain.linearRampToValueAtTime(gain, at + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  o.connect(g).connect(master)
  o.start(at)
  o.stop(at + dur + 0.05)
}

function musicBox(freq, at) {
  tone(freq, at, 1.6, 0.22)
  tone(freq * 2, at, 0.6, 0.06) // bright overtone
  tone(freq * 3.01, at, 0.25, 0.025, 'triangle') // tiny metallic ping
}

function sleighBell(at, gain = 0.05) {
  const src = ctx.createBufferSource()
  src.buffer = noise
  const bp = ctx.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.value = 7000 + Math.random() * 2500
  bp.Q.value = 6
  const g = ctx.createGain()
  g.gain.setValueAtTime(gain, at)
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.18)
  src.connect(bp).connect(g).connect(master)
  src.start(at)
  src.stop(at + 0.2)
}

function scheduleLoop(start) {
  let t = start
  for (const [note, beats] of MELODY) {
    musicBox(N[note], t)
    t += beats * BEAT
  }
  BASS.forEach((f, bar) => tone(f, start + bar * 4 * BEAT, 1.4, 0.12, 'triangle'))
  const totalBeats = MELODY.reduce((n, [, b]) => n + b, 0)
  for (let b = 0; b < totalBeats; b += 0.5) sleighBell(start + b * BEAT, b % 1 === 0 ? 0.05 : 0.025)
  return start + (totalBeats + LOOP_GAP) * BEAT
}

export function startJingle() {
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return false
  if (!ctx) {
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = 0.55
    master.connect(ctx.destination)
    noise = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate)
    const d = noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  ctx.resume()
  if (timer) return true
  // fade in
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.setValueAtTime(0.0001, ctx.currentTime)
  master.gain.exponentialRampToValueAtTime(0.55, ctx.currentTime + 1.2)
  nextLoopAt = ctx.currentTime + 0.15
  nextLoopAt = scheduleLoop(nextLoopAt)
  // queue the next round shortly before the current one ends
  timer = setInterval(() => {
    if (ctx.currentTime > nextLoopAt - 3) nextLoopAt = scheduleLoop(nextLoopAt)
  }, 500)
  return true
}

export function stopJingle() {
  if (!ctx) return
  clearInterval(timer)
  timer = null
  // Detach this context right away (a quick restart gets a fresh one), fade it out, then close it,
  // which also discards the notes already queued.
  const c = ctx
  const m = master
  ctx = null
  master = null
  m.gain.cancelScheduledValues(c.currentTime)
  m.gain.setValueAtTime(Math.max(m.gain.value, 0.0001), c.currentTime)
  m.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.4)
  setTimeout(() => c.close(), 450)
}
