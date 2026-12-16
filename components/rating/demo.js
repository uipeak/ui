import { rating } from "./rating.js";

const cap = (s) => s[0].toUpperCase() + s.slice(1);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const DEF = { label: "Rate this recipe" };
let uid = 0;
const stars = (attrs, c, o = {}, pad = "", extra = "") => {
  const name = o.name || `rating-${++uid}`, max = o.max || 5, on = o.value ?? 4;
  return `${pad}<fieldset ${extra ? extra + " " : ""}class="ui-rate" ${attrs}>\n${pad}  <legend class="ui-sr">${esc(c.label || DEF.label)}</legend>\n` +
    Array.from({ length: max }, (_, i) => `${pad}  <label><input type="radio" name="${name}" value="${i + 1}"${i + 1 === on ? " checked" : ""}><span class="ui-sr">${i + 1} ${i ? "stars" : "star"}</span></label>`).join("\n") + `\n${pad}</fieldset>`;
};
let settings = {}, content = { ...DEF };
const demos = (c) => ["filled", "bordered"].map((v) => `<div class="demo"><span class="tag">${cap(v)}</span>${stars(`data-demo data-variant="${v}"`, c, { max: settings.max, value: Math.min(4, settings.max || 5) })}</div>`).join("");
const live = new Map();
function start(stage) {
  (live.get(stage) || []).forEach((c) => c?.destroy());
  live.set(stage, [...stage.querySelectorAll(".ui-rate")].map((el) => rating(el, { clearable: settings.clearable ?? true })));
}
function redraw(stage) { const inner = stage.querySelector(".stage-in"); if (inner) inner.innerHTML = demos(content); start(stage); }

const asset = {
  id: "star-rating",
  num: "30",
  category: "Forms",
  name: "Star Rating",
  status: "New",
  lead: "Stars that fill like liquid. Point along them and the level flows from star to star, a little late, and settles. Choose one and the stars bounce in turn. Underneath it is a group of real radio buttons, so it works in forms and with the arrow keys.",
  summary: "Stars that fill like liquid and bounce in turn when you choose.",
  words: "star rating stars review score feedback rate radio form",
  demo: demos(DEF),
  barNote: `<p class="count">Point along the stars, then press one.<br>Press the chosen star again to clear it.</p>`,
  setup({ stage }) { start(stage); },
  tune: {
    name: "rating",
    plain: ["rating.css", "rating.js"],
    embed: true,
    content: [{ key: "label", label: "What is being rated (read out, not shown)", def: DEF.label, max: 60 }],
    options: [
      { key: "max", label: "Number of stars", min: 3, max: 10, step: 1, def: 5 },
      { key: "clearable", label: "Press again to clear", toggle: true, def: true },
    ],
    fill(next, { stage }) { content = { ...DEF, ...Object.fromEntries(Object.entries(next).filter(([, v]) => v)) }; redraw(stage); },
    rebuild(opts, { stage }) { settings = { ...opts }; redraw(stage); },
    code({ variant, size, opts }) {
      const attrs = `data-variant="${variant}"` + (size !== "md" ? ` data-size="${size}"` : "");
      const o = { name: "rating", max: opts.max };
      const obj = opts.clearable === false ? "{ clearable: false }" : "";
      const html = `${stars(attrs, content, o)}

<script type="module">
  import { rating } from "./rating.js";

  // Draws the stars and adds the liquid fill. The radios keep the value for your form.
  rating(document.querySelector(".ui-rate")${obj ? `, ${obj}` : ""});
</script>`;
      const props = [`label="${esc(content.label)}"`, `defaultValue={4}`, opts.max && opts.max !== 5 && `max={${opts.max}}`, opts.clearable === false && `clearable={false}`, variant !== "filled" && `variant="${variant}"`, size !== "md" && `size="${size}"`].filter(Boolean);
      const react = `"use client";

import { Rating } from "@/components/ux/rating/Rating";

export function RecipeRating() {
  return <Rating ${props.join(" ")} onChange={(value) => console.log(value)} />;
}`;
      return { html, react, markup: (extra = "") => stars(attrs, content, o, "", extra), init: (el) => `rating(${el}${obj ? `, ${obj}` : ""});` };
    },
  },
  // The card: the rating changes by itself, so the liquid fill shows.
  preview(el, play) {
    el.innerHTML = stars('data-variant="filled"', DEF, { value: 3 });
    const r = rating(el.querySelector(".ui-rate"));
    const seq = [5, 2, 4, 1, 3];
    play((i) => r.set(seq[i % seq.length]), 1300, { rest: () => r.set(3) });   // On leave: back to how it started, with its own motion.
  },
  notes: {
    problem: [
      "Star widgets built from spans cannot be reached with the keyboard or sent with a form.",
      "Stars that switch on and off at once feel dead under the pointer.",
      "Many ratings cannot be cleared once set.",
    ],
    pattern: [
      "One real radio button per star: forms, labels, Tab and arrow keys all work.",
      "One level flows across the stars on a spring. It follows the pointer a little late and settles with a small overshoot.",
      "When you choose, the chosen stars bounce one after another.",
      "Press the chosen star again to clear the rating.",
      "Without the script the stars still show the chosen value.",
      "With reduced motion the stars change at once.",
    ],
    limits: [
      "Half stars. Use a slider when the score needs that precision.",
      "Showing an average such as 4.3. This is for choosing a whole number.",
    ],
  },
  files: [
    { tab: "HTML", name: "index.html", path: "components/rating/example.html" },
    { tab: "CSS", name: "rating.css", path: "components/rating/rating.css" },
    { tab: "JavaScript", name: "rating.js", path: "components/rating/rating.js" },
    { tab: "React", name: "Rating.tsx", path: "components/rating/Rating.tsx" },
  ],
  codeNote: "No dependencies. With the CSS alone the chosen stars still show; the script adds the liquid fill. It also needs the shared tokens file.",
  options: [
    ["data-variant", "<code>filled</code> or <code>bordered</code>", "Soft solid stars, or line stars."],
    ["data-size", "<code>md</code>", "<code>sm</code>, <code>md</code> or <code>lg</code>."],
    ["data-readonly", "off", "Shows a rating that cannot be changed."],
    ["clearable", "<code>true</code>", "Pressing the chosen star again clears the rating."],
    ["onChange", "none", "Called with the new value, or 0 when cleared."],
  ],
  checklist: [
    [1, "Filled and Bordered variants, three sizes."],
    [1, "Light and dark themes."],
    [1, "Arrow keys choose a star; the form receives the value."],
    [1, "Works without the script."],
    [1, "Reduced-motion version."],
    [0, "Screen reader pass with VoiceOver and NVDA."],
    [0, "Safari and Firefox. Not tested here."],
  ],
};
export default asset;
