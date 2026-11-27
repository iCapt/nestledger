// charts.js — hand-drawn SVG charts. No library: a donut is an arc, a bar is a
// rectangle, and both are built from the numbers the ledger already holds.

import { money } from "./format.js";

// A donut of spending by category. slices: [{label, value, color}].
// Returns an SVG string; the centre shows the total.
export function donut(slices, size = 220) {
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
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">${money(total)}</text>
    <text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-label">spent in November</text>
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

// Horizontal mini-bars for the dashboard: [{label, value, color}].
export function miniBars(rows, width = 320) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return rows.map((r) => {
    const w = Math.max(2, Math.round((r.value / max) * 100));
    return `<div class="mini-row"><span class="mini-label">${r.label}</span>
      <span class="mini-track"><span class="mini-fill" style="width:${w}%;background:${r.color}"></span></span>
      <span class="mini-value">${money(r.value)}</span></div>`;
  }).join("");
}
