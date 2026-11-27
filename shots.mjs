// shots.mjs — take NestLedger screenshots + interaction checks via CDP.
// Node 22+ stdlib only (global WebSocket + fetch). Usage:
//   node shots.mjs            -> take the 4 shots from shots.json into screenshots/
//   node shots.mjs --check    -> also run interaction checks and print PASS/FAIL
// The Chrome profile is wiped at startup so every shot shows the fresh seed
// state (no localStorage left over from an earlier check run).
import { writeFileSync, readFileSync, rmSync } from "node:fs";
import { spawn } from "node:child_process";

rmSync("/tmp/nl-shot-profile", { recursive: true, force: true });

const BUILD = "/home/hatch/workspace/.scratch/makefun/budget-site-build";
const CHROME = "/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome";
const PORT = 9333;
const BASE = "http://127.0.0.1:8080";

const shots = JSON.parse(readFileSync(`${BUILD}/shots.json`, "utf8"));

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function cdp() {
  const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
  const page = list.find((t) => t.type === "page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const pending = new Map();
  const events = [];
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
    else if (msg.method) events.push(msg);
  };
  const send = (method, params = {}) => new Promise((resolve) => {
    const mid = ++id;
    pending.set(mid, resolve);
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  return { ws, send, events };
}

async function evalJs(send, expr) {
  const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) return { error: r.result.exceptionDetails.text || JSON.stringify(r.result.exceptionDetails) };
  return r.result?.result?.value;
}

async function shot(send, spec) {
  await send("Emulation.setDeviceMetricsOverride", { width: spec.viewport.width, height: spec.viewport.height, deviceScaleFactor: 1, mobile: spec.viewport.width < 500 });
  await send("Page.navigate", { url: `${BASE}/${spec.path}` });
  await sleep(1200);
  // wait until the app has rendered
  for (let i = 0; i < 10; i++) {
    const ready = await evalJs(send, `document.querySelector('#app') && document.querySelector('#app').children.length > 0 && document.querySelector('nav a') ? 'ok' : ''`);
    if (ready === "ok") break;
    await sleep(300);
  }
  const cap = await send("Page.captureScreenshot", { format: "jpeg", quality: 82 });
  writeFileSync(`${BUILD}/screenshots/${spec.file}`, Buffer.from(cap.result.data, "base64"));
  console.log(`shot ${spec.file} (${spec.viewport.width}x${spec.viewport.height}, ${spec.path})`);
}

async function checks(send) {
  const results = [];
  const check = (name, ok, detail = "") => { results.push({ name, ok, detail }); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`); };

  // start clean
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: `${BASE}/#/` });
  await sleep(1000);
  await evalJs(send, `localStorage.clear(); location.reload()`);
  await sleep(1000);

  // 1. every nav link renders a page with an h1/h2
  const nav = await evalJs(send, `[...document.querySelectorAll('nav a')].map(a => a.getAttribute('href')).join(',')`);
  const routes = nav.split(",");
  check("nav has 7 links incl Bills", routes.length === 7 && routes.includes("#/bills"), nav);
  for (const href of routes) {
    await evalJs(send, `location.hash = '${href.slice(1)}'`);
    await sleep(400);
    const h = await evalJs(send, `document.querySelector('#app h1, #app h2')?.textContent || ''`);
    check(`route ${href} renders heading`, !!h, h);
  }

  // 2. quick log on dashboard adds a transaction and updates totals
  await evalJs(send, `location.hash = '#/transactions'`);
  await sleep(400);
  const before = await evalJs(send, `document.querySelectorAll('.tx-list.detailed li').length`);
  await evalJs(send, `location.hash = '#/'`);
  await sleep(400);
  await evalJs(send, `document.querySelector('#quick-form select[name="type"]').value = 'expense';
    document.querySelector('#quick-form select[name="category"]').value = 'Groceries';
    document.querySelector('#quick-form input[name="amount"]').value = '12.50';
    document.querySelector('#quick-form input[name="note"]').value = 'Test quick log';
    document.querySelector('#quick-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))`);
  await sleep(400);
  await evalJs(send, `location.hash = '#/transactions'`);
  await sleep(400);
  const after = await evalJs(send, `document.querySelectorAll('.tx-list.detailed li').length`);
  check("quick log adds transaction", after === before + 1, `${before} -> ${after}`);
  await evalJs(send, `location.hash = '#/'`);
  await sleep(400);
  const spentTxt = await evalJs(send, `[...document.querySelectorAll('.stat-value')][1]?.textContent || ''`);
  check("quick log updates Spent stat", spentTxt === "$3,612.70", spentTxt);

  // 3. mark a bill paid: adds transaction + bill flips to paid + still-to-pay drops
  await evalJs(send, `localStorage.clear(); location.reload()`);
  await sleep(1000);
  await evalJs(send, `location.hash = '#/bills'`);
  await sleep(400);
  const unpaidBefore = await evalJs(send, `document.querySelectorAll('[data-action="mark-paid"]').length`);
  const dueBefore = await evalJs(send, `document.querySelector('#bills-due')?.textContent || ''`);
  await evalJs(send, `document.querySelector('[data-action="mark-paid"]').click()`);
  await sleep(400);
  const unpaidAfter = await evalJs(send, `document.querySelectorAll('[data-action="mark-paid"]').length`);
  const dueAfter = await evalJs(send, `document.querySelector('#bills-due')?.textContent || ''`);
  const txAfter = await evalJs(send, `JSON.parse(localStorage.getItem('nestledger-v1')).transactions.length`);
  check("mark-paid removes one unpaid bill", unpaidAfter === unpaidBefore - 1, `${unpaidBefore} -> ${unpaidAfter}`);
  check("mark-paid adds a transaction", txAfter === 31, String(txAfter));
  check("mark-paid lowers still-to-pay", dueBefore !== dueAfter, `${dueBefore} -> ${dueAfter}`);
  const billState = await evalJs(send, `JSON.parse(localStorage.getItem('nestledger-v1')).bills.filter(b => b.paid).length`);
  check("bill persisted as paid", billState === 5, String(billState));

  // 4. flight deposit moves the plane + updates numbers
  await evalJs(send, `localStorage.clear(); location.reload()`);
  await sleep(1000);
  await evalJs(send, `location.hash = '#/flight'`);
  await sleep(400);
  const pctBefore = await evalJs(send, `document.querySelector('.flight-stats .stat-value')?.textContent || ''`);
  await evalJs(send, `document.querySelector('#flight-form input[name="amount"]').value = '200';
    document.querySelector('#flight-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))`);
  await sleep(400);
  const savedAfter = await evalJs(send, `document.querySelector('.flight-stats .stat-value')?.textContent || ''`);
  check("flight deposit raises Saved", savedAfter === "$1,686", `${pctBefore} -> ${savedAfter}`);
  const toast = await evalJs(send, `document.querySelector('#toast').textContent`);
  check("flight deposit shows toast", /plane|Milestone/i.test(toast || ""), toast);

  // 5. dashboard shows donut + trend + bills + quick log + 50/30/20
  await evalJs(send, `location.hash = '#/'`);
  await sleep(400);
  for (const sel of ["#dash-donut svg", "#dash-trend svg", "#dash-bills", "#quick-form", "#dash-split"]) {
    const found = await evalJs(send, `!!document.querySelector('${sel}')`);
    check(`dashboard has ${sel}`, found === true);
  }

  // 6. phone width: nav does not wrap to multiple rows
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await send("Page.navigate", { url: `${BASE}/#/` });
  await sleep(1000);
  const navH = await evalJs(send, `document.querySelector('nav').getBoundingClientRect().height`);
  check("phone nav is one row (scrollable)", navH < 50, `nav height ${navH}px`);
  const overflowX = await evalJs(send, `document.documentElement.scrollWidth > 390`);
  check("phone page has no horizontal overflow", overflowX === false);

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  return failed.length === 0;
}

const chrome = spawn(CHROME, [
  "--headless=new", `--remote-debugging-port=${PORT}`,
  "--user-data-dir=/tmp/nl-shot-profile", "--no-first-run", "--hide-scrollbars",
  "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage",
  "about:blank",
], { stdio: ["ignore", "pipe", "pipe"] });
chrome.stderr.on("data", (d) => process.stderr.write(`[chrome] ${d}`));

try {
  for (let i = 0; i < 30; i++) {
    try { await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json(); break; }
    catch { await sleep(300); }
  }
  const { ws, send } = await cdp();
  await send("Page.enable");
  await send("Runtime.enable");
  for (const spec of shots) await shot(send, spec);
  let ok = true;
  if (process.argv.includes("--check")) ok = await checks(send);
  ws.close();
  chrome.kill();
  process.exit(ok ? 0 : 1);
} catch (e) {
  console.error("shots.mjs error:", e);
  chrome.kill();
  process.exit(2);
}
