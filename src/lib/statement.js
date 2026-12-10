import { CATS } from './constants'
import { parseNum, r2, sameMonth, ymd } from './format'

const DATE_ISO = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[\sT].*)?$/
const DATE_FULL = /^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})(?:[\sT].*)?$/
const DATE_SHORT = /^(\d{1,2})\/(\d{1,2})$/

function mkDate(y, m, d) {
  if (y < 100) y += 2000
  if (m < 1 || m > 12 || d < 1 || d > 31) return null
  const dt = new Date(y, m - 1, d, 12)
  return dt.getMonth() === m - 1 ? dt : null
}
function parseDate(s) {
  s = s.trim()
  let m
  if ((m = DATE_ISO.exec(s))) return mkDate(+m[1], +m[2], +m[3])
  if ((m = DATE_FULL.exec(s))) return mkDate(+m[3], +m[2], +m[1])
  if ((m = DATE_SHORT.exec(s))) return mkDate(new Date().getFullYear(), +m[2], +m[1])
  return null
}
function splitRow(line, delim) {
  const out = []
  let cur = '', q = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (q) { if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++ } else q = false } else cur += ch }
    else if (ch === '"') q = true
    else if (ch === delim) { out.push(cur); cur = '' }
    else cur += ch
  }
  out.push(cur)
  return out.map((s) => s.trim())
}

const CAT_RULES = [
  ['health',  /סופר.?פארם|super.?pharm|בית מרקחת|קופת חולים|מכבי|כללית|לאומית|רופא|pharm/i],
  ['coffee',  /קפה|cafe|coffee|ארומה|גרג|קופי|starbucks/i],
  ['grocery', /שופרסל|רמי לוי|יוחננוף|ויקטורי|מגה|סופר|אושר עד|טיב טעם|שוק|מינימרקט|shufersal|supermarket|grocer|mini.?market/i],
  ['ride',    /מונית|(^|\s)גט(\s|$)|gett|uber|bolt|רב.?קו|רכבת|אגד|פנגו|סונול|דלק|דור אלון|חניה|taxi|fuel/i],
  ['snack',   /פיצה|בורגר|מקדונלד|וולט|wolt|תן ביס|סושי|גלידה|מאפ|מסעד|שווארמה|פלאפל|pizza|burger|restaurant/i],
  ['fun',     /נטפליקס|netflix|spotify|ספוטיפיי|סינמה|קולנוע|cinema|steam|playstation|הופעה|disney|ticket|כרטיס/i],
  ['bills',   /חשמל|ארנונה|סלקום|פרטנר|אינטרנט|ביטוח|שכר דירה|שכירות|(^|\s)(מים|גז|הוט|בזק)(\s|$)|insurance|rent|bill/i],
]
export function guessCat(desc, t) {
  if (t === 'i') return /משכורת|salary|שכר עבודה|payroll/i.test(desc) ? 'salary' : /מתנה|gift/i.test(desc) ? 'gift' : 'income'
  for (const [k, re] of CAT_RULES) if (re.test(desc)) return k
  return 'other'
}

// Parses pasted bank/credit lines (CSV, TSV, ;-separated, debit/credit headers or free text).
// Negative amounts are expenses; if the paste has no negatives, everything is an expense.
export function parseStatement(text, existing) {
  const lines = text.split(/\r?\n/).map((s) => s.trim()).filter(Boolean).slice(0, 2000)
  if (!lines.length) return []
  const sample = lines.slice(0, 12)
  const count = (ch) => sample.reduce((n, l) => n + l.split(ch).length - 1, 0)
  let delim = null
  if (count('\t')) delim = '\t'
  else if (count(';') >= sample.length) delim = ';'
  else if (count(',') >= sample.length * 2) delim = ','
  let cols = null
  const rows = []
  lines.forEach((line, idx) => {
    const fields = delim ? splitRow(line, delim) : line.split(/\s+/)
    if (delim && idx === 0) {
      const d = fields.findIndex((f) => /חובה|debit|withdraw/i.test(f))
      const c = fields.findIndex((f) => /זכות|credit|deposit/i.test(f))
      if (d > -1 || c > -1) { cols = { d, c }; return }
    }
    let date = null
    const desc = [], nums = []
    fields.forEach((f, i) => {
      if (!f || /^[₪$€]$|^ש"ח$|^ש״ח$|^\d{1,2}:\d{2}(:\d{2})?$/.test(f)) return
      if (!date) { const d = parseDate(f); if (d) { date = d; return } }
      const n = parseNum(f)
      if (n !== null) nums.push({ n, i }); else desc.push(f)
    })
    let signed = null, fixed = null
    if (cols) {
      const g = (i) => (i > -1 && fields[i] ? parseNum(fields[i]) : null)
      const c = g(cols.c), d = g(cols.d)
      if (c) { signed = Math.abs(c); fixed = 'i' } else if (d) { signed = Math.abs(d); fixed = 'e' }
    } else if (nums.length) signed = (delim ? nums[0] : nums[nums.length - 1]).n
    if (!signed) return
    const dsc = desc.join(' ').replace(/\s+/g, ' ').trim().slice(0, 40)
    rows.push({ ts: (date || new Date(new Date().setHours(12, 0, 0, 0))).getTime(), amt: r2(Math.abs(signed)), signed, fixed, desc: dsc })
  })
  const hasNeg = rows.some((r) => !r.fixed && r.signed < 0)
  const exist = new Set(existing.map((x) => `${ymd(x.ts)}|${x.t}|${x.amt}|${x.label}`))
  return rows.map((r, i) => {
    const t = r.fixed || (/משכורת|salary|payroll/i.test(r.desc) ? 'i' : r.signed < 0 ? 'e' : hasNeg ? 'i' : 'e')
    const cat = guessCat(r.desc, t)
    const row = { i, ts: r.ts, amt: r.amt, t, cat, label: r.desc || CATS[cat].label, other: !sameMonth(r.ts) }
    row.dup = exist.has(`${ymd(row.ts)}|${t}|${row.amt}|${row.label}`)
    row.include = !row.other && !row.dup
    return row
  })
}
