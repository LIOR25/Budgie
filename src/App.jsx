import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { computeStats } from './lib/stats'
import { addTxs, defaults, load, save, withDemo, withoutDemo } from './lib/store'
import { money, sameMonth, signedAmt } from './lib/format'
import { center, coins, confetti, flash, floatText } from './lib/fx'
import { setSoundEnabled, sfx } from './lib/sfx'
import useKeyboardViewport from './hooks/useKeyboardViewport'
import Sprite from './components/Sprite'
import Icon from './components/Icon'
import Num from './components/Num'
import StatusCard from './components/StatusCard'
import Tiles from './components/Tiles'
import Recurring from './components/Recurring'
import Moves from './components/Moves'
import Toast from './components/Toast'
import Sheet from './components/Sheet'
import AddSheet from './components/AddSheet'
import SettingsSheet from './components/SettingsSheet'
import ImportSheet from './components/ImportSheet'
import ConfirmSheet from './components/ConfirmSheet'

const SHEET_TITLES = { add: 'הוספה מהירה', settings: 'הגדרות', import: 'ייבוא מדף חשבון' }

export default function App() {
  const [state, setState] = useState(load)
  const stateRef = useRef(state) // latest state for handlers that read-then-write in one tick
  const apply = (next) => { stateRef.current = next; setState(next) }

  const [dayKey, setDayKey] = useState(() => new Date().toDateString())
  const [freshId, setFreshId] = useState(null)
  const [popId, setPopId] = useState(null)
  const [pulse, setPulse] = useState(null)
  const [toast, setToast] = useState(null)
  const [toastShown, setToastShown] = useState(false)
  const [sheets, setSheets] = useState([])
  const counter = useRef(0)
  const saveWarned = useRef(false)

  useKeyboardViewport()

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = state.dark ? 'dark' : 'light'
  }, [state.dark])

  const showToast = useCallback((content, ids) => { setToast({ content, ids: ids || null, n: ++counter.current }) }, [])

  /* persistence + side effects */
  useEffect(() => {
    setSoundEnabled(state.sound)
    if (!save(state) && !saveWarned.current) { saveWarned.current = true; showToast('לא ניתן לשמור בדפדפן הזה') }
  }, [state, showToast])

  useEffect(() => {
    if (!toast) return
    setToastShown(true)
    const t = setTimeout(() => setToastShown(false), toast.ids ? 5000 : 2400)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => { document.documentElement.classList.toggle('locked', sheets.length > 0) }, [sheets.length])

  // A new day / month while the tab stays open.
  useEffect(() => {
    const check = () => setDayKey(new Date().toDateString())
    const onVis = () => { if (!document.hidden) check() }
    document.addEventListener('visibilitychange', onVis)
    const id = setInterval(check, 60000)
    return () => { document.removeEventListener('visibilitychange', onVis); clearInterval(id) }
  }, [])

  const stats = useMemo(() => computeStats(state.tx), [state.tx, dayKey]) // eslint-disable-line react-hooks/exhaustive-deps
  const isDone = (r) => state.tx.some((x) => x.rid === r.id && sameMonth(x.ts))
  const last = state.tx[state.tx.length - 1]

  /* logging */
  const afterAdd = (items, origin, opts = {}) => {
    const x = items[items.length - 1], income = x.t === 'i'
    setFreshId(x.id)
    if (opts.pop) { setPopId(opts.pop); setTimeout(() => setPopId(null), 700) }
    setPulse({ kind: income ? 'earn' : 'spend', n: ++counter.current })
    const [cx, cy] = origin ? center(origin) : [innerWidth / 2, innerHeight / 2]
    if (income) {
      confetti(cx, cy, 38)
      if (items.length === 1) floatText(cx, cy, money(x.amt, true), true)
      sfx.earn()
    } else {
      coins(cx, cy, 4)
      floatText(cx, cy, money(-x.amt))
      sfx.spend()
    }
    try { navigator.vibrate?.(12) } catch { /* not supported */ }
    showToast(opts.toast ?? <>{x.label} <Num n={signedAmt(x)} signed /></>, items.map((i) => i.id))
  }
  const log = (specs, origin, opts) => {
    const { state: next, items } = addTxs(stateRef.current, specs)
    apply(next)
    afterAdd(items, origin, opts)
  }

  const onQuick = (c, el) => {
    flash(el, 'pop', 500)
    log([{ t: 'e', amt: c.amt, cat: c.cat, label: c.label }], el)
  }
  const onRepeat = (el) => {
    const l = stateRef.current.tx[stateRef.current.tx.length - 1]
    if (!l) return
    flash(el, 'pop', 500)
    log([{ t: l.t, amt: l.amt, cat: l.cat, label: l.label }], el)
  }
  const onRec = (r, el) => {
    if (isDone(r)) { sfx.nope(); flash(el, 'pop', 400); showToast('כבר נוסף החודש. אפשר לבטל ב"מהלכים אחרונים"'); return }
    log([{ t: r.t, amt: r.amt, cat: r.cat, label: r.label, rid: r.id }], el, { pop: r.id })
  }
  const onAddSubmit = (spec) => log([spec], document.getElementById('balance'))
  const onImport = (rows) => {
    const b = Date.now()
    const specs = [...rows].sort((x, y) => x.ts - y.ts).map((r) => ({ t: r.t, amt: r.amt, cat: r.cat, label: r.label, ts: r.ts, b }))
    log(specs, document.getElementById('status'), { toast: `יובאו ${specs.length} תנועות` })
  }

  /* undo */
  const undoIds = (ids) => {
    const cur = stateRef.current, set = new Set(ids), removed = cur.tx.filter((x) => set.has(x.id))
    if (!removed.length) return
    apply({ ...cur, tx: cur.tx.filter((x) => !set.has(x.id)) })
    sfx.undo()
    setPulse({ kind: 'undo', n: ++counter.current })
    showToast(removed.length > 1 ? `בוטלו ${removed.length} תנועות` : `בוטל: ${removed[0].label}`)
  }
  const undoLast = () => {
    const tx = stateRef.current.tx, l = tx[tx.length - 1]
    if (!l) return
    undoIds(l.b ? tx.filter((x) => x.b === l.b).map((x) => x.id) : [l.id])
  }

  /* sheets */
  const openSheet = (kind, props = {}) => setSheets((s) => [...s, { key: ++counter.current, kind, props }])
  const closeSheet = (key) => setSheets((s) => s.filter((x) => x.key !== key))

  /* settings actions */
  const actions = {
    setAmount: (kind, id, v) => {
      const cur = stateRef.current, f = (i) => (i.id === id ? { ...i, amt: v } : i)
      apply(kind === 'chip' ? { ...cur, chips: cur.chips.map(f) } : { ...cur, rec: cur.rec.map(f) })
    },
    toggleSound: () => {
      const cur = stateRef.current, next = !cur.sound
      setSoundEnabled(next)
      apply({ ...cur, sound: next })
      if (next) sfx.earn()
    },
    toggleDark: () => {
      const cur = stateRef.current
      apply({ ...cur, dark: !cur.dark })
    },
    toggleDemo: (on) => apply(on ? withDemo(stateRef.current) : withoutDemo(stateRef.current)),
    askReset: () => openSheet('confirm', {
      title: 'לאפס הכל?', text: 'כל התנועות וההגדרות יימחקו מהדפדפן הזה. אי אפשר לבטל.', ok: 'כן, לאפס', danger: true,
      onOk: () => { apply(defaults()); setSheets([]); showToast('הכול אופס. מתחילים מחדש!') },
    }),
  }
  const clearDemo = () => { apply(withoutDemo(stateRef.current)); showToast('נתוני ההדגמה הוסרו. התחילו עם המשכורת!') }
  const toggleSound = () => actions.toggleSound()

  const renderSheet = (sh, close) => {
    switch (sh.kind) {
      case 'add': return <AddSheet close={close} onSubmit={onAddSubmit} />
      case 'settings': return <SettingsSheet state={state} actions={actions} />
      case 'import': return <ImportSheet close={close} existing={state.tx} onImport={onImport} />
      default: return <ConfirmSheet close={close} {...sh.props} />
    }
  }

  const showDemoRibbon = state.demo && state.tx.some((x) => x.demo)

  return (
    <>
      <Sprite />
      <div className="app">
        <header className="top">
          <h1 className="logo" dir="ltr" aria-label="Budgie"><span>B</span><span>u</span><span>d</span><span>g</span><span>i</span><span>e</span></h1>
          <div className="top-actions">
            <button className="round" aria-label="צלילים" aria-pressed={state.sound} onClick={toggleSound}><Icon name={state.sound ? 'vol' : 'mute'} /></button>
            <button className="round" aria-label="ייבוא מדף חשבון" onClick={() => openSheet('import')}><Icon name="upload" /></button>
            <button className="round" aria-label="הגדרות" onClick={() => openSheet('settings')}><Icon name="sliders" /></button>
          </div>
        </header>

        {showDemoRibbon && (
          <div className="ribbon" id="demo-ribbon">
            <span>מצב הדגמה - אלה נתונים לדוגמה</span>
            <button className="btn sm c-pink" onClick={clearDemo}>התחילו מאפס</button>
          </div>
        )}

        <main>
          <StatusCard stats={stats} pulse={pulse} />

          <section className="block" aria-labelledby="h-quick">
            <div className="block-head centered"><div className="block-title"><h2 id="h-quick">הוצאה מהירה</h2><p>לחיצה אחת ונרשם</p></div></div>
            <Tiles chips={state.chips} last={last} onQuick={onQuick} onRepeat={onRepeat} />
          </section>

          <section className="block" aria-labelledby="h-rec">
            <h2 id="h-rec">חוזרים כל חודש</h2>
            <Recurring rec={state.rec} isDone={isDone} nudgeIncome={stats.st === 'empty'} popId={popId} onLog={onRec} />
          </section>

          <section className="block" aria-labelledby="h-moves">
            <div className="block-head">
              <h2 id="h-moves" style={{ textAlign: 'start' }}>מהלכים אחרונים</h2>
              <button className="btn sm c-purple" id="undo-btn" disabled={!last} onClick={undoLast}><Icon name="undo" />ביטול</button>
            </div>
            <Moves tx={state.tx} freshId={freshId} />
          </section>

          <p className="foot">הנתונים נשמרים רק בדפדפן הזה, בלי שרת ובלי חשבון.</p>
        </main>
      </div>

      <button className="fab" aria-label="הוספת הוצאה או הכנסה" onClick={() => openSheet('add')}><Icon name="plus" /></button>
      <Toast toast={toast} shown={toastShown} onUndo={(ids) => { undoIds(ids); setToastShown(false) }} />

      {sheets.map((sh, i) => (
        <Sheet key={sh.key} title={sh.props.title || SHEET_TITLES[sh.kind]} z={50 + i * 2} isTop={i === sheets.length - 1} onClosed={() => closeSheet(sh.key)}>
          {(close) => renderSheet(sh, close)}
        </Sheet>
      ))}
    </>
  )
}
