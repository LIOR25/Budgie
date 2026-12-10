import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from './Icon'

// Custom modal (bottom sheet on mobile, centered on desktop). Never use native dialogs.
// `children` is a render prop receiving close(), so forms can dismiss the sheet after submit.
export default function Sheet({ title, z, isTop, onClosed, children }) {
  const [phase, setPhase] = useState('enter')
  const sheetRef = useRef(null)
  const closing = useRef(false)
  const prevFocus = useRef(document.activeElement)

  const close = useCallback(() => {
    if (closing.current) return
    closing.current = true
    setPhase('out')
    setTimeout(onClosed, 180)
  }, [onClosed])

  useEffect(() => {
    const raf = requestAnimationFrame(() => setPhase((p) => (p === 'out' ? p : 'in')))
    sheetRef.current?.focus({ preventScroll: true })
    const back = prevFocus.current
    return () => {
      cancelAnimationFrame(raf)
      if (back && document.contains(back)) back.focus({ preventScroll: true })
    }
  }, [])

  useEffect(() => {
    if (!isTop) return
    const onKey = (e) => {
      if (e.key === 'Escape') { close(); return }
      if (e.key !== 'Tab') return
      const f = [...sheetRef.current.querySelectorAll('button:not([disabled]),input:not([disabled]),textarea:not([disabled]),[tabindex="0"]')]
        .filter((el) => el.offsetParent !== null || el === document.activeElement)
      if (!f.length) return
      const first = f[0], last = f[f.length - 1], cur = document.activeElement
      if (e.shiftKey && (cur === first || cur === sheetRef.current)) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && cur === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [isTop, close])

  return createPortal(
    <div className={`sheet-root${phase === 'in' ? ' in' : phase === 'out' ? ' out' : ''}`} style={{ zIndex: z }}>
      <div className="backdrop" onClick={close} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={sheetRef}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <button className="x" onClick={close} aria-label="סגירה"><Icon name="x" /></button>
        </div>
        <div className="sheet-body">{typeof children === 'function' ? children(close) : children}</div>
      </div>
    </div>,
    document.body,
  )
}
