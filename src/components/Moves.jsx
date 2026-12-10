import { useEffect, useRef } from 'react'
import { CATS } from '../lib/constants'
import { dayLabel, signedAmt } from '../lib/format'
import Icon from './Icon'
import Num from './Num'

// "Last moves" strip (newest first).
export default function Moves({ tx, freshId }) {
  const list = tx.slice(-10).reverse()
  const ref = useRef(null)
  const newest = list[0]?.id
  // Keep the newest move in view (the strip may have been scrolled).
  useEffect(() => { ref.current?.scrollTo({ left: 0, behavior: 'smooth' }) }, [newest])
  if (!list.length) return <div className="moves" id="moves" ref={ref}><div className="empty">עדיין אין מהלכים. לחצו על אריח כדי להתחיל!</div></div>
  return (
    <div className="moves" id="moves" ref={ref}>
      {list.map((x) => (
        <div key={x.id} className={`move ${x.t}${x.id === freshId ? ' fresh' : ''}`}>
          <span className={`ico c-${CATS[x.cat].c}`}><Icon name={CATS[x.cat].icon} /></span>
          <span className="mt"><span className="ml">{x.label}</span><span className="md">{dayLabel(x.ts)}</span></span>
          <span className="ma"><Num n={signedAmt(x)} signed /></span>
        </div>
      ))}
    </div>
  )
}
