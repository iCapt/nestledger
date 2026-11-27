// NestLedger seed data — the Alvarez family's November 2026 household ledger.
// Every figure the site shows is computed from these rows (or from what the
// household adds). Nothing is typed in twice: totals, rates and tips all derive
// from this file. Amounts are US dollars; dates are ISO, November 2026.

export const HOUSEHOLD = {
  name: "The Alvarez family",
  members: 4,
  month: "November 2026",
  currency: "USD",
};

// Budget envelopes: what the family planned to spend this month, per category.
export const BUDGETS = [
  { category: "Housing",   limit: 1450, note: "Rent, due the 1st" },
  { category: "Groceries", limit: 820,  note: "Four weekly shops" },
  { category: "Utilities", limit: 210,  note: "Power, water, internet" },
  { category: "Transport", limit: 200,  note: "Bus, train and fuel" },
  { category: "Kids",      limit: 150,  note: "School, clothes, books" },
  { category: "Dining",    limit: 120,  note: "Eating out, twice a month" },
  { category: "Fun",       limit: 100,  note: "Films, games, outings" },
  { category: "Health",    limit: 100,  note: "Pharmacy and check-ups" },
  { category: "Savings",   limit: 600,  note: "Flight fund deposits" },
];

// Past months, for the trend chart (income and spending). November itself is
// computed live from the ledger, so the trend always agrees with this month.
export const PAST_MONTHS = [
  { month: "Jun 2026", income: 4800, spent: 3120 },
  { month: "Jul 2026", income: 4850, spent: 3265 },
  { month: "Aug 2026", income: 4800, spent: 3090 },
  { month: "Sep 2026", income: 4850, spent: 3180 },
  { month: "Oct 2026", income: 4850, spent: 3405 },
];

// The household's bills. The four already paid match transactions in the
// ledger (same amounts, same dates); the two unpaid are still to come.
// category is the ledger category a payment lands in when marked paid.
export const BILLS = [
  { id: "b01", name: "Rent",            amount: 1450.00, due: "2026-11-01", category: "Housing",   paid: "2026-11-01" },
  { id: "b02", name: "Electric",        amount: 86.40,   due: "2026-11-05", category: "Utilities", paid: "2026-11-03" },
  { id: "b03", name: "Internet",        amount: 59.00,   due: "2026-11-10", category: "Utilities", paid: "2026-11-09" },
  { id: "b04", name: "Water",           amount: 42.30,   due: "2026-11-19", category: "Utilities", paid: "2026-11-17" },
  { id: "b05", name: "Streaming",       amount: 15.99,   due: "2026-11-28", category: "Fun",       paid: null },
  { id: "b06", name: "Home insurance",  amount: 95.00,   due: "2026-11-30", category: "Housing",   paid: null },
];

// The rainy-day pot: what the family had already set aside before November,
// toward a $6,000 goal (about two months of essentials). Like the flight's
// priorSaved, it is seed data — the ledger starts from it, it is not typed in.
export const EMERGENCY_FUND = { target: 6000, saved: 1850 };

// The Savings Flight: one shared pot, saved toward a real family trip.
// priorSaved is what the family had already put aside before November.
export const FLIGHT = {
  priorSaved: 816,
  destinations: [
    { id: "bali",   name: "Bali, Indonesia", cost: 2400, nights: 12, note: "Beach house, four seats" },
    { id: "lisbon", name: "Lisbon, Portugal", cost: 3100, nights: 10, note: "Trams, tiles and custard tarts" },
    { id: "kyoto",  name: "Kyoto, Japan", cost: 3800, nights: 11, note: "Temples, trains and autumn leaves" },
  ],
  defaultDestination: "bali",
};

// Milestones along the route. The plane reaches one each time the saved share
// passes its threshold; crossing one earns a toast on the flight page.
export const MILESTONES = [
  { pct: 10,  name: "Check-in",  blurb: "Bags packed, seats picked." },
  { pct: 25,  name: "Boarding",  blurb: "Passports out, shoes off." },
  { pct: 50,  name: "Takeoff",   blurb: "Wheels up — halfway there." },
  { pct: 75,  name: "Cruising",  blurb: "Above the clouds, nearly home." },
  { pct: 100, name: "Landing",   blurb: "Welcome to Bali. Trip paid for." },
];

// Free joys: the things that made November good and cost exactly $0.
export const JOYS = [
  { date: "2026-11-02", title: "Family walk in the park", detail: "Two hours, four pairs of shoes, one very happy dog." },
  { date: "2026-11-08", title: "Home-cooked Sunday dinner", detail: "Grandma's stew, bread from the oven, everyone at the table." },
  { date: "2026-11-09", title: "Library books for the kids", detail: "Six books, zero dollars, three already finished." },
  { date: "2026-11-15", title: "Board-game night", detail: "Maya won. Nobody is talking about it. Except Maya." },
  { date: "2026-11-21", title: "Sunset picnic on the balcony", detail: "Leftovers, lemonade, and the best seat in the house." },
  { date: "2026-11-23", title: "Baking bread together", detail: "Flour everywhere. Worth every crumb." },
];

// The ledger itself. type is "income" or "expense"; flight marks the deposits
// that feed the Savings Flight pot. 30 rows: 3 income, 27 spending.
export const TRANSACTIONS = [
  { id: "t01", date: "2026-11-01", type: "expense", category: "Housing",   amount: 1450.00, note: "November rent" },
  { id: "t02", date: "2026-11-02", type: "expense", category: "Groceries", amount: 142.30,  note: "Weekly shop — market" },
  { id: "t03", date: "2026-11-03", type: "income",  category: "Income",    amount: 4200.00, note: "Salary — Maya Alvarez" },
  { id: "t04", date: "2026-11-03", type: "expense", category: "Utilities", amount: 86.40,   note: "Electric bill" },
  { id: "t05", date: "2026-11-04", type: "expense", category: "Transport", amount: 64.00,   note: "Monthly bus passes" },
  { id: "t06", date: "2026-11-05", type: "expense", category: "Savings",   amount: 220.00,  note: "Flight fund deposit", flight: true },
  { id: "t07", date: "2026-11-06", type: "expense", category: "Groceries", amount: 118.75,  note: "Weekly shop — supermarket" },
  { id: "t08", date: "2026-11-07", type: "expense", category: "Kids",      amount: 38.50,   note: "School lunch money" },
  { id: "t09", date: "2026-11-08", type: "expense", category: "Fun",       amount: 32.00,   note: "Movie night, four tickets" },
  { id: "t10", date: "2026-11-09", type: "expense", category: "Utilities", amount: 59.00,   note: "Internet" },
  { id: "t11", date: "2026-11-10", type: "expense", category: "Transport", amount: 41.20,   note: "Fuel" },
  { id: "t12", date: "2026-11-11", type: "expense", category: "Dining",    amount: 54.60,   note: "Dinner out — birthdays" },
  { id: "t13", date: "2026-11-12", type: "income",  category: "Income",    amount: 450.00,  note: "Freelance design work" },
  { id: "t14", date: "2026-11-12", type: "expense", category: "Savings",   amount: 180.00,  note: "Flight fund deposit", flight: true },
  { id: "t15", date: "2026-11-13", type: "expense", category: "Groceries", amount: 131.45,  note: "Weekly shop — market" },
  { id: "t16", date: "2026-11-14", type: "expense", category: "Health",    amount: 27.90,   note: "Pharmacy" },
  { id: "t17", date: "2026-11-15", type: "expense", category: "Kids",      amount: 46.00,   note: "Kids' shoes" },
  { id: "t18", date: "2026-11-16", type: "expense", category: "Groceries", amount: 96.80,   note: "Weekly shop — supermarket" },
  { id: "t19", date: "2026-11-17", type: "expense", category: "Utilities", amount: 42.30,   note: "Water bill" },
  { id: "t20", date: "2026-11-18", type: "income",  category: "Income",    amount: 200.00,  note: "Tax refund" },
  { id: "t21", date: "2026-11-18", type: "expense", category: "Savings",   amount: 150.00,  note: "Flight fund deposit", flight: true },
  { id: "t22", date: "2026-11-19", type: "expense", category: "Groceries", amount: 124.60,  note: "Weekly shop — market" },
  { id: "t23", date: "2026-11-20", type: "expense", category: "Transport", amount: 38.00,   note: "Train tickets" },
  { id: "t24", date: "2026-11-21", type: "expense", category: "Dining",    amount: 28.40,   note: "Pizza night" },
  { id: "t25", date: "2026-11-22", type: "expense", category: "Kids",      amount: 22.75,   note: "Books for the kids" },
  { id: "t26", date: "2026-11-23", type: "expense", category: "Groceries", amount: 108.90,  note: "Weekly shop — supermarket" },
  { id: "t27", date: "2026-11-24", type: "expense", category: "Transport", amount: 35.60,   note: "Fuel" },
  { id: "t28", date: "2026-11-25", type: "expense", category: "Savings",   amount: 120.00,  note: "Flight fund deposit", flight: true },
  { id: "t29", date: "2026-11-26", type: "expense", category: "Groceries", amount: 97.55,   note: "Weekly shop — market" },
  { id: "t30", date: "2026-11-27", type: "expense", category: "Groceries", amount: 43.20,   note: "Farmers market" },
];

// Category colours, shared by charts, envelopes and the transaction list.
export const CATEGORY_COLORS = {
  Housing: "#14524a", Groceries: "#d96c3f", Utilities: "#e8a94c",
  Transport: "#7a9e7e", Kids: "#c97b9b", Dining: "#8a6fb8",
  Fun: "#4f8a9b", Health: "#b0893c", Savings: "#2e7d6b", Income: "#14524a",
};
