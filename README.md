# Budgie

A playful personal income and expense tracker in Hebrew (RTL), styled like a candy-match game: chunky glossy buttons,
bouncy feedback, coins that drop when you spend, confetti when money comes in.

The point: see "how much is left right now" and log money in one tap, with almost no typing.

## Features

- **Right-now status bar** - remaining balance for the month, a coin/life bar with a pace marker, days left, a roughly-per-day figure,
  and a friendly badge (on fire / careful / over budget).
- **One-tap quick expenses** - coffee, treat, groceries, ride, fun (amounts editable in settings), plus "repeat last".
- **One "+" button** for custom amounts or income: tap-to-add pills (+10 / +20 / +50 ...), optional category icon, no required fields.
- **Monthly presets** - salary and monthly bills in one tap, shown as "added this month" afterwards.
- **Paste or load a statement** - CSV / bank / credit card lines (also `;` and tab separated, debit/credit headers, free text like
  `05/12 coffee 15`). Preview, flip expense/income per row, skip rows, duplicates and other-month rows are flagged. Categories are guessed from the description.
- **Last moves + undo** - a strip of recent entries, an undo button, and an undo on every toast (a whole import is undone in one tap).
- **Demo data** on first load so it feels alive; one tap to clear it.
- Everything persists in `localStorage`. No server, no account. Sounds (WebAudio) can be muted.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static site in dist/
npm run preview    # serve the build
```

The build uses a relative base, so `dist/` can be dropped on any static host or folder.
Needs Node 18+.

## How the status is computed

Only the current calendar month counts. Balance = income - expenses. Pace compares how much of the *flexible* budget you spent with how much of
the month has passed; expenses in the "bills" category count as fixed and are left out of that comparison, so paying rent on day 1 does not
look like overspending. The white marker on the bar is where an even pace would put you today.

## Layout

See `CLAUDE.md` for the file map and conventions.

## Before publishing

Open Graph / Twitter tags are in `index.html`, but `og:url` and the absolute `og:image` still need to be added once there is a logo and a URL.
