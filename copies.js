// How many times each component's code has been copied.
// A copy is counted only after Copy code has really put the code on the clipboard. The counter lives in
// the same Google Apps Script as the waitlist count (its address is in waitlist.json).
// Each browser counts once per component per day: copying the same component again, or a run of
// accidental clicks, adds nothing. The counter checks the same thing again on its side.

const CFG_URL = new URL("waitlist.json", import.meta.url);
const VID = "uipeak:vid";          // a random id for this browser, nothing personal
const SENT = "uipeak:copied";      // component id -> when this browser last counted a copy
const DAY = 24 * 60 * 60 * 1000;

let cfg = null;
const config = () => cfg || (cfg = fetch(CFG_URL, { cache: "no-cache" }).then((r) => (r.ok ? r.json() : {})).catch(() => ({})));
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const url = (base, params) => base + (base.includes("?") ? "&" : "?") + new URLSearchParams(params);

function visitor() {
  let v = read(VID, "");
  if (!/^[a-z0-9]{16}$/.test(v)) {
    v = Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => "abcdefghijklmnopqrstuvwxyz0123456789"[x % 36]).join("");
    write(VID, v);
  }
  return v;
}

// Call after a successful copy. Returns true when this copy was sent to be counted.
let busy = false;
export async function recordCopy(id) {
  if (!/^[a-z0-9-]{2,40}$/.test(id) || busy) return false;
  const sent = read(SENT, {}), now = Date.now();
  if (now - (sent[id] || 0) < DAY) return false;
  busy = true;
  try {
    const { countUrl } = await config();
    if (!countUrl) return false;
    sent[id] = now;
    for (const k of Object.keys(sent)) if (now - sent[k] > DAY) delete sent[k];
    write(SENT, sent);
    fetch(url(countUrl, { a: "copy", id, v: visitor() }), { cache: "no-store", keepalive: true }).catch(() => {});
    return true;
  } finally { busy = false; }
}

// All counts: { "action-button": 1234, ... }, or null when the counter cannot be reached.
export async function loadCopies() {
  const { countUrl } = await config();
  if (!countUrl) return null;
  try {
    const r = await fetch(url(countUrl, { a: "copies" }), { cache: "no-store" });
    const d = r.ok ? await r.json() : null;
    return d && d.copies && typeof d.copies === "object" ? d.copies : null;
  } catch { return null; }
}

export async function copyMinimum() { const c = await config(); return Number(c.copyMinimum) > 0 ? Number(c.copyMinimum) : 1; }

// 7 -> "7", 1234 -> "1.2K", 12500 -> "12.5K", 1_500_000 -> "1.5M"
export function short(n) {
  if (n < 1000) return String(n);
  const [d, s] = n < 1e6 ? [1e3, "K"] : [1e6, "M"];
  const v = n / d;
  return (v < 100 ? Math.floor(v * 10) / 10 : Math.floor(v)).toString().replace(/\.0$/, "") + s;
}
