import { pagination } from "./pagination.js";

const cap = (s) => s[0].toUpperCase() + s.slice(1);
let settings = {};
const nav = (attrs, total = 12, page = 1, extra = "") => `<nav ${extra ? extra + " " : ""}class="ui-pages" ${attrs} aria-label="Pages" data-total="${total}" data-page="${page}"></nav>`;
const demos = () => ["filled", "bordered"].map((v) => `<div class="demo"><span class="tag">${cap(v)}</span>${nav(`data-demo data-variant="${v}"`, settings.total || 12)}</div>`).join("");
const live = new Map();
function start(stage) {
  (live.get(stage) || []).forEach((c) => c.destroy());
  live.set(stage, [...stage.querySelectorAll(".ui-pages")].map((el) => pagination(el, { total: settings.total || 12, siblings: settings.siblings ?? 1 })));
}
function redraw(stage) { (live.get(stage) || []).forEach((c) => c.destroy()); live.set(stage, []); const inner = stage.querySelector(".stage-in"); if (inner) inner.innerHTML = demos(); start(stage); }

const asset = {
  id: "pagination",
  num: "31",
  category: "Navigation",
  name: "Pagination",
  status: "New",
  lead: "Page numbers with one marker that flows from the old page to the new one like a drop of liquid: its front edge leaves first and its back edge catches up. The row always keeps the same number of slots, so the arrows never move under the pointer.",
  summary: "Page numbers with a marker that flows between pages like liquid.",
  words: "pagination pages pager page numbers next previous navigation list table blog",
  demo: demos(),
  barNote: `<p class="count">Press a number far from the current one, then use the arrows.</p>`,
  setup({ stage }) { start(stage); },
  tune: {
    name: "pagination",
    plain: ["pagination.css", "pagination.js"],
    embed: true,
    options: [
      { key: "total", label: "Number of pages", min: 3, max: 50, step: 1, def: 12 },
      { key: "siblings", label: "Numbers beside the current page", min: 0, max: 2, step: 1, def: 1 },
    ],
    rebuild(opts, { stage }) { settings = { ...opts }; redraw(stage); },
    code({ variant, size, shape, opts }) {
      const attrs = `data-variant="${variant}"` + (size !== "md" ? ` data-size="${size}"` : "") + (shape !== "pill" ? ` data-shape="${shape}"` : "");
      const total = opts.total || 12, sib = opts.siblings ?? 1;
      const obj = sib !== 1 ? `siblings: ${sib}, ` : "";
      const html = `${nav(attrs, total)}

<script type="module">
  import { pagination } from "./pagination.js";

  // Draws the numbers and arrows, and moves the marker.
  pagination(document.querySelector(".ui-pages"), {
    ${obj}onChange: (page) => console.log("Show page", page),
    // For real links instead of buttons:  href: (page) => \`/blog?page=\${page}\`,
  });
</script>`;
      const props = [`total={${total}}`, `page={page}`, `onChange={setPage}`, sib !== 1 && `siblings={${sib}}`, variant !== "filled" && `variant="${variant}"`, size !== "md" && `size="${size}"`, shape !== "pill" && `shape="${shape}"`].filter(Boolean);
      const react = `"use client";

import { useState } from "react";
import { Pagination } from "@/components/ux/pagination/Pagination";

export function Pager() {
  const [page, setPage] = useState(1);
  return <Pagination ${props.join(" ")} />;
}`;
      return { html, react, markup: (extra = "") => nav(attrs, total, 1, extra), init: (el) => `pagination(${el}${sib !== 1 ? `, { siblings: ${sib} }` : ""});` };
    },
  },
  // The card: the marker travels between pages by itself.
  preview(el, play) {
    el.innerHTML = nav('data-variant="filled" data-size="sm"', 9);
    const p = pagination(el.querySelector(".ui-pages"), { total: 9, siblings: 0 });
    const seq = [5, 6, 9, 4, 1];
    play((i) => p.go(seq[i % seq.length]), 1200, { rest: () => p.go(1) });   // On leave: back to how it started, with its own motion.
  },
  notes: {
    problem: [
      "Pagers that grow and shrink as you page move the Next arrow away from the pointer.",
      "A highlight that jumps gives no sense of which way you went.",
      "Pagers built from spans are skipped by the keyboard and unclear to screen readers.",
    ],
    pattern: [
      "The row always shows the same number of slots, with gaps where numbers are skipped.",
      "One marker flows to the new page on two springs: the front edge is quick, the back edge follows, so it stretches and settles.",
      "Real buttons, or real links when you pass href, each named Page 3, Next page and so on.",
      "The current page carries aria-current, and the arrows switch off at the ends.",
      "It measures again when its size changes.",
      "With reduced motion the marker jumps.",
    ],
    limits: [
      "Endless feeds. Use a Load more button.",
      "Very narrow spaces with many pages. Use the small size, or Previous and Next alone.",
    ],
  },
  files: [
    { tab: "HTML", name: "index.html", path: "components/pagination/example.html" },
    { tab: "CSS", name: "pagination.css", path: "components/pagination/pagination.css" },
    { tab: "JavaScript", name: "pagination.js", path: "components/pagination/pagination.js" },
    { tab: "React", name: "Pagination.tsx", path: "components/pagination/Pagination.tsx" },
  ],
  codeNote: "No dependencies. The script draws the numbers, so it is needed. It also needs the shared tokens file.",
  options: [
    ["data-variant", "<code>filled</code> or <code>bordered</code>", "A floating bar with a solid marker, or bare numbers with a ring."],
    ["data-size", "<code>md</code>", "<code>sm</code>, <code>md</code> or <code>lg</code>."],
    ["total", "<code>10</code>", "Number of pages. Also <code>data-total</code>."],
    ["page", "<code>1</code>", "The page shown first. Also <code>data-page</code>."],
    ["siblings", "<code>1</code>", "Numbers kept on each side of the current page."],
    ["href", "none", "Return a URL to render real links instead of buttons."],
    ["onChange", "none", "Called with the new page."],
  ],
  checklist: [
    [1, "Filled and Bordered variants, three sizes, pill and rounded."],
    [1, "Light and dark themes."],
    [1, "Keyboard: Tab to a number or arrow, Enter to go."],
    [1, "Reduced-motion version."],
    [0, "Screen reader pass with VoiceOver and NVDA."],
    [0, "Safari and Firefox. Not tested here."],
  ],
};
export default asset;
