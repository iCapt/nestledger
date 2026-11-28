// Hand-drawn SVG charts. No chart library, no network: the paths are built
// from the ledger numbers in plain code.

import { money } from './ledger.js';

const INK = '#22302a';
const GREEN = '#2e7d4f';
const AMBER = '#c47f2a';
const TRACK = '#e7e0d2';
const MUTED = '#6f6a5e';

// Twelve-month bar chart: one bar per month for spending, with a short tick
// marking income. Scales to the largest value in the set.
export function bars12(months) {
  const W = 720;
  const H = 260;
  const padL = 44;
  const padB = 28;
  const padT = 24;
  const max = Math.max(...months.map((m) => Math.max(m.income, m.spent)), 1000);
  const chartW = W - padL - 8;
  const chartH = H - padT - padB;
  const slot = chartW / months.length;
  const barW = Math.min(34, slot * 0.55);
  const y = (v) => padT + chartH - (v / max) * chartH;

  const grid = [0.25, 0.5, 0.75, 1].map((f) => {
    const gy = padT + chartH - f * chartH;
    const val = Math.round(max * f);
    return `<line x1="${padL}" y1="${gy}" x2="${W - 8}" y2="${gy}" stroke="${TRACK}" stroke-width="1"/><text x="${padL - 6}" y="${gy + 4}" text-anchor="end" font-size="11" fill="${MUTED}">$${val.toLocaleString('en-US')}</text>`;
  }).join('');

  const bars = months.map((m, i) => {
    const x = padL + i * slot + (slot - barW) / 2;
    const isCurrent = i === months.length - 1;
    const color = isCurrent ? AMBER : GREEN;
    const incomeY = y(m.income);
    return `<rect x="${x.toFixed(1)}" y="${y(m.spent).toFixed(1)}" width="${barW}" height="${(chartH - (y(m.spent) - padT)).toFixed(1)}" rx="3" fill="${color}"/>` +
      `<line x1="${(x - 3).toFixed(1)}" y1="${incomeY.toFixed(1)}" x2="${(x + barW + 3).toFixed(1)}" y2="${incomeY.toFixed(1)}" stroke="${INK}" stroke-width="2"/>` +
      `<text x="${(x + barW / 2).toFixed(1)}" y="${(y(m.spent) - 5).toFixed(1)}" text-anchor="middle" font-size="10" fill="${INK}">$${m.spent.toLocaleString('en-US')}</text>` +
      `<text x="${(x + barW / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="${MUTED}">${m.month}</text>`;
  }).join('');

  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Bar chart of monthly spending for twelve months, with an income tick on each bar" class="chart-svg">${grid}${bars}</svg>`;
}

// Flight path: a curved route from takeoff to landing, milestone dots along
// it, and the plane sitting where the savings have reached.
export function flightPath(saved, target, milestones) {
  const W = 720;
  const H = 170;
  const p0 = { x: 30, y: 130 };
  const p1 = { x: 360, y: 18 };
  const p2 = { x: 690, y: 130 };
  const point = (t) => {
    const a = (1 - t) * (1 - t);
    const b = 2 * (1 - t) * t;
    const c = t * t;
    return { x: a * p0.x + b * p1.x + c * p2.x, y: a * p0.y + b * p1.y + c * p2.y };
  };
  const progress = Math.max(0, Math.min(1, saved / target));
  const plane = point(progress);
  // A paper plane drawn from a path, not an emoji, so it renders the same
  // in every browser and stays crisp at any size.
  const planePath = 'M -11 5 L 13 -7 L 5 11 L 0 5 Z';

  const dots = milestones.map((m) => {
    const t = m.at / target;
    const pt = point(t);
    const reached = saved >= m.at;
    return `<g><circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="7" fill="${reached ? GREEN : '#fff'}" stroke="${reached ? GREEN : MUTED}" stroke-width="2"/>` +
      `<text x="${pt.x.toFixed(1)}" y="${(pt.y + 26).toFixed(1)}" text-anchor="middle" font-size="11" fill="${reached ? INK : MUTED}">${m.name}</text>` +
      `<text x="${pt.x.toFixed(1)}" y="${(pt.y + 40).toFixed(1)}" text-anchor="middle" font-size="10" fill="${MUTED}">${money(m.at)}</text></g>`;
  }).join('');

  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Flight path showing savings progress toward the Bali trip" class="chart-svg">` +
    `<path d="M ${p0.x} ${p0.y} Q ${p1.x} ${p1.y} ${p2.x} ${p2.y}" fill="none" stroke="${TRACK}" stroke-width="3" stroke-dasharray="7 6"/>` +
    `<path d="M ${p0.x} ${p0.y} Q ${p1.x} ${p1.y} ${plane.x.toFixed(1)} ${plane.y.toFixed(1)}" fill="none" stroke="${GREEN}" stroke-width="3"/>` +
    `${dots}` +
    `<g transform="translate(${plane.x.toFixed(1)},${plane.y.toFixed(1)}) rotate(12)"><path d="${planePath}" fill="${INK}"/></g>` +
    `<text x="${plane.x.toFixed(1)}" y="${Math.max(14, plane.y - 20).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="${INK}">${money(saved)} saved</text>` +
    `</svg>`;
}
