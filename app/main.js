// Router and wiring: eleven hash routes, and every control on every page.
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { BILLS, ENVELOPES, GOALS, MONTH_DAYS } from './data.js';
import { allTransactions, debtPayoff, goalFinish, loadStore, money, monthLabel, pct, planWhatIf, saveStore, spentByCategory, totals } from './ledger.js';
import { billsPage, budgetPage, dashboard, flightPage, nav, reportsPage, transactions } from './views.js';
import { calculatorsPage, guidePage, plannerPage } from './views2.js';
import { diaryPage, yearReviewPage } from './views3.js';

const app = document.getElementById('app');
const TITLE = 'NestLedger';
let store = loadStore();
let yearTimer = null;

// The household marks a bill paid on the last day the ledger covers.
const TODAY = 29;

const ROUTES = [
  { path: '/', title: 'The Alvarez November', render: () => dashboard(store) },
  { path: '/year', title: 'The Year in Review', render: () => yearReviewPage(store) },
  { path: '/diary', title: 'November, day by day', render: () => diaryPage(store) },
  { path: '/transactions', title: 'Transactions', render: (q) => transactions(store, q) },
  { path: '/budget', title: 'Budget', render: () => budgetPage(store) },
  { path: '/bills', title: 'Bills', render: () => billsPage(store) },
  { path: '/flight', title: 'Savings Flight', render: () => flightPage(store) },
  { path: '/reports', title: 'Reports', render: () => reportsPage(store) },
  { path: '/calculators', title: 'Calculators', render: () => calculatorsPage(store) },
  { path: '/planner', title: 'What-If Planner', render: () => plannerPage(store) },
  { path: '/guide', title: 'Guide', render: () => guidePage(store) },
];

function parseHash() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = raw.split('?');
  const path = pathPart || '/';
  const query = {};
  if (queryPart) {
    for (const pair of queryPart.split('&')) {
      const [k, v] = pair.split('=');
      if (k) query[decodeURIComponent(k)] = decodeURIComponent(v || '');
    }
  }
  return { path, query };
}

function missingPage(path) {
  return `<h1>Not found</h1><p>There is no page at ${path}. <a href="#/">Back to the dashboard</a>.</p>`;
}

function render() {
  window.__shotReady = false;
  if (yearTimer !== null) {
    clearInterval(yearTimer);
    yearTimer = null;
  }
  const { path, query } = parseHash();
  const route = ROUTES.find((r) => r.path === path);
  const current = route ? `#${path}` : '#/';
  document.title = `${route ? route.title : 'Not found'} | ${TITLE}`;
  app.innerHTML = `<header class="site-head"><a class="brand" href="#/">${TITLE}</a>${nav(current)}</header>` +
    `<main>${route ? route.render(query) : missingPage(path)}</main>` +
    `<footer><p>NestLedger follows one household, the Alvarez family, through November 2026. Every figure comes from a single ledger of 50 records, and the site works offline: nothing it runs, styles or shows loads over the network.</p><p><a href="#/guide">How the household runs its month</a> · <a href="https://make.fun/bounty/best-household-budget-site-20261126-1457">The make.fun bounty this entry is for</a></p></footer>`;
  wire(path);
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function rerender() {
  store = loadStore();
  render();
}

function wire(path) {
  if (path === '/transactions') wireTransactions();
  if (path === '/bills') wireBills();
  if (path === '/year') wireYear();
  if (path === '/calculators') wireCalculators();
  if (path === '/planner') wirePlanner();
}

function wireYear() {
  const cards = [...app.querySelectorAll('.year-card')];
  const dots = [...app.querySelectorAll('.year-dot')];
  const jumps = [...app.querySelectorAll('.year-jump')];
  const count = document.getElementById('year-count');
  const playBtn = document.getElementById('year-play');
  if (cards.length === 0 || !playBtn) return;
  const labels = cards.map((c) => c.querySelector('h3').textContent);
  let index = 0;
  let playing = true;
  const show = (i) => {
    index = Math.max(0, Math.min(cards.length - 1, i));
    cards.forEach((c, k) => { c.hidden = k !== index; });
    dots.forEach((d, k) => {
      if (k === index) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
    count.textContent = `Month ${index + 1} of ${cards.length} · ${labels[index]}`;
  };
  const stop = () => {
    if (yearTimer !== null) {
      clearInterval(yearTimer);
      yearTimer = null;
    }
    playing = false;
    playBtn.textContent = index >= cards.length - 1 ? 'Replay' : 'Play';
  };
  const start = () => {
    if (index >= cards.length - 1) show(0);
    playing = true;
    playBtn.textContent = 'Pause';
    yearTimer = setInterval(() => {
      if (index >= cards.length - 1) {
        stop();
        return;
      }
      show(index + 1);
    }, 3000);
  };
  document.getElementById('year-prev').addEventListener('click', () => { stop(); show(index - 1); });
  document.getElementById('year-next').addEventListener('click', () => { stop(); show(index + 1); });
  playBtn.addEventListener('click', () => { if (playing) stop(); else start(); });
  dots.forEach((d) => d.addEventListener('click', () => { stop(); show(Number(d.getAttribute('data-month'))); }));
  jumps.forEach((j) => j.addEventListener('click', () => { stop(); show(Number(j.getAttribute('data-month'))); }));
  // Arrow keys move between months when the player has focus.
  app.querySelector('.year-player').addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); stop(); show(index + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); stop(); show(index - 1); }
  });
  // Autoplay starts on arrival, unless the reader asked for less motion.
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) start();
  else stop();
}

function wireTransactions() {
  const form = document.getElementById('add-txn-form');
  if (!form) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const day = Number(data.get('day'));
    const label = String(data.get('label') || '').trim();
    const amount = Number(data.get('amount'));
    const cat = String(data.get('cat') || '');
    const note = document.getElementById('add-txn-note');
    const validCat = ENVELOPES.some((e) => e.id === cat);
    if (!Number.isInteger(day) || day < 1 || day > 30 || !label || !Number.isFinite(amount) || amount <= 0 || !validCat) {
      note.textContent = 'Check the fields: a day from 1 to 30, a short description, an amount above $0, and an envelope.';
      return;
    }
    const fresh = loadStore();
    fresh.added.push({ day, label, amount: Math.round(amount), cat });
    saveStore(fresh);
    store = fresh;
    render();
    const after = document.getElementById('add-txn-note');
    if (after) after.textContent = `Added: ${label}, ${money(amount)}, Nov ${day}. Every total on the site moved with it.`;
  });
}

function wireBills() {
  const buttons = app.querySelectorAll('[data-bill]');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-bill');
      const fresh = loadStore();
      const bill = BILLS.find((b) => b.id === id);
      if (!bill) return;
      const current = fresh.billsPaid[id];
      const paidNow = current === undefined ? bill.paidDay : current;
      fresh.billsPaid[id] = paidNow === null ? TODAY : null;
      saveStore(fresh);
      store = fresh;
      render();
    });
  });
}

function wireCalculators() {
  const target = document.getElementById('ct-target');
  const saved = document.getElementById('ct-saved');
  const monthly = document.getElementById('ct-monthly');
  const result = document.getElementById('ct-result');
  if (!target || !saved || !monthly || !result) return;
  const compute = () => {
    const t = Number(target.value);
    const s = Number(saved.value);
    const m = Number(monthly.value);
    if (!Number.isFinite(t) || !Number.isFinite(s) || !Number.isFinite(m) || t <= 0 || m <= 0 || s < 0) {
      result.textContent = 'Enter a target above $0, an amount already saved of $0 or more, and a monthly amount above $0.';
      return;
    }
    const remaining = Math.max(0, t - s);
    if (remaining === 0) {
      result.textContent = 'Already there. The target is met.';
      return;
    }
    const months = Math.ceil(remaining / m);
    result.textContent = `${money(remaining)} to go at ${money(m)} a month: ${months} month${months === 1 ? '' : 's'}, done in ${monthLabel(months)}.`;
  };
  [target, saved, monthly].forEach((el) => el.addEventListener('input', compute));
  app.querySelectorAll('.preset').forEach((btn) => {
    btn.addEventListener('click', () => {
      target.value = btn.getAttribute('data-target');
      monthly.value = btn.getAttribute('data-monthly');
      saved.value = btn.getAttribute('data-saved');
      compute();
    });
  });
  compute();

  // Debt payoff: simulate month by month and report the count and the cost.
  const dpBalance = document.getElementById('dp-balance');
  const dpApr = document.getElementById('dp-apr');
  const dpPayment = document.getElementById('dp-payment');
  const dpResult = document.getElementById('dp-result');
  if (dpBalance && dpApr && dpPayment && dpResult) {
    const computeDebt = () => {
      const res = debtPayoff(Number(dpBalance.value), Number(dpApr.value), Number(dpPayment.value));
      if (!res.valid) {
        dpResult.textContent = 'Enter a balance above $0, a rate of 0% or more, and a payment above $0.';
        return;
      }
      if (res.never) {
        dpResult.textContent = `The payment does not cover the interest. Pay at least ${money(res.minPayment)} a month, or the balance never falls.`;
        return;
      }
      dpResult.textContent = `Gone in ${res.months} month${res.months === 1 ? '' : 's'}: ${money(res.totalPaid)} paid in total, ${money(res.totalInterest)} of it interest.`;
    };
    [dpBalance, dpApr, dpPayment].forEach((el) => el.addEventListener('input', computeDebt));
    computeDebt();
  }

  // Cut one subscription: yearly saving, and how much sooner the goal lands.
  const csCost = document.getElementById('cs-cost');
  const csGoal = document.getElementById('cs-goal');
  const csResult = document.getElementById('cs-result');
  if (csCost && csGoal && csResult) {
    const computeSub = () => {
      const cost = Number(csCost.value);
      const goal = GOALS.find((g) => g.id === csGoal.value) || GOALS[0];
      if (!Number.isFinite(cost) || cost <= 0) {
        csResult.textContent = 'Enter a monthly cost above $0.';
        return;
      }
      const base = goalFinish(goal);
      const faster = goalFinish(goal, cost);
      const yearly = Math.round(cost * 12);
      const monthsSaved = base.months !== null && faster.months !== null ? base.months - faster.months : 0;
      csResult.textContent = `Cutting ${money(cost)} a month saves ${money(yearly)} a year. Sent to ${goal.name}, it lands ${monthsSaved > 0 ? `${monthsSaved} month${monthsSaved === 1 ? '' : 's'} sooner, in ${faster.label} instead of ${base.label}` : `in ${faster.label}, the same month. ${money(cost)} a month is not enough to move the date`}.`;
    };
    csCost.addEventListener('input', computeSub);
    csGoal.addEventListener('change', computeSub);
    app.querySelectorAll('section[aria-label="Cut one subscription calculator"] .preset').forEach((btn) => {
      btn.addEventListener('click', () => { csCost.value = btn.getAttribute('data-cost'); computeSub(); });
    });
    computeSub();
  }

  // 50/30/20: the rule column follows the income you type.
  const crIncome = document.getElementById('cr-income');
  const crResult = document.getElementById('cr-result');
  if (crIncome && crResult) {
    const needsIds = ['housing', 'groceries', 'transport', 'utilities', 'health', 'kids'];
    const wantsIds = ['dining', 'fun', 'household'];
    const rent = (BILLS.find((b) => b.id === 'rent') || {}).amount || 1450;
    const verdict = (actual, target) => (actual > target * 1.05 ? 'high' : actual < target * 0.95 ? 'low' : 'even');
    const computeRule = () => {
      const inc = Number(crIncome.value);
      if (!Number.isFinite(inc) || inc <= 0) {
        crResult.textContent = 'Enter a monthly income above $0.';
        return;
      }
      const byCat = spentByCategory(allTransactions(store));
      const needsActual = needsIds.reduce((s, id) => s + (byCat[id] || 0), 0);
      const wantsActual = wantsIds.reduce((s, id) => s + (byCat[id] || 0), 0);
      const savingActual = totals(store).remainder;
      const ruleNeeds = Math.round(inc * 0.5);
      const ruleWants = Math.round(inc * 0.3);
      const ruleSaving = Math.round(inc * 0.2);
      const setCell = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = money(value); };
      setCell('cr-needs-rule', ruleNeeds);
      setCell('cr-wants-rule', ruleWants);
      setCell('cr-saving-rule', ruleSaving);
      const setBar = (id, actual, target) => { const el = document.getElementById(id); if (el) el.style.width = `${Math.min(100, (actual / target) * 100).toFixed(1)}%`; };
      setBar('cr-needs-bar', needsActual, ruleNeeds);
      setBar('cr-wants-bar', wantsActual, ruleWants);
      setBar('cr-saving-bar', savingActual, ruleSaving);
      const setRead = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
      const nv = verdict(needsActual, ruleNeeds);
      setRead('cr-needs-read', nv === 'high' ? `Needs run high because rent is fixed at ${money(rent)}.` : nv === 'low' ? `Needs run low. Rent is fixed at ${money(rent)}, so needs move slowly.` : `Needs run about even. Rent is fixed at ${money(rent)}, and the rest fits the rule.`);
      const wv = verdict(wantsActual, ruleWants);
      setRead('cr-wants-read', wv === 'high' ? 'Wants run high. Fun and dining out add up faster than the rule allows.' : wv === 'low' ? 'Wants run low. The household barely buys fun.' : 'Wants run about even. The household buys fun, but not much.');
      const sv = verdict(savingActual, ruleSaving);
      setRead('cr-saving-read', sv === 'high' ? 'Saving runs high, which is why the flight moves.' : sv === 'low' ? 'Saving runs low, which is why the flight crawls.' : 'Saving runs about even, right on the rule.');
      crResult.textContent = `At ${money(inc)} a month, the rule says ${money(ruleNeeds)} for needs, ${money(ruleWants)} for wants and ${money(ruleSaving)} for saving. November does ${money(needsActual)}, ${money(wantsActual)} and ${money(savingActual)}.`;
    };
    crIncome.addEventListener('input', computeRule);
    computeRule();
  }

  // Cost per day: what a price of your own costs per day.
  const cdPrice = document.getElementById('cd-price');
  const cdResult = document.getElementById('cd-result');
  if (cdPrice && cdResult) {
    const dayMoney = (n) => `$${(Math.round(n * 100) / 100).toFixed(2)}`;
    const computeDay = () => {
      const price = Number(cdPrice.value);
      const daily = totals(store).spent / MONTH_DAYS;
      if (!Number.isFinite(price) || price <= 0) {
        cdResult.textContent = 'Enter a price above $0.';
        return;
      }
      const perDayMonth = price / MONTH_DAYS;
      const perDayYear = price / 365;
      cdResult.textContent = `A ${money(price)} purchase is ${dayMoney(perDayMonth)} a day if it is spread over November, or ${dayMoney(perDayYear)} a day over a year. That is about ${pct(perDayMonth / daily, 0)} of the ${dayMoney(daily)} the household spends in a day.`;
    };
    cdPrice.addEventListener('input', computeDay);
    computeDay();
  }
}

function wirePlanner() {
  const dining = document.getElementById('pi-dining');
  const groceries = document.getElementById('pi-groceries');
  const gig = document.getElementById('pi-gig');
  const windfall = document.getElementById('pi-windfall');
  if (!dining || !groceries || !gig || !windfall) return;
  const update = () => {
    const target = (app.querySelector('input[name="pi-target"]:checked') || {}).value || 'emergency';
    const input = {
      diningCut: Number(dining.value),
      groceriesCut: Number(groceries.value),
      sideGig: Number(gig.value),
      windfall: Number(windfall.value),
      target,
    };
    const plan = planWhatIf(store, input);
    document.getElementById('po-dining').textContent = money(input.diningCut);
    document.getElementById('po-groceries').textContent = money(input.groceriesCut);
    document.getElementById('po-gig').textContent = money(input.sideGig);
    document.getElementById('po-windfall').textContent = money(input.windfall);
    document.getElementById('pr-remainder').textContent = money(plan.remainder);
    document.getElementById('pr-rate').textContent = pct(plan.rate);
    document.getElementById('pr-emergency').textContent = plan.emergency.label;
    document.getElementById('pr-bali').textContent = plan.bali.label;
    const note = document.getElementById('pr-note');
    if (plan.extra === 0 && input.windfall === 0) {
      note.textContent = 'Nothing changed yet. Move a slider to see what a small change is worth.';
    } else {
      const baseEmergency = goalFinish(GOALS.find((g) => g.id === 'emergency'));
      const baseBali = goalFinish(GOALS.find((g) => g.id === 'bali'));
      note.textContent = `That frees ${money(plan.extra)} a month${input.windfall ? ` plus a ${money(input.windfall)} windfall` : ''}. The emergency fund moves from ${baseEmergency.label} to ${plan.emergency.label}, and the Bali flight from ${baseBali.label} to ${plan.bali.label}.`;
    }
  };
  [dining, groceries, gig, windfall].forEach((el) => el.addEventListener('input', update));
  app.querySelectorAll('input[name="pi-target"]').forEach((el) => el.addEventListener('change', update));
  update();
}

window.addEventListener('hashchange', render);
render();
