// Progress Bar and Steps.
// progress(): the bar fills on a spring, so it moves like liquid in a tube and settles; at 100 it turns into a tick.
// steps(): marks where someone is in a short process. The line fills, then the next dot lights up.

export const PROGRESS_DEFAULTS = {
  value: null,       // 0 to 100. Left out, it reads aria-valuenow from the element
  onDone: null,      // () => {} when it reaches 100
};
export const STEPS_DEFAULTS = {
  step: null,        // which step is current, counted from 1. One more than the number of steps means all done
  onChange: null,    // (step) => {}
};

function spring(s, target, response, ratio, dt) {
  const w = 6.283185 / response, n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
  for (let i = 0; i < n; i++) { s.v += (w * w * (target - s.x) - 2 * ratio * w * s.v) * h; s.x += s.v * h; }
}
const TICK = `<svg viewBox="0 0 16 16" aria-hidden="true"><path pathLength="1" d="M3.5 8.5l3 3 6-7"/></svg>`;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function progress(el, options = {}) {
  const o = { ...PROGRESS_DEFAULTS, ...options };
  let track = el.querySelector(".ui-progress__track"), num = el.querySelector(".ui-progress__num");
  if (!track) { el.insertAdjacentHTML("afterbegin", `<div class="ui-progress__track"><div class="ui-progress__bar"></div></div>`); track = el.firstChild; }
  if (num && !num.querySelector("svg")) num.innerHTML = `<span>${num.textContent}</span>${TICK}`;
  const text = num?.querySelector("span");
  el.setAttribute("role", "progressbar"); el.setAttribute("aria-valuemin", "0"); el.setAttribute("aria-valuemax", "100");
  let target = Math.min(100, Math.max(0, o.value ?? (+el.getAttribute("aria-valuenow") || 0)));
  const s = { x: target, v: 0 }; let frame = 0, last = 0;
  const paint = () => {
    const shown = Math.min(100, Math.max(0, s.x));
    el.style.setProperty("--v", shown.toFixed(2)); el.style.setProperty("--sp", Math.min(1, Math.abs(s.v) / 160).toFixed(3));
    el.toggleAttribute("data-empty", shown < 0.05);
    if (text) text.textContent = Math.round(Math.min(shown, target === 100 ? 100 : 99.4)) + "%";
  };
  function tick(now) {
    frame = 0;
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now;
    if (calm()) { s.x = target; s.v = 0; } else spring(s, target, 0.55, 0.78, dt);
    paint();
    if (Math.abs(target - s.x) > 0.02 || Math.abs(s.v) > 0.3) frame = requestAnimationFrame(tick);
    else { s.x = target; s.v = 0; paint(); if (target === 100 && !el.hasAttribute("data-done")) { el.setAttribute("data-done", ""); o.onDone?.(); } }
  }
  function set(v) {
    if (v == null) { el.setAttribute("data-busy", ""); el.removeAttribute("aria-valuenow"); return; }   // not known: a piece slides along
    el.removeAttribute("data-busy");
    target = Math.min(100, Math.max(0, +v)); el.setAttribute("aria-valuenow", String(Math.round(target)));
    if (target < 100) el.removeAttribute("data-done");
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }
  el.dataset.live = ""; el.setAttribute("aria-valuenow", String(Math.round(target))); paint();
  if (target === 100) el.setAttribute("data-done", "");
  return { get value() { return target; }, set, destroy() { cancelAnimationFrame(frame); delete el.dataset.live; } };
}

export function steps(el, options = {}) {
  const o = { ...STEPS_DEFAULTS, ...options };
  const items = [...el.children].filter((c) => c.tagName === "LI");
  items.forEach((li, i) => {   // a plain <li>Cart</li> becomes a dot and a label
    if (li.querySelector(".ui-steps__dot")) return;
    const label = li.innerHTML;
    li.innerHTML = `<span class="ui-steps__dot" aria-hidden="true"><span>${i + 1}</span>${TICK}</span><span class="ui-steps__label">${label}</span><span class="ui-sr"></span>`;
  });
  let step = o.step ?? (+el.dataset.step || Math.max(1, items.findIndex((li) => li.dataset.state === "now") + 1));
  function paint() {
    items.forEach((li, i) => {
      const state = i + 1 < step ? "done" : i + 1 === step ? "now" : "todo";
      li.dataset.state = state; li.toggleAttribute("aria-current", state === "now"); if (state === "now") li.setAttribute("aria-current", "step");
      const sr = li.querySelector(".ui-sr"); if (sr) sr.textContent = state === "done" ? " (done)" : state === "now" ? " (current step)" : "";
    });
    el.dataset.step = String(step);
  }
  function set(n, tell = true) { n = Math.min(items.length + 1, Math.max(1, Math.round(n))); if (n === step) return; step = n; paint(); if (tell) o.onChange?.(step); }
  paint(); requestAnimationFrame(() => { el.dataset.live = ""; });   // the first paint does not animate
  return { get step() { return step; }, set, next: () => set(step + 1), prev: () => set(step - 1), destroy() { delete el.dataset.live; } };
}
