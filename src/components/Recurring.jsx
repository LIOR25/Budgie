import Icon from './Icon'
import Num from './Num'

// Monthly presets (salary, bills): one tap logs them, then they show "added this month".
export default function Recurring({ rec, isDone, nudgeIncome, popId, onLog }) {
  return (
    <div className="rec" id="rec">
      {rec.map((r) => {
        const done = isDone(r)
        const cls = ['btn', 'rec-btn', r.t === 'i' ? 'c-green' : 'c-teal', done && 'done',
          !done && r.t === 'i' && nudgeIncome && 'nudge', popId === r.id && 'pop'].filter(Boolean).join(' ')
        return (
          <button key={r.id} className={cls} data-id={r.id} aria-disabled={done || undefined} onClick={(e) => onLog(r, e.currentTarget)}>
            <span className="rl">{r.label}</span>
            <span className="ra">
              {done ? <><Icon name="check" /> נוסף החודש</> : <Num n={r.t === 'i' ? r.amt : -r.amt} signed />}
            </span>
          </button>
        )
      })}
    </div>
  )
}
