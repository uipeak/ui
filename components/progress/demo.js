import { progress, steps } from "./progress.js";

const cap = (s) => s[0].toUpperCase() + s.slice(1);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const DEF = { label: "Uploading photos", items: "Cart\nAddress\nPayment\nDone" };
const names = (c) => String(c.items || DEF.items).split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 6);
const bar = (attrs, c, v = 40, pad = "") => `${pad}<div class="ui-progress" ${attrs} role="progressbar" aria-label="${esc(c.label || DEF.label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${v}" style="--v:${v}">
${pad}  <div class="ui-progress__track"><div class="ui-progress__bar"></div></div>
${pad}  <span class="ui-progress__num">${v}%</span>
${pad}</div>`;
const flow = (attrs, c, step = 2, pad = "") => `${pad}<ol class="ui-steps" ${attrs} aria-label="Steps" data-step="${step}">\n` +
  names(c).map((n, i) => `${pad}  <li${i + 1 < step ? ' data-state="done"' : i + 1 === step ? ' data-state="now"' : ""}>${esc(n)}</li>`).join("\n") + `\n${pad}</ol>`;
const pair = (attrs, c, pad = "", extra = "") => `${pad}<div ${extra ? extra + " " : ""}class="ui-progress-demo" style="display:grid;gap:28px;width:min(100%,420px)">\n${bar(attrs, c, 40, pad + "  ")}\n${flow(attrs, c, 2, pad + "  ")}\n${pad}</div>`;
let content = { ...DEF };
// The stage copies size and shape onto [data-demo]; the two parts inside read them from this wrapper.
const demos = (c) => ["filled", "bordered"].map((v) => `<div class="demo"><span class="tag">${cap(v)}</span><div data-demo data-variant="${v}" style="display:grid;gap:28px;width:clamp(250px,28vw,360px)">${bar(`data-variant="${v}"`, c)}${flow(`data-variant="${v}"`, c)}<div style="display:flex;gap:8px;justify-content:center"><button class="ui-btn" data-variant="bordered" data-size="sm" type="button" data-act="prev">Back</button><button class="ui-btn" data-variant="filled" data-size="sm" type="button" data-act="next">Next step</button></div></div></div>`).join("");
const live = new Map();
function start(stage) {
  (live.get(stage) || []).forEach((c) => c.destroy());
  const all = [];
  stage.querySelectorAll("[data-demo]").forEach((box) => {
    const count = box.querySelectorAll(".ui-steps > li").length;
    const b = progress(box.querySelector(".ui-progress")), f = steps(box.querySelector(".ui-steps"));
    const sync = () => b.set(Math.round(((f.step - 1) / count) * 100));
    // Size and shape set on the wrapper reach both parts.
    const copy = () => ["size", "shape"].forEach((k) => [b, f].forEach((_, i) => { const t = box.querySelector(i ? ".ui-steps" : ".ui-progress"); box.dataset[k] ? (t.dataset[k] = box.dataset[k]) : delete t.dataset[k]; }));
    const mo = new MutationObserver(copy); mo.observe(box, { attributes: true, attributeFilter: ["data-size", "data-shape"] }); copy();
    box.addEventListener("click", (e) => { const a = e.target.closest("[data-act]"); if (!a) return; a.dataset.act === "next" ? (f.step > count ? f.set(1) : f.next()) : f.prev(); sync(); });
    sync(); all.push(b, f, { destroy: () => mo.disconnect() });
  });
  live.set(stage, all);
}

const asset = {
  id: "progress",
  num: "32",
  category: "Feedback",
  name: "Progress Bar and Steps",
  status: "New",
  lead: "Two small pieces. The bar fills on a spring, so it moves like liquid in a tube instead of jumping, and turns into a tick when it is full. The steps show where someone is in a short process: the line fills first, then the next dot lights up.",
  summary: "A bar that fills like liquid, and steps whose line fills before the next dot lights up.",
  words: "progress bar steps stepper wizard loading upload percent checkout onboarding indicator",
  demo: demos(DEF),
  barNote: `<p class="count">Press Next step a few times, then Back.</p>`,
  setup({ stage }) { start(stage); },
  tune: {
    name: "progress",
    plain: ["progress.css", "progress.js"],
    embed: true,
    options: [],
    rebuild() {},
    content: [
      { key: "label", label: "What is in progress (read out, not shown)", def: DEF.label, max: 60 },
      { key: "items", label: "Steps, one per line", type: "area", def: DEF.items, max: 200 },
    ],
    fill(next, { stage }) {
      content = { ...DEF, ...Object.fromEntries(Object.entries(next).filter(([, v]) => v)) };
      (live.get(stage) || []).forEach((c) => c.destroy()); live.set(stage, []);
      const inner = stage.querySelector(".stage-in"); if (inner) inner.innerHTML = demos(content);
      start(stage);
    },
    code({ variant, size, shape }) {
      const attrs = `data-variant="${variant}"` + (size !== "md" ? ` data-size="${size}"` : "") + (shape !== "pill" ? ` data-shape="${shape}"` : "");
      const html = `<!-- The bar -->
${bar(attrs, content)}

<!-- The steps -->
${flow(attrs, content)}

<script type="module">
  import { progress, steps } from "./progress.js";

  const bar = progress(document.querySelector(".ui-progress"));
  bar.set(75);          // 0 to 100. bar.set(null) when you do not know how long it will take

  const flow = steps(document.querySelector(".ui-steps"));
  flow.next();          // or flow.set(3), flow.prev()
</script>`;
      const look = [variant !== "filled" && `variant="${variant}"`, size !== "md" && `size="${size}"`, shape !== "pill" && `shape="${shape}"`].filter(Boolean).join(" ");
      const react = `"use client";

import { useState } from "react";
import { Progress, Steps } from "@/components/ux/progress/Progress";

const items = ${JSON.stringify(names(content))};

export function Checkout() {
  const [step, setStep] = useState(2);
  return (
    <>
      <Progress label="${esc(content.label)}" value={((step - 1) / items.length) * 100}${look ? " " + look : ""} />
      <Steps items={items} step={step}${look ? " " + look : ""} />
      <button onClick={() => setStep((s) => Math.min(items.length + 1, s + 1))}>Next step</button>
    </>
  );
}`;
      return { html, react, imports: ["progress", "steps"], markup: (extra = "") => pair(attrs, content, "", extra),
        init: (el) => `progress(${el}.querySelector(".ui-progress")).set(75);\n  steps(${el}.querySelector(".ui-steps"));` };
    },
  },
  // The card: the steps advance and the bar follows, then it starts again.
  preview(el, play) {
    el.innerHTML = `<div style="display:grid;gap:18px;width:min(86%,250px)">${bar('data-variant="filled" data-size="sm"', DEF, 0)}${flow('data-variant="filled" data-size="sm"', { items: "Cart\nAddress\nPay" }, 1)}</div>`;
    const b = progress(el.querySelector(".ui-progress")), f = steps(el.querySelector(".ui-steps"));
    play((i) => { const s = (i % 4) + 1; f.set(s); b.set(Math.round(((s - 1) / 3) * 100)); }, 1300, { rest: () => { f.set(1); b.set(0); } });   // On leave: back to how it started, with its own motion.
  },
  notes: {
    problem: [
      "Bars that jump from number to number look broken on slow connections.",
      "Step indicators that change everything at once do not show which way you moved.",
      "Bars built from plain divs say nothing to screen readers.",
    ],
    pattern: [
      "The bar moves to each new value on a spring, with a soft light at its front while it travels.",
      "The number counts with the bar. At 100 the number turns into a tick that draws itself.",
      "When the wait is unknown, set it to null and a piece of the bar slides along instead.",
      "In the steps, the line fills first and the next dot lights up as it arrives. Finished steps show a tick.",
      "The bar is a real progressbar, and each step says whether it is done or current.",
      "Both show the right state from the markup alone, before the script runs.",
      "With reduced motion, changes happen without the spring.",
    ],
    limits: [
      "More than six steps. Show Step 3 of 12 in words instead.",
      "Waits under a second. Show nothing.",
    ],
  },
  files: [
    { tab: "HTML", name: "index.html", path: "components/progress/example.html" },
    { tab: "CSS", name: "progress.css", path: "components/progress/progress.css" },
    { tab: "JavaScript", name: "progress.js", path: "components/progress/progress.js" },
    { tab: "React", name: "Progress.tsx", path: "components/progress/Progress.tsx" },
  ],
  codeNote: "No dependencies. With the CSS alone both pieces show their state; the script adds the motion. It also needs the shared tokens file.",
  options: [
    ["data-variant", "<code>filled</code> or <code>bordered</code>", "Solid shapes, or outlines."],
    ["data-size", "<code>md</code>", "<code>sm</code>, <code>md</code> or <code>lg</code>."],
    ["bar.set(value)", "", "0 to 100, or <code>null</code> when the wait is unknown."],
    ["onDone", "none", "Called when the bar reaches 100."],
    ["flow.set(step)", "", "The current step, counted from 1."],
    ["onChange", "none", "Called with the new step."],
  ],
  checklist: [
    [1, "Filled and Bordered variants, three sizes, pill and rounded."],
    [1, "Light and dark themes."],
    [1, "Right state without the script."],
    [1, "Reduced-motion version."],
    [0, "Screen reader pass with VoiceOver and NVDA."],
    [0, "Safari and Firefox. Not tested here."],
  ],
};
export default asset;
