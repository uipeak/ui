import { tagInput } from "./tags.js";

const cap = (s) => s[0].toUpperCase() + s.slice(1);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const DEF = { label: "Skills", tags: "Design, Motion", hint: "Add a tag" };
let uid = 0;
const field = (attrs, c, o = {}, pad = "", extra = "") => {
  const id = o.id || `tags-${++uid}`;
  return `${pad}<div ${extra ? extra + " " : ""}class="ui-tags" ${attrs}>
${pad}  <input type="text" id="${id}" name="${o.name || id}" aria-label="${esc(c.label)}" value="${esc(c.tags)}" placeholder="${esc(c.hint)}" autocomplete="off" enterkeyhint="done">
${pad}</div>`;
};
let settings = {}, content = { ...DEF };
const demos = (c) => ["filled", "bordered"].map((v) => `<div class="demo"><span class="tag">${cap(v)}</span><div style="width:min(100%,340px)">${field(`data-demo data-variant="${v}"`, c)}</div></div>`).join("");
const live = new Map();
function start(stage) {
  (live.get(stage) || []).forEach((c) => c?.destroy());
  live.set(stage, [...stage.querySelectorAll(".ui-tags")].map((el) => tagInput(el, { max: settings.max || 0, unique: settings.unique ?? true })));
}
function redraw(stage) { (live.get(stage) || []).forEach((c) => c?.destroy()); live.set(stage, []); const inner = stage.querySelector(".stage-in"); if (inner) inner.innerHTML = demos(content); start(stage); }

const asset = {
  id: "tag-input",
  num: "34",
  category: "Forms",
  name: "Tag Input",
  status: "New",
  lead: "Type a word and press Enter or a comma: it becomes a tag that pops into place with a small spring. Backspace in the empty field marks the last tag, and a second press removes it. Underneath it is one ordinary text field, so forms still receive the tags.",
  summary: "Type and press Enter: the word becomes a tag that pops into place.",
  words: "tag input tags chips tokens multi select keywords labels email recipients skills form",
  demo: demos(DEF),
  barNote: `<p class="count">Type a word and press Enter or a comma.<br>Press Backspace twice in the empty field to remove the last tag.</p>`,
  setup({ stage }) { start(stage); },
  tune: {
    name: "tags",
    plain: ["tags.css", "tags.js"],
    embed: true,
    content: [
      { key: "label", label: "Field name (read out, not shown)", def: DEF.label, max: 40 },
      { key: "tags", label: "Starting tags, separated by commas", def: DEF.tags, max: 160 },
      { key: "hint", label: "Hint in the empty field", def: DEF.hint, max: 40 },
    ],
    options: [
      { key: "max", label: "Most tags allowed (0 = no limit)", min: 0, max: 12, step: 1, def: 0 },
      { key: "unique", label: "Refuse repeats", toggle: true, def: true },
    ],
    fill(next, { stage }) { content = { ...DEF, ...Object.fromEntries(Object.entries(next).filter(([, v]) => v)) }; redraw(stage); },
    rebuild(opts, { stage }) { settings = { ...opts }; redraw(stage); },
    code({ variant, size, shape, opts }) {
      const attrs = `data-variant="${variant}"` + (size !== "md" ? ` data-size="${size}"` : "") + (shape !== "pill" ? ` data-shape="${shape}"` : "");
      const list = [opts.max ? `max: ${opts.max}` : "", opts.unique === false ? "unique: false" : ""].filter(Boolean);
      const obj = list.length ? `{ ${list.join(", ")} }` : "";
      const o = { id: "tags", name: "tags" };
      const html = `${field(attrs, content, o)}

<script type="module">
  import { tagInput } from "./tags.js";

  // Turns the words into tags. Your form still receives them, joined by commas, under the same name.
  tagInput(document.querySelector(".ui-tags")${obj ? `, ${obj}` : ""});
</script>`;
      const start = content.tags.split(",").map((t) => t.trim()).filter(Boolean);
      const props = [`label="${esc(content.label)}"`, `name="tags"`, `defaultValue={${JSON.stringify(start)}}`, content.hint !== DEF.hint && `placeholder="${esc(content.hint)}"`, opts.max ? `max={${opts.max}}` : "", opts.unique === false && `unique={false}`,
        variant !== "filled" && `variant="${variant}"`, size !== "md" && `size="${size}"`, shape !== "pill" && `shape="${shape}"`].filter(Boolean);
      const react = `"use client";

import { TagInput } from "@/components/ux/tags/TagInput";

export function SkillsField() {
  return <TagInput ${props.join(" ")} onChange={(values) => console.log(values)} />;
}`;
      return { html, react, markup: (extra = "") => field(attrs, content, o, "", extra), init: (el) => `tagInput(${el}${obj ? `, ${obj}` : ""});` };
    },
  },
  // The card: tags arrive one by one, then leave.
  preview(el, play) {
    el.innerHTML = `<div style="width:min(88%,250px)">${field('data-variant="filled" data-size="sm"', { ...DEF, tags: "Design", hint: "" })}</div>`;
    const input = el.querySelector("input"); input.tabIndex = -1; input.readOnly = true;
    const t = tagInput(el.querySelector(".ui-tags"));
    const words = ["Motion", "Web"];
    play((i) => { const s = i % 4; if (s < 2) t.add(words[s]); else t.remove(words[3 - s]); }, 1100, { rest: () => words.forEach((w) => t.values.includes(w) && t.remove(w)) });   // On leave: back to how it started, with its own motion.
  },
  notes: {
    problem: [
      "Tag fields built from scratch often break forms, pasting and the keyboard.",
      "Tags that appear and vanish at once make it easy to miss what changed.",
      "One slip of Backspace deletes a tag with no warning.",
    ],
    pattern: [
      "It begins as one text field holding the words. The script turns them into tags and keeps a hidden field for the form.",
      "Enter or a comma makes a tag; leaving the field also keeps what you typed.",
      "Pasting a list separated by commas adds every item.",
      "A new tag grows from nothing with a small overshoot; a removed tag squeezes shut and its neighbours close up.",
      "Backspace in the empty field marks the last tag; a second press removes it.",
      "A repeat is refused and the existing tag bounces to show why.",
      "Each tag has its own named Remove button, and screen readers hear tags being added and removed.",
    ],
    limits: [
      "Choosing from a fixed list. Use a select or checkboxes.",
      "Long sentences. Tags are for a word or two.",
    ],
  },
  files: [
    { tab: "HTML", name: "index.html", path: "components/tags/example.html" },
    { tab: "CSS", name: "tags.css", path: "components/tags/tags.css" },
    { tab: "JavaScript", name: "tags.js", path: "components/tags/tags.js" },
    { tab: "React", name: "TagInput.tsx", path: "components/tags/TagInput.tsx" },
  ],
  codeNote: "No dependencies. Without the script it is a plain text field with the words separated by commas. It also needs the shared tokens file.",
  options: [
    ["data-variant", "<code>filled</code> or <code>bordered</code>", "Solid tags on a floating field, or outlines."],
    ["data-size", "<code>md</code>", "<code>sm</code>, <code>md</code> or <code>lg</code>."],
    ["max", "<code>0</code>", "The most tags allowed. 0 means no limit."],
    ["unique", "<code>true</code>", "A repeat is not added; the existing tag bounces."],
    ["onChange", "none", "Called with the list of tags."],
  ],
  checklist: [
    [1, "Filled and Bordered variants, three sizes, pill and rounded."],
    [1, "Light and dark themes."],
    [1, "Keyboard: Enter, comma, Backspace twice, Tab to each Remove button."],
    [1, "Works as a plain field without the script; the form receives the value."],
    [1, "Reduced-motion version."],
    [0, "Phone keyboards and screen readers."],
    [0, "Safari and Firefox. Not tested here."],
  ],
};
export default asset;
