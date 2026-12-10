import { useEffect, useRef, useState } from 'react'
import { reduced } from '../lib/format'

// Tweens a displayed number toward `value` (integers while moving, exact at the end).
export default function useAnimatedNumber(value, duration = 650) {
  const [shown, setShown] = useState(value)
  const current = useRef(value)

  useEffect(() => {
    const from = current.current
    if (from === value) return
    if (reduced()) { current.current = value; setShown(value); return }
    const t0 = performance.now()
    let raf
    const step = (t) => {
      const p = Math.min(1, (t - t0) / duration)
      const e = 1 - Math.pow(1 - p, 3)
      const cur = p < 1 ? Math.round(from + (value - from) * e) : value
      current.current = cur
      setShown(cur)
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value, duration])

  return shown
}
