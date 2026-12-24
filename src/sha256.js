// SHA-256 en JavaScript : fonctionne aussi en http sur le téléphone (crypto.subtle n'y est pas disponible)
const K = [], H0 = []
for (let n = 2, i = 0; i < 64; n++) {
  let prime = true
  for (let d = 2; d * d <= n; d++) if (n % d === 0) prime = false
  if (!prime) continue
  if (i < 8) H0[i] = (Math.pow(n, 1 / 2) * 2 ** 32) | 0
  K[i++] = (Math.pow(n, 1 / 3) * 2 ** 32) | 0
}
const r = (x, n) => (x >>> n) | (x << (32 - n))

export function sha256(text) {
  const bytes = new TextEncoder().encode(text)
  const len = (((bytes.length + 8) >> 6) + 1) * 16
  const m = new Array(len).fill(0)
  bytes.forEach((b, i) => { m[i >> 2] |= b << (24 - (i % 4) * 8) })
  m[bytes.length >> 2] |= 0x80 << (24 - (bytes.length % 4) * 8)
  m[len - 1] = bytes.length * 8
  const h = [...H0]
  for (let o = 0; o < len; o += 16) {
    const w = m.slice(o, o + 16)
    let [a, b, c, d, e, f, g, k] = h
    for (let t = 0; t < 64; t++) {
      if (t > 15) {
        const x = w[t - 15], y = w[t - 2]
        w[t] = (w[t - 16] + (r(x, 7) ^ r(x, 18) ^ (x >>> 3)) + w[t - 7] + (r(y, 17) ^ r(y, 19) ^ (y >>> 10))) | 0
      }
      const t1 = (k + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[t] + w[t]) | 0
      const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0
      k = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0
    }
    ;[a, b, c, d, e, f, g, k].forEach((v, i) => { h[i] = (h[i] + v) | 0 })
  }
  return h.map((v) => (v >>> 0).toString(16).padStart(8, '0')).join('')
}
