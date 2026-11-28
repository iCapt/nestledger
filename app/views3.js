// Page renderers: The Year in Review (a twelve-month story walkthrough) and
// November, day by day (a thirty-day diary). Both are the same ledger read
// in a different order: the year reads months, the diary reads days. No
// figure here is invented; every line is computed from the ledger.

import { ENVELOPES, INCOME, JOYS, MONTH_DAYS } from './data.js';
import { allTransactions, flightStatus, money, pct, totals, twelveMonths } from './ledger.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// One month's story, written from its numbers alone. The rank clauses only
// fire when the month actually holds the record, so the lines can never
// claim something the numbers do not support.
function yearStory(months, i, flightLabel) {
  const m = months[i];
  const saved = m.income - m.spent;
  const rate = saved / m.income;
  const avgSpent = Math.round(months.reduce((s, x) => s + x.spent, 0) / months.length);
  const diff = m.spent - avgSpent;
  const cheapest = months.every((x) => x.spent >= m.spent);
  const priciest = months.every((x) => x.spent <= m.spent);
  const bestRate = months.every((x) => (x.income - x.spent) / x.income <= rate);
  const worstRate = months.every((x) => (x.income - x.spent) / x.income >= rate);
  let line = `${m.month} cost ${money(m.spent)} and kept ${money(saved)}, a ${pct(rate)} savings rate. `;
  line += diff === 0
    ? 'That is the year’s average spend.'
    : `That is ${money(Math.abs(diff))} ${diff > 0 ? 'above' : 'below'} the year’s average spend of ${money(avgSpent)}.`;
  if (cheapest) line += ' The cheapest month of the year.';
  if (priciest) line += ' The most expensive month of the year.';
  if (bestRate) line += ' The best savings rate of the year.';
  if (worstRate) line += ' The lowest savings rate of the year.';
  if (i === months.length - 1) line += ` And the Bali flight lands in ${flightLabel}.`;
  return line;
}

export function yearReviewPage(store) {
  const months = twelveMonths(store);
  const flight = flightStatus(store);
  const totalIncome = months.reduce((s, m) => s + m.income, 0);
  const totalSpent = months.reduce((s, m) => s + m.spent, 0);
  const totalSaved = totalIncome - totalSpent;
  const avgSaved = Math.round(totalSaved / months.length);
  const avgRate = totalIncome > 0 ? totalSaved / totalIncome : 0;
  const cheapest = months.reduce((a, b) => (b.spent < a.spent ? b : a));
  const priciest = months.reduce((a, b) => (b.spent > a.spent ? b : a));
  const bestRate = months.reduce((a, b) => (((b.income - b.spent) / b.income) > ((a.income - a.spent) / a.income) ? b : a));

  const cards = months.map((m, i) => {
    const saved = m.income - m.spent;
    const rate = saved / m.income;
    const spentW = Math.min(100, (m.spent / m.income) * 100);
    return `<article class="year-card" data-month="${i}"${i === 0 ? '' : ' hidden'}>
<h3>${esc(m.month)}</h3>
<div class="year-nums">
<div><span class="num-label">Income</span><span class="num">${money(m.income)}</span></div>
<div><span class="num-label">Spent</span><span class="num">${money(m.spent)}</span></div>
<div><span class="num-label">Kept</span><span class="num">${money(saved)}</span></div>
<div><span class="num-label">Savings rate</span><span class="num">${pct(rate)}</span></div>
</div>
<div class="bar" role="img" aria-label="${esc(m.month)}: ${money(m.spent)} spent of ${money(m.income)} income"><span style="width:${spentW.toFixed(1)}%"></span></div>
<p class="year-story">${esc(yearStory(months, i, flight.finish.label))}</p>
</article>`;
  }).join('');

  const dots = months.map((m, i) => `<button type="button" class="year-dot" data-month="${i}" aria-label="Go to ${esc(m.month)}"${i === 0 ? ' aria-current="true"' : ''}></button>`).join('');

  const grid = months.map((m, i) => {
    const saved = m.income - m.spent;
    const rate = saved / m.income;
    return `<li><button type="button" class="year-jump" data-month="${i}"><strong>${esc(m.month)}</strong><span>${money(m.spent)} spent</span><span>${money(saved)} kept · ${pct(rate)}</span></button></li>`;
  }).join('');

  return `<h1>The Year in Review</h1>
<p class="lede">Twelve months, one story. December 2025 to November 2026, month by month. Press play and the year walks past, or pick a month below and jump straight to it.</p>
<section class="year-player" aria-label="Year in Review player">
<div class="year-stage">${cards}</div>
<p class="year-count" id="year-count">Month 1 of 12 · December 2025</p>
<div class="year-controls">
<button type="button" id="year-prev" class="small-btn">Previous month</button>
<button type="button" id="year-play" class="small-btn">Pause</button>
<button type="button" id="year-next" class="small-btn">Next month</button>
</div>
<div class="year-dots" role="group" aria-label="Months">${dots}</div>
</section>
<section aria-label="All twelve months"><h2>All twelve months</h2>
<p>Every month of the year at a glance. Select one to read its story above.</p>
<ol class="year-grid">${grid}</ol></section>
<section aria-label="The year in numbers"><h2>The year in numbers</h2>
<p>Twelve months of income came to ${money(totalIncome)}. Twelve months of spending came to ${money(totalSpent)}. The family kept ${money(totalSaved)}, or ${money(avgSaved)} a month, a ${pct(avgRate)} savings rate for the year. The cheapest month was ${esc(cheapest.month)} at ${money(cheapest.spent)}; the most expensive was ${esc(priciest.month)} at ${money(priciest.spent)}; the best savings rate was ${esc(bestRate.month)} at ${pct((bestRate.income - bestRate.spent) / bestRate.income)}.</p>
<p><a href="#/reports">See the same twelve months as a chart</a>, or <a href="#/diary">read November day by day</a>.</p></section>`;
}

export function diaryPage(store) {
  const t = totals(store);
  const txns = allTransactions(store);
  const byDay = new Map();
  for (const txn of txns) {
    if (!byDay.has(txn.day)) byDay.set(txn.day, []);
    byDay.get(txn.day).push({ kind: 'spend', label: txn.label, amount: txn.amount, cat: txn.cat });
  }
  for (const inc of INCOME) {
    if (!byDay.has(inc.day)) byDay.set(inc.day, []);
    byDay.get(inc.day).push({ kind: 'income', label: inc.label, amount: inc.amount, cat: 'income' });
  }
  for (const joy of JOYS) {
    if (!byDay.has(joy.day)) byDay.set(joy.day, []);
    byDay.get(joy.day).push({ kind: 'joy', label: joy.title, amount: 0, cat: 'joy', note: joy.note });
  }

  let running = 0;
  const days = [];
  for (let day = 1; day <= MONTH_DAYS; day++) {
    const entries = byDay.get(day) || [];
    const spentToday = entries.filter((e) => e.kind === 'spend').reduce((s, e) => s + e.amount, 0);
    running += spentToday;
    const weekday = WEEKDAYS[new Date(2026, 10, day).getDay()];
    const items = entries.length === 0
      ? '<li class="diary-quiet">A quiet day. Nothing left the ledger.</li>'
      : entries.map((e) => {
        if (e.kind === 'income') return `<li><strong>${esc(e.label)}</strong> · +${money(e.amount)} <span class="muted">Income</span></li>`;
        if (e.kind === 'joy') return `<li><strong>${esc(e.label)}</strong> · cost nothing <span class="muted">${esc(e.note || '')}</span></li>`;
        const env = (ENVELOPES.find((x) => x.id === e.cat) || {}).name || e.cat;
        return `<li><strong>${esc(e.label)}</strong> · ${money(e.amount)} <span class="muted">${esc(env)}</span></li>`;
      }).join('');
    days.push(`<li class="diary-day"><h2>Nov ${day}, ${weekday}</h2>
<p class="diary-total">Spent ${money(spentToday)} today · ${money(running)} so far this month</p>
<ul>${items}</ul></li>`);
  }

  return `<h1>November, day by day</h1>
<p class="lede">Thirty days, fifty records. Each day below is what the ledger says happened, nothing added, nothing smoothed. The running total is spending only; income and free joys are listed on their day too.</p>
<p class="summary-line">Income ${money(t.income)} · Spent ${money(t.spent)} · Left ${money(t.remainder)} · ${txns.length + INCOME.length} records in November</p>
<ol class="diary">${days.join('')}</ol>`;
}
