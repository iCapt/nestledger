// The Alvarez November ledger. One household, one month, one set of numbers.
// Every figure on the site is derived from this file, so a change here moves
// every page. Amounts are whole dollars. November 2026 has 30 days.

export const FAMILY = 'Alvarez';
export const MEMBERS = 4;
export const MONTH_LABEL = 'November 2026';
export const MONTH_DAYS = 30;

// Income: three deposits in November. The monthly total is their sum, so
// the two can never disagree.
export const INCOME = [
  { day: 1, label: 'Salary, Maya', amount: 3900 },
  { day: 15, label: 'Weekend shifts, Daniel', amount: 650 },
  { day: 20, label: 'State tax refund', amount: 300 },
];

export const INCOME_MONTHLY = INCOME.reduce((sum, i) => sum + i.amount, 0);

// Envelopes: the monthly plan. Budget is the plan, spent is computed from
// TRANSACTIONS below, so the two can never drift apart in the code.
export const ENVELOPES = [
  { id: 'housing', name: 'Housing', budget: 1660, note: 'Rent plus the yearly home insurance, split by month.' },
  { id: 'groceries', name: 'Groceries', budget: 620, note: 'One weekly shop plus small top-ups.' },
  { id: 'dining', name: 'Dining out', budget: 180, note: 'Pizza Fridays and one takeout a week, at most.' },
  { id: 'transport', name: 'Transport', budget: 240, note: 'Gas for one used car and bus passes for the kids.' },
  { id: 'utilities', name: 'Utilities', budget: 260, note: 'Electric, internet, water and phone.' },
  { id: 'kids', name: 'Kids and school', budget: 260, note: 'Lunches, trips, shoes and supplies.' },
  { id: 'health', name: 'Health', budget: 150, note: 'Copays and the pharmacy.' },
  { id: 'fun', name: 'Fun', budget: 140, note: 'Movie nights, games and one family outing.' },
  { id: 'household', name: 'Household', budget: 130, note: 'Cleaning, paper goods and small fixes.' },
];

// Bills: the six fixed payments of November. Paid bills also appear in
// TRANSACTIONS on the day they were paid. Unpaid bills do not.
export const BILLS = [
  { id: 'rent', label: 'Rent', payee: 'Mr. Hart, landlord', amount: 1450, due: 1, paidDay: 1, cat: 'housing' },
  { id: 'electric', label: 'Electric', payee: 'City Power', amount: 118, due: 8, paidDay: 7, cat: 'utilities' },
  { id: 'internet', label: 'Internet', payee: 'Northline', amount: 79, due: 12, paidDay: 11, cat: 'utilities' },
  { id: 'water', label: 'Water', payee: 'City Water', amount: 46, due: 15, paidDay: 14, cat: 'utilities' },
  { id: 'phone', label: 'Phone', payee: 'Northline Mobile', amount: 85, due: 20, paidDay: null, cat: 'utilities' },
  { id: 'insurance', label: 'Home insurance', payee: 'SafeHome', amount: 210, due: 25, paidDay: null, cat: 'housing' },
];

// Spending: 47 transactions, one per line. Together with the 3 income
// deposits above this is 50 November records.
export const TRANSACTIONS = [
  { day: 1, label: 'Rent, November', amount: 1450, cat: 'housing' },
  { day: 2, label: 'Riverside Market, weekly shop', amount: 86, cat: 'groceries' },
  { day: 2, label: 'Gas, Shell on 5th', amount: 38, cat: 'transport' },
  { day: 3, label: "Pizza Friday, Tony's", amount: 28, cat: 'dining' },
  { day: 3, label: 'Cleaning supplies', amount: 23, cat: 'household' },
  { day: 4, label: 'School lunch card, Sofia', amount: 45, cat: 'kids' },
  { day: 4, label: 'Riverside Market, top-up', amount: 34, cat: 'groceries' },
  { day: 5, label: 'Bus passes, Sofia and Leo', amount: 22, cat: 'transport' },
  { day: 5, label: "Pharmacy, Leo's cough syrup", amount: 18, cat: 'health' },
  { day: 6, label: 'Lunch, Maya and Daniel', amount: 24, cat: 'dining' },
  { day: 6, label: 'Movie night rental', amount: 12, cat: 'fun' },
  { day: 7, label: 'Riverside Market, weekly shop', amount: 80, cat: 'groceries' },
  { day: 7, label: 'Electric, City Power', amount: 118, cat: 'utilities' },
  { day: 8, label: 'Art supplies, Leo', amount: 28, cat: 'kids' },
  { day: 9, label: 'Corner Bakery', amount: 18, cat: 'groceries' },
  { day: 9, label: 'Gas, Shell on 5th', amount: 35, cat: 'transport' },
  { day: 10, label: 'Takeout, Thai Garden', amount: 31, cat: 'dining' },
  { day: 10, label: 'Light bulbs and batteries', amount: 19, cat: 'household' },
  { day: 11, label: 'Riverside Market, top-up', amount: 41, cat: 'groceries' },
  { day: 11, label: 'Internet, Northline', amount: 79, cat: 'utilities' },
  { day: 12, label: 'Field trip, Sofia', amount: 35, cat: 'kids' },
  { day: 12, label: 'Dentist copay, Sofia', amount: 45, cat: 'health' },
  { day: 13, label: "Board game, Leo's birthday", amount: 29, cat: 'fun' },
  { day: 13, label: 'Parking, downtown', amount: 12, cat: 'transport' },
  { day: 14, label: 'Riverside Market, weekly shop', amount: 88, cat: 'groceries' },
  { day: 14, label: 'Water, City Water', amount: 46, cat: 'utilities' },
  { day: 15, label: "Pizza Friday, Tony's", amount: 26, cat: 'dining' },
  { day: 16, label: 'Butcher, Harper and Son', amount: 27, cat: 'groceries' },
  { day: 16, label: 'Gas, Shell on 5th', amount: 41, cat: 'transport' },
  { day: 17, label: 'Kitchen towels', amount: 26, cat: 'household' },
  { day: 18, label: 'Riverside Market, top-up', amount: 38, cat: 'groceries' },
  { day: 18, label: 'New shoes, Leo', amount: 68, cat: 'kids' },
  { day: 19, label: "Cafe, Sofia's birthday treat", amount: 22, cat: 'dining' },
  { day: 19, label: 'Pharmacy, vitamins', amount: 24, cat: 'health' },
  { day: 20, label: 'Bus pass top-up', amount: 18, cat: 'transport' },
  { day: 20, label: 'Streaming, November', amount: 15, cat: 'fun' },
  { day: 21, label: 'Riverside Market, weekly shop', amount: 84, cat: 'groceries' },
  { day: 23, label: 'Corner Bakery', amount: 16, cat: 'groceries' },
  { day: 23, label: 'Gas, Shell on 5th', amount: 36, cat: 'transport' },
  { day: 24, label: 'Takeout, Thai Garden', amount: 19, cat: 'dining' },
  { day: 24, label: 'Mini golf, family', amount: 34, cat: 'fun' },
  { day: 25, label: 'Doctor visit copay, Maya', amount: 48, cat: 'health' },
  { day: 26, label: 'School photos', amount: 42, cat: 'kids' },
  { day: 26, label: 'Paper goods', amount: 21, cat: 'household' },
  { day: 27, label: "Burger joint, Leo's pick", amount: 18, cat: 'dining' },
  { day: 28, label: 'Riverside Market, weekly shop', amount: 79, cat: 'groceries' },
  { day: 28, label: 'Ice cream stop', amount: 11, cat: 'fun' },
];

// October by category, for the October versus November report. October
// spent $3,415 in total; November spent $3,197.
export const OCT_BY_CATEGORY = [
  { id: 'housing', oct: 1450, cause: 'Rent is fixed. The insurance bill lands in November, not October.' },
  { id: 'groceries', oct: 640, cause: 'Two big pantry shops in October. November cooked from the freezer twice a week.' },
  { id: 'dining', oct: 210, cause: 'One fewer takeout night. Pizza Fridays stayed, the Thai delivery went.' },
  { id: 'transport', oct: 205, cause: 'Same driving, one bus pass less.' },
  { id: 'utilities', oct: 228, cause: 'The heating came on in the second week of November.' },
  { id: 'kids', oct: 285, cause: 'October carried the field trip deposit. November was lunches and shoes.' },
  { id: 'health', oct: 95, cause: "Sofia's dentist copay and Maya's checkup both fell in November." },
  { id: 'fun', oct: 160, cause: 'October had the pumpkin patch tickets. November stayed home for movie nights.' },
  { id: 'household', oct: 142, cause: 'October stocked the cleaning cupboard for the season.' },
];

// Twelve months of history: December 2025 through October 2026, plus
// November 2026 which the site computes from TRANSACTIONS.
export const PAST_MONTHS = [
  { month: 'Dec 2025', income: 4850, spent: 3420 },
  { month: 'Jan 2026', income: 4850, spent: 3050 },
  { month: 'Feb 2026', income: 4800, spent: 2980 },
  { month: 'Mar 2026', income: 4850, spent: 3150 },
  { month: 'Apr 2026', income: 4850, spent: 3080 },
  { month: 'May 2026', income: 4800, spent: 3220 },
  { month: 'Jun 2026', income: 4850, spent: 3180 },
  { month: 'Jul 2026', income: 4850, spent: 3310 },
  { month: 'Aug 2026', income: 4800, spent: 3240 },
  { month: 'Sep 2026', income: 4850, spent: 3090 },
  { month: 'Oct 2026', income: 4850, spent: 3415 },
];

// Goals: what the monthly remainder is saved toward. `monthly` is the
// amount set aside for this goal each month. The remainder left after the
// four goals goes to the yearly bills pot.
export const GOALS = [
  { id: 'emergency', name: 'Emergency fund', saved: 1850, target: 6000, monthly: 500, note: 'Six months of rent and bills, for the month nobody plans.' },
  { id: 'bali', name: 'Bali trip', saved: 1386, target: 2400, monthly: 400, note: 'Two weeks in Bali, flights and a small guesthouse by the beach.' },
  { id: 'laptop', name: 'Laptop, Maya', saved: 450, target: 900, monthly: 150, note: "Maya's laptop is eight years old and holds her freelance work." },
  { id: 'gifts', name: 'Holiday gifts', saved: 280, target: 300, monthly: 100, note: 'Gifts for both grandmothers and the kids’ cousins.' },
];

// Savings Flight: the Bali trip as a flight, with five milestones. The
// other two destinations wait their turn.
export const FLIGHT = {
  current: 'bali',
  monthly: 400,
  destinations: [
    { id: 'bali', name: 'Bali', target: 2400, saved: 1386, status: 'Flying now' },
    { id: 'kyoto', name: 'Kyoto', target: 3800, saved: 0, status: 'Next' },
    { id: 'lisbon', name: 'Lisbon', target: 2600, saved: 0, status: 'Later' },
  ],
  milestones: [
    { at: 480, name: 'Takeoff' },
    { at: 960, name: 'Cruising' },
    { at: 1440, name: 'Halfway' },
    { at: 1920, name: 'Descent' },
    { at: 2400, name: 'Landing' },
  ],
};

// Free joys: six November days that cost nothing and are logged anyway.
export const JOYS = [
  { day: 2, title: 'Sunset walk at the river park', note: 'Sofia spotted a heron and Leo tried to copy its walk.' },
  { day: 8, title: 'Library story hour', note: 'Leo came home with three books and read two before bed.' },
  { day: 14, title: 'Home movie night', note: 'Blankets, popcorn from the pantry, nothing spent.' },
  { day: 19, title: 'Board game night', note: 'Leo won twice and insisted the dice were on his side.' },
  { day: 23, title: 'Morning coffee on the porch', note: 'First frost. Maya and Daniel watched the street wake up.' },
  { day: 29, title: 'Picnic by the river', note: 'Sandwiches from home and a paper boat race Leo refuses to lose.' },
];

// How we compare: U.S. monthly averages from the Bureau of Labor Statistics,
// Consumer Expenditure Survey 2023, Report 1112, Table A (all consumer
// units). Monthly figures are the annual averages divided by 12, rounded:
// shelter $15,499 a year, food at home $6,053, food away $3,933, utilities
// $4,625, transportation $13,174, healthcare $6,159, entertainment $3,635,
// apparel $2,041, education $1,656, housekeeping supplies $818, personal
// insurance and pensions $9,556, all spending $77,280. Four-person consumer
// units average $105,683 a year (CES size of consumer unit table), or $8,807
// a month. The Alvarez column is this November's spending, counted from the
// transaction list in the view, never typed here.
export const BLS_SOURCE = 'U.S. Bureau of Labor Statistics, Consumer Expenditure Survey 2023, Report 1112 (category averages) and the CES size of consumer unit table (four-person total)';
export const BLS_FOUR_PERSON_TOTAL = 8807;
export const BLS_TOTAL = 6440;
export const BLS_SAVING = 796;
export const BLS_COMPARE = [
  { label: 'Housing', blsLabel: 'Shelter', env: 'housing', bls: 1292, note: 'City rent runs above the national average.' },
  { label: 'Groceries', blsLabel: 'Food at home', env: 'groceries', bls: 504, note: 'Four mouths, and November stocked the pantry.' },
  { label: 'Dining out', blsLabel: 'Food away from home', env: 'dining', bls: 328, note: 'Pizza Fridays, but the delivery apps stay deleted.' },
  { label: 'Transport', blsLabel: 'Transportation', env: 'transport', bls: 1098, note: 'No car payment. The average includes $462 a month in car purchases; the Alvarez car is paid off, so transport is gas and bus passes.' },
  { label: 'Utilities', blsLabel: 'Utilities, fuels and public services', env: 'utilities', bls: 385, note: 'Small flat, short showers, lights off.' },
  { label: 'Kids and school', blsLabel: 'Education and apparel', env: 'kids', bls: 308, note: 'The national figure mixes tuition and clothing for the whole household. The Alvarez envelope covers school costs and the kids’ clothes.' },
  { label: 'Health', blsLabel: 'Healthcare', env: 'health', bls: 513, note: 'Copays and the pharmacy. The average includes health insurance premiums, which this envelope does not.' },
  { label: 'Fun', blsLabel: 'Entertainment', env: 'fun', bls: 303, note: 'Movie nights at home and one mini golf game, against a national average three times higher.' },
  { label: 'Household', blsLabel: 'Housekeeping supplies', env: 'household', bls: 68, note: 'Cleaning and paper goods, a little above the national average for supplies.' },
];

// How Indonesia compares: Badan Pusat Statistik, Susenas September 2024.
// Source: BPS, "Pengeluaran untuk Konsumsi Penduduk Indonesia September
// 2024", Publication No. 04200.25001, Volume 29 No. 01, 2025, Table 3.1
// (monthly rupiah per capita, national urban+rural) and Table 3.2
// (percentages). The food-at-home line is food total minus prepared food,
// computed here, not typed. The dollar equivalents use Rp18.390 per dollar,
// the Bank Indonesia middle rate on 27 November 2026.
export const BPS_SOURCE = 'Badan Pusat Statistik, Pengeluaran untuk Konsumsi Penduduk Indonesia September 2024 (Susenas), Publication No. 04200.25001, Table 3.1 and Table 3.2';
export const BPS_RATE = 18390;
export const BPS_RATE_LABEL = 'Rp18.390 per dollar (Bank Indonesia middle rate, 27 November 2026)';
export const BPS_TOTAL_PC = 1544435;
export const BPS_FOOD_PC = 764907;
export const BPS_HOUSING_PC = 397381;
export const BPS_PREPARED_PC = 246836;
export const BPS_FOOD_HOME_PC = BPS_FOOD_PC - BPS_PREPARED_PC;
export const BPS_OTHER_PC = BPS_TOTAL_PC - BPS_FOOD_PC - BPS_HOUSING_PC;
