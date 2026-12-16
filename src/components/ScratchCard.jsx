import { useCallback, useLayoutEffect, useRef, useState } from 'react'

const BRUSH = 26 // brush radius in CSS px
const REVEAL_AT = 0.5 // auto-reveal once this share of the foil is scratched off

/* A golden-foil scratch card. The children are the hidden prize underneath.
   Works with finger, mouse or pen; the page doesn't scroll while scratching. */
export default function ScratchCard({ children, onReveal, revealed }) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const last = useRef(null)
  const moves = useRef(0)
  const [started, setStarted] = useState(false)

  const paint = useCallback(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const { width: w, height: h } = wrap.getBoundingClientRect()
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    const ctx = canvas.getContext('2d')
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.globalCompositeOperation = 'source-over'

    // brushed gold foil
    const g = ctx.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, '#fbe9b0')
    g.addColorStop(0.28, '#e0b548')
    g.addColorStop(0.5, '#fff3c4')
    g.addColorStop(0.72, '#d1a133')
    g.addColorStop(1, '#a8781c')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)

    // fine diagonal sheen lines
    ctx.strokeStyle = 'rgba(255,255,255,.12)'
    ctx.lineWidth = 1
    for (let x = -h; x < w; x += 6) {
      ctx.beginPath()
      ctx.moveTo(x, h)
      ctx.lineTo(x + h, 0)
      ctx.stroke()
    }

    // glitter
    for (let i = 0; i < (w * h) / 90; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,.55)' : 'rgba(140,95,10,.25)'
      ctx.fillRect(Math.random() * w, Math.random() * h, 1.2, 1.2)
    }

    // faint snowflakes pattern
    ctx.fillStyle = 'rgba(120,80,5,.18)'
    ctx.font = '14px -apple-system, system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    for (let y = 14; y < h; y += 34) {
      for (let x = (y / 34) % 2 ? 20 : 37; x < w; x += 34) ctx.fillText('✦', x, y)
    }

    // label plate
    const pw = Math.min(w - 40, 230)
    const ph = 44
    const px = (w - pw) / 2
    const py = (h - ph) / 2
    ctx.fillStyle = 'rgba(110,70,0,.28)'
    roundRect(ctx, px, py, pw, ph, ph / 2)
    ctx.fill()
    ctx.fillStyle = '#fffaf0'
    ctx.font = '600 13px -apple-system, "SF Pro Text", system-ui, sans-serif'
    ctx.letterSpacing = '3px'
    ctx.fillText('SCRATCH HERE', w / 2 + 1.5, h / 2 + 1)
  }, [])

  useLayoutEffect(() => {
    if (revealed) return
    paint()
    let width = wrapRef.current?.offsetWidth
    const onResize = () => {
      // Only repaint on a real width change (mobile browsers fire resize when the toolbar hides).
      if (!started && wrapRef.current && wrapRef.current.offsetWidth !== width) {
        width = wrapRef.current.offsetWidth
        paint()
      }
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [paint, revealed, started])

  function point(e) {
    const r = canvasRef.current.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  function scratch(from, to) {
    const ctx = canvasRef.current.getContext('2d')
    ctx.globalCompositeOperation = 'destination-out'
    ctx.strokeStyle = '#000' // must be fully opaque so each stroke removes the foil completely
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = BRUSH * 2
    ctx.beginPath()
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(to.x, to.y)
    ctx.stroke()
  }

  function clearedShare() {
    const c = canvasRef.current
    const { data } = c.getContext('2d').getImageData(0, 0, c.width, c.height)
    let clear = 0
    let total = 0
    for (let i = 3; i < data.length; i += 4 * 24) {
      total++
      if (data[i] < 64) clear++
    }
    return clear / total
  }

  function onDown(e) {
    if (revealed) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    const p = point(e)
    last.current = p
    scratch(p, { x: p.x + 0.1, y: p.y })
    if (!started) setStarted(true)
  }

  function onMove(e) {
    if (!last.current || revealed) return
    const p = point(e)
    scratch(last.current, p)
    last.current = p
    if (++moves.current % 6 === 0) {
      navigator.vibrate?.(4)
      if (clearedShare() >= REVEAL_AT) finish()
    }
  }

  function onUp() {
    last.current = null
    if (!revealed && started && clearedShare() >= REVEAL_AT) finish()
  }

  function finish() {
    last.current = null
    navigator.vibrate?.(30)
    onReveal()
  }

  return (
    <div ref={wrapRef} className="relative overflow-hidden rounded-2xl">
      <div className={`transition-all duration-700 ${revealed ? 'scale-100 opacity-100' : 'scale-[.97]'}`}>{children}</div>
      <canvas
        ref={canvasRef}
        aria-label="Scratch card: rub to reveal who you're gifting"
        role="img"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerLeave={onUp}
        className={`absolute inset-0 h-full w-full cursor-grab touch-none select-none transition-opacity duration-700 active:cursor-grabbing ${
          revealed ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
        style={{ WebkitUserSelect: 'none', WebkitTouchCallout: 'none' }}
      />
    </div>
  )
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}
