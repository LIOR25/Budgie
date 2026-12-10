// In-app confirmation (replaces window.confirm).
export default function ConfirmSheet({ close, text, ok, danger, onOk }) {
  return (
    <>
      <p className="ctext">{text}</p>
      <div className="btn-row">
        <button className={`btn ${danger ? 'c-red' : 'c-green'}`} id="confirm-ok" onClick={() => { close(); onOk() }}>{ok}</button>
        <button className="btn off" onClick={close}>ביטול</button>
      </div>
    </>
  )
}
