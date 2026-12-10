// Star Rating. The markup is a fieldset of real radio buttons, one per star, so forms, labels and arrow keys all work.
// This script adds the liquid: one level that flows across the stars on a spring, following the pointer, then settling on the choice.

export const RATING_DEFAULTS = {
  clearable: true,   // pressing the chosen star again clears the rating
  onChange: null,    // (value) => {} with 0 when cleared
};

// A damped spring, stepped in small slices so 60 Hz and 120 Hz screens look the same.
function spring(s, target, response, ratio, dt) {
  const w = 6.283185 / response, n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
  for (let i = 0; i < n; i++) { s.v += (w * w * (target - s.x) - 2 * ratio * w * s.v) * h; s.x += s.v * h; }
}
const STAR = "M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z";
/** The markup for one star's picture. Put it inside each label, after the radio. */
export const starSvg = `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="ui-rate__off" d="${STAR}"/><path class="ui-rate__on" d="${STAR}"/></svg>`;

export function rating(el, options = {}) {
  const o = { ...RATING_DEFAULTS, ...options };
  const inputs = [...el.querySelectorAll('input[type="radio"]')], labels = inputs.map((i) => i.closest("label"));
  if (!inputs.length) return null;
  labels.forEach((l) => { if (!l.querySelector("svg")) l.insertAdjacentHTML("beforeend", starSvg); });
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const value = () => inputs.findIndex((i) => i.checked) + 1;
  const level = { x: value(), v: 0 };
  let hover = null, frame = 0, last = 0, pressed = null;

  const paint = () => labels.forEach((l, i) => l.style.setProperty("--f", Math.min(1, Math.max(0, level.x - i)).toFixed(3)));
  function tick(now) {
    frame = 0;
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now;
    const target = hover ?? value();
    if (calm.matches) { level.x = target; level.v = 0; } else spring(level, target, 0.34, 0.6, dt);
    paint();
    if (Math.abs(target - level.x) > 0.002 || Math.abs(level.v) > 0.02) frame = requestAnimationFrame(tick);
    else { level.x = target; paint(); }
  }
  const run = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  function pop(n) {   // the chosen stars bounce one after another
    if (calm.matches) return;
    labels.slice(0, n).forEach((l, i) => l.querySelector("svg").animate(
      [{ scale: 1 }, { scale: 1.26, offset: 0.4 }, { scale: 1 }], { duration: 420, delay: i * 38, easing: "cubic-bezier(.2,.7,.2,1)" }));
  }
  const changed = () => { const v = value(); pop(v); run(); o.onChange?.(v); };

  const over = (e) => { if (e.pointerType !== "mouse") return; const i = labels.indexOf(e.target.closest("label")); if (i >= 0) { hover = i + 1; run(); } };
  const out = () => { hover = null; run(); };
  const down = (e) => { const i = e.target.closest("label")?.querySelector("input"); pressed = i && i.checked ? i : null; };
  const click = (e) => {   // pressing the chosen star again clears it
    const i = e.target.closest("label")?.querySelector("input");
    if (o.clearable && i && i === pressed && e.detail > 0) { i.checked = false; pressed = null; hover = null; changed(); }
  };
  el.addEventListener("pointerover", over); el.addEventListener("pointerleave", out);
  el.addEventListener("pointerdown", down); el.addEventListener("click", click); el.addEventListener("change", changed);
  el.dataset.live = ""; paint();

  return {
    get value() { return value(); },
    set(n) { inputs.forEach((i, k) => { i.checked = k === n - 1; }); run(); },
    destroy() {
      cancelAnimationFrame(frame); delete el.dataset.live; labels.forEach((l) => l.style.removeProperty("--f"));
      el.removeEventListener("pointerover", over); el.removeEventListener("pointerleave", out);
      el.removeEventListener("pointerdown", down); el.removeEventListener("click", click); el.removeEventListener("change", changed);
    },
  };
}
