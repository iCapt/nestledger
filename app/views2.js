// Page renderers: Calculators, What-If Planner, Guide.
// The calculators and the planner compute from the ledger; the guide
// explains the method in the household's own numbers.

import { ENVELOPES, FLIGHT, GOALS, MONTH_DAYS, OCT_BY_CATEGORY } from './data.js';
import { allocation, allTransactions, goalFinish, money, octVsNov, pct, spentByCategory, totals } from './ledger.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

import { planWhatIf } from './ledger.js';

export function calculatorsPage(store) {
  const t = totals(store);
  const bali = GOALS.find((g) => g.id === 'bali');
  const emergency = GOALS.find((g) => g.id === 'emergency');
  const needs = ['housing', 'groceries', 'transport', 'utilities', 'health', 'kids'];
  const wants = ['dining', 'fun', 'household'];
  const byCat = spentByCategory(allTransactions(store));
  const needsActual = needs.reduce((s, id) => s + (byCat[id] || 0), 0);
  const wantsActual = wants.reduce((s, id) => s + (byCat[id] || 0), 0);
  const rule = (share) => Math.round(t.income * share);
  const bar = (actual, target, id) => {
    const w = Math.min(100, (actual / target) * 100);
    return `<div class="bar" role="img" aria-label="${money(actual)} of a ${money(target)} target"><span id="${id}" style="width:${w.toFixed(1)}%"></span></div>`;
  };
  const perDay = ENVELOPES.map((e) => {
    const spent = byCat[e.id] || 0;
    return `<tr><td>${esc(e.name)}</td><td class="amount">${money(spent)}</td><td class="amount">${money(spent / MONTH_DAYS)}</td></tr>`;
  }).join('');
  const presets = [bali, emergency, GOALS.find((g) => g.id === 'laptop'), GOALS.find((g) => g.id === 'gifts')]
    .map((g) => `<button type="button" class="preset" data-target="${g.target}" data-monthly="${g.monthly}" data-saved="${g.saved}">${esc(g.name)}</button>`).join('');
  return `<h1>Calculators</h1>
<p class="lede">Five small tools, all reading the same ledger. No sign-up, no account, nothing leaves the browser.</p>
<section aria-label="Savings target calculator"><h2>How long until I save it?</h2>
<p>Pick a goal or type your own numbers. The date counts from December, one month at a time.</p>
<p class="presets">Start from a goal: ${presets}</p>
<form id="calc-target" class="calc-form">
<label>Target <input type="number" id="ct-target" min="1" step="1" value="${bali.target}" required></label>
<label>Already saved <input type="number" id="ct-saved" min="0" step="1" value="${bali.saved}" required></label>
<label>Per month <input type="number" id="ct-monthly" min="1" step="1" value="${bali.monthly}" required></label>
</form>
<p class="calc-result" id="ct-result" role="status"></p></section>
<section aria-label="Fifty thirty twenty"><h2>50 / 30 / 20 against this November</h2>
<p>The old rule says half the income for needs, thirty percent for wants, twenty percent for saving. November does it differently, and the table shows by how much. Try your own income and the rule column moves.</p>
<form id="calc-rule" class="calc-form">
<label>Monthly income <input type="number" id="cr-income" min="1" step="1" value="${t.income}" required></label>
</form>
<p class="calc-result" id="cr-result" role="status"></p>
<table class="ledger"><thead><tr><th scope="col">Bucket</th><th scope="col" class="amount">Rule says</th><th scope="col" class="amount">November does</th><th scope="col">Reading</th></tr></thead>
<tbody>
<tr><td>Needs</td><td class="amount" id="cr-needs-rule">${money(rule(0.5))}</td><td class="amount">${money(needsActual)}</td><td id="cr-needs-read">Needs run high because rent is fixed at ${money(1450)}.</td></tr>
<tr><td>Wants</td><td class="amount" id="cr-wants-rule">${money(rule(0.3))}</td><td class="amount">${money(wantsActual)}</td><td id="cr-wants-read">Wants run low. The household barely buys fun.</td></tr>
<tr><td>Saving</td><td class="amount" id="cr-saving-rule">${money(rule(0.2))}</td><td class="amount">${money(t.remainder)}</td><td id="cr-saving-read">Saving runs high, which is why the flight moves.</td></tr>
</tbody></table>
<div class="rule-bars"><div><span>Needs</span>${bar(needsActual, rule(0.5), 'cr-needs-bar')}</div><div><span>Wants</span>${bar(wantsActual, rule(0.3), 'cr-wants-bar')}</div><div><span>Saving</span>${bar(t.remainder, rule(0.2), 'cr-saving-bar')}</div></div>
<p class="fine">Needs here counts housing, groceries, transport, utilities, health and school. Wants counts dining out, fun and household. The split is a judgement call, and the table says so.</p></section>
<section aria-label="Cost per day"><h2>What a day costs</h2>
<p>November spending divided by 30 days, envelope by envelope. Groceries are the number to watch: ${money((byCat.groceries || 0) / MONTH_DAYS)} a day feeds four people.</p>
<table class="ledger"><thead><tr><th scope="col">Envelope</th><th scope="col" class="amount">November</th><th scope="col" class="amount">Per day</th></tr></thead><tbody>${perDay}</tbody></table>
<p class="fine">Total: ${money(t.spent)} in November, or ${money(t.spent / MONTH_DAYS)} a day.</p>
<form id="calc-day" class="calc-form">
<label>Try a price <input type="number" id="cd-price" min="1" step="1" value="90" required></label>
</form>
<p class="calc-result" id="cd-result" role="status"></p></section>
<section aria-label="Debt payoff calculator"><h2>When is the debt gone?</h2>
<p>The Alvarez family carries no debt, so this one starts with example numbers. Type your own balance, rate and payment, and it counts the months and the interest.</p>
<form id="calc-debt" class="calc-form">
<label>Balance <input type="number" id="dp-balance" min="1" step="1" value="1200" required></label>
<label>Interest rate, % a year <input type="number" id="dp-apr" min="0" step="0.1" value="19.9" required></label>
<label>Payment per month <input type="number" id="dp-payment" min="1" step="1" value="100" required></label>
</form>
<p class="calc-result" id="dp-result" role="status"></p>
<p class="fine">Interest is counted month by month, payment after interest. The last payment is smaller than the rest, because only what is left is due.</p></section>
<section aria-label="Cut one subscription calculator"><h2>What is one subscription worth?</h2>
<p>Pick a monthly cost and a goal to send it to. The household's own streaming is $15 a month; the rest is yours to try.</p>
<p class="presets">Try: <button type="button" class="preset" data-cost="15">Streaming, $15</button><button type="button" class="preset" data-cost="10">$10 a month</button><button type="button" class="preset" data-cost="25">$25 a month</button></p>
<form id="calc-sub" class="calc-form">
<label>Subscription, per month <input type="number" id="cs-cost" min="1" step="1" value="15" required></label>
<label>Send the saving to <select id="cs-goal">${GOALS.map((g) => `<option value="${g.id}">${esc(g.name)}</option>`).join('')}</select></label>
</form>
<p class="calc-result" id="cs-result" role="status"></p></section>`;
}

export function plannerPage(store) {
  const base = planWhatIf(store, { diningCut: 0, groceriesCut: 0, sideGig: 0, windfall: 0, target: 'emergency' });
  return `<h1>What-If Planner</h1>
<p class="lede">Move a slider and watch the month move with it. Every number below is computed from the same ledger as the rest of the site, so what you see is what the household would actually have.</p>
<section class="planner" aria-label="What-if controls">
<div class="planner-controls">
<label>Dining out, cut by <output id="po-dining">$0</output> a month
<input type="range" id="pi-dining" min="0" max="100" step="5" value="0"></label>
<label>Groceries, cut by <output id="po-groceries">$0</output> a month
<input type="range" id="pi-groceries" min="0" max="100" step="5" value="0"></label>
<label>Side gig, extra <output id="po-gig">$0</output> a month
<input type="range" id="pi-gig" min="0" max="300" step="10" value="0"></label>
<label>One-off windfall <output id="po-windfall">$0</output>
<input type="range" id="pi-windfall" min="0" max="2000" step="50" value="0"></label>
<div class="fieldset"><p class="fieldset-label">Put the extra toward</p>
<label><input type="radio" name="pi-target" value="emergency" checked> Emergency fund</label>
<label><input type="radio" name="pi-target" value="bali"> Bali flight</label>
<label><input type="radio" name="pi-target" value="split"> Split evenly</label>
</div>
</div>
<div class="planner-results" aria-live="polite">
<div><span class="num-label">Left each month</span><span class="num" id="pr-remainder">${money(base.remainder)}</span></div>
<div><span class="num-label">Savings rate</span><span class="num" id="pr-rate">${pct(base.rate)}</span></div>
<div><span class="num-label">Emergency fund full</span><span class="num" id="pr-emergency">${base.emergency.label}</span></div>
<div><span class="num-label">Bali flight lands</span><span class="num" id="pr-bali">${base.bali.label}</span></div>
<p class="planner-note" id="pr-note">Nothing changed yet. Move a slider to see what a small change is worth.</p>
</div>
</section>
<section aria-label="How the planner counts"><h2>How the planner counts</h2>
<p>Cutting dining out or groceries lowers spending, so the remainder grows by the same amount. A side gig raises income, so the remainder grows too. The extra goes to the goal you pick, and the finish dates are worked out from the monthly amount going to each goal. A windfall is a lump sum added today, not a monthly amount.</p>
<p><a href="#/calculators">Check the same numbers in the calculators</a>, or <a href="#/reports">see the month they come from</a>.</p></section>`;
}

export function guidePage(store) {
  const t = totals(store);
  const alloc = allocation(store);
  const byCat = spentByCategory(allTransactions(store));
  const octRows = octVsNov(store);
  const octTotal = octRows.reduce((s, r) => s + r.oct, 0);
  const groceryDay = (byCat.groceries || 0) / MONTH_DAYS;
  // October to November change per envelope, for the tips below.
  const gap = (id) => (octRows.find((r) => r.id === id) || {}).delta || 0;
  return `<h1>Guide</h1>
<p class="lede">How this household runs its month, in plain words. Everything here is how the Alvarez family actually does it, and the numbers are November's own.</p>
<section aria-label="The envelope method"><h2>The envelope method</h2>
<p>At the start of the month, the income is split into nine envelopes, one per part of life. Rent takes the biggest, ${money(1660)}. Groceries take ${money(620)}. The rest is divided the same way, and the plan for November is ${money(3640)} in total.</p>
<p>Money only leaves an envelope. When an envelope is empty, spending in that part of life stops until next month. Nothing is borrowed from another envelope without saying so out loud, and the site shows the transfer. That one rule is the whole method: the plan is written before the month, and the month is lived inside it.</p>
<p>At the end of the month, whatever is left is not spare money. It is spoken for before it arrives: ${money(500)} a month to the emergency fund, ${money(400)} to the Bali flight, ${money(150)} to Maya's laptop, ${money(100)} to holiday gifts, and the rest to the yearly bills pot. November's remainder is ${money(t.remainder)}, and every dollar of it has a job.</p></section>
<section aria-label="How to use the site"><h2>How to use this site</h2>
<ul class="guide-list">
<li><strong>Add a transaction</strong> on the Transactions page. It joins the ledger at once, and the dashboard, the budget bars and the reports all move with it.</li>
<li><strong>Mark a bill paid</strong> on the Bills page, on its calendar day or in the list. The transaction appears in the ledger on the day you mark it.</li>
<li><strong>Check the flight</strong> when you want to see saving as a trip instead of a number. The plane moves when the money does.</li>
<li><strong>Try a change first</strong> in the What-If Planner. Cutting dining out by $40 a month moves the emergency fund a month sooner, and the planner shows it before you commit.</li>
<li><strong>Run the calculators</strong> when a goal changes. The savings target calculator answers in months and a date, not in advice.</li>
</ul></section>
<section aria-label="Five tips from November"><h2>Five tips, from November's own numbers</h2>
<ol class="tips">
<li>One Thai Garden takeout is $31. Skip it once and the Bali flight lands about two days sooner.</li>
<li>Groceries run ${money(groceryDay)} a day for four people. A $40 monthly cut there is three days off the flight.</li>
<li>The phone bill ($85) and the insurance ($210) are the two unpaid bills. Paying them before the 25th keeps December calm.</li>
<li>November cost ${money(octTotal - t.spent)} less than October. The drops came from five envelopes: kids ${money(-gap('kids'))} less, household ${money(-gap('household'))} less, groceries ${money(-gap('groceries'))} less, dining ${money(-gap('dining'))} less and fun ${money(-gap('fun'))} less, partly offset by health ${money(gap('health'))} more and utilities ${money(gap('utilities'))} more.</li>
<li>The yearly bills pot gets ${money(alloc.yearlyPot)} a month. It is the reason a $210 insurance bill is boring instead of a crisis.</li>
</ol></section>`;
}
