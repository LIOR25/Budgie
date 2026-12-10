import { useEffect, useRef } from 'react'
import { MSG } from '../lib/constants'
import { daysText, money } from '../lib/format'
import { flash } from '../lib/fx'
import useAnimatedNumber from '../hooks/useAnimatedNumber'
import Icon from './Icon'
import Num from './Num'

const monthName = () => new Intl.DateTimeFormat('he-IL', { month: 'long', year: 'numeric' }).format(new Date())

// "Right now" bar: remaining balance, coin/life bar with pace marker, status badge.
// `pulse` ({kind, n}) triggers the spend/earn/undo micro-animations.
export default function StatusCard({ stats: s, pulse }) {
  const barRef = useRef(null)
  const balRef = useRef(null)
  const badgeRef = useRef(null)
  const prevState = useRef(null)
  const shown = useAnimatedNumber(s.balance)
  const [icon, text] = MSG[s.st]

  useEffect(() => {
    if (!pulse) return
    if (pulse.kind === 'spend') {
      flash(barRef.current, 'flash-down', 800)
      flash(balRef.current, 'hit', 600)
    } else {
      flash(barRef.current, 'flash-up', 900)
      if (pulse.kind === 'earn') flash(balRef.current, 'boost', 700)
    }
  }, [pulse])

  useEffect(() => {
    if (prevState.current !== null && prevState.current !== s.st) flash(badgeRef.current, 'pop', 600)
    prevState.current = s.st
  }, [s.st])

  return (
    <section className="card status" id="status" data-state={s.st} aria-label="מצב הכסף כרגע">
      <div className="month-line">{monthName()} · {daysText(s.daysLeft)}</div>
      <div className="label">נשאר החודש</div>
      <strong ref={balRef} id="balance" className={`balance num${s.balance < 0 ? ' neg' : ''}`}>{money(shown)}</strong>
      <div ref={barRef} className="bar" id="bar" aria-hidden="true"
        style={{ '--fr': s.balance > 0 && s.frac < 0.03 ? 0.03 : s.frac, '--mk': s.mark }}>
        <span className="fill" />
        <b className="marker" />
      </div>
      <div ref={badgeRef} className="badge" id="badge"><Icon name={icon} /><span>{text}</span></div>
      <div className="mini">
        <span>הכנסות <Num n={s.inc} /></span>
        <span>הוצאות <Num n={s.exp} /></span>
        {s.perDay > 0 && <span>בערך <Num n={s.perDay} /> ליום</span>}
      </div>
      <div className="sr-only" aria-live="polite">{`נשאר החודש ${money(s.balance)}. ${text}`}</div>
    </section>
  )
}
