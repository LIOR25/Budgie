import { useEffect, useState } from 'react'
import { CATS } from '../lib/constants'
import { parseAmount } from '../lib/format'
import { sfx } from '../lib/sfx'
import Icon from './Icon'

// Amount field that commits on blur/Enter and reverts when the text isn't a positive number.
function AmountInput({ value, label, onCommit }) {
  const [text, setText] = useState(String(value))
  useEffect(() => setText(String(value)), [value])
  const commit = () => {
    const v = parseAmount(text)
    if (v > 0) { if (v !== value) onCommit(v); setText(String(v)) }
    else { setText(String(value)); sfx.nope() }
  }
  return (
    <span className="amt-wrap sm">
      <span className="cur" aria-hidden="true">₪</span>
      <input type="text" inputMode="decimal" dir="ltr" autoComplete="off" aria-label={label} value={text}
        onChange={(e) => setText(e.target.value)} onBlur={commit}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }} />
    </span>
  )
}

function Switch({ checked, label, onClick }) {
  return <button className="switch" role="switch" aria-checked={checked} aria-label={label} onClick={onClick} />
}

function Row({ item, kind, onAmt }) {
  return (
    <label className="row">
      <span className={`ico c-${CATS[item.cat].c}`}><Icon name={CATS[item.cat].icon} /></span>
      <span className="rl">{item.label}</span>
      <AmountInput value={item.amt} label={`סכום: ${item.label}`} onCommit={(v) => onAmt(kind, item.id, v)} />
    </label>
  )
}

export default function SettingsSheet({ state, actions }) {
  const demoOn = state.demo && state.tx.some((x) => x.demo)
  return (
    <>
      <h3>אריחי הוצאה מהירה</h3>
      {state.chips.map((c) => <Row key={c.id} item={c} kind="chip" onAmt={actions.setAmount} />)}
      <h3>חוזרים כל חודש</h3>
      {state.rec.map((r) => <Row key={r.id} item={r} kind="rec" onAmt={actions.setAmount} />)}
      <h3>כללי</h3>
      <div className="row"><span className="rl">מצב כהה</span><Switch checked={state.dark} label="מצב כהה" onClick={actions.toggleDark} /></div>
      <div className="row"><span className="rl">צלילים</span><Switch checked={state.sound} label="צלילים" onClick={actions.toggleSound} /></div>
      <div className="row"><span className="rl">נתוני הדגמה</span><Switch checked={demoOn} label="נתוני הדגמה" onClick={() => actions.toggleDemo(!demoOn)} /></div>
      <div className="btn-row"><button className="btn c-red" onClick={actions.askReset}>איפוס כל הנתונים</button></div>
    </>
  )
}
