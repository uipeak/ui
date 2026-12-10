// Tag Input. The markup is one text field inside a .ui-tags box, holding "Design, Motion".
// This script turns each word into a tag, keeps the joined value in a hidden field for your form,
// and gives new tags a small spring as they arrive and a quick squeeze as they leave.

export const TAGS_DEFAULTS = {
  max: 0,           // the most tags allowed; 0 means no limit
  unique: true,     // the same tag twice is not added; the existing one bounces instead
  onChange: null,   // (values) => {}
};
const X = `<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 2l6 6M8 2l-6 6"/></svg>`;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function tagInput(el, options = {}) {
  const o = { ...TAGS_DEFAULTS, ...options };
  const input = el.querySelector("input:not([type=hidden])"); if (!input) return null;
  input.classList.add("ui-tags__input");
  const hidden = document.createElement("input"); hidden.type = "hidden";
  const name = input.name; if (name) { hidden.name = name; input.removeAttribute("name"); }
  const say = document.createElement("span"); say.className = "ui-sr"; say.setAttribute("role", "status");
  el.append(hidden, say);
  const hint = input.placeholder;
  const tags = () => [...el.querySelectorAll(".ui-tag")].filter((t) => !("leaving" in t.dataset));
  const values = () => tags().map((t) => t.dataset.value);
  function sync(tell = true) {
    const v = values(); hidden.value = v.join(",");
    const full = o.max > 0 && v.length >= o.max; el.toggleAttribute("data-full", full); input.readOnly = full;
    input.placeholder = v.length ? "" : hint;
    if (tell) o.onChange?.(v);
  }
  function bump(tag) { if (!calm()) tag.animate([{ scale: 1 }, { scale: 1.12, offset: 0.35 }, { scale: 1 }], { duration: 320, easing: "cubic-bezier(.2,.7,.2,1)" }); }
  function add(text, tell = true, quiet = false) {
    const value = String(text).replace(/\s+/g, " ").trim(); if (!value) return false;
    const same = tags().find((t) => t.dataset.value.toLowerCase() === value.toLowerCase());
    if (o.unique && same) { bump(same); return false; }
    if (o.max > 0 && tags().length >= o.max) return false;
    const tag = document.createElement("span"); tag.className = "ui-tag"; tag.dataset.value = value;
    const label = document.createElement("span"); label.textContent = value;
    const rm = document.createElement("button"); rm.type = "button"; rm.setAttribute("aria-label", `Remove ${value}`); rm.innerHTML = X;
    tag.append(label, rm); input.before(tag);
    if (!quiet && !calm()) {   // it grows from nothing with a small overshoot
      const w = tag.getBoundingClientRect().width;
      tag.animate([{ maxWidth: "0px", paddingLeft: "0px", paddingRight: "0px", opacity: 0, scale: 0.6 }, { maxWidth: w + "px", opacity: 1, scale: 1.06, offset: 0.7 }, { maxWidth: w + "px", scale: 1 }], { duration: 380, easing: "cubic-bezier(.2,.7,.2,1)" });
    }
    if (!quiet) say.textContent = `${value} added`;
    sync(tell); return true;
  }
  function remove(tag, tell = true) {
    if (typeof tag === "string") tag = tags().find((t) => t.dataset.value === tag);
    if (!tag || "leaving" in tag.dataset) return;
    tag.dataset.leaving = ""; say.textContent = `${tag.dataset.value} removed`; sync(tell);
    if (calm()) { tag.remove(); return; }
    const w = tag.getBoundingClientRect().width;
    tag.style.pointerEvents = "none";
    tag.animate([{ maxWidth: w + "px", opacity: 1 }, { maxWidth: "0px", paddingLeft: "0px", paddingRight: "0px", marginRight: "-6px", opacity: 0, scale: 0.7 }], { duration: 220, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" }).finished.then(() => tag.remove(), () => tag.remove());
  }
  const armed = () => el.querySelector(".ui-tag[data-armed]");
  const take = () => { const parts = input.value.split(/[,\n]/); input.value = ""; parts.forEach((p) => add(p)); };

  function key(e) {
    if (e.isComposing) return;
    if (e.key === "Enter" || e.key === ",") { if (input.value.trim() || e.key === ",") e.preventDefault(); take(); return; }
    if (e.key === "Backspace" && !input.value) {
      const a = armed(), lastTag = tags().at(-1);
      if (a) remove(a); else if (lastTag) lastTag.dataset.armed = "";
      return;
    }
    armed()?.removeAttribute("data-armed");
  }
  const typed = () => { armed()?.removeAttribute("data-armed"); if (/[,\n]/.test(input.value)) take(); };   // a pasted list, or a comma from a phone keyboard
  const blur = () => { armed()?.removeAttribute("data-armed"); if (input.value.trim()) take(); };
  function click(e) {
    const rm = e.target.closest(".ui-tag button");
    if (rm) { remove(rm.parentElement); input.focus(); return; }
    if (!e.target.closest(".ui-tag")) input.focus();
  }
  input.addEventListener("keydown", key); input.addEventListener("input", typed); input.addEventListener("blur", blur); el.addEventListener("click", click);

  // The field's starting text becomes the first tags.
  const first = input.value; input.value = "";
  first.split(",").forEach((p) => add(p, false, true));
  el.dataset.live = ""; sync(false);

  return {
    get values() { return values(); },
    add: (text) => add(text), remove: (text) => remove(text),
    clear() { tags().forEach((t) => remove(t, false)); sync(); },
    destroy() {
      input.removeEventListener("keydown", key); input.removeEventListener("input", typed); input.removeEventListener("blur", blur); el.removeEventListener("click", click);
      const v = values(); el.querySelectorAll(".ui-tag").forEach((t) => t.remove()); hidden.remove(); say.remove();
      if (name) input.name = name; input.value = v.join(", "); input.placeholder = hint; input.readOnly = false; delete el.dataset.live; el.removeAttribute("data-full");
    },
  };
}
