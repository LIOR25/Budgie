import { CATS } from './constants'
import { r2 } from './format'

const KEY = 'budgie.v1'

export function defaults() {
  return {
    v: 1, nid: 1, tx: [], sound: true, dark: false, demo: false,
    chips: [
      { id: 'c1', cat: 'coffee',  label: 'קפה',   amt: 15 },
      { id: 'c2', cat: 'snack',   label: 'פינוק', amt: 25 },
      { id: 'c3', cat: 'grocery', label: 'סופר',  amt: 120 },
      { id: 'c4', cat: 'ride',    label: 'נסיעה', amt: 30 },
      { id: 'c5', cat: 'fun',     label: 'כיף',   amt: 80 },
    ],
    rec: [
      { id: 'r1', t: 'i', cat: 'salary', label: 'משכורת חודשית',    amt: 9000 },
      { id: 'r2', t: 'e', cat: 'bills',  label: 'חשבונות חודשיים', amt: 3500 },
    ],
  }
}

// Pure: returns the next state and the created transactions.
export function addTxs(state, list) {
  let nid = state.nid
  const items = list.map((o) => {
    const x = { id: nid++, t: o.t, amt: r2(o.amt), cat: o.cat, label: o.label, ts: o.ts || Date.now() }
    if (o.rid) x.rid = o.rid
    if (o.b) x.b = o.b
    if (o.demo) x.demo = true
    return x
  })
  return { state: { ...state, nid, tx: [...state.tx, ...items] }, items }
}

function mulberry(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function demoList() {
  const now = new Date(), y = now.getFullYear(), m = now.getMonth(), rnd = mulberry(y * 12 + m + 7)
  const list = [{ t: 'i', amt: 9000, cat: 'salary', label: 'משכורת חודשית', ts: new Date(y, m, 1, 8).getTime(), demo: true }]
  const plan = [['coffee', 'קפה', 15, 0.7], ['snack', 'פינוק', 25, 0.35], ['grocery', 'סופר', 0, 0.22], ['ride', 'נסיעה', 30, 0.4], ['fun', 'כיף', 80, 0.15]]
  for (let d = 1; d <= now.getDate(); d++) {
    plan.forEach(([cat, label, amt, p], k) => {
      if (rnd() < p) list.push({ t: 'e', cat, label, amt: amt || 90 + Math.round(rnd() * 24) * 5, ts: new Date(y, m, d, 9 + k).getTime(), demo: true })
    })
  }
  return list
}
export const withDemo = (state) => ({ ...addTxs(state, demoList()).state, demo: true })
export const withoutDemo = (state) => ({ ...state, tx: state.tx.filter((x) => !x.demo), demo: false })

export function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw), d = defaults()
      if (s && s.v === 1 && Array.isArray(s.tx)) {
        s.tx = s.tx.filter((x) => x && Number.isFinite(x.amt) && Number.isFinite(x.ts) && (x.t === 'e' || x.t === 'i') && CATS[x.cat] && typeof x.label === 'string')
        s.chips = Array.isArray(s.chips) && s.chips.length ? s.chips.filter((c) => c && CATS[c.cat] && Number.isFinite(c.amt)) : d.chips
        s.rec = Array.isArray(s.rec) ? s.rec.filter((c) => c && CATS[c.cat] && Number.isFinite(c.amt)) : d.rec
        s.nid = Math.max(Number.isFinite(s.nid) ? s.nid : 1, ...s.tx.map((x) => (x.id || 0) + 1))
        s.sound = s.sound !== false
        s.dark = s.dark === true
        return s
      }
    }
  } catch { /* fall through to a fresh state */ }
  return withDemo(defaults()) // first run: the app feels alive immediately
}

export function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true } catch { return false }
}
