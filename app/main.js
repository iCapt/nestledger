// main.js — the router and the wiring.
//
// Hash routes (#/, #/transactions, #/budget, #/flight, #/gratitude, #/reports)
// render one page at a time into #app. Every control on every page is handled
// here, by delegation, so a button always does what it says.

import { loadState, saveState, resetState } from "./storage.js";
import { dashboardView, transactionsView, budgetView, billsView, flightView, gratitudeView, reportsView } from "./views.js";
import { flightStats } from "./flight.js";
import { money } from "./format.js";

const ROUTES = {
  "": dashboardView,
  transactions: transactionsView,
  budget: budgetView,
  bills: billsView,
  flight: flightView,
  gratitude: gratitudeView,
  reports: reportsView,
};

const NAV = [
  ["", "Dashboard"],
  ["transactions", "Transactions"],
  ["budget", "Budget"],
  ["bills", "Bills"],
  ["flight", "Savings Flight ✈"],
  ["gratitude", "Gratitude"],
  ["reports", "Reports"],
];

let state = loadState();
let txFilter = "All";
let editingId = null;

const app = document.getElementById("app");

function route() {
  const name = (location.hash || "#/").replace(/^#\/?/, "").split("/")[0];
  return ROUTES[name] ? name : "";
}

function render() {
  const name = route();
  const view = ROUTES[name];
  app.innerHTML =
    name === "transactions" ? view(state, txFilter, editingId) : view(state);
  document.querySelectorAll("nav a").forEach((a) => {
    a.classList.toggle("active", a.getAttribute("href") === "#/" + name);
  });
  window.scrollTo(0, 0);
}

let toastTimer = null;
function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 4200);
}

function nextId() {
  return "u" + Date.now().toString(36);
}

function addTransaction(t) {
  state.transactions.push({ id: nextId(), ...t });
  saveState(state);
}

function milestoneWatch(beforePct) {
  const after = flightStats(state).pct;
  const crossed = ["Check-in", "Boarding", "Takeoff", "Cruising", "Landing"]
    .filter((_, i) => after >= [10, 25, 50, 75, 100][i] && beforePct < [10, 25, 50, 75, 100][i]);
  if (crossed.length) toast(`Milestone reached: ${crossed.join(", ")} — the plane flies on.`);
  else toast("Deposit added — the plane just moved further along its route.");
}

document.addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  const data = new FormData(form);
  if (form.id === "tx-form") {
    const t = {
      date: String(data.get("date")),
      type: String(data.get("type")),
      category: String(data.get("category")),
      amount: Math.round(Number(data.get("amount")) * 100) / 100,
      note: String(data.get("note")).trim(),
    };
    if (!t.note || !(t.amount > 0)) return;
    if (editingId) {
      const i = state.transactions.findIndex((x) => x.id === editingId);
      if (i >= 0) state.transactions[i] = { ...state.transactions[i], ...t };
      editingId = null;
      toast("Transaction saved.");
    } else {
      addTransaction(t);
      toast("Transaction added — every page updated.");
    }
    saveState(state);
    render();
  }
  if (form.id === "quick-form") {
    const t = {
      date: new Date().toISOString().slice(0, 10),
      type: String(data.get("type")),
      category: String(data.get("category")),
      amount: Math.round(Number(data.get("amount")) * 100) / 100,
      note: String(data.get("note")).trim(),
    };
    if (!t.note || !(t.amount > 0)) return;
    addTransaction(t);
    toast("Logged — every page updated.");
    render();
  }
  if (form.id === "flight-form") {
    const before = flightStats(state).pct;
    const amount = Math.round(Number(data.get("amount")) * 100) / 100;
    if (!(amount > 0)) return;
    addTransaction({
      date: String(data.get("date")),
      type: "expense",
      category: "Savings",
      amount,
      note: String(data.get("note")).trim() || "Flight fund deposit",
      flight: true,
    });
    milestoneWatch(before);
    render();
  }
  if (form.id === "joy-form") {
    state.joys.push({
      date: String(data.get("date")),
      title: String(data.get("title")).trim(),
      detail: String(data.get("detail")).trim() || "It cost nothing, and it was enough.",
    });
    state.joys.sort((a, b) => (a.date < b.date ? -1 : 1));
    saveState(state);
    toast("Joy added — $0, as the best ones are.");
    render();
  }
});

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;
  if (action === "delete") {
    const t = state.transactions.find((x) => x.id === el.dataset.id);
    if (t && confirm(`Delete "${t.note}" (${t.amount})?`)) {
      state.transactions = state.transactions.filter((x) => x.id !== el.dataset.id);
      saveState(state);
      toast("Transaction deleted.");
      render();
    }
  }
  if (action === "edit") {
    editingId = el.dataset.id;
    render();
    document.getElementById("tx-form")?.scrollIntoView({ behavior: "smooth" });
  }
  if (action === "cancel-edit") {
    editingId = null;
    render();
  }
  if (action === "save-limit") {
    const input = document.querySelector(`input[data-limit-for="${el.dataset.category}"]`);
    const value = Math.round(Number(input.value));
    if (value >= 0) {
      const b = state.budgets.find((x) => x.category === el.dataset.category);
      if (b) b.limit = value;
      saveState(state);
      toast(`${el.dataset.category} limit set to $${value}.`);
      render();
    }
  }
  if (action === "mark-paid") {
    const b = state.bills.find((x) => x.id === el.dataset.id);
    if (b && !b.paid) {
      const today = new Date().toISOString().slice(0, 10);
      b.paid = today;
      addTransaction({
        date: today,
        type: "expense",
        category: b.category,
        amount: b.amount,
        note: `Paid — ${b.name.toLowerCase()} bill`,
      });
      saveState(state);
      toast(`Paid ${b.name} (${money(b.amount)}) — added to Transactions.`);
      render();
    }
  }
  if (action === "reset") {
    if (confirm("Reset NestLedger to the original November ledger? Your changes will be gone.")) {
      state = resetState();
      txFilter = "All";
      editingId = null;
      saveState(state);
      toast("Back to the original November ledger.");
      render();
    }
  }
});

document.addEventListener("change", (e) => {
  if (e.target.id === "tx-filter") {
    txFilter = e.target.value;
    render();
  }
  if (e.target.matches('input[name="destination"]')) {
    state.destination = e.target.dataset.id;
    saveState(state);
    toast("Destination changed — the plane re-flies the new route.");
    render();
  }
});

window.addEventListener("hashchange", render);

// Build the nav once, then render.
document.querySelector("nav").innerHTML = NAV.map(
  ([slug, label]) => `<a href="#/${slug}">${label}</a>`,
).join("");
render();
