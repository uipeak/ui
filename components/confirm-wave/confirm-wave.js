// Confirm Wave: when an action succeeds, one shockwave runs out from the button through the whole card.
// The wave bends the real, live content of the card (text, numbers, everything), splits its colours a little at the crest,
// and is followed by a smaller echo. It is an SVG filter driven by JavaScript: no canvas, no WebGL, no dependencies.

export const CONFIRM_WAVE_DEFAULTS = {
  action: null,      // () => Promise. Your payment, save or send. The wave fires when it resolves
  strength: 1,       // how far the wave pushes the content. 1 is about 14px at its strongest
  duration: 950,     // ms for the wave to cross the card
  echoes: 1,         // smaller waves that follow the first: 0 to 2
  fringe: 1,         // colour split at the crest of the wave. 0 = none
  shade: 1,          // the soft band of light or shadow that travels with the wave. 0 = none
  particles: 1,      // small dithered particles thrown off the card's edges as the wave reaches them. 0 = none
  colors: ["#ff3d81", "#ff8a3d", "#ffd23d", "#3dffb0", "#3db8ff", "#7a5cff"],   // their colours, blended round the card
  layer: null,       // where the particles are drawn: an element with position set. Default: over the whole page
  reset: 2600,       // ms before the button returns to its first state. 0 = it stays confirmed
  labels: { busy: "Processing", done: "Done", error: "Try again" },
  onDone: null,
  onError: null,
};

const NS = "http://www.w3.org/2000/svg";
let uid = 0, ringUrl = "";

// One picture of a ring, used as the map for the wave. Red and green say which way to push each pixel
// (straight out from the centre, then back in behind the crest), blue says how strong the wave is there.
function ring() {
  if (ringUrl) return ringUrl;
  const n = 256, c = document.createElement("canvas"); c.width = c.height = n;
  const x = c.getContext("2d"), img = x.createImageData(n, n), d = img.data, h = n / 2;
  for (let py = 0; py < n; py++) for (let px = 0; px < n; px++) {
    const dx = (px + 0.5 - h) / h, dy = (py + 0.5 - h) / h, r = Math.hypot(dx, dy), g = (r - 0.62) / 0.38, k = (py * n + px) * 4;
    if (g <= 0 || g >= 1) { d[k] = 128; d[k + 1] = 128; d[k + 2] = 0; d[k + 3] = 0; continue; }
    const win = Math.sin(Math.PI * g), push = win * win * (0.25 + 0.75 * Math.sin(Math.PI * Math.sqrt(g)));      // one smooth swell: it rises, crests near the front and falls away
    d[k] = 128 + 127 * push * (dx / r); d[k + 1] = 128 + 127 * push * (dy / r); d[k + 2] = 255 * win * win; d[k + 3] = 255 * Math.min(1, win * 3);
  }
  x.putImageData(img, 0, 0);
  return (ringUrl = c.toDataURL("image/png"));
}
// The flat colour that is really behind an element: every see-through background above the first solid one, blended in order.
let probe = null;
function rgba(css) {
  probe ||= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  probe.clearRect(0, 0, 1, 1); probe.fillStyle = "rgba(0,0,0,0)"; probe.fillStyle = css; probe.fillRect(0, 0, 1, 1);
  const d = probe.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255];
}
function behind(node, dark) {
  const stack = [];
  for (let n = node.parentElement; n; n = n.parentElement) { const c = rgba(getComputedStyle(n).backgroundColor); if (c[3] > 0.004) stack.push(c); if (c[3] > 0.996) break; }
  let out = stack.length && stack[stack.length - 1][3] > 0.996 ? stack.pop().slice(0, 3) : dark ? [17, 17, 19] : [255, 255, 255];
  while (stack.length) { const c = stack.pop(); out = out.map((v, i) => v + (c[i] - v) * c[3]); }
  return `rgb(${out.map(Math.round).join(",")})`;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const hex = (c) => { const n = parseInt(String(c).replace("#", "").replace(/^(.)(.)(.)$/, "$1$1$2$2$3$3"), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const el = (name, attrs = {}, parent) => { const e = document.createElementNS(NS, name); for (const k in attrs) e.setAttribute(k, attrs[k]); parent?.append(e); return e; };

export function confirmWave(root, options = {}) {
  if (!root) return null;
  const o = { ...CONFIRM_WAVE_DEFAULTS, ...options, labels: { ...CONFIRM_WAVE_DEFAULTS.labels, ...(options.labels || {}) } };
  const inner = root.querySelector(".ui-cw__in") || root, button = root.querySelector(".ui-cw__go");
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), id = "ui-cw-" + ++uid;
  let state = "idle", raf = 0, timer = 0, run = 0;

  // ---- the filter ----
  const svg = el("svg", { width: 0, height: 0, "aria-hidden": "true", focusable: "false" }); svg.style.cssText = "position:absolute;width:0;height:0;pointer-events:none";
  const f = el("filter", { id, filterUnits: "userSpaceOnUse", primitiveUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB", x: 0, y: 0, width: 1, height: 1 }, svg);
  // The card's own colour is laid under and round the content first, so the wave never pulls empty space in at the edges.
  const paper = el("feFlood", { "flood-color": "#fff", result: "paper" }, f);
  const under = el("feMerge", { result: "src" }, f); el("feMergeNode", { in: "paper" }, under); el("feMergeNode", { in: "SourceGraphic" }, under);
  el("feFlood", { "flood-color": "rgb(128,128,0)", result: "flat" }, f);
  const rings = [0, 1, 2].map((i) => el("feImage", { href: ring(), preserveAspectRatio: "none", x: 0, y: 0, width: 1, height: 1, result: "r" + i }, f));
  const merge = el("feMerge", { result: "raw" }, f); el("feMergeNode", { in: "flat" }, merge); rings.forEach((_, i) => el("feMergeNode", { in: "r" + i }, merge));
  el("feGaussianBlur", { in: "raw", stdDeviation: 1.6, result: "map" }, f);           // a soft map: the bend flows, with no steps from the scaled ring
  // Red, green and blue are pushed by slightly different amounts, which splits the colours at the crest.
  const disp = ["1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0", "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0", "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"].map((m, i) => {
    el("feColorMatrix", { in: "src", type: "matrix", values: m, result: "c" + i }, f);
    return el("feDisplacementMap", { in: "c" + i, in2: "map", scale: 0, xChannelSelector: "R", yChannelSelector: "G", result: "d" + i }, f);
  });
  el("feBlend", { in: "d0", in2: "d1", mode: "screen", result: "rg" }, f); el("feBlend", { in: "rg", in2: "d2", mode: "screen", result: "rgb" }, f);
  // A band of light (on dark) or shadow (on light) rides the wave, taken from the blue of the map.
  const shade = el("feColorMatrix", { in: "map", type: "matrix", values: "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0 0", result: "band" }, f);
  el("feComposite", { in: "band", in2: "rgb", operator: "atop", result: "lit" }, f);
  const cut = el("feFlood", { "flood-color": "#000", x: 0, y: 0, width: 1, height: 1, result: "box" }, f);
  el("feComposite", { in: "lit", in2: "box", operator: "in" }, f);                    // and the result is cut back to the card's own box
  root.append(svg);

  // ---- the button ----
  let label = null, first = "";
  if (button) {
    label = button.querySelector(".ui-cw__label"); if (!label) { label = document.createElement("span"); label.className = "ui-cw__label"; label.append(...button.childNodes); button.append(label); }
    first = label.textContent;
    const mark = document.createElement("span"); mark.className = "ui-cw__mark"; mark.setAttribute("aria-hidden", "true");
    mark.innerHTML = `<i></i><i></i><i></i><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1"/></svg>`;
    button.prepend(mark);
  }
  const say = document.createElement("span"); say.className = "ui-cw__say"; say.setAttribute("role", "status"); root.append(say);
  function show(next) {
    state = next; root.dataset.state = next;
    if (!button) return;
    button.disabled = next === "busy"; button.setAttribute("aria-busy", String(next === "busy"));
    label.textContent = next === "busy" ? o.labels.busy : next === "done" ? o.labels.done : next === "error" ? o.labels.error : first;
    say.textContent = next === "idle" ? "" : label.textContent;
  }

  // ---- the particles ----
  // A low-resolution canvas around the card, two pixels to a dot. Particles are born where the crest of each wave meets the edge,
  // fly outward with drag and a little swirl, and fade by dropping dots in an ordered dither pattern. They never draw over the card.
  let dust = null, draf = 0;
  function startDust(ox, oy, W, H, reach, n, t0) {
    const cell = 1, M = 72, r = Math.min(parseFloat(getComputedStyle(root).borderTopLeftRadius) || 0, W / 2, H / 2), pts = [];
    const add = (x, y, nx, ny) => pts.push({ x, y, nx, ny, d: Math.hypot(x - ox, y - oy) });
    for (let x = r; x <= W - r; x += 3) { add(x, 0, 0, -1); add(x, H, 0, 1); }
    for (let y = r; y <= H - r; y += 3) { add(0, y, -1, 0); add(W, y, 1, 0); }
    if (r > 0) for (const [cx, cy, a0] of [[r, r, Math.PI], [W - r, r, Math.PI * 1.5], [W - r, H - r, 0], [r, H - r, Math.PI / 2]])
      for (let a = a0; a < a0 + Math.PI / 2; a += 3 / r) add(cx + r * Math.cos(a), cy + r * Math.sin(a), Math.cos(a), Math.sin(a));
    pts.sort((a, b) => a.d - b.d);
    const cw = Math.ceil((W + 2 * M) / cell), ch = Math.ceil((H + 2 * M) / cell);
    let cv = dust?.cv;
    if (!cv) { cv = document.createElement("canvas"); cv.className = "ui-cw__dust"; cv.setAttribute("aria-hidden", "true"); }
    cv.width = cw; cv.height = ch; cv.style.width = cw * cell + "px"; cv.style.height = ch * cell + "px"; cv.style.position = o.layer ? "absolute" : "fixed";
    (o.layer || document.body).append(cv);
    const ctx = cv.getContext("2d"), img = ctx.createImageData(cw, ch);
    const ink = getComputedStyle(inner).color.match(/[\d.]+/g) || [0, 0, 0], dark = ink[0] * 0.3 + ink[1] * 0.59 + ink[2] * 0.11 > 128;
    const pal = (o.colors && o.colors.length ? o.colors : CONFIRM_WAVE_DEFAULTS.colors).map(hex).map((c) => c.map((v) => (dark ? v : v * 0.9)));
    dust = { cv, ctx, img, buf: new Uint32Array(img.data.buffer), cw, ch, cell, M, W, H, r, pts, pal, parts: dust?.parts || [], born: [], waves: Array.from({ length: n }, (_, i) => ({ i, at: 0 })), t0, last: t0, ox, oy, reach, clock: dust?.clock || 0 };
    cancelAnimationFrame(draf); draf = requestAnimationFrame(stepDust);
  }
  function colourAt(x, y, t) {
    const P = dust.pal, u = ((Math.atan2(y - dust.H / 2, x - dust.W / 2) / (2 * Math.PI) + 0.5 + t * 0.06 + Math.random() * 0.12) % 1 + 1) % 1 * P.length;
    const a = P[Math.floor(u) % P.length], b = P[(Math.floor(u) + 1) % P.length], f = u % 1;
    return ((255 << 24) | (Math.round(a[2] + (b[2] - a[2]) * f) << 16) | (Math.round(a[1] + (b[1] - a[1]) * f) << 8) | Math.round(a[0] + (b[0] - a[0]) * f)) >>> 0;
  }
  function stepDust(now) {
    const D = dust; if (!D) return;
    const dt = Math.min(0.033, Math.max(0.001, (now - D.last) / 1000)), t = (now - D.t0) / 1000; D.last = now;
    // Births: each wave throws particles from the edge points its crest has just passed.
    for (const w of D.waves) {
      const u = (now - D.t0 - w.i * o.duration * 0.26) / (o.duration * (1 + 0.12 * w.i)); if (u <= 0 || w.at >= D.pts.length) continue;
      const crest = 0.81 * D.reach * (1 - (1 - Math.min(1, u)) ** 2.4) / 0.82, fade = (1 - Math.min(1, u)) ** 0.8, chance = 0.85 * o.particles * (w.i ? 0.35 / w.i : 1);
      while (w.at < D.pts.length && D.pts[w.at].d <= crest) {
        const p = D.pts[w.at++]; let k = Math.random() < chance ? (Math.random() < 0.15 ? 2 : 1) : 0;
        while (k--) {
          const sp = (40 + 200 * Math.random() ** 2) * (0.6 + 0.4 * o.strength) * (0.35 + 0.65 * fade), tx = -p.ny, ty = p.nx, side = Math.sign(tx * (p.x - D.ox) + ty * (p.y - D.oy)) || 1, sl = sp * 0.55 * Math.random() * side;
          D.born.push({ at: now + 90 * Math.random(), x: p.x + p.nx * 1.5 * Math.random(), y: p.y + p.ny * 1.5 * Math.random(), vx: p.nx * sp + tx * sl + (Math.random() - 0.5) * 24, vy: p.ny * sp + ty * sl + (Math.random() - 0.5) * 24,
            age: 0, life: 0.6 + 1.0 * Math.random() ** 1.4, size: Math.random() < 0.22 ? 3 : 2, key: (Math.random() * 16) | 0, mass: 0.6 + 0.8 * Math.random(), c: colourAt(p.x, p.y, t) });
        }
      }
    }
    for (let k = D.born.length - 1; k >= 0; k--) if (D.born[k].at <= now) { D.parts.push(D.born[k]); D.born.splice(k, 1); }
    // Motion in small fixed steps, so it is the same at 60 and 120 frames a second. Air drag grows with speed, a light gravity
    // pulls everything down a touch, and a slow, smooth flow field carries the dust the way air would.
    const { buf, cw, ch, cell, M, W, H, r } = D; buf.fill(0);
    const inCard = (x, y) => { const qx = Math.abs(x - W / 2) - (W / 2 - r), qy = Math.abs(y - H / 2) - (H / 2 - r); return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r < 0.75; };
    const flow = (x, y, tt) => [Math.sin(y * 0.021 + tt * 1.1) + 0.6 * Math.sin((x + y) * 0.034 - tt * 1.7), Math.cos(x * 0.019 - tt * 0.9) + 0.6 * Math.cos((x - y) * 0.031 + tt * 1.3)];
    D.clock += dt;
    const plot = (X, Y, c) => { if (X >= 0 && Y >= 0 && X < cw && Y < ch && !inCard(X + 0.5 - M, Y + 0.5 - M)) buf[Y * cw + X] = c; };
    D.parts = D.parts.filter((p) => {
      for (let left = dt; left > 1e-5; left -= 1 / 120) {
        const h = Math.min(1 / 120, left), v = Math.hypot(p.vx, p.vy), k = (1.5 + v * 0.012) / p.mass, [fx, fy] = flow(p.x, p.y, D.clock);
        p.vx += (-p.vx * k + fx * 34) * h; p.vy += (-p.vy * k + fy * 34 + 26) * h; p.x += p.vx * h; p.y += p.vy * h;
      }
      p.age += dt; if (p.age >= p.life) return false;
      // Strength fades smoothly; the dot dissolves one pixel at a time in its own fixed dither order, so it never flickers.
      const u = p.age / p.life, a = Math.min(1, p.age / 0.08) * (1 - u * u * (3 - 2 * u)), px = Math.round(p.x + M - p.size / 2), py = Math.round(p.y + M - p.size / 2);
      for (let j = 0; j < p.size; j++) for (let i = 0; i < p.size; i++) if ((BAYER[(p.key + j * 4 + i) & 15] + 0.5) / 16 < a) plot(px + i, py + j, p.c);
      // A short trail behind fast dust: a few single pixels along the path it has just taken, thinner the further back.
      const sp = Math.hypot(p.vx, p.vy);
      if (sp > 60) { const n = Math.min(4, (sp / 55) | 0); for (let q = 1; q <= n; q++) if ((BAYER[(p.key + q * 5) & 15] + 0.5) / 16 < a * (1 - q / (n + 1)) * 0.8) plot(Math.round(p.x + M - p.vx * q * 0.006), Math.round(p.y + M - p.vy * q * 0.006), p.c); }
      return true;
    });
    D.ctx.putImageData(D.img, 0, 0);
    const b = root.getBoundingClientRect(), l = o.layer ? o.layer.getBoundingClientRect() : { left: 0, top: 0 };
    D.cv.style.left = b.left - l.left - M + "px"; D.cv.style.top = b.top - l.top - M + "px";        // the card may scroll while it runs
    const busy = D.parts.length || D.born.length || D.waves.some((w) => w.at < D.pts.length && now - D.t0 < o.duration * (1.5 + 0.4 * w.i));
    if (busy) draf = requestAnimationFrame(stepDust); else { D.cv.remove(); dust = null; }
  }

  // ---- the wave ----
  // from: { x, y } in the window. Default: the middle of the button, or of the card.
  function fire(from) {
    cancelAnimationFrame(raf);
    if (calm.matches) return;
    const box = inner.getBoundingClientRect(), b = (button || inner).getBoundingClientRect();
    const ox = (from ? from.x : b.left + b.width / 2) - box.left, oy = (from ? from.y : b.top + b.height / 2) - box.top, W = box.width, H = box.height;
    const reach = Math.max(Math.hypot(ox, oy), Math.hypot(W - ox, oy), Math.hypot(ox, H - oy), Math.hypot(W - ox, H - oy)) * 1.02 + 30;
    const M = 70; f.setAttribute("x", -M); f.setAttribute("y", -M); f.setAttribute("width", W + 2 * M); f.setAttribute("height", H + 2 * M);
    cut.setAttribute("width", W); cut.setAttribute("height", H);
    const cs = getComputedStyle(inner), m = cs.color.match(/[\d.]+/g) || [0, 0, 0], dark = m[0] * 0.3 + m[1] * 0.59 + m[2] * 0.11 > 128, tone = dark ? 1 : 0;
    paper.setAttribute("flood-color", behind(inner, dark));
    const n = 1 + Math.max(0, Math.min(2, Math.round(o.echoes))), t0 = performance.now(), total = o.duration * (1 + 0.32 * (n - 1));
    inner.style.filter = `url(#${id})`;
    if (o.particles > 0) startDust(ox, oy, W, H, reach, n, t0);
    const frame = (now) => {
      const t = now - t0; let amp = 0, lit = 0;
      rings.forEach((r, i) => {
        // Each wave starts fast and slows, like a real shock. Echoes start later, travel slower and are weaker.
        const u = (t - i * o.duration * 0.26) / (o.duration * (1 + 0.12 * i));
        if (i >= n || u <= 0 || u >= 1) { r.setAttribute("width", 0.001); r.setAttribute("height", 0.001); r.setAttribute("x", -9); r.setAttribute("y", -9); return; }
        const rise = Math.min(1, u / 0.14), R = reach * (1 - (1 - u) ** 2.4) / 0.82, fade = (1 - u) ** 1.6 * rise * rise * (3 - 2 * rise) * (i ? 0.42 / i : 1);   // eases in, then dies away
        r.setAttribute("x", ox - R); r.setAttribute("y", oy - R); r.setAttribute("width", R * 2); r.setAttribute("height", R * 2);
        amp = Math.max(amp, fade); lit = Math.max(lit, fade);
      });
      const s = 26 * o.strength * amp, k = 0.075 * o.fringe;
      disp[0].setAttribute("scale", s * (1 + k)); disp[1].setAttribute("scale", s); disp[2].setAttribute("scale", s * (1 - k));
      shade.setAttribute("values", `0 0 0 0 ${tone}  0 0 0 0 ${tone}  0 0 0 0 ${tone}  0 0 ${(dark ? 0.06 : 0.075) * o.shade * lit} 0 0`);
      if (t < total) raf = requestAnimationFrame(frame); else inner.style.filter = "";      // at rest there is no filter: the text is as sharp as ever
    };
    raf = requestAnimationFrame(frame);
  }

  function done() { show("done"); fire(); o.onDone?.(); clearTimeout(timer); if (o.reset > 0) timer = setTimeout(() => state === "done" && show("idle"), o.reset); }
  function fail() { show("error"); o.onError?.(); root.classList.remove("ui-cw--no"); void root.offsetWidth; root.classList.add("ui-cw--no"); clearTimeout(timer); timer = setTimeout(() => state === "error" && show("idle"), 2200); }
  function go() {
    if (state === "busy") return;
    const mine = ++run; clearTimeout(timer); show("busy");
    Promise.resolve().then(() => (o.action ? o.action() : null)).then(() => mine === run && done(), () => mine === run && fail());
  }
  const onClick = () => (state === "done" && o.reset === 0 ? null : go());
  button?.addEventListener("click", onClick);
  show("idle");

  return {
    get state() { return state; },
    fire, go, done, fail,
    reset() { run++; clearTimeout(timer); show("idle"); },
    set(next) { Object.assign(o, next, { labels: { ...o.labels, ...(next.labels || {}) } }); },
    stop() { run++; cancelAnimationFrame(raf); cancelAnimationFrame(draf); dust?.cv.remove(); dust = null; clearTimeout(timer); inner.style.filter = ""; button?.removeEventListener("click", onClick); svg.remove(); say.remove(); button?.querySelector(".ui-cw__mark")?.remove(); if (label) label.textContent = first; root.classList.remove("ui-cw--no"); delete root.dataset.state; },
  };
}
