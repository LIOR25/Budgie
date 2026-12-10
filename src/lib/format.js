export const r2 = (n) => Math.round(n * 100) / 100
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const finePointer = () => matchMedia('(pointer: fine)').matches

const nf = new Intl.NumberFormat('he-IL', { maximumFractionDigits: 2 })
export const money = (n, signed) => `${n < 0 ? '-' : signed && n > 0 ? '+' : ''}₪${nf.format(Math.abs(n))}`
export const signedAmt = (x) => (x.t === 'i' ? x.amt : -x.amt)

export function parseNum(raw) {
  let s = String(raw)
    .replace(/[\s‎‏‪-‮₪$€]|ש"ח|ש״ח|nis|ils/gi, '')
    .replace(/[−–]/g, '-')
  let neg = false
  if (/^\(.+\)$/.test(s)) { neg = true; s = s.slice(1, -1) }
  if (s[0] === '-') { neg = true; s = s.slice(1) }
  else if (s.endsWith('-')) { neg = true; s = s.slice(0, -1) }
  if (!/^\d[\d.,]*$/.test(s)) return null
  const lc = s.lastIndexOf(','), ld = s.lastIndexOf('.')
  if (lc > -1 && ld > -1) s = lc > ld ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '')
  else if (lc > -1) s = /^\d{1,3}(,\d{3})+$/.test(s) ? s.replace(/,/g, '') : s.replace(',', '.')
  if (!/^\d+(\.\d+)?$/.test(s)) return null
  const n = parseFloat(s)
  return isFinite(n) ? (neg ? -n : n) : null
}
// Positive amount typed by the user, or NaN.
export const parseAmount = (s) => {
  const n = parseNum(s)
  return n !== null && n > 0 && n < 1e8 ? r2(n) : NaN
}

export const sameMonth = (ts, now = new Date()) => {
  const d = new Date(ts)
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
}
export const ymd = (ts) => {
  const d = new Date(ts)
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}
export function dayLabel(ts) {
  const k = (d) => d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate()
  const d = new Date(ts), diff = k(new Date()) - k(d)
  return diff === 0 ? 'היום' : diff === 1 ? 'אתמול' : `${d.getDate()}/${d.getMonth() + 1}`
}
export const daysText = (n) => (n === 1 ? 'היום האחרון!' : n === 2 ? 'נותרו יומיים' : `נותרו ${n} ימים`)
