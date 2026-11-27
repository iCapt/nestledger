// flight.js — the Savings Flight game.
//
// One shared pot, saved toward a real family trip. Every deposit moves the plane
// along the route: altitude is the share saved, and each milestone on the arc
// unlocks as the plane passes it. All numbers come from the ledger — the pot is
// the family's earlier savings plus every flight deposit in the transactions.

import { FLIGHT, MILESTONES } from "./data.js";

export function flightStats(state) {
  const dest = FLIGHT.destinations.find((d) => d.id === state.destination) || FLIGHT.destinations[0];
  const deposits = state.transactions
    .filter((t) => t.flight && t.type === "expense")
    .reduce((s, t) => s + t.amount, 0);
  const saved = state.flightPrior + deposits;
  const pct = Math.min(100, (saved / dest.cost) * 100);
  const remaining = Math.max(0, dest.cost - saved);
  const reached = MILESTONES.filter((m) => pct >= m.pct);
  const next = MILESTONES.find((m) => pct < m.pct) || null;
  // Pace: flight deposits so far in November, spread over the days elapsed.
  const daysElapsed = 27;
  const dailyPace = deposits / daysElapsed;
  const daysToGo = dailyPace > 0 ? Math.ceil(remaining / dailyPace) : null;
  const landing = daysToGo === null ? null : new Date(Date.now() + daysToGo * 86400000);
  return { dest, deposits, saved, pct, remaining, reached, next, dailyPace, daysToGo, landing };
}

// Point on the route arc (a quadratic Bezier) at share t, plus its tangent angle.
function arcPoint(t) {
  const p0 = { x: 48, y: 158 }, c = { x: 300, y: 0 }, p1 = { x: 552, y: 158 };
  const u = 1 - t;
  const x = u * u * p0.x + 2 * u * t * c.x + t * t * p1.x;
  const y = u * u * p0.y + 2 * u * t * c.y + t * t * p1.y;
  const dx = 2 * u * (c.x - p0.x) + 2 * t * (p1.x - c.x);
  const dy = 2 * u * (c.y - p0.y) + 2 * t * (p1.y - c.y);
  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
}

// The route map: dashed arc, milestone flags, drifting clouds, and the plane
// sitting exactly where the family's savings have flown it.
export function routeMap(pct, destShort) {
  const t = Math.max(0, Math.min(1, pct / 100));
  const plane = arcPoint(t);
  const flags = MILESTONES.map((m) => {
    const p = arcPoint(m.pct / 100);
    const done = pct >= m.pct;
    return `<g class="flag ${done ? "done" : ""}">
      <circle cx="${p.x.toFixed(0)}" cy="${p.y.toFixed(0)}" r="7"/>
      <text x="${p.x.toFixed(0)}" y="${(p.y - 14).toFixed(0)}" text-anchor="middle">${m.name} ${m.pct}%</text>
    </g>`;
  }).join("");
  return `<svg viewBox="0 0 600 200" class="route-map" role="img" aria-label="Flight route map, ${Math.round(pct)} percent flown">
    <g class="cloud c1"><ellipse cx="90" cy="42" rx="34" ry="12"/><ellipse cx="112" cy="34" rx="24" ry="10"/></g>
    <g class="cloud c2"><ellipse cx="300" cy="26" rx="30" ry="10"/><ellipse cx="320" cy="19" rx="20" ry="8"/></g>
    <g class="cloud c3"><ellipse cx="500" cy="52" rx="32" ry="11"/><ellipse cx="520" cy="44" rx="22" ry="9"/></g>
    <path d="M 48 158 Q 300 0 552 158" class="route-arc"/>
    <path d="M 48 158 Q 300 0 552 158" class="route-flown" pathLength="100" style="stroke-dasharray: ${(t * 100).toFixed(1)} 100"/>
    ${flags}
    <g transform="translate(${plane.x.toFixed(0)} ${plane.y.toFixed(0)}) rotate(${plane.angle.toFixed(0)})">
      <text class="plane" x="0" y="7" text-anchor="middle">✈</text>
    </g>
    <g class="endpoint"><circle cx="48" cy="158" r="9"/><text x="48" y="188" text-anchor="middle">Home</text></g>
    <g class="endpoint"><circle cx="552" cy="158" r="9"/><text x="552" y="188" text-anchor="middle">${destShort}</text></g>
  </svg>`;
}
