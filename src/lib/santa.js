// Draw: Sattolo's algorithm produces one random cycle through everyone,
// so nobody can ever draw themselves and nobody is left out.
export function drawNames(names) {
  const order = [...names]
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * i) // j < i (not <= i) is what makes it a single cycle
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order.map((giver, i) => ({ giver, receiver: order[(i + 1) % order.length] }))
}

function random() {
  const buf = new Uint32Array(1)
  crypto.getRandomValues(buf)
  return buf[0] / 2 ** 32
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
