// Draw: shuffle everyone into a fair random order (Fisher–Yates), then each
// person gifts the next one in line, and the last gifts the first. That forms
// one big gift chain: nobody gets themselves, nobody is left out, and every
// possible chain is exactly equally likely.
export function drawNames(names) {
  const order = [...names]
  for (let i = order.length - 1; i > 0; i--) {
    const j = randomBelow(i + 1)
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order.map((giver, i) => ({ giver, receiver: order[(i + 1) % order.length] }))
}

// Uniform integer in [0, max) from the browser's cryptographic RNG.
// Values that would make some results slightly more likely are thrown away
// and redrawn (rejection sampling), so every outcome has exactly equal odds.
function randomBelow(max) {
  const limit = Math.floor(2 ** 32 / max) * max
  const buf = new Uint32Array(1)
  do crypto.getRandomValues(buf)
  while (buf[0] >= limit)
  return buf[0] % max
}

// Links carry their own assignment, so no server is needed.
// The payload is XOR-scrambled with a random key so the name isn't readable
// in the URL — this hides it from a casual glance, it is not encryption.
export function encodeAssignment(data) {
  const bytes = new TextEncoder().encode(JSON.stringify(data))
  const key = crypto.getRandomValues(new Uint8Array(8))
  const out = new Uint8Array(key.length + bytes.length)
  out.set(key)
  bytes.forEach((b, i) => (out[key.length + i] = b ^ key[i % key.length]))
  return btoa(String.fromCharCode(...out)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function decodeAssignment(token) {
  try {
    const bin = atob(token.replace(/-/g, '+').replace(/_/g, '/'))
    const all = Uint8Array.from(bin, (c) => c.charCodeAt(0))
    const key = all.slice(0, 8)
    const bytes = all.slice(8).map((b, i) => b ^ key[i % key.length])
    return JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    return null
  }
}

export function linkFor(token) {
  const base = window.location.href.split('#')[0]
  return `${base}#/r/${token}`
}
