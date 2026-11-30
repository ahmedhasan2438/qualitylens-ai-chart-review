/**
 * Captures README screenshots by driving a local Chrome over the DevTools protocol.
 * Usage: npm run build && npx next start -p 3100, then
 *        node scripts/screenshots.mjs [baseUrl] [chromePath]
 */
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = process.argv[2] ?? "http://localhost:3100";
const CHROME = process.argv[3] ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const OUT = join(process.cwd(), "docs", "screenshots");
const PORT = 9333;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

mkdirSync(OUT, { recursive: true });
const profile = mkdtempSync(join(tmpdir(), "ql-chrome-"));
const chrome = spawn(CHROME, [
  "--headless=new",
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`,
  "--no-first-run",
  "--hide-scrollbars",
  "--window-size=1440,900",
  "about:blank",
]);

let ws;
let id = 0;
const pending = new Map();
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const n = ++id;
    pending.set(n, { resolve, reject });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
const evaluate = async (expression) => {
  const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + " " + expression.slice(0, 80));
  return r.result.value;
};
const go = async (path, wait = 1500) => {
  await send("Page.navigate", { url: BASE + path });
  await sleep(wait);
};
const shot = async (name, { full = false, dark = false } = {}) => {
  await evaluate(`document.documentElement.classList.toggle('dark', ${dark}); window.scrollTo(0,0); true`);
  await sleep(300);
  let clip;
  if (full) {
    const { cssContentSize } = await send("Page.getLayoutMetrics");
    clip = { x: 0, y: 0, width: 1440, height: Math.min(cssContentSize.height, 2600), scale: 1 };
  }
  const { data } = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: full, ...(clip ? { clip } : {}) });
  writeFileSync(join(OUT, `${name}.png`), Buffer.from(data, "base64"));
  console.log("saved", name);
};
const click = (selector) => evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) throw new Error('missing ${selector}'); el.click(); return true; })()`);
const switchRole = (role) =>
  evaluate(`(() => { const s = document.getElementById('role-switcher'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(s, '${role}'); s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);

async function main() {
  let target;
  for (let i = 0; i < 40 && !target; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      target = list.find((t) => t.type === "page");
    } catch {}
    if (!target) await sleep(250);
  }
  if (!target) throw new Error("Chrome did not start");
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r));
  ws.addEventListener("message", (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? p.reject(new Error(msg.error.message)) : p.resolve(msg.result);
    }
  });
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

  await go("/");
  await evaluate("localStorage.clear(); sessionStorage.clear(); true");
  await go("/");
  await shot("01-landing");

  await go("/login");
  await click('[data-tour="persona-provider"]');
  await sleep(1500);
  await shot("02-dashboard");

  await go("/members/m-john/gaps/g-john-ked/manage");
  await click('[data-tour="sample-K1"]');
  await sleep(300);
  await evaluate("window.scrollTo(0, 260); true");
  await click('input[type="checkbox"]');
  await click('button[type="submit"]');
  await sleep(3500);
  await shot("03-ai-review");

  await switchRole("clinician");
  await sleep(1500);
  await shot("04-review-queue");

  await click('[data-tour="queue-g-john-ked"]');
  await sleep(1500);
  await evaluate(`[...document.querySelectorAll('button')].find(b => b.innerText.includes('Accept: close gap')).click(); true`);
  await sleep(300);
  await evaluate(`document.querySelector('[data-tour="decision-card"]').scrollIntoView({ block: 'center' }); true`);
  await sleep(300);
  {
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    writeFileSync(join(OUT, "05-clinician-decision.png"), Buffer.from(data, "base64"));
    console.log("saved 05-clinician-decision");
  }

  await go("/how-it-works", 2000);
  await evaluate(`[...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === 'Step 7: AI chart review').click(); window.scrollTo(0, 0); true`);
  await sleep(500);
  await shot("06-process-flow");

  await go("/samples");
  await shot("07-sample-charts");

  ws.close();
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => chrome.kill());
