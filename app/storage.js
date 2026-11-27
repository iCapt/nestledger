// storage.js — the household's own filing cabinet.
//
// Everything the family changes (a new transaction, an edited budget, a flight
// deposit, a joy, a destination) is saved in localStorage under one key, so the
// site works fully offline and survives a reload. First visit seeds from data.js.

import { TRANSACTIONS, BUDGETS, JOYS, FLIGHT, BILLS } from "./data.js";

const KEY = "nestledger-v1";

function seed() {
  return {
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    budgets: BUDGETS.map((b) => ({ ...b })),
    bills: BILLS.map((b) => ({ ...b })),
    joys: JOYS.map((j) => ({ ...j })),
    destination: FLIGHT.defaultDestination,
    flightPrior: FLIGHT.priorSaved,
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seed();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.budgets)) return seed();
    return {
      transactions: parsed.transactions,
      budgets: parsed.budgets,
      bills: Array.isArray(parsed.bills) ? parsed.bills : BILLS.map((b) => ({ ...b })),
      joys: Array.isArray(parsed.joys) ? parsed.joys : JOYS.map((j) => ({ ...j })),
      destination: typeof parsed.destination === "string" ? parsed.destination : FLIGHT.defaultDestination,
      flightPrior: typeof parsed.flightPrior === "number" ? parsed.flightPrior : FLIGHT.priorSaved,
    };
  } catch {
    return seed();
  }
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function resetState() {
  localStorage.removeItem(KEY);
  return seed();
}
