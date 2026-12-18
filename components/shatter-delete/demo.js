import{shatterDelete as h,SHATTER_DELETE_DEFAULTS as p}from"./shatter-delete.js";const u=[{key:"pieces",label:"How finely it breaks",min:.5,max:2,step:.1,def:1,unit:"\xD7",group:"Break"},{key:"power",label:"How hard pieces are thrown",min:.3,max:2.5,step:.1,def:1,unit:"\xD7",group:"Break"},{key:"spin",label:"Tumble",min:0,max:2.5,step:.1,def:1,unit:"\xD7",group:"Break"},{key:"gravity",label:"How fast they fall",min:.3,max:2.5,step:.1,def:1,unit:"\xD7",group:"Break"},{key:"duration",label:"Time until the pieces are gone",min:600,max:2e3,step:50,def:1100,unit:"ms",group:"Timing"},{key:"restore",label:"Time to come back together",min:300,max:1200,step:20,def:620,unit:"ms",group:"Timing"}],f=Object.fromEntries(u.map(e=>[e.key,e.def])),l=[["Quarterly report","PDF, 2.4 MB","Edited yesterday"],["Brand guidelines","Figma, 18 MB","Edited Monday"],["Launch plan","Doc, 12 KB","Edited today"],["Hero video","MP4, 86 MB","Edited last week"]],m='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 .5.5V7"/></svg>',g=([e,t,r],a)=>`<div class="ui-shatter"><div class="ui-shatter__body sd-row"><i style="--k:${a}"></i><div><b>${e}</b><span>${t} \xB7 ${r}</span></div><button type="button" data-shatter-break aria-label="Delete ${e}">${m}</button></div></div>`,b=`<style>
.sd-demo { display: grid; gap: 14px; width: min(440px, 100%); font-family: var(--ui-font); color: var(--ui-ink); text-align: left; }
.sd-list { display: grid; gap: 10px; min-height: 92px; align-content: start; }
.sd-row { display: flex; align-items: center; gap: 14px; padding: 14px 14px 14px 16px; border-radius: 22px; background: var(--ui-fill); box-shadow: var(--ui-shadow); }
.sd-row i { flex: none; width: 46px; height: 46px; border-radius: 14px; background: linear-gradient(135deg, var(--ui-ink), color-mix(in srgb, var(--ui-ink) calc(28% + var(--k) * 14%), var(--ui-fill))); }
.sd-row div { min-width: 0; display: grid; gap: 3px; } .sd-row b { font-size: 16px; font-weight: 600; letter-spacing: -.015em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .sd-row span { font-size: 13.5px; color: var(--ui-ink-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sd-row button { appearance: none; margin-left: auto; flex: none; width: 44px; height: 44px; display: grid; place-items: center; border: 0; border-radius: 50%; background: color-mix(in srgb, currentColor 8%, transparent); color: inherit; cursor: pointer; touch-action: manipulation; transition: scale 300ms cubic-bezier(.2,.7,.2,1), background-color 200ms; }
.sd-row button:hover { background: color-mix(in srgb, currentColor 14%, transparent); } .sd-row button:active { scale: .92; } .sd-row button:focus-visible, .sd-bar button:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
.sd-bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 44px; font-size: 14px; color: var(--ui-ink-2); }
.sd-bar button { appearance: none; border: 0; height: 44px; padding: 0 18px; border-radius: 999px; background: var(--ui-accent, var(--ui-ink)); color: var(--ui-on-accent, var(--ui-bg)); font: 500 14px/1 var(--ui-font); cursor: pointer; }
.sd-bar button[hidden] { display: none; }
</style>
<div class="sd-demo"><div class="sd-list">${l.map(g).join("")}</div>
<div class="sd-bar"><span role="status" aria-live="polite">4 files</span><button type="button" data-sd="undo" hidden>Undo</button></div></div>`,s={id:"shatter-delete",num:"42",category:"Actions",name:"Shatter Delete",status:"New",lead:"Delete that feels like deleting. Press the bin and the row breaks like glass: cracks run out from the point you pressed, the pieces tumble away and fall, and the list closes over the gap. Change your mind and Undo pulls every piece back into place. The pieces are the real row, cut where it broke: the same text, the same picture.",summary:"A card or row that breaks like glass when deleted. Undo pulls the pieces back together.",words:"delete remove destroy shatter break glass shards fracture crack pieces explode undo restore list row card dismiss trash bin destructive action physics",demo:`<div class="demo" style="display:grid;justify-items:center;width:100%">${b}</div>`,controls:[{key:"theme",label:"Mode",options:[["light","Light",!0],["dark","Dark"]]}],barNote:'<p class="count">Press a bin. Nothing is really deleted: press Undo to pull the last one back together.</p>',onControl(e,t,r){r.sync()},setup({stage:e}){(s.live||[]).forEach(o=>o.stop());const t=[...e.querySelectorAll(".ui-shatter")],r=e.querySelector(".sd-bar span"),a=e.querySelector("[data-sd=undo]"),n=[],i=()=>{const o=t.length-n.length;return`${o} file${o===1?"":"s"}`},d=o=>{r.textContent=o,a.hidden=!n.length,a.textContent=n.length>1?"Undo":n.length===t.length?"Bring all back":"Undo"};s.live=t.map((o,c)=>h(o,{...f,...s.opts,gap:10,onBreak:()=>{n.push(c),d(`${l[c][0]} deleted. ${i()} left`),a.hidden=!1,o.contains(document.activeElement)&&a.focus({preventScroll:!0})},onRestore:()=>d(i())})),a.onclick=()=>{const o=n.pop();o!=null&&(s.live[o].restore(),d(`${l[o][0]} is back. ${i()}`))}},tune:{name:"shatter-delete",plain:["shatter-delete.css","shatter-delete.js"],options:u,rebuild(e){s.opts=e,(s.live||[]).forEach(t=>t.set({...f,...e}))},code({opts:e}){const t=Object.entries(e||{}).filter(([n,i])=>i!==p[n]).map(([n,i])=>`${n}: ${i}`),r=`<!-- Wrap any card or row. A button with data-shatter-break breaks it from the point that was pressed. -->
<div class="list">
  <div class="ui-shatter">
    <div class="ui-shatter__body row">
      <b>Quarterly report</b>
      <button type="button" data-shatter-break aria-label="Delete Quarterly report">Delete</button>
    </div>
  </div>
  <!-- more rows -->
</div>
<button type="button" id="undo" hidden>Undo</button>

<script type="module">
  import { shatterDelete } from "./shatter-delete.js";

  const undo = document.querySelector("#undo");
  document.querySelectorAll(".ui-shatter").forEach((row) => {
    let timer;
    const item = shatterDelete(row, {${t.length?`
      ${t.join(`,
      `)},`:""}
      gap: 10,   // the gap between rows in your list, so it closes up exactly
      onBreak: () => {
        // Give people a few seconds to change their mind, then delete for real.
        undo.hidden = false;
        undo.onclick = () => { clearTimeout(timer); item.restore(); undo.hidden = true; };
        timer = setTimeout(() => { undo.hidden = true; fetch("/files/1", { method: "DELETE" }); }, 6000);
      },
    });
  });
<\/script>`,a=`"use client";

import { useEffect, useImperativeHandle, useRef, forwardRef } from "react";
import { shatterDelete, type ShatterDelete } from "@/components/ux/shatter-delete/shatter-delete";
import "@/components/ux/shatter-delete/shatter-delete.css";

// <Shatter ref={row} onBreak={startUndoTimer}>\u2026your row, with a data-shatter-break button\u2026</Shatter>
// row.current.restore() puts it back together.
export const Shatter = forwardRef<ShatterDelete | null, { children: React.ReactNode; gap?: number; onBreak?: () => void; onGone?: () => void }>(
  function Shatter({ children, gap = 0, onBreak, onGone }, ref) {
    const root = useRef<HTMLDivElement>(null);
    const item = useRef<ShatterDelete | null>(null);
    useEffect(() => {
      item.current = shatterDelete(root.current!, { ${[...t,"gap","onBreak","onGone"].join(", ")} });
      return () => item.current?.stop();
    }, []);
    useImperativeHandle(ref, () => item.current as ShatterDelete);
    return (
      <div ref={root} className="ui-shatter">
        <div className="ui-shatter__body">{children}</div>
      </div>
    );
  },
);`;return{html:r,react:a}}},preview(e,t){e.innerHTML=`<div style="width:176px;font-family:var(--ui-font);pointer-events:none"><div class="ui-shatter"><div class="ui-shatter__body" style="display:flex;align-items:center;gap:10px;padding:10px 10px 10px 11px;border-radius:15px;background:var(--ui-fill);box-shadow:var(--ui-shadow)">
      <i style="flex:none;width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,var(--ui-ink),color-mix(in srgb,var(--ui-ink) 35%,var(--ui-fill)))"></i>
      <span style="display:grid;gap:5px;flex:1"><i style="width:78%;height:6px;border-radius:4px;background:currentColor"></i><i style="width:52%;height:4px;border-radius:4px;background:currentColor;opacity:.28"></i></span>
      <span style="flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,currentColor 9%,transparent);scale:1">${m.replace('width="18" height="18"','width="13" height="13"')}</span></div></div></div>`;const r=h(e.querySelector(".ui-shatter"),{collapse:!1,power:.55,duration:950,restore:560});t(a=>{!e.isConnected||!r||(r.state==="whole"?r.break({x:152,y:25}):r.restore())},1500,{rest:()=>{r&&r.state!=="whole"&&r.restore()}})},notes:{problem:["Deleting is the one action that should feel final, and it usually looks like nothing: the row just is not there any more.","Because it looks like nothing, people are not sure it happened, and an Undo that appears somewhere else is easy to miss.","Break-apart effects are usually a screenshot drawn on a canvas, so the text goes soft and the effect cannot be reversed."],pattern:["Press the bin and the row breaks from the exact point you pressed.","It breaks the way glass does: cracks run out from the impact as rays, rings of cracks join them, and large pieces far from the impact crack again.","First the cracks open for an instant. Then the pieces closest to the impact fly fastest, everything tumbles in 3D, falls and fades.","The pieces are the real row, cut along the cracks: sharp text, real pictures, your own colours. No screenshot and no canvas.","While the pieces fall, the list closes over the gap smoothly, including the space between rows.","Undo reverses it. The gap opens and every piece flies back to where it broke from, last pieces first, and the row is whole and live again.","Undo works at any moment: half way through the fall, or long after the pieces have gone.","You decide when the real delete happens. The usual pattern is to wait a few seconds for an Undo, then delete.","Keyboard and screen readers: the bin is a real button, the broken row is hidden from them at once, and nothing depends on seeing the effect.","With reduced motion the row fades and the list closes. Nothing flies."],limits:["Very heavy rows. Each piece is a copy of the row, so a row holding a video or a long table is the wrong thing to shatter.","Deleting many rows at once. Break one or two, and remove the rest plainly.","Inside a box that clips its contents. The pieces need room to fall outside the row."]},codeNote:"No dependencies and no canvas. The pieces are copies of your own element, each cut to one shard with clip-path.",options:Object.entries(p).filter(([e])=>!e.startsWith("on")).map(([e,t])=>[e,`<code>${t}</code>`,""]),checklist:[[1,"Break from any point, list closing on grid and flex, undo during and after the fall. Light and dark. Desktop and phone widths."],[1,"Keyboard, hidden from screen readers while broken, reduced motion."],[0,"Safari and Firefox."],[0,"Frame rate on real phones and laptops."]]};var y=s;export{y as default};
