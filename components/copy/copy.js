// Copy Button. Press it and the text is on the clipboard; the button shows that it worked, then resets.
// The text comes from data-copy="the text", or from another element with data-copy-from="#its-id".

export const COPY_DEFAULTS = {
  text: null,       // the text, or a function that returns it. Otherwise data-copy or data-copy-from is used
  reset: 1600,      // how long the "Copied" state stays, in milliseconds
  onCopy: null,     // (text) => {}
};
const ICON = `<svg viewBox="0 0 18 18" aria-hidden="true"><rect class="ui-copy__sheet ui-copy__sheet--back" x="2.8" y="2.8" width="9" height="9" rx="2.2"/><rect class="ui-copy__sheet ui-copy__sheet--front" x="6.2" y="6.2" width="9" height="9" rx="2.2"/><path class="ui-copy__tick" pathLength="1" d="M4 9.6l3.2 3.2L14 5.6"/></svg>`;

async function write(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* older browsers, or no permission */ }
  const t = document.createElement("textarea"); t.value = text; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;opacity:0;top:0;left:0";
  document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand("copy"); } catch { ok = false; } t.remove(); return ok;
}

export function copyButton(el, options = {}) {
  const o = { ...COPY_DEFAULTS, ...options };
  if (!el.querySelector(".ui-copy__icon")) el.insertAdjacentHTML("afterbegin", `<span class="ui-copy__icon">${ICON}</span>`);
  let label = el.querySelector(".ui-copy__label");
  if (!label && !el.hasAttribute("data-icon-only")) {   // plain text inside the button becomes the three stacked labels
    const words = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => { const t = n.textContent.trim(); n.remove(); return t; }).join(" ") || "Copy";
    el.insertAdjacentHTML("beforeend", `<span class="ui-copy__label"><span>${words}</span></span>`); label = el.lastChild;
  }
  if (label && !label.querySelector("[data-face]")) label.insertAdjacentHTML("beforeend", `<span data-face="done" aria-hidden="true">${el.dataset.copied || "Copied"}</span><span data-face="error" aria-hidden="true">${el.dataset.failed || "Press ⌘C"}</span>`);
  const say = document.createElement("span"); say.className = "ui-sr"; say.setAttribute("role", "status"); el.after(say);
  if (el.type !== "button" && el.tagName === "BUTTON") el.type = "button";
  let timer = 0;
  const text = () => {
    if (o.text != null) return typeof o.text === "function" ? o.text() : o.text;
    if (el.dataset.copy != null) return el.dataset.copy;
    const from = el.dataset.copyFrom && document.querySelector(el.dataset.copyFrom);
    return from ? ("value" in from ? from.value : from.textContent).trim() : "";
  };
  async function copy(e) {
    const box = el.getBoundingClientRect();
    const x = e && e.clientX ? e.clientX - box.left : box.width / 2, y = e && e.clientY ? e.clientY - box.top : box.height / 2;
    el.style.setProperty("--x", x + "px"); el.style.setProperty("--y", y + "px");
    el.style.setProperty("--ui-copy-reach", ((Math.max(x, box.width - x) + box.height) / 9).toFixed(1));   // far enough to cover the button
    const t = text(), ok = await write(t);
    clearTimeout(timer); el.dataset.state = ""; void el.offsetWidth;                                           // lets a second press replay the drop
    el.dataset.state = ok ? "done" : "error"; say.textContent = ok ? "Copied" : "Could not copy";
    if (ok) o.onCopy?.(t);
    timer = setTimeout(() => { delete el.dataset.state; say.textContent = ""; }, ok ? o.reset : o.reset * 1.6);
    return ok;
  }
  el.addEventListener("click", copy);
  el.dataset.live = "";
  return { copy: () => copy(), destroy() { clearTimeout(timer); el.removeEventListener("click", copy); say.remove(); delete el.dataset.state; delete el.dataset.live; } };
}
