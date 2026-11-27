# nestledger

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/iCapt/nestledger/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/iCapt/nestledger/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

NestLedger — a household budget site for a fictional family of four (the Alvarez family, November 2026). It runs entirely offline from its own static files: no framework, no network requests, no build step.

## Run it

```sh
node serve.ts        # http://localhost:8080
```

Open it on a desktop or a phone — the layout adapts. `Reset demo data` in the footer restores the original November ledger.

---

<sub>Entered on [make.fun](https://make.fun/?ref=icapt-2&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>

## What it does

- **Dashboard** — the month at a glance: income, spending, what's left, savings
  rate, where the money went, and the latest transactions.
- **Transactions** — add, edit, delete and filter every dollar in and out.
  Totals everywhere update at once.
- **Budget planner** — nine monthly envelopes with limits you can change; each
  shows spent, left and over/under at a glance.
- **Savings Flight** — the game: the family saves for a real trip, and every
  deposit moves a plane along the route. Altitude is the share saved; five
  milestones (Check-in, Boarding, Takeoff, Cruising, Landing) unlock as the
  plane passes them. Three destinations, one shared pot.
- **Gratitude** — a log of the free joys that cost $0, and a thank-you note to
  whoever reads the site carefully.
- **Reports** — a spending donut, a three-month trend, the biggest envelopes,
  and one tip computed from the real numbers.

## How it works

All figures are computed from one ledger (`app/data.js`) plus whatever the
household adds. Changes are saved in `localStorage`, so they survive a reload
and the site works with no network at all. Charts are hand-drawn SVG
(`app/charts.js`); the flight map is a Bézier arc with the plane placed by
its saved share (`app/flight.js`).
