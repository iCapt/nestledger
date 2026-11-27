// charts.js — hand-drawn SVG charts. No library: a donut is an arc, a bar is a
// rectangle, and both are built from the numbers the ledger already holds.

import { money, money0 } from "./format.js";

// A donut of spending by category. slices: [{label, value, color}].
// Returns an SVG string; the centre shows the total. compact=true shrinks the
// centre text (whole dollars, short label) for a small donut on the dashboard.
export function donut(slices, size = 220, compact = false) {
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, inner = r - 30;
  let angle = -Math.PI / 2;
  let paths = "";
  for (const s of slices) {
    const frac = s.value / total;
    const a0 = angle, a1 = angle + frac * Math.PI * 2;
    angle = a1;
    if (frac <= 0) continue;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1), yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0), yi0 = cy + inner * Math.sin(a0);
    paths += `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${s.color}"><title>${s.label}: ${money(s.value)}</title></path>`;
  }
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category">
    ${paths}
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">${compact ? money0(total) : money(total)}</text>
    <text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-label">${compact ? "spent in Nov" : "spent in November"}</text>
  </svg>`;
}

// Vertical bars. bars: [{label, value}]. Returns an SVG string with value labels.
export function bars(bars, width = 320, height = 180) {
  const max = Math.max(...bars.map((b) => b.value), 1);
  const pad = 34, bw = Math.min(64, (width - pad * 2) / bars.length - 14);
  const gap = (width - pad * 2 - bw * bars.length) / Math.max(bars.length - 1, 1);
  let out = "";
  bars.forEach((b, i) => {
    const h = Math.max(4, ((height - pad - 26) * b.value) / max);
    const x = pad + i * (bw + gap);
    const y = height - 26 - h;
    out += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="6" fill="#14524a"/>`;
    out += `<text x="${(x + bw / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" class="bar-value">${money(b.value)}</text>`;
    out += `<text x="${(x + bw / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" class="bar-label">${b.label}</text>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Monthly spending trend">${out}</svg>`;
}

// Grouped bars: income beside spending for each month.
// months: [{label, income, spent}]. Returns an SVG string with value labels.
export function groupedBars(months, width = 340, height = 180) {
  const max = Math.max(...months.flatMap((m) => [m.income, m.spent]), 1);
  const pad = 8, top = 22, bottom = 22;
  const gw = (width - pad * 2) / months.length;
  const bw = Math.min(20, (gw - 14) / 2);
  let out = "";
  months.forEach((m, i) => {
    const gx = pad + i * gw + (gw - (bw * 2 + 6)) / 2;
    const ih = Math.max(3, ((height - top - bottom) * m.income) / max);
    const sh = Math.max(3, ((height - top - bottom) * m.spent) / max);
    out += `<rect x="${gx.toFixed(1)}" y="${(height - bottom - ih).toFixed(1)}" width="${bw}" height="${ih.toFixed(1)}" rx="4" fill="#14524a"><title>${m.label} income ${money(m.income)}</title></rect>`;
    out += `<rect x="${(gx + bw + 6).toFixed(1)}" y="${(height - bottom - sh).toFixed(1)}" width="${bw}" height="${sh.toFixed(1)}" rx="4" fill="#d96c3f"><title>${m.label} spent ${money(m.spent)}</title></rect>`;
    out += `<text x="${(gx + bw + 3).toFixed(1)}" y="${(height - bottom - Math.max(ih, sh) - 5).toFixed(1)}" text-anchor="middle" class="bar-value">${money0(m.spent)}</text>`;
    out += `<text x="${(gx + bw + 3).toFixed(1)}" y="${height - 6}" text-anchor="middle" class="bar-label">${m.label}</text>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Monthly income versus spending">${out}</svg>`;
}
