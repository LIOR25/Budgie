import { money } from '../lib/format'

// Money amount, forced LTR so the sign and shekel symbol render correctly inside RTL text.
export default function Num({ n, signed }) {
  return <span className="num">{money(n, signed)}</span>
}
