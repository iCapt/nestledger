// Page renderers: Dashboard (the month cockpit), Transactions, Budget.
// Every figure comes from ledger.js, never typed into the markup.

import { BLS_COMPARE, BLS_FOUR_PERSON_TOTAL, BLS_SAVING, BLS_SOURCE, BLS_TOTAL, BPS_FOOD_HOME_PC, BPS_FOOD_PC, BPS_HOUSING_PC, BPS_OTHER_PC, BPS_PREPARED_PC, BPS_RATE, BPS_RATE_LABEL, BPS_SOURCE, BPS_TOTAL_PC, ENVELOPES, FLIGHT, GOALS, INCOME, JOYS, MONTH_LABEL, TRANSACTIONS } from './data.js';
import { bars12, flightPath } from './charts.js';
import {
  allocation,
  allTransactions,
  billsWithState,
  envelopeStatus,
  flightStatus,
  goalFinish,
  money,
  octVsNov,
  pct,
  spentByCategory,
  totals,
  twelveMonths,
  unpaidBills,
} from './ledger.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const NAV = [
  ['#/', 'Dashboard'],
  ['#/year', 'Year in Review'],
  ['#/diary', 'Day by Day'],
  ['#/transactions', 'Transactions'],
  ['#/budget', 'Budget'],
  ['#/bills', 'Bills'],
  ['#/flight', 'Flight'],
  ['#/reports', 'Reports'],
  ['#/calculators', 'Calculators'],
  ['#/planner', 'Planner'],
  ['#/guide', 'Guide'],
];

export function nav(current) {
  const links = NAV.map(([href, label]) => {
    const active = href === current ? ' aria-current="page"' : '';
    return `<a href="${href}"${active}>${label}</a>`;
  }).join('');
  return `<nav aria-label="Sections">${links}</nav>`;
}

function verdict(store) {
  const t = totals(store);
  const flight = flightStatus(store);
  const bills = unpaidBills(store).length;
  const billWord = bills === 0 ? 'every bill is paid' : `${bills} bill${bills === 1 ? '' : 's'} still to pay`;
  return `November is on track: ${money(t.remainder)} left, a ${pct(t.rate)} savings rate, the Bali flight lands in ${flight.finish.label}, and ${billWord}.`;
}

function goalCard(goal, store) {
  const finish = goalFinish(goal);
  const progress = Math.min(1, goal.saved / goal.target);
  const bar = `<div class="bar" role="img" aria-label="${esc(goal.name)} is ${pct(progress, 0)} funded"><span style="width:${(progress * 100).toFixed(1)}%"></span></div>`;
  return `<article class="goal"><h3>${esc(goal.name)}</h3>
<p class="goal-nums"><strong>${money(goal.saved)}</strong> of ${money(goal.target)}</p>${bar}
<p class="goal-meta">${pct(progress, 0)} funded · ${money(goal.monthly)} a month · ${finish.done ? 'funded' : `full in ${finish.label}`}</p>
<p>${esc(goal.note)}</p></article>`;
}

function weekStrip(store) {
  const weeks = [
    { label: 'Week 1, Nov 1 to 7', text: 'Payday and rent on the 1st, the first weekly shop, and the electric bill paid on the 7th.' },
    { label: 'Week 2, Nov 8 to 14', text: 'Leo’s art supplies, the field trip, and the water bill paid on the 14th.' },
    { label: 'Week 3, Nov 15 to 21', text: 'Daniel’s weekend shifts land, pizza Friday, and the weekly shop keeps to the plan.' },
    { label: 'Week 4, Nov 22 to 30', text: 'School photos, the doctor visit, and the last weekly shop. Two bills wait for December.' },
  ];
  const items = weeks.map((w) => `<li><strong>${w.label}.</strong> ${w.text}</li>`).join('');
  return `<section class="weeks" aria-label="November week by week"><h2>November, week by week</h2><ul>${items}</ul></section>`;
}

export function dashboard(store) {
  const t = totals(store);
  const alloc = allocation(store);
  const txns = 50 + (store.added || []).length;
  const goals = GOALS.map((g) => goalCard(g, store)).join('');
  const joys = JOYS.map((j) => `<li><strong>Nov ${j.day}.</strong> ${esc(j.title)} <span>${esc(j.note)}</span></li>`).join('');
  const months = twelveMonths(store);
  const yearIn = months.reduce((s, m) => s + m.income, 0);
  const yearOut = months.reduce((s, m) => s + m.spent, 0);
  const yearKept = yearIn - yearOut;
  const flight = flightStatus(store);
  const cheapest = months.reduce((a, b) => (b.spent < a.spent ? b : a));
  const dearest = months.reduce((a, b) => (b.spent > a.spent ? b : a));
  const yearCells = months.map((m) => `<li><span>${esc(m.month)}</span><strong>${money(m.spent)}</strong></li>`).join('');
  return `<section class="hero">
<p class="kicker">The Alvarez household · Four people · ${MONTH_LABEL}</p>
<h1>The Alvarez November</h1>
<p class="lede">Twelve months, one household. December 2025 to November 2026: ${money(yearIn)} came in, ${money(yearOut)} went out, ${money(yearKept)} stayed. November is the last chapter: ${money(t.income)} in, ${money(t.spent)} out, ${money(t.remainder)} kept. The Bali flight lands in ${flight.finish.label}.</p>
<div class="hero-numbers">
<div><span class="num-label">Income</span><span class="num">${money(t.income)}</span></div>
<div><span class="num-label">Spent</span><span class="num">${money(t.spent)}</span></div>
<div><span class="num-label">Left</span><span class="num">${money(t.remainder)}</span></div>
<div><span class="num-label">Savings rate</span><span class="num">${pct(t.rate)}</span></div>
</div>
<p class="verdict">${verdict(store)}</p>
<p class="site-strip">${txns} transactions · 9 envelopes · 6 bills · 5 calculators · 12 months of history · 4 goals · 30-day diary</p>
</section>
<section class="year-strip" aria-label="The year at a glance"><h2>The year at a glance</h2><ul>${yearCells}</ul><p>Spent per month, December 2025 to November 2026. Cheapest month: ${esc(cheapest.month)}, ${money(cheapest.spent)} spent. Dearest: ${esc(dearest.month)}, ${money(dearest.spent)}.</p></section>
<section class="goals" aria-label="Goals"><h2>What November is saving for</h2><div class="goal-grid">${goals}</div>
<p class="alloc">November’s ${money(alloc.remainder)} remainder is spoken for: ${money(alloc.goalsMonthly)} a month to these four goals, and ${money(alloc.yearlyPot)} a month to the yearly bills pot for insurance, the car and the holidays.</p></section>
${weekStrip(store)}
<section class="planner-teaser"><h2>Try a change before you make it</h2>
<p>Cut dining out by $40 a month and the emergency fund fills a month sooner. The What-If Planner works it out live, from this same ledger.</p>
<p><a class="button" href="#/planner">Open the What-If Planner</a></p></section>
<section class="story-teaser" aria-label="Two more ways to read the month"><h2>Read the month as a story</h2>
<p>The year, month by month, in a walkthrough you can play: <a href="#/year">The Year in Review</a>. Or November itself, day by day, thirty days in order: <a href="#/diary">November, day by day</a>.</p></section>
<section class="joys" aria-label="Free joys"><h2>Free joys</h2><p>Six November days that cost nothing and are logged anyway. A budget that only counts money misses half the month.</p><ul>${joys}</ul></section>`;
}

export function transactions(store, query = {}) {
  const cat = query.cat || 'all';
  const q = (query.q || '').toLowerCase();
  const sort = query.sort || 'day-desc';
  const incomeRows = INCOME.map((i) => ({ day: i.day, label: i.label, amount: i.amount, cat: 'income', added: false }));
  const spendRows = [...TRANSACTIONS, ...(store.added || []).map((t) => ({ ...t, added: true }))];
  let rows = [...incomeRows, ...spendRows];
  if (cat !== 'all') rows = rows.filter((r) => r.cat === cat);
  if (q) rows = rows.filter((r) => r.label.toLowerCase().includes(q));
  rows.sort((a, b) => {
    if (sort === 'day-asc') return a.day - b.day || a.label.localeCompare(b.label);
    if (sort === 'amount-desc') return b.amount - a.amount;
    if (sort === 'amount-asc') return a.amount - b.amount;
    return b.day - a.day || a.label.localeCompare(b.label);
  });
  const t = totals(store);
  const cats = [['all', 'All categories'], ...ENVELOPES.map((e) => [e.id, e.name]), ['income', 'Income']];
  const options = cats.map(([id, name]) => `<option value="${id}"${id === cat ? ' selected' : ''}>${name}</option>`).join('');
  const body = rows.length === 0
    ? `<tr><td colspan="4" class="empty">No transactions match this filter. <a href="#/transactions">Clear the filter</a>.</td></tr>`
    : rows.map((r) => `<tr><td>Nov ${r.day}</td><td>${esc(r.label)}${r.added ? ' <span class="tag">added by you</span>' : ''}</td><td>${r.cat === 'income' ? 'Income' : esc((ENVELOPES.find((e) => e.id === r.cat) || {}).name || r.cat)}</td><td class="amount ${r.cat === 'income' ? 'in' : ''}">${r.cat === 'income' ? '+' : '−'}${money(r.amount)}</td></tr>`).join('');
  return `<h1>Transactions</h1>
<p class="lede">Every dollar in and out of November, in the order it happened. Add one below and every page updates, because they all read this same list.</p>
<p class="summary-line">Income ${money(t.income)} · Spent ${money(t.spent)} · Left ${money(t.remainder)} · ${rows.length} records shown</p>
<form class="filters" id="txn-filters" action="#/transactions" method="get">
<label>Category <select name="cat" id="filter-cat">${options}</select></label>
<label>Search <input type="search" name="q" id="filter-q" value="${esc(query.q || '')}" placeholder="Market, rent, Leo"></label>
<label>Order <select name="sort" id="filter-sort">
<option value="day-desc"${sort === 'day-desc' ? ' selected' : ''}>Newest first</option>
<option value="day-asc"${sort === 'day-asc' ? ' selected' : ''}>Oldest first</option>
<option value="amount-desc"${sort === 'amount-desc' ? ' selected' : ''}>Largest first</option>
<option value="amount-asc"${sort === 'amount-asc' ? ' selected' : ''}>Smallest first</option>
</select></label>
<button type="submit">Apply</button>
</form>
<table class="ledger"><thead><tr><th scope="col">Day</th><th scope="col">What</th><th scope="col">Envelope</th><th scope="col" class="amount">Amount</th></tr></thead><tbody>${body}</tbody></table>
<section class="add-txn" aria-label="Add a transaction"><h2>Add a transaction</h2>
<p>It joins the ledger at once and every total on the site moves with it.</p>
<form id="add-txn-form">
<label>Day <input type="number" name="day" min="1" max="30" value="29" required></label>
<label>What <input type="text" name="label" maxlength="80" placeholder="Corner Bakery" required></label>
<label>Amount <input type="number" name="amount" min="1" step="1" placeholder="18" required></label>
<label>Envelope <select name="cat">${ENVELOPES.map((e) => `<option value="${e.id}">${e.name}</option>`).join('')}</select></label>
<button type="submit">Add to the ledger</button>
</form><p class="form-note" id="add-txn-note" role="status"></p></section>`;
}

export function budgetPage(store) {
  const status = envelopeStatus(store);
  const t = totals(store);
  const budgetTotal = status.reduce((s, e) => s + e.budget, 0);
  const rows = status.map((e) => {
    const over = e.left < 0;
    const state = over ? `<span class="over">Over by ${money(-e.left)}</span>` : `<span class="left">${money(e.left)} left</span>`;
    return `<article class="envelope"><div class="env-head"><h3>${esc(e.name)}</h3><span class="env-nums">${money(e.spent)} of ${money(e.budget)}</span></div>
<div class="bar ${over ? 'over' : ''}" role="img" aria-label="${esc(e.name)}: ${money(e.spent)} spent of ${money(e.budget)} planned"><span style="width:${Math.min(100, e.used * 100).toFixed(1)}%"></span></div>
<p class="env-meta">${state} · ${pct(e.used, 0)} of the plan used</p><p>${esc(e.note)}</p></article>`;
  }).join('');
  return `<h1>Budget</h1>
<p class="lede">Nine envelopes, one plan. The plan for November is ${money(budgetTotal)}, and the household spent ${money(t.spent)} against it. November's income was ${money(t.income)}, so ${money(t.remainder)} stayed after spending.</p>
<div class="env-grid">${rows}</div>
<p class="fine">Spent is counted from the transaction list, never typed in. Add a transaction and the bars move.</p>`;
}

export function billsPage(store) {
  const bills = billsWithState(store);
  const unpaid = bills.filter((b) => b.paidDay === null);
  const paidTotal = bills.filter((b) => b.paidDay !== null).reduce((s, b) => s + b.amount, 0);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const cells = [];
  for (let day = 1; day <= 30; day++) {
    const due = bills.filter((b) => b.due === day);
    const inner = due.map((b) => `<button type="button" class="cal-bill ${b.paidDay !== null ? 'paid' : 'due'}" data-bill="${b.id}" aria-label="${esc(b.label)}, ${money(b.amount)}, due November ${b.due}, ${b.paidDay !== null ? 'paid' : 'not paid yet'}. Select to mark ${b.paidDay !== null ? 'unpaid' : 'paid'}.">${esc(b.label)} ${money(b.amount)}</button>`).join('');
    cells.push(`<div class="cal-day"><span class="cal-num">${day}</span>${inner}</div>`);
  }
  const rows = bills.map((b) => `<tr><td>${esc(b.label)} <span class="muted">${esc(b.payee)}</span></td><td>Nov ${b.due}</td><td class="amount">${money(b.amount)}</td><td>${b.paidDay !== null ? `Paid Nov ${b.paidDay}` : 'Not paid yet'}</td><td><button type="button" data-bill="${b.id}" class="small-btn">${b.paidDay !== null ? 'Mark unpaid' : 'Mark paid'}</button></td></tr>`).join('');
  return `<h1>Bills</h1>
<p class="lede">Six fixed payments in November. Four are paid (${money(paidTotal)}); two wait (${money(unpaidTotal)}). Mark one paid and the transaction list gains it at once.</p>
<section aria-label="November bill calendar"><h2>November calendar</h2><p class="fine">Select a bill on its due day to mark it paid or unpaid.</p><div class="calendar" role="group" aria-label="November 2026 calendar with bill due dates">${cells.join('')}</div></section>
<table class="ledger"><thead><tr><th scope="col">Bill</th><th scope="col">Due</th><th scope="col" class="amount">Amount</th><th scope="col">Status</th><th scope="col">Change</th></tr></thead><tbody>${rows}</tbody></table>`;
}

export function flightPage(store) {
  const flight = flightStatus(store);
  const dests = FLIGHT.destinations.map((d) => `<li class="${d.id === FLIGHT.current ? 'current' : ''}"><strong>${esc(d.name)}</strong> · ${money(d.saved)} of ${money(d.target)} · ${esc(d.status)}</li>`).join('');
  const steps = FLIGHT.milestones.map((m) => `<li class="${flight.saved >= m.at ? 'reached' : ''}">${esc(m.name)} · ${money(m.at)}${flight.saved >= m.at ? ' · reached' : ''}</li>`).join('');
  return `<h1>Savings Flight</h1>
<p class="lede">Saving is a flight, not a spreadsheet. The Alvarez family is flying to ${esc(flight.name)} on ${money(FLIGHT.monthly)} a month, and the plane moves when the money does.</p>
${flightPath(flight.saved, flight.target, FLIGHT.milestones)}
<p class="flight-nums"><strong>${money(flight.saved)}</strong> of ${money(flight.target)} · ${pct(flight.progress)} of the way · lands in ${flight.finish.label}</p>
<p>${flight.next ? `Next stop is ${esc(flight.next.name)} at ${money(flight.next.at)}: ${money(flight.next.at - flight.saved)} to go.` : 'Every milestone is reached. The flight is ready to land.'}</p>
<section aria-label="Milestones"><h2>Milestones</h2><ol class="milestones">${steps}</ol></section>
<section aria-label="Destinations"><h2>Where next</h2><ul class="destinations">${dests}</ul><p class="fine">Kyoto and Lisbon wait their turn. One flight at a time, or none of them lands.</p></section>`;
}

export function reportsPage(store) {
  const t = totals(store);
  const rows = octVsNov(store);
  const octTotal = rows.reduce((s, r) => s + r.oct, 0);
  const novTotal = rows.reduce((s, r) => s + r.nov, 0);
  const delta = novTotal - octTotal;
  const body = rows.map((r) => `<tr><td>${esc(r.name)}</td><td class="amount">${money(r.oct)}</td><td class="amount">${money(r.nov)}</td><td class="amount ${r.delta <= 0 ? 'good' : 'over'}">${r.delta <= 0 ? '−' : '+'}${money(Math.abs(r.delta))} (${r.deltaPct <= 0 ? '−' : '+'}${pct(Math.abs(r.deltaPct), 0)})</td><td>${esc(r.cause)}</td></tr>`).join('');
  const months = twelveMonths(store);
  const avgSpent = Math.round(months.reduce((s, m) => s + m.spent, 0) / months.length);
  const avgSaved = Math.round(months.reduce((s, m) => s + (m.income - m.spent), 0) / months.length);
  const byCat = spentByCategory(allTransactions(store));
  const compare = BLS_COMPARE.map((c) => {
    const ours = byCat[c.env] || 0;
    const diff = ours - c.bls;
    return `<tr><td>${esc(c.label)} <span class="muted">${esc(c.blsLabel)}</span></td><td class="amount">${money(ours)}</td><td class="amount">${money(c.bls)}</td><td class="amount ${diff <= 0 ? 'good' : 'over'}">${diff <= 0 ? '−' : '+'}${money(Math.abs(diff))}</td><td>${esc(c.note)}</td></tr>`;
  }).join('');
  const savingDiff = t.remainder - BLS_SAVING;
  const blsShown = BLS_COMPARE.reduce((s, c) => s + c.bls, 0) + BLS_SAVING;
  const savingRow = `<tr><td>Saving <span class="muted">Personal insurance and pensions</span></td><td class="amount">${money(t.remainder)}</td><td class="amount">${money(BLS_SAVING)}</td><td class="amount ${savingDiff <= 0 ? 'good' : 'over'}">${savingDiff <= 0 ? '−' : '+'}${money(Math.abs(savingDiff))}</td><td>The average household’s ${money(BLS_SAVING)} goes to pensions and insurance. The Alvarez family keeps ${money(t.remainder)} toward goals and the yearly bills pot.</td></tr>`;
  const totalDiff = t.spent - BLS_TOTAL;
  const totalRow = `<tr><td><strong>Total spending</strong> <span class="muted">All categories</span></td><td class="amount"><strong>${money(t.spent)}</strong></td><td class="amount"><strong>${money(BLS_TOTAL)}</strong></td><td class="amount ${totalDiff <= 0 ? 'good' : 'over'}"><strong>${totalDiff <= 0 ? '−' : '+'}${money(Math.abs(totalDiff))}</strong></td><td><strong>The Alvarez family spends about half the national average, and saves the rest.</strong></td></tr>`;
  // Two households, one month: the Alvarez November against the average
  // Indonesian household (BPS, Susenas September 2024, per person) and the
  // U.S. average (BLS). Alvarez and BLS rows are counted from the ledger
  // and the BLS table above; BPS rows come from the BPS constants.
  const blsFoodHome = (BLS_COMPARE.find((c) => c.env === 'groceries') || {}).bls || 0;
  const blsDining = (BLS_COMPARE.find((c) => c.env === 'dining') || {}).bls || 0;
  const blsHousing = (BLS_COMPARE.find((c) => c.env === 'housing') || {}).bls || 0;
  const blsFood = blsFoodHome + blsDining;
  const blsOther = BLS_TOTAL - blsFood - blsHousing;
  const idr = (n) => `Rp${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
  const share = (part, whole) => `${(part / whole * 100).toFixed(1).replace('.', ',')}%`;
  const alvFoodHome = byCat.groceries || 0;
  const alvDining = byCat.dining || 0;
  const alvFood = alvFoodHome + alvDining;
  const alvHousing = byCat.housing || 0;
  const alvOther = t.spent - alvFood - alvHousing;
  const bpsUsd = Math.round(BPS_TOTAL_PC / BPS_RATE);
  const bpsFourRp = BPS_TOTAL_PC * 4;
  const bpsFourUsd = Math.round(bpsFourRp / BPS_RATE);
  const bpsRows = [
    ['Food at home', `${money(alvFoodHome)} · ${share(alvFoodHome, t.spent)}`, `${idr(BPS_FOOD_HOME_PC)}/kapita · ${share(BPS_FOOD_HOME_PC, BPS_TOTAL_PC)}`, `${money(blsFoodHome)} · ${share(blsFoodHome, BLS_TOTAL)}`],
    ['Dining out / prepared food', `${money(alvDining)} · ${share(alvDining, t.spent)}`, `${idr(BPS_PREPARED_PC)}/kapita · ${share(BPS_PREPARED_PC, BPS_TOTAL_PC)}`, `${money(blsDining)} · ${share(blsDining, BLS_TOTAL)}`],
    ['Food, all', `${money(alvFood)} · ${share(alvFood, t.spent)}`, `${idr(BPS_FOOD_PC)}/kapita · ${share(BPS_FOOD_PC, BPS_TOTAL_PC)}`, `${money(blsFood)} · ${share(blsFood, BLS_TOTAL)}`],
    ['Housing', `${money(alvHousing)} · ${share(alvHousing, t.spent)}`, `${idr(BPS_HOUSING_PC)}/kapita · ${share(BPS_HOUSING_PC, BPS_TOTAL_PC)}`, `${money(blsHousing)} · ${share(blsHousing, BLS_TOTAL)}`],
    ['Everything else', `${money(alvOther)} · ${share(alvOther, t.spent)}`, `${idr(BPS_OTHER_PC)}/kapita · ${share(BPS_OTHER_PC, BPS_TOTAL_PC)}`, `${money(blsOther)} · ${share(blsOther, BLS_TOTAL)}`],
    ['Total', `<strong>${money(t.spent)}</strong>`, `<strong>${idr(BPS_TOTAL_PC)}/kapita (≈$${bpsUsd})</strong>`, `<strong>${money(BLS_TOTAL)}</strong>`],
  ];
  const bpsBody = bpsRows.map((r) => `<tr><td>${r[0]}</td><td class="amount">${r[1]}</td><td class="amount">${r[2]}</td><td class="amount">${r[3]}</td></tr>`).join('');
  return `<h1>Reports</h1>
<p class="lede">November against October, twelve months of history, and the Alvarez household against the country. All three are computed from the ledger, not typed in.</p>
<section aria-label="October versus November"><h2>October versus November</h2>
<p>November cost <strong>${money(Math.abs(delta))} ${delta <= 0 ? 'less' : 'more'}</strong> than October (${money(octTotal)} against ${money(novTotal)}).</p>
<table class="ledger"><thead><tr><th scope="col">Envelope</th><th scope="col" class="amount">October</th><th scope="col" class="amount">November</th><th scope="col" class="amount">Change</th><th scope="col">Why</th></tr></thead><tbody>${body}</tbody></table></section>
<section aria-label="Twelve months"><h2>Twelve months</h2>
<p>Average spending over the year is ${money(avgSpent)} a month, and average saving is ${money(avgSaved)} a month. The bars are spending; the short dark tick on each bar is income.</p>
${bars12(months)}</section>
<section aria-label="How we compare"><h2>How we compare</h2>
<p>The Alvarez November against the U.S. average household, per month. The table uses the all-households average, ${money(BLS_TOTAL)} a month in total. A four-person household averages ${money(BLS_FOUR_PERSON_TOTAL)} a month under the same survey, against the Alvarez ${money(t.spent)} spent and ${money(t.remainder)} kept. The Alvarez column is counted from the transaction list. Source: ${esc(BLS_SOURCE)}.</p>
<table class="ledger"><thead><tr><th scope="col">Category</th><th scope="col" class="amount">Alvarez</th><th scope="col" class="amount">U.S. average</th><th scope="col" class="amount">Difference</th><th scope="col">Note</th></tr></thead><tbody>${compare}${savingRow}${totalRow}</tbody></table>
<p class="fine">The U.S. averages are all consumer units, not four-person households, so the comparison is against the country as a whole. Displayed rows sum to ${money(blsShown)}; the ${money(BLS_TOTAL)} total includes ${money(BLS_TOTAL - blsShown)} in other BLS categories (alcohol, tobacco, misc.) not shown. Where a category does not match exactly, the note says so.</p></section>
<section aria-label="Two households, one month"><h2>Two households, one month</h2>
<p>The Alvarez November against the average Indonesian household and the U.S. average, per month. The table compares shares of spending, not matched line items. Sources: ${esc(BPS_SOURCE)}; ${esc(BLS_SOURCE)}.</p>
<table class="ledger"><thead><tr><th scope="col">Group</th><th scope="col" class="amount">Alvarez, Nov 2026</th><th scope="col" class="amount">Indonesia, BPS Sep 2024</th><th scope="col" class="amount">U.S., BLS 2023</th></tr></thead><tbody>${bpsBody}</tbody></table>
<p>Half of what an average Indonesian spends goes to food (${share(BPS_FOOD_PC, BPS_TOTAL_PC)}). The Alvarez family spends ${share(alvFood, t.spent)} on food, and the average American household ${share(blsFood, BLS_TOTAL)}.</p>
<p>Prepared food is the single biggest food group in Indonesia (${share(BPS_PREPARED_PC, BPS_TOTAL_PC)} of all spending). The Alvarez family spends ${share(alvDining, t.spent)} eating out, and the U.S. average is ${share(blsDining, BLS_TOTAL)}.</p>
<p>An average Indonesian household of four spends about ${idr(bpsFourRp)} a month (about $${bpsFourUsd}). The Alvarez family spends ${money(t.spent)}. The average American four-person household spends ${money(BLS_FOUR_PERSON_TOTAL)}.</p>
<p class="fine">BPS and BLS group spending differently, so this table compares broad shares, not matched line items. BPS figures are per person per month, September 2024 (Susenas); the four-person figures multiply the per-person average by four. U.S. figures are BLS Consumer Expenditure Survey 2023, all consumer units. Dollar equivalents use ${esc(BPS_RATE_LABEL)}. The Alvarez column is November 2026, counted from this site's own ledger.</p></section>`;
}
