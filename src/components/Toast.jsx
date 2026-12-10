// Bottom toast with an optional 1-tap undo. Stays mounted so it can animate in and out.
export default function Toast({ toast, shown, onUndo }) {
  return (
    <div className={`toast${shown ? ' show' : ''}`} id="toast" role="status" aria-live="polite">
      <span className="toast-text" id="toast-text">{toast?.content}</span>
      {toast?.ids && <button className="toast-undo" id="toast-undo" onClick={() => onUndo(toast.ids)}>ביטול</button>}
    </div>
  )
}
