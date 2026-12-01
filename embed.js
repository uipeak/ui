// Lets the UI Peak website show this library inside its own layout.
//   ?embed=grid         the component grid only, in the site's card style
//   ?embed=page#<id>    one component page: preview, controls, Copy code
// Without ?embed the library works as before.
import { UIPeakAccess } from "./access.js";

const mode = new URLSearchParams(location.search).get("embed");
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const tell = (type, data = {}) => { if (parent !== window) parent.postMessage({ type: "uipeak:" + type, ...data }, "*"); };
const pro = () => Object.assign(document.createElement("span"), { className: "pro", textContent: "Pro", title: "Premium component" });

if (mode) {
  document.documentElement.dataset.embed = mode;
  addEventListener("load", mode === "page" ? page : grid);
}

function grid() {
  const cards = $$("#grid .card");
  const items = cards.map((card) => {
    const link = $("h3 a", card), id = link.hash.slice(1), premium = UIPeakAccess.isPremium(id);
    card.dataset.id = id;
    card.dataset.category = $(".asset-cat", card).textContent.trim();
    if (premium) $(".asset-body", card).append(pro());
    return { id, name: link.textContent.trim(), category: card.dataset.category, words: card.dataset.words, premium };
  });
  const ids = new Set(items.map((i) => i.id));
  let query = "", category = "All";

  function filter() {
    const q = $("#q");
    q.value = query;
    q.dispatchEvent(new Event("input"));                    // the library's own search does the matching
    let shown = 0;
    cards.forEach((c) => {
      if (category !== "All" && c.dataset.category !== category) c.hidden = true;
      if (!c.hidden) shown++;
    });
    $("#none").hidden = shown > 0;
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const counts = { All: 0 };
    cards.forEach((c) => {
      if (!words.every((w) => c.dataset.words.includes(w))) return;
      counts.All++; counts[c.dataset.category] = (counts[c.dataset.category] || 0) + 1;
    });
    tell("count", { shown, total: cards.length, counts });
  }
  addEventListener("message", (e) => {
    const m = e.data || {};
    if (m.type === "uipeak:search") { query = String(m.query || ""); category = m.category || "All"; filter(); }
  });
  $("#clear")?.addEventListener("click", () => { query = ""; category = "All"; tell("clear"); filter(); });

  // A card opens its page on the website, not inside this frame.
  addEventListener("hashchange", () => {
    const id = location.hash.slice(1);
    if (!ids.has(id)) return;
    tell("open", { id });
    history.replaceState(null, "", location.pathname + location.search);
    dispatchEvent(new HashChangeEvent("hashchange"));       // lets the library go back to its grid
  });
  addEventListener("keydown", (e) => {
    if (e.key === "/" && !e.target.closest("input, textarea, [contenteditable]")) { e.preventDefault(); e.stopImmediatePropagation(); tell("focus-search"); }
  }, true);

  const size = () => tell("height", { height: Math.ceil($("#view-library").getBoundingClientRect().height) });
  new ResizeObserver(size).observe($("#view-library"));
  tell("ready", { items });
  filter(); size();
}

function page() {
  const id = location.hash.slice(1);
  const view = document.getElementById("view-" + id);
  if (!view) { tell("missing", { id }); return; }
  const title = $("h1", view), badge = pro();
  const mark = () => { const p = UIPeakAccess.isPremium(id, view); if (p && !badge.isConnected) title.after(badge); if (!p) badge.remove(); return p; };
  mark();
  view.addEventListener("click", () => setTimeout(mark), true);

  // Premium: Copy code asks the access module first. Free: nothing changes.
  let allowed = false;
  view.addEventListener("click", async (e) => {
    const btn = e.target.closest?.(".copy-code");
    if (!btn || allowed || !UIPeakAccess.isPremium(id, view)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (await UIPeakAccess.canCopy(id)) { allowed = true; btn.click(); allowed = false; }
    else tell("premium", { id, name: title.textContent.trim() });
  }, true);

  // "Back" returns to the website's library.
  addEventListener("hashchange", () => {
    if (location.hash.slice(1) === id) return;
    tell("back");
    history.replaceState(null, "", location.pathname + location.search + "#" + id);
    dispatchEvent(new HashChangeEvent("hashchange"));
  });
  tell("ready", { id, name: title.textContent.trim(), premium: mark() });
}
