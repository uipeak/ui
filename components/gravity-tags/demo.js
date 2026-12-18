import{gravityTags as n,GRAVITY_TAGS_DEFAULTS as l}from"./gravity-tags.js";const g=[{key:"gravity",label:"How hard they fall",min:.3,max:2.5,step:.1,def:1,unit:"\xD7",group:"Physics"},{key:"bounce",label:"Bounce",min:0,max:.7,step:.02,def:.28,group:"Physics"},{key:"friction",label:"Grip",min:0,max:1,step:.05,def:.45,group:"Physics"},{key:"upright",label:"Land the right way up",min:0,max:1.5,step:.1,def:.6,unit:"\xD7",group:"Physics"},{key:"throw",label:"Strength of a throw",min:.3,max:2,step:.1,def:1,unit:"\xD7",group:"Hands"},{key:"stagger",label:"Time between drops",min:0,max:200,step:10,def:70,unit:"ms",group:"Drop"}],p=Object.fromEntries(g.map(t=>[t.key,t.def])),y=[{key:"--ui-gravity-h",label:"Height of the box",min:240,max:480,step:10,def:340,unit:"px"},{key:"--ui-gravity-tag-h",label:"Tag size",min:34,max:60,step:2,def:46,unit:"px"}],d=[["Branding"],["Web design","line"],["Motion","soft"],["3D"],["Framer","soft"],["Design systems","line"],["Strategy"],["Prototyping","line"],["Shaders","soft"],["Apps"],["Type","soft"],["Research","line"],["Webflow"],["Illustration","soft"]],h=(t,e="button")=>t.map(([a,r])=>`<${e} class="ui-gravity__tag"${e==="button"?' type="button"':' href="#"'}${r?` data-tone="${r}"`:""}>${a}</${e}>`).join(""),o={id:"gravity-tags",num:"41",category:"Effects",name:"Gravity Tags",status:"New",lead:"A list of tags that falls into place. Skills, services, topics or filters drop in from above, tumble, land on each other and come to rest in a pile. Then they are yours: grab one and throw it, or shake the lot. Every tag is still a real button or link, and it still works.",summary:"Tags that drop into a pile with real physics. Grab them, throw them, shake them.",words:"tags pills chips skills services physics gravity fall drop pile stack throw drag grab shake matter rigid body playful hero about interactive collide bounce",demo:`<div class="demo" style="display:grid;justify-items:center;gap:16px;width:100%">
    <div class="ui-gravity" aria-label="What we do">${h(d)}</div>
    <div style="display:flex;gap:8px"><button type="button" data-gt="shake" style="appearance:none;border:0;height:44px;padding:0 18px;border-radius:999px;background:var(--ui-accent,var(--ui-ink));color:var(--ui-on-accent,var(--ui-bg));font:500 14px/1 var(--ui-font);cursor:pointer">Shake</button><button type="button" data-gt="drop" style="appearance:none;border:0;height:44px;padding:0 18px;border-radius:999px;background:var(--ui-fill);box-shadow:var(--ui-shadow);color:var(--ui-ink);font:500 14px/1 var(--ui-font);cursor:pointer">Drop again</button></div>
  </div>`,controls:[{key:"theme",label:"Mode",options:[["light","Light",!0],["dark","Dark"]]}],barNote:'<p class="count">Grab a tag and throw it. Shake sends the whole pile up.</p>',onControl(t,e,a){a.sync()},setup({stage:t}){o.live?.stop(),o.live=n(t.querySelector(".ui-gravity"),{...p,...o.opts,drop:"now"}),o.wired||(o.wired=!0,t.addEventListener("click",e=>{const a=e.target.closest("[data-gt]");a&&o.live?.[a.dataset.gt]()}))},tune:{name:"gravity-tags",plain:["gravity-tags.css","gravity-tags.js"],options:g,vars:y,rebuild(t){o.opts=t,o.live?.set({...p,...t})},code({opts:t,vars:e}){const a=Object.entries(t||{}).filter(([i,s])=>s!==l[i]).map(([i,s])=>`${i}: ${s}`),r=Object.entries(e||{}).map(([i,s])=>`${i}: ${s}`).join("; "),c=`<!-- A plain list of tags. Links, buttons or spans all work. data-tone gives a tag the outlined or the soft look. -->
<div class="ui-gravity" aria-label="What we do"${r?` style="${r}"`:""}>
  <a class="ui-gravity__tag" href="/branding">Branding</a>
  <a class="ui-gravity__tag" data-tone="line" href="/web">Web design</a>
  <a class="ui-gravity__tag" data-tone="soft" href="/motion">Motion</a>
  <a class="ui-gravity__tag" href="/3d">3D</a>
  <a class="ui-gravity__tag" data-tone="soft" href="/framer">Framer</a>
  <a class="ui-gravity__tag" data-tone="line" href="/systems">Design systems</a>
</div>

<script type="module">
  import { gravityTags } from "./gravity-tags.js";

  const pile = gravityTags(document.querySelector(".ui-gravity")${a.length?`, {
    ${a.join(`,
    `)},
  }`:""});

  // pile.shake();   throw the whole pile up
  // pile.drop();    drop everything again
<\/script>`,u=`"use client";

import { useEffect, useRef } from "react";
import { gravityTags } from "@/components/ux/gravity-tags/gravity-tags";
import "@/components/ux/gravity-tags/gravity-tags.css";

export function TagPile({ tags }: { tags: { label: string; href: string; tone?: "line" | "soft" }[] }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const pile = gravityTags(root.current!${a.length?`, { ${a.join(", ")} }`:""});
    return () => pile?.stop();
  }, [tags]);
  return (
    <div ref={root} className="ui-gravity" aria-label="What we do"${r?` style={{ ${Object.entries(e).map(([i,s])=>`"${i}": "${s}"`).join(", ")} } as React.CSSProperties}`:""}>
      {tags.map((t) => (
        <a key={t.label} className="ui-gravity__tag" data-tone={t.tone} href={t.href}>{t.label}</a>
      ))}
    </div>
  );
}`;return{html:c,react:u}}},preview(t,e){t.innerHTML=`<div class="ui-gravity" style="--ui-gravity-w:100%;--ui-gravity-h:100%;--ui-gravity-r:0px;--ui-gravity-tag-h:26px;--ui-gravity-font:10.5px;background:none;box-shadow:none;position:absolute;inset:0 19%;overflow:visible">${h(d.slice(0,9),"span")}</div>`,getComputedStyle(t).position==="static"&&(t.style.position="relative");const a=n(t.firstChild,{drop:"settled"});e(()=>{t.isConnected&&a?.shake(.55)},2600)},notes:{problem:["A row of skill or service tags is on every agency and portfolio site, and nobody looks at it twice.","Physics toys are usually a canvas: the words in them cannot be read by a screen reader, focused or clicked.","They are also usually a whole physics engine, many times heavier than the thing they move."],pattern:["The tags are a normal list in your page. The script measures them and lets them fall, one after another, when the box scrolls into view.","They are real shapes: a long tag lands flat, leans on its neighbours or tips over; a round one rolls.","They are weighted, so most of them come to rest the right way up and stay readable.","Grab any tag and it hangs from the point you grabbed it by. Let go while moving and it is thrown.","A press that does not move is an ordinary click: links go to their page and buttons fire.","Call shake to throw the whole pile up, or drop to start again. Both work well on a button or on a new section coming into view.","When the pile is at rest the script stops completely. A resting pile costs nothing.","Every tag is still a real element. Tab moves through them in order and the focus ring follows the tag wherever it landed.","With reduced motion, or with no JavaScript, nothing falls: it is a neat wrapped list.","No canvas and no physics engine: a small solver written for this, with no dependencies."],limits:["Long lists. It is made for up to about 30 tags; beyond that the pile outgrows the box.","Tags you need people to scan quickly, like filters in a tool. A pile is slower to read than a row.","On touch screens a finger on a tag drags the tag, not the page. Leave some of the box empty, or keep it short, so people can still scroll past."]},codeNote:"No dependencies and no canvas. The tags are your own elements, moved with transforms.",options:Object.entries(l).filter(([t])=>t!=="onSettle").map(([t,e])=>[t,`<code>${e}</code>`,""]),checklist:[[1,"Drop, rest, grab, throw, shake, click without dragging. Light and dark. Desktop and phone widths."],[1,"Keyboard order and focus, reduced motion (plain list)."],[0,"Safari and Firefox."],[0,"Real touch screens."]]};var v=o;export{v as default};
