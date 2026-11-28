// Ledger math: every number the site shows is computed here from data.js, so
// no figure is typed twice. User changes (added transactions, bills marked
// paid) live in localStorage and are merged in on load.

import {
  BILLS,
  ENVELOPES,
  FLIGHT,
  GOALS,
  INCOME,
  INCOME_MONTHLY,
  MONTH_DAYS,
  OCT_BY_CATEGORY,
  PAST_MONTHS,
  TRANSACTIONS,
} from './data.js';

const STORE_KEY = 'nestledger-v3';

// November 2026 is month index 0 for goal dates. Adding n months moves
// forward from there.
const BASE_YEAR = 2026;
const BASE_MONTH = 10;

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function monthLabel(monthsAhead) {
  const total = BASE_YEAR * 12 + BASE_MONTH + monthsAhead;
  const year = Math.floor(total / 12);
  const month = total % 12;
  return `${MONTH_NAMES[month]} ${year}`;
}

export function money(n) {
  const sign = n < 0 ? '-' : '';
  const abs = Math.round(Math.abs(n));
  return `${sign}$${abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

export function pct(n, digits = 1) {
  return `${(n * 100).toFixed(digits)}%`;
}

// Stored user state: transactions the household adds, and bills whose paid
// state changed from the ledger. Stored state never overwrites the ledger.
export function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return { added: [], billsPaid: {} };
    const parsed = JSON.parse(raw);
    return {
      added: Array.isArray(parsed.added) ? parsed.added : [],
      billsPaid: parsed.billsPaid && typeof parsed.billsPaid === 'object' ? parsed.billsPaid : {},
    };
  } catch {
    return { added: [], billsPaid: {} };
  }
}

export function saveStore(store) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    // Private mode or full storage: the site keeps working, the change
    // just does not survive a reload.
  }
}

export function allTransactions(store) {
  const added = (store.added || []).map((t) => ({ ...t, added: true }));
  return [...TRANSACTIONS, ...added];
}

export function allIncome(store) {
  return INCOME;
}

export function spentByCategory(transactions) {
  const out = {};
  for (const env of ENVELOPES) out[env.id] = 0;
  for (const t of transactions) {
    if (out[t.cat] === undefined) out[t.cat] = 0;
    out[t.cat] += t.amount;
  }
  return out;
}

export function totals(store) {
  const txns = allTransactions(store);
  const spent = txns.reduce((sum, t) => sum + t.amount, 0);
  const income = INCOME.reduce((sum, i) => sum + i.amount, 0);
  const remainder = income - spent;
  return { income, spent, remainder, rate: income > 0 ? remainder / income : 0 };
}

export function envelopeStatus(store) {
  const byCat = spentByCategory(allTransactions(store));
  return ENVELOPES.map((env) => {
    const spent = byCat[env.id] || 0;
    return { ...env, spent, left: env.budget - spent, used: env.budget > 0 ? spent / env.budget : 0 };
  });
}

export function billsWithState(store) {
  return BILLS.map((bill) => {
    const override = store.billsPaid ? store.billsPaid[bill.id] : undefined;
    const paidDay = override === undefined ? bill.paidDay : override;
    return { ...bill, paidDay };
  });
}

export function unpaidBills(store) {
  return billsWithState(store).filter((b) => b.paidDay === null);
}

export function octVsNov(store) {
  const byCat = spentByCategory(allTransactions(store));
  return OCT_BY_CATEGORY.map((row) => {
    const nov = byCat[row.id] || 0;
    const delta = nov - row.oct;
    return {
      ...row,
      nov,
      delta,
      deltaPct: row.oct > 0 ? delta / row.oct : 0,
      name: (ENVELOPES.find((e) => e.id === row.id) || {}).name || row.id,
    };
  });
}

export function twelveMonths(store) {
  const { spent } = totals(store);
  return [...PAST_MONTHS, { month: 'Nov 2026', income: INCOME_MONTHLY, spent }];
}

// Months until a goal is full at a monthly amount, with an optional lump
// sum added now. Returns whole months (rounded up) and the calendar label.
export function goalFinish(goal, extraMonthly = 0, windfall = 0) {
  const remaining = Math.max(0, goal.target - goal.saved - windfall);
  const monthly = goal.monthly + extraMonthly;
  if (remaining <= 0) return { months: 0, label: 'Done', done: true };
  if (monthly <= 0) return { months: null, label: 'No monthly amount set', done: false };
  const months = Math.ceil(remaining / monthly);
  return { months, label: monthLabel(months), done: false };
}

// Where November's remainder goes: the four goals first, the rest to the
// yearly bills pot (insurance, car, holidays).
export function allocation(store) {
  const { remainder } = totals(store);
  const goalsMonthly = GOALS.reduce((sum, g) => sum + g.monthly, 0);
  const yearlyPot = remainder - goalsMonthly;
  return { remainder, goalsMonthly, yearlyPot };
}

export function flightStatus(store) {
  const flight = FLIGHT.destinations.find((d) => d.id === FLIGHT.current);
  const finish = goalFinish({ ...flight, monthly: FLIGHT.monthly });
  const reached = FLIGHT.milestones.filter((m) => flight.saved >= m.at);
  const next = FLIGHT.milestones.find((m) => flight.saved < m.at) || null;
  return { ...flight, finish, reached, next, progress: flight.saved / flight.target };
}

// What-if planner math: cutting dining out or groceries lowers spending, a
// side gig raises income, and the extra goes to the goal the household
// picks. A windfall is a lump sum added today, not a monthly amount.
export function planWhatIf(store, input) {
  const t = totals(store);
  const extra = (input.diningCut || 0) + (input.groceriesCut || 0) + (input.sideGig || 0);
  const remainder = t.remainder + extra;
  const income = t.income + (input.sideGig || 0);
  const rate = income > 0 ? remainder / income : 0;
  const windfall = input.windfall || 0;
  const target = input.target || 'emergency';
  const toEmergency = target === 'emergency' ? extra : target === 'split' ? extra / 2 : 0;
  const toBali = target === 'bali' ? extra : target === 'split' ? extra / 2 : 0;
  const windEmergency = target === 'emergency' ? windfall : target === 'split' ? windfall / 2 : 0;
  const windBali = target === 'bali' ? windfall : target === 'split' ? windfall / 2 : 0;
  const emergency = GOALS.find((g) => g.id === 'emergency');
  const bali = GOALS.find((g) => g.id === 'bali');
  return {
    extra,
    remainder,
    rate,
    emergency: goalFinish(emergency, toEmergency, windEmergency),
    bali: goalFinish(bali, toBali, windBali),
    base: { remainder: t.remainder, rate: t.rate },
  };
}

// Debt payoff math: simulate month by month, interest first, then the
// payment. If the payment does not cover one month of interest, the balance
// never falls, and the caller says so instead of looping forever.
export function debtPayoff(balance, aprPct, payment) {
  if (!Number.isFinite(balance) || !Number.isFinite(aprPct) || !Number.isFinite(payment) || balance <= 0 || payment <= 0 || aprPct < 0) {
    return { months: null, totalPaid: null, totalInterest: null, never: false, valid: false };
  }
  const r = aprPct / 100 / 12;
  if (r > 0 && payment <= balance * r) {
    return { months: null, totalPaid: null, totalInterest: null, never: true, valid: true, minPayment: Math.floor(balance * r) + 1 };
  }
  let bal = balance;
  let totalPaid = 0;
  let months = 0;
  while (bal > 0 && months < 600) {
    const interest = bal * r;
    const pay = Math.min(payment, bal + interest);
    bal = bal + interest - pay;
    totalPaid += pay;
    months++;
  }
  return { months, totalPaid: Math.round(totalPaid), totalInterest: Math.round(totalPaid - balance), never: false, valid: true };
}

export const DAY_LABEL = (day) => `Nov ${day}`;
export const MONTH_DAYS_COUNT = MONTH_DAYS;
