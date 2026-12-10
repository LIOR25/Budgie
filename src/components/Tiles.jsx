import { CATS } from '../lib/constants'
import { money, signedAmt } from '../lib/format'
import Icon from './Icon'
import Num from './Num'

// One-tap quick expense chips + a "repeat last move" tile.
export default function Tiles({ chips, last, onQuick, onRepeat }) {
  return (
    <div className="tiles" id="tiles">
      {chips.map((c) => (
        <button key={c.id} className={`tile c-${CATS[c.cat].c}`} data-id={c.id}
          aria-label={`${c.label} ${money(-c.amt)}`} onClick={(e) => onQuick(c, e.currentTarget)}>
          <span className="ico"><Icon name={CATS[c.cat].icon} /></span>
          <span className="name">{c.label}</span>
          <span className="amt"><Num n={c.amt} /></span>
        </button>
      ))}
      <button className="tile c-purple" id="repeat-tile" disabled={!last}
        aria-label={last ? `שוב: ${last.label} ${money(signedAmt(last))}` : 'שוב את האחרון'}
        onClick={(e) => onRepeat(e.currentTarget)}>
        <span className="ico"><Icon name="repeat" /></span>
        <span className="name">שוב</span>
        {last
          ? <><span className="amt"><Num n={signedAmt(last)} signed /></span><span className="sub">{last.label}</span></>
          : <span className="sub">אין עדיין מה לחזור עליו</span>}
      </button>
    </div>
  )
}
