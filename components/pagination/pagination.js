// Pagination. Give it the number of pages; it draws the numbers, the gaps and the arrows,
// and moves one marker between pages on two springs, so it stretches as it travels and settles like liquid.

export const PAGINATION_DEFAULTS = {
  total: 10,        // number of pages
  page: 1,          // the page shown first
  siblings: 1,      // numbers kept on each side of the current page
  href: null,       // (page) => "/blog?page=2" to render real links instead of buttons
  onChange: null,   // (page) => {}
};

function spring(s, target, response, ratio, dt) {
  const w = 6.283185 / response, n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
  for (let i = 0; i < n; i++) { s.v += (w * w * (target - s.x) - 2 * ratio * w * s.v) * h; s.x += s.v * h; }
}
// Which numbers to show. The count of slots never changes, so nothing shifts as you page.
export function pageList(total, page, siblings = 1) {
  const slots = 5 + 2 * siblings;
  if (total <= slots) return Array.from({ length: total }, (_, i) => i + 1);
  let a = Math.max(2, Math.min(page - siblings, total - 2 * siblings - 2)), b = Math.min(total - 1, Math.max(page + siblings, 3 + 2 * siblings));
  if (a === 3) a = 2; if (b === total - 2) b = total - 1;
  const out = [1]; if (a > 2) out.push("gap");
  for (let n = a; n <= b; n++) out.push(n);
  if (b < total - 1) out.push("gap"); out.push(total);
  return out;
}
const ARROW = (d) => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${d}"/></svg>`;

export function pagination(el, options = {}) {
  const o = { ...PAGINATION_DEFAULTS, ...options };
  for (const k of ["total", "page", "siblings"]) if (options[k] === undefined && el.dataset[k]) o[k] = +el.dataset[k];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let page = Math.min(Math.max(1, o.page), o.total), frame = 0, last = 0, first = true;
  const L = { x: 0, v: 0 }, R = { x: 0, v: 0 }; let tl = 0, tr = 0;
  const keep = el.innerHTML;
  el.innerHTML = `<span class="ui-pages__mark" aria-hidden="true"></span>`;
  const mark = el.firstChild;
  if (!el.getAttribute("aria-label")) el.setAttribute("aria-label", "Pages");
  el.dataset.live = "";

  const item = (n, label, inner, cls = "", off = false) => {
    const cur = n === page && !cls;
    const attrs = `${cls ? `class="${cls}" ` : ""}data-page="${n}" aria-label="${label}"${cur ? ' aria-current="page"' : ""}${off ? ' aria-disabled="true"' : ""}`;
    return o.href && !off ? `<a href="${o.href(n)}" ${attrs}>${inner}</a>` : `<button type="button" ${attrs}>${inner}</button>`;
  };
  function render() {
    [...el.children].forEach((c) => { if (c !== mark) c.remove(); });
    const nums = pageList(o.total, page, o.siblings).map((n) => n === "gap" ? `<li class="ui-pages__gap" aria-hidden="true">…</li>` : `<li>${item(n, `Page ${n}`, n)}</li>`).join("");
    mark.insertAdjacentHTML("afterend",
      item(Math.max(1, page - 1), "Previous page", ARROW("M10 3.5L5.5 8l4.5 4.5"), "ui-pages__arrow", page === 1) +
      `<ol class="ui-pages__list">${nums}</ol>` +
      item(Math.min(o.total, page + 1), "Next page", ARROW("M6 3.5L10.5 8 6 12.5"), "ui-pages__arrow", page === o.total));
    aim();
  }
  function aim() {
    const cur = el.querySelector('[aria-current="page"]'); if (!cur) return;
    const a = el.getBoundingClientRect(), b = cur.getBoundingClientRect();
    tl = b.left - a.left; tr = b.right - a.left;
    if (first || calm.matches) { first = false; L.x = tl; R.x = tr; L.v = R.v = 0; paint(); } else run();
  }
  const paint = () => { mark.style.setProperty("--x", L.x.toFixed(2) + "px"); mark.style.setProperty("--w", Math.max(4, R.x - L.x).toFixed(2) + "px"); };
  function tick(now) {
    frame = 0;
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now;
    const right = tl + tr > L.x + R.x;                                  // the edge in front is quick, the edge behind is slower
    spring(L, tl, right ? 0.44 : 0.26, right ? 0.86 : 0.7, dt); spring(R, tr, right ? 0.26 : 0.44, right ? 0.7 : 0.86, dt);
    paint();
    if (Math.abs(tl - L.x) + Math.abs(tr - R.x) > 0.1 || Math.abs(L.v) + Math.abs(R.v) > 2) frame = requestAnimationFrame(tick);
    else { L.x = tl; R.x = tr; paint(); }
  }
  const run = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  function go(n, tell = true) {
    n = Math.min(Math.max(1, Math.round(n)), o.total); if (n === page) return;
    const focus = el.contains(document.activeElement) ? document.activeElement.className || "num" : null;
    page = n; render();
    if (focus) (focus === "num" ? el.querySelector('[aria-current="page"]') : el.querySelector(`.${focus.split(" ")[0]}:not([aria-disabled])`) || el.querySelector('[aria-current="page"]'))?.focus();
    if (tell) o.onChange?.(page);
  }
  const click = (e) => {
    const b = e.target.closest("[data-page]"); if (!b || !el.contains(b)) return;
    if (b.getAttribute("aria-disabled") === "true") { e.preventDefault(); return; }
    if (b.tagName === "A") return;                                     // a real link: the browser goes there
    go(+b.dataset.page);
  };
  el.addEventListener("click", click);
  const sizes = new ResizeObserver(() => { first = true; aim(); }); sizes.observe(el);
  render();

  return {
    get page() { return page; },
    go: (n) => go(n), next: () => go(page + 1), prev: () => go(page - 1),
    set(more) { Object.assign(o, more); page = Math.min(page, o.total); if (more.page) page = Math.min(Math.max(1, more.page), o.total); first = true; render(); },
    destroy() { cancelAnimationFrame(frame); sizes.disconnect(); el.removeEventListener("click", click); delete el.dataset.live; el.innerHTML = keep; },
  };
}
