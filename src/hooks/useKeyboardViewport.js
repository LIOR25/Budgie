import { useEffect } from 'react'

const isField = (el) => el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && el.type !== 'file'

// iOS Safari: the on-screen keyboard shrinks the *visual* viewport only. While a field has
// focus, mirror visualViewport top/height into --vv-top/--vv-h every frame; the fixed sheet
// shell (.sheet-root) binds to them, so everything inside stays on screen. Also scrolls the
// newly focused field into view once the keyboard starts opening.
export default function useKeyboardViewport() {
  useEffect(() => {
    const vv = window.visualViewport
    const root = document.documentElement.style
    let raf = 0, on = false

    const start = () => {
      if (!vv || on) return
      on = true
      const loop = () => {
        root.setProperty('--vv-top', vv.offsetTop + 'px')
        root.setProperty('--vv-h', vv.height + 'px')
        raf = requestAnimationFrame(loop)
      }
      loop()
    }
    const stop = () => {
      if (!on) return
      on = false
      cancelAnimationFrame(raf)
      root.removeProperty('--vv-top')
      root.removeProperty('--vv-h')
    }
    const onIn = (e) => {
      if (!isField(e.target)) return
      start()
      setTimeout(() => {
        if (document.activeElement === e.target) e.target.scrollIntoView({ block: 'center', behavior: 'smooth' })
      }, 320)
    }
    const onOut = () => setTimeout(() => { if (!isField(document.activeElement)) stop() }, 400)

    document.addEventListener('focusin', onIn)
    document.addEventListener('focusout', onOut)
    return () => {
      document.removeEventListener('focusin', onIn)
      document.removeEventListener('focusout', onOut)
      stop()
    }
  }, [])
}
