import { confirmWave, CONFIRM_WAVE_DEFAULTS } from "./confirm-wave.js";

const OPTIONS = [
  { key: "strength", label: "How far the wave pushes", min: 0.3, max: 2.5, step: 0.1, def: 1, unit: "×", group: "Wave" },
  { key: "duration", label: "Time to cross the card", min: 500, max: 1800, step: 50, def: 950, unit: "ms", group: "Wave" },
  { key: "echoes", label: "Echoes after the first wave", min: 0, max: 2, step: 1, def: 1, group: "Wave" },
  { key: "fringe", label: "Colour split at the crest", min: 0, max: 2.5, step: 0.1, def: 1, unit: "×", group: "Look" },
  { key: "shade", label: "Band of light with the wave", min: 0, max: 2.5, step: 0.1, def: 1, unit: "×", group: "Look" },
  { key: "particles", label: "Particles off the edges", min: 0, max: 2.5, step: 0.1, def: 1, unit: "×", group: "Look" },
];
const PALETTES = {
  aurora: ["#ff3d81", "#ff8a3d", "#ffd23d", "#3dffb0", "#3db8ff", "#7a5cff"],
  sunset: ["#ff2d55", "#ff6a3d", "#ffb03d", "#ffd86b", "#ff7eb6", "#b43dff"],
  ocean: ["#00e0c6", "#3dd6ff", "#3d8bff", "#5b5bff", "#8a5cff", "#3dffb0"],
};
const BASE = Object.fromEntries(OPTIONS.map((c) => [c.key, c.def]));
const VARS = [
  { key: "--ui-cw-w", label: "Card width", min: 280, max: 520, step: 10, def: 380, unit: "px" },
  { key: "--ui-cw-r", label: "Rounded corners", min: 0, max: 40, step: 2, def: 28, unit: "px" },
];
// A made-up checkout. Nothing is charged: the demo waits a moment and then succeeds, or fails if you ask it to.
const CARD = (style = "") => `<div class="ui-cw"${style ? ` style="${style}"` : ""}><div class="ui-cw__in">
  <style>.cw-demo h3{margin:0 0 3px;font:600 21px/1.2 var(--ui-font);letter-spacing:-.03em}.cw-demo p{margin:0 0 14px;font:400 14px/1.4 var(--ui-font);color:var(--ui-ink-2)}
  .cw-demo .cw-r{display:flex;justify-content:space-between;gap:12px;padding:9px 0;font:400 15px/1.3 var(--ui-font)}.cw-demo .cw-r span{color:var(--ui-ink-2)}.cw-demo .cw-r b{font-weight:600;font-variant-numeric:tabular-nums}
  .cw-demo .cw-t{border-top:1px solid color-mix(in srgb,currentColor 14%,transparent);margin:6px 0 18px;padding-top:15px;font-size:18px}.cw-demo .cw-t span{color:inherit;font-weight:600}</style>
  <div class="cw-demo"><h3>Checkout</h3><p>Northwind Pro, billed yearly</p>
    <div class="cw-r"><span>Pro plan</span><b>$48.00</b></div><div class="cw-r"><span>Tax</span><b>$0.00</b></div><div class="cw-r"><span>Card ending 4417</span><b>Change</b></div>
    <div class="cw-r cw-t"><span>Total</span><b>$48.00</b></div></div>
  <button class="ui-cw__go" type="button">Pay $48.00</button>
</div></div>`;
const pretend = (ok, ms = 1100) => () => new Promise((yes, no) => setTimeout(ok() ? yes : no, ms));

const asset = {
  id: "confirm-wave",
  num: "39",
  category: "Actions",
  name: "Confirm Wave",
  status: "New",
  lead: "A confirm button that makes the whole card feel the result. Press it, it works for a moment, and when the action succeeds one shockwave runs out from the button through the card. The wave bends the real content, splits its colours a little at the crest, and is followed by a smaller echo. Then everything is sharp and still again.",
  summary: "A confirm button that sends a shockwave through its card when the action succeeds.",
  words: "confirm button pay payment send submit success wave shockwave ripple distortion refraction checkout card feedback svg filter displacement done",
  demo: `<div class="demo" style="display:grid;justify-items:center;width:100%">${CARD()}</div>`,
  controls: [
    { key: "result", label: "Result", options: [["ok", "Succeeds", true], ["no", "Fails"]] },
    { key: "palette", label: "Colours", options: [["aurora", "Aurora", true], ["sunset", "Sunset"], ["ocean", "Ocean"]] },
    { key: "theme", label: "Mode", options: [["light", "Light", true], ["dark", "Dark"]] },
  ],
  barNote: `<p class="count">Press Pay. Nothing is charged: the demo waits a moment and then succeeds. Set Result to Fails to see what a refusal looks like.</p>`,
  onControl(key, v, ctx) { if (key === "result") asset.fails = v === "no"; if (key === "palette") { asset.palette = v; asset.live?.set({ colors: PALETTES[v] }); } ctx.sync(); },
  setup({ stage }) {
    asset.live?.stop();
    asset.live = confirmWave(stage.querySelector(".ui-cw"), { ...BASE, ...asset.opts, colors: PALETTES[asset.palette || "aurora"], action: pretend(() => !asset.fails), labels: { busy: "Paying", done: "Paid", error: "Card declined. Try again" } });
  },
  tune: {
    name: "confirm-wave",
    plain: ["confirm-wave.css", "confirm-wave.js"],
    options: OPTIONS,
    vars: VARS,
    rebuild(opts) { asset.opts = opts; asset.live?.set({ ...BASE, ...opts }); },
    code({ opts, vars }) {
      const list = Object.entries(opts || {}).filter(([k, v]) => v !== CONFIRM_WAVE_DEFAULTS[k]).map(([k, v]) => `${k}: ${v}`);
      if (asset.palette && asset.palette !== "aurora") list.unshift(`colors: ${JSON.stringify(PALETTES[asset.palette])}`);
      const style = Object.entries(vars || {}).map(([k, v]) => `${k}: ${v}`).join("; ");
      const extra = list.length ? `\n    ${list.join(",\n    ")},` : "";
      const html = `<!-- The card, the layer the wave bends, and the button the wave starts from. Put anything you like in the layer. -->
<div class="ui-cw"${style ? ` style="${style}"` : ""}>
  <div class="ui-cw__in">
    <h3>Checkout</h3>
    <p>Total $48.00</p>
    <button class="ui-cw__go" type="button">Pay $48.00</button>
  </div>
</div>

<script type="module">
  import { confirmWave } from "./confirm-wave.js";

  confirmWave(document.querySelector(".ui-cw"), {${extra}
    // Your own payment, save or send. The wave fires when this resolves; if it rejects, the card shakes once.
    action: () => fetch("/pay", { method: "POST" }).then((r) => { if (!r.ok) throw new Error(); }),
    labels: { busy: "Paying", done: "Paid", error: "Try again" },
  });
</script>`;
      const props = [...list.map((x) => x.replace(/^(\w+): (.*)$/, (m, k, v) => `${k}={${v}}`)), `labels={{ busy: "Paying", done: "Paid", error: "Try again" }}`];
      const react = `import { ConfirmWave } from "@/components/ux/confirm-wave/ConfirmWave";

// pay() is your own payment, save or send. The wave fires when it resolves.
<ConfirmWave label="Pay $48.00" action={pay} ${props.join(" ")}${style ? ` style={{ ${Object.entries(vars).map(([k, v]) => `"${k}": "${v}"`).join(", ")} } as React.CSSProperties}` : ""}>
  <h3>Checkout</h3>
  <p>Total $48.00</p>
</ConfirmWave>`;
      return { html, react };
    },
  },
  // The card: a small checkout that pays itself, again and again.
  preview(el, play) {
    el.innerHTML = `<div style="flex:1 1 100%;align-self:stretch;width:100%;height:100%;min-height:inherit;display:grid;place-items:center;overflow:hidden;position:relative" data-cw-layer><div class="ui-cw" style="--ui-cw-w:158px;--ui-cw-r:16px;--ui-cw-pad:13px;pointer-events:none"><div class="ui-cw__in" style="display:grid;gap:7px">
      <i style="width:52%;height:8px;border-radius:5px;background:currentColor"></i><i style="width:74%;height:4px;border-radius:4px;background:currentColor;opacity:.26"></i>
      <span style="display:flex;justify-content:space-between;margin-top:4px"><i style="width:34%;height:4px;border-radius:4px;background:currentColor;opacity:.26"></i><i style="width:20%;height:4px;border-radius:4px;background:currentColor"></i></span>
      <span style="display:flex;justify-content:space-between"><i style="width:26%;height:4px;border-radius:4px;background:currentColor;opacity:.26"></i><i style="width:16%;height:4px;border-radius:4px;background:currentColor"></i></span>
      <button class="ui-cw__go" type="button" tabindex="-1" style="height:28px;font-size:10.5px;margin-top:6px;padding:0 10px;gap:6px">Pay $48</button></div></div></div>`;
    const wave = confirmWave(el.querySelector(".ui-cw"), { layer: el.querySelector("[data-cw-layer]"), particles: 1.4, strength: 0.6, duration: 900, reset: 1700, action: pretend(() => true, 800), labels: { busy: "Paying", done: "Paid" } });
    el.querySelector(".ui-cw__mark").style.scale = ".7";
    play(() => { if (el.isConnected && wave && wave.state === "idle") wave.go(); }, 4200);
  },
  notes: {
    problem: [
      "The moment a payment or a send succeeds is the most important one in the flow, and it is usually a small tick on the button.",
      "Confetti celebrates, but it sits on top of the page and has nothing to do with it.",
      "Effects that distort a page usually work on a screenshot of it, so the text goes soft and stops being real.",
    ],
    pattern: [
      "Press the button and it shows it is working: three dots and a word. It cannot be pressed twice.",
      "When your action succeeds, the button draws a tick and one wave runs out from it through the whole card.",
      "The wave bends the real, live content of the card: the same text and numbers, not a picture of them. Nothing is copied or replaced.",
      "It moves like a shock: fast at first, slowing as it spreads and fading as it goes. A smaller, slower echo follows it.",
      "At the crest the colours split a little, and a soft band of light travels with it. Both can be turned down or off.",
      "Where the wave reaches the edge of the card, small colourful particles are thrown off it. They are dithered: they fade by dropping dots in a fixed pattern, not by going see-through. They never draw over the card itself.",
      "The moment the wave has passed, the filter is removed. At rest the card is exactly as sharp as it was.",
      "If the action fails there is no wave. The card shakes its head once and the button asks you to try again.",
      "You can also fire the wave yourself, from any point, for anything that deserves it.",
      "It is a real button: Tab reaches it, Space or Enter presses it, and screen readers hear each state.",
      "No WebGL: the wave is one SVG filter, and the particles are a small 2D canvas that exists only while they fly. With reduced motion the states change and nothing bends or flies.",
    ],
    limits: [
      "Very large areas. The filter is redrawn every frame while the wave runs, so keep it to a card, not a whole page.",
      "Video or canvas inside the card: some browsers leave those out of the bend.",
      "Cards with a picture or gradient behind see-through content. The wave fills in with one flat colour at the edges.",
    ],
  },
  files: [
    { tab: "HTML", name: "index.html", path: "components/confirm-wave/example.html" },
    { tab: "CSS", name: "confirm-wave.css", path: "components/confirm-wave/confirm-wave.css" },
    { tab: "JavaScript", name: "confirm-wave.js", path: "components/confirm-wave/confirm-wave.js" },
  ],
  codeNote: "No dependencies. One SVG filter for the wave and a small 2D canvas for the particles; no WebGL.",
  options: Object.entries(CONFIRM_WAVE_DEFAULTS).filter(([k]) => k !== "labels" && k !== "colors" && k !== "layer").map(([k, v]) => [k, `<code>${v}</code>`, ""]),
  checklist: [
    [1, "Success, failure, pressing twice, reset. Light and dark. Desktop and phone widths."],
    [1, "Keyboard, spoken states for screen readers, reduced motion."],
    [0, "Safari and Firefox."],
    [0, "Frame rate on real phones and laptops."],
  ],
};
export default asset;
