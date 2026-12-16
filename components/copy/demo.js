import { copyButton } from "./copy.js";

const cap = (s) => s[0].toUpperCase() + s.slice(1);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const DEF = { label: "Copy email", text: "hey@uipeak.io", line: "npx github:uipeak/ui add copy" };
let uid = 0;
const button = (attrs, c, pad = "", extra = "") => `${pad}<button ${extra ? extra + " " : ""}class="ui-copy" ${attrs} type="button" data-copy="${esc(c.text)}">${esc(c.label)}</button>`;
const line = (variant, look, c, id, pad = "") => `${pad}<div class="ui-copy-line" data-variant="${variant}"${look}>
${pad}  <code id="${id}">${esc(c.line)}</code>
${pad}  <button class="ui-copy" data-variant="${variant === "filled" ? "bordered" : "filled"}" data-size="sm" data-icon-only type="button" aria-label="Copy" data-copy-from="#${id}"></button>
${pad}</div>`;
let settings = {}, content = { ...DEF };
const demos = (c) => ["filled", "bordered"].map((v) => { const id = `copy-line-${++uid}`;
  return `<div class="demo"><span class="tag">${cap(v)}</span><div style="display:grid;gap:20px;justify-items:center;max-width:100%">${button(`data-demo data-variant="${v}"`, c)}${line(v, "", c, id)}</div></div>`; }).join("");
const live = new Map();
function start(stage) {
  (live.get(stage) || []).forEach((c) => c.destroy());
  live.set(stage, [...stage.querySelectorAll(".ui-copy")].map((el) => copyButton(el, { reset: settings.reset ?? 1600 })));
}

const asset = {
  id: "copy-button",
  num: "33",
  category: "Actions",
  name: "Copy Button",
  status: "New",
  lead: "Press it and the text is on the clipboard. A drop of ink spreads from where you pressed, the icon turns into a tick that draws itself, and the label says Copied. Then it resets. The button keeps one width the whole time, so nothing beside it moves.",
  summary: "Copies text; a drop spreads from the press and the icon becomes a tick.",
  words: "copy clipboard button code snippet command link share coupon install",
  demo: demos(DEF),
  barNote: `<p class="count">Press a button, then paste somewhere to check.</p>`,
  setup({ stage }) { start(stage); },
  tune: {
    name: "copy",
    plain: ["copy.css", "copy.js"],
    embed: true,
    content: [
      { key: "label", label: "Button label", def: DEF.label, max: 30 },
      { key: "text", label: "Text it copies", def: DEF.text, max: 200 },
      { key: "line", label: "Text in the line", def: DEF.line, max: 120 },
    ],
    options: [{ key: "reset", label: "Copied state stays for", min: 800, max: 4000, step: 100, def: 1600, unit: "ms" }],
    fill(next, { stage }) {
      content = { ...DEF, ...Object.fromEntries(Object.entries(next).filter(([, v]) => v)) };
      (live.get(stage) || []).forEach((c) => c.destroy()); live.set(stage, []);
      const inner = stage.querySelector(".stage-in"); if (inner) inner.innerHTML = demos(content);
      start(stage);
    },
    rebuild(opts, { stage }) { settings = { ...opts }; start(stage); },
    code({ variant, size, shape, opts }) {
      const attrs = `data-variant="${variant}"` + (size !== "md" ? ` data-size="${size}"` : "") + (shape !== "pill" ? ` data-shape="${shape}"` : "");
      const look = shape !== "pill" ? ` data-shape="${shape}"` : "";
      const obj = opts.reset !== undefined && opts.reset !== 1600 ? `{ reset: ${opts.reset} }` : "";
      const html = `<!-- A button that copies its own text -->
${button(attrs, content)}

<!-- A line of text with a copy button at its end -->
${line(variant, look, content, "copy-this")}

<script type="module">
  import { copyButton } from "./copy.js";

  document.querySelectorAll(".ui-copy").forEach((button) => copyButton(button${obj ? `, ${obj}` : ""}));
</script>`;
      const props = [variant !== "filled" && `variant="${variant}"`, size !== "md" && `size="${size}"`, shape !== "pill" && `shape="${shape}"`, obj && `reset={${opts.reset}}`].filter(Boolean).join(" ");
      const react = `"use client";

import { CopyButton } from "@/components/ux/copy/CopyButton";

export function CopyEmail() {
  return <CopyButton text="${esc(content.text)}"${props ? " " + props : ""}>${esc(content.label)}</CopyButton>;
}`;
      return { html, react, markup: (extra = "") => button(attrs, content, "", extra), init: (el) => `copyButton(${el}${obj ? `, ${obj}` : ""});` };
    },
  },
  // The card: the button shows its Copied state now and then (nothing is really copied).
  preview(el, play) {
    el.innerHTML = button('data-variant="filled"', DEF);
    const b = el.querySelector(".ui-copy"); copyButton(b);
    play((i) => { if (i % 2) delete b.dataset.state; else { b.style.setProperty("--x", "30%"); b.style.setProperty("--ui-copy-reach", "16"); b.dataset.state = "done"; } }, 1400, { rest: () => delete b.dataset.state });   // On leave: back to how it started, with its own motion.
  },
  notes: {
    problem: [
      "After pressing Copy, people often cannot tell whether it worked.",
      "Buttons that change width when the label changes push their neighbours around.",
      "Copy icons with no name are silent for screen readers.",
    ],
    pattern: [
      "A drop of ink spreads from the exact place you pressed.",
      "The two sheets of the icon slide together and a tick draws itself; the label rolls to Copied.",
      "All labels share one cell, so the button never changes width.",
      "It resets after a moment, and a second press replays it.",
      "Screen readers hear Copied. If the browser refuses, the label asks for ⌘C instead of failing silently.",
      "The text comes from the button itself, or from any element you point it at.",
      "With reduced motion the state changes without movement.",
    ],
    limits: [
      "Secrets such as passwords, unless the person asked to copy them.",
      "Long documents. Offer a download.",
    ],
  },
  files: [
    { tab: "HTML", name: "index.html", path: "components/copy/example.html" },
    { tab: "CSS", name: "copy.css", path: "components/copy/copy.css" },
    { tab: "JavaScript", name: "copy.js", path: "components/copy/copy.js" },
    { tab: "React", name: "CopyButton.tsx", path: "components/copy/CopyButton.tsx" },
  ],
  codeNote: "No dependencies. The script does the copying, so it is needed. It also needs the shared tokens file.",
  options: [
    ["data-copy", "none", "The text to copy."],
    ["data-copy-from", "none", "A selector for the element whose text is copied."],
    ["data-copied", "<code>Copied</code>", "What the label says afterwards."],
    ["data-icon-only", "off", "A round button with only the icon."],
    ["data-variant", "<code>filled</code> or <code>bordered</code>", "A solid button, or an outline."],
    ["reset", "<code>1600</code>", "How long the Copied state stays, in milliseconds."],
    ["onCopy", "none", "Called with the copied text."],
  ],
  checklist: [
    [1, "Filled and Bordered variants, three sizes, pill and rounded, icon only."],
    [1, "Light and dark themes."],
    [1, "Keyboard: Enter or Space copies."],
    [1, "Reduced-motion version."],
    [0, "Clipboard inside site-builder embeds, which can block it."],
    [0, "Safari and Firefox. Not tested here."],
  ],
};
export default asset;
