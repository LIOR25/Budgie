import { useMemo, useState } from 'react'
import { CATS } from '../lib/constants'
import { dayLabel } from '../lib/format'
import { guessCat, parseStatement } from '../lib/statement'
import Icon from './Icon'
import Num from './Num'

const sampleText = () => {
  const now = new Date()
  const dd = (n) => `${String(Math.min(n, now.getDate())).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`
  return [`${dd(1)},משכורת,9000`, `${dd(2)},שופרסל דיל,-312.40`, `${dd(3)},ארומה קפה,-18`, `${dd(3)},גט מונית,-46`, `${dd(4)},נטפליקס,-49.90`, `${dd(5)},סופר פארם,-87`].join('\n')
}

// Paste (or load a file of) bank/credit lines, preview, tweak per row, import in one batch.
export default function ImportSheet({ close, existing, onImport }) {
  const [text, setText] = useState('')
  const [edits, setEdits] = useState({}) // row index -> { include?, t? }
  const [note, setNote] = useState('')

  const rows = useMemo(() => parseStatement(text, existing).map((r) => {
    const e = edits[r.i] || {}
    const t = e.t ?? r.t
    return { ...r, t, cat: e.t ? guessCat(r.label, t) : r.cat, include: e.include ?? r.include }
  }), [text, existing, edits])
  const n = rows.filter((r) => r.include).length

  const setPaste = (value) => { setText(value); setEdits({}); setNote('') }
  const patch = (i, p) => setEdits((e) => ({ ...e, [i]: { ...e[i], ...p } }))

  const onFile = async (e) => {
    const f = e.target.files[0]
    e.target.value = ''
    if (!f) return
    if (f.size > 2e6) { setNote('הקובץ גדול מדי (עד 2MB).'); return }
    const buf = await f.arrayBuffer()
    let t
    try { t = new TextDecoder('utf-8', { fatal: true }).decode(buf) } // Israeli bank CSVs are often windows-1255
    catch { t = new TextDecoder('windows-1255').decode(buf) }
    setPaste(t.replace(/^﻿/, ''))
  }

  return (
    <>
      <p className="hint">הדביקו שורות מהבנק או מהאשראי (תאריך, תיאור, סכום). אני אסדר את השאר.</p>
      <textarea id="imp-text" rows={5} aria-label="הדבקת דף חשבון" placeholder="03/12/2026, שופרסל, -312.40"
        value={text} onChange={(e) => setPaste(e.target.value)} />
      <div className="btn-row">
        <button className="pill" onClick={() => setPaste(sampleText())}>הדביקו דוגמה</button>
        <label className="pill">בחירת קובץ CSV<input className="sr-only" id="imp-file" type="file" accept=".csv,.txt,text/csv,text/plain" onChange={onFile} /></label>
      </div>
      {rows.length > 0 && (
        <ul className="prev">
          {rows.map((r) => (
            <li key={r.i} className={`prow${r.include ? '' : ' off'}`}>
              <button className="chk" aria-pressed={r.include} aria-label={`כלול: ${r.label}`} onClick={() => patch(r.i, { include: !r.include })}><Icon name="check" /></button>
              <span className="pinfo">
                <b>{r.label}</b>
                <small>{dayLabel(r.ts)} · {CATS[r.cat].label}{r.dup ? ' · כבר קיים' : ''}{r.other ? ' · חודש אחר, לא נספר בחודש הנוכחי' : ''}</small>
              </span>
              <button className={`ptype ${r.t}`} aria-label="החלפה בין הוצאה להכנסה" onClick={() => patch(r.i, { t: r.t === 'i' ? 'e' : 'i' })}>
                <Num n={r.t === 'i' ? r.amt : -r.amt} signed />
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="sum" id="imp-sum">
        {note || (rows.length
          ? `זוהו ${rows.length} שורות, ${n} ייובאו. אפשר ללחוץ על הסכום כדי להחליף הוצאה/הכנסה.`
          : text.trim() ? 'לא זיהיתי שורות עם סכום. נסו: תאריך, תיאור, סכום.' : '')}
      </p>
      <button className="btn lg c-green go" id="imp-go" disabled={!n} onClick={() => { close(); onImport(rows.filter((r) => r.include)) }}>
        {n ? `ייבוא ${n} תנועות` : 'ייבוא'}
      </button>
    </>
  )
}
