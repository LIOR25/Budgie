import { r2, sameMonth } from './format'

// Month status. Pace is judged on flexible spending only: fixed bills (cat "bills")
// are removed from both budget and spend, so rent on day 1 doesn't read as overspending.
export function computeStats(tx, now = new Date()) {
  let inc = 0, exp = 0, fixed = 0
  for (const x of tx) {
    if (!sameMonth(x.ts, now)) continue
    if (x.t === 'i') inc += x.amt
    else { exp += x.amt; if (x.cat === 'bills') fixed += x.amt }
  }
  inc = r2(inc); exp = r2(exp); fixed = r2(fixed)
  const dim = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const day = now.getDate(), daysLeft = dim - day + 1, monthFrac = day / dim
  const balance = r2(inc - exp)
  const flexBudget = inc - fixed, flexSpent = exp - fixed
  let st
  if (inc <= 0) st = 'empty'
  else if (balance < 0) st = 'over'
  else {
    const spentPct = flexBudget > 0 ? flexSpent / flexBudget : 1
    st = spentPct < monthFrac * 0.6 ? 'fire' : spentPct < monthFrac * 0.9 ? 'careful' : 'danger'
  }
  const clamp = (v) => Math.max(0, Math.min(1, v))
  return {
    inc, exp, balance, st, daysLeft,
    perDay: balance > 0 && daysLeft > 0 ? Math.round(balance / daysLeft) : 0,
    frac: inc > 0 ? clamp(balance / inc) : 0,
    mark: inc > 0 && flexBudget > 0 ? clamp((flexBudget * (1 - monthFrac)) / inc) : 0,
  }
}
