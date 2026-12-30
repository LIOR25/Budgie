import { useEffect, useRef, useState } from 'react'
import { CATS, EXP_CATS, INC_CATS } from '../lib/constants'
import { finePointer, parseAmount, r2 } from '../lib/format'
import Icon from './Icon'
import Num from './Num'

const PRESETS = [10, 20, 50, 100, 200, 500]

// The one "+" form: expense/income, tap-to-add amount pills, optional 1-tap category.
export default function AddSheet({ close, onSubmit }) {
  const [type, setType] = useState('e')
  const [cat, setCat] = useState(null)
  const [text, setText] = useState('')
  const [otherLabel, setOtherLabel] = useState('')
  const inputRef = useRef(null)
  const v = parseAmount(text)
  const cats = type === 'e' ? EXP_CATS : INC_CATS

  useEffect(() => { if (finePointer()) inputRef.current?.focus() }, [])

  const changeType = (t) => {
    setType(t)
    if (cat && !(t === 'e' ? EXP_CATS : INC_CATS).includes(cat)) setCat(null)
  }
  const submit = () => {
    if (!(v > 0)) return
    const k = cat || (type === 'e' ? 'other' : 'income')
    const label = cat === 'other' ? otherLabel.trim() || CATS.other.label : cat ? CATS[cat].label : type === 'e' ? 'הוצאה' : 'הכנסה'
    close()
    onSubmit({ t: type, amt: v, cat: k, label })
  }

  return (
    <>
      <div className="seg" role="group" aria-label="סוג תנועה">
        {[['e', 'הוצאה', 'c-pink'], ['i', 'הכנסה', 'c-green']].map(([val, label, color]) => (
          <button key={val} className={`btn ${type === val ? color : 'off'}`} aria-pressed={type === val} onClick={() => changeType(val)}>{label}</button>
        ))}
      </div>
      <label className="amt-wrap">
        <span className="cur" aria-hidden="true">₪</span>
        <input ref={inputRef} className="amount" id="add-amt" type="text" inputMode="decimal" autoComplete="off" placeholder="0" dir="ltr"
          aria-label="סכום" value={text} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); submit() } }} />
      </label>
      <div className="pills">
        {PRESETS.map((n) => (
          <button key={n} className="pill" onClick={() => setText(String(r2((parseAmount(text) || 0) + n)))}><span className="num">+{n}</span></button>
        ))}
        <button className="pill" aria-label="איפוס סכום" onClick={() => setText('')}><Icon name="x" /></button>
      </div>
      <div className={`cats${type === 'i' ? ' three' : ''}`}>
        {cats.map((k) => (
          <button key={k} className={`cat c-${CATS[k].c}${cat === k ? ' sel' : ''}`} aria-pressed={cat === k} onClick={() => setCat(cat === k ? null : k)}>
            <span className="ico"><Icon name={CATS[k].icon} /></span>
            <span>{CATS[k].label}</span>
          </button>
        ))}
      </div>
      {type === 'e' && cat === 'other' && (
        <label className="other-label-wrap">
          <span>תיאור ההוצאה</span>
          <input className="other-label" type="text" autoComplete="off" maxLength={60} placeholder="אחר"
            aria-label="תיאור ההוצאה" value={otherLabel} onChange={(e) => setOtherLabel(e.target.value)} />
        </label>
      )}
      <button className={`btn lg go ${type === 'e' ? 'c-pink' : 'c-green'}`} id="add-go" disabled={!(v > 0)} onClick={submit}>
        {v > 0 ? <>{type === 'e' ? 'הוסף הוצאה' : 'הוסף הכנסה'} <Num n={v} /></> : 'הקלידו סכום או בחרו מהכפתורים'}
      </button>
    </>
  )
}
