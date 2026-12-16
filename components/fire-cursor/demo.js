import"./fire-cursor.js";const m=()=>window.FireCursor,l=[{key:"radius",label:"Ring size",min:6,max:30,step:1,def:13,unit:"px",group:"Fire"},{key:"embers",label:"Embers",min:0,max:400,step:10,def:160,group:"Fire"},{key:"glassStrength",label:"Glass reflection",min:0,max:1,step:.05,def:.25,group:"Glass"},{key:"hideCursor",label:"Hide the normal cursor",toggle:!0,def:!0,group:"Behaviour"}],u=Object.fromEntries(l.map(e=>[e.key,e.def]));function f(e,r={},t){let s=null,n=r;const o=()=>{s=m().init({...u,...n,container:e,zIndex:3}),t?.(s.running)},i=()=>{s&&s.destroy(),s=null},c=new ResizeObserver(()=>{const a=e.isConnected&&e.clientWidth>0&&e.clientHeight>0;a&&!s&&o(),!a&&s&&i()});return c.observe(e),{get fx(){return s},set(a){n=a,s&&(i(),o())},destroy(){c.disconnect(),i()}}}const p=`<div class="ui-fire" data-demo>
  <div class="ui-fire__card fc-glass fc-glass--lifted">
    <span class="ui-fire__title">Play with fire</span>
    <span class="ui-fire__text">Move the cursor around. Buttons catch small flames on their edges, and the glass card reflects the fire.</span>
    <span class="ui-fire__row"><button class="ui-fire__btn" type="button">Get started</button><button class="ui-fire__btn ui-fire__btn--line fc-glass" type="button">Learn more</button></span>
  </div>
  <span class="ui-fire__still" hidden>The fire is off here: reduced motion is on, or this browser has no WebGL 2.</span>
</div>`,d={id:"fire-cursor",num:"18",category:"Effects",name:"Fire Cursor",status:"In review",lead:"A living ring of fire that follows the pointer. It is simulated, not animated, so the flames never repeat: they rise, swirl, leave trails and throw off embers, and buttons catch small flames on their edges.",summary:"A cursor made of real, simulated fire.",words:"fire cursor flame flames pointer trail embers glow webgl shader simulation hover effect glass",demo:`<div class="demo" style="width:100%">${p}</div>`,barNote:'<p class="count">Move the cursor inside the box. Point at a button to see its edge catch fire.<br>Move fast for flame trails and more embers.</p>',setup({stage:e}){const r=e.querySelector(".ui-fire"),t=r.querySelector(".ui-fire__still");this.live=[f(r,{},s=>{t.hidden=s})]},tune:{name:"fire-cursor",plain:["glass.css","fire-cursor.js"],options:l,rebuild(e){(d.live||[]).forEach(r=>r.set(e))},code({opts:e}){const r=Object.entries(e).filter(([o,i])=>i!==u[o]).map(([o,i])=>`${o}: ${i}`),t=r.length?`{
    ${r.join(`,
    `)},
  }`:"",s=`<!-- Fire Cursor: add these just before </body>. glass.css is optional (the liquid-glass look on .fc-glass elements). -->
<link rel="stylesheet" href="glass.css">
<script src="fire-cursor.js"><\/script>
<script>
  FireCursor.init(${t});
<\/script>`,n=`"use client";
import { useEffect } from "react";
import FireCursor from "@/components/ux/fire-cursor/fire-cursor";
import "@/components/ux/fire-cursor/glass.css";

// Put <Fire /> once, for example in your root layout.
export function Fire() {
  useEffect(() => {
    const fire = FireCursor.init(${t});
    return () => fire.destroy();
  }, []);
  return null;
}`;return{html:s,react:n}}},preview(e,r){e.innerHTML='<div class="ui-fire ui-fire--mini"><div class="ui-fire__card"><span class="ui-fire__btn fc-glass" data-fire-edge data-fire-grow>Hover me</span></div></div>';const t=e.querySelector(".ui-fire"),s=f(t,{embers:120})},files:[{tab:"JavaScript",name:"fire-cursor.js",path:"components/fire-cursor/fire-cursor.js"},{tab:"CSS",name:"glass.css",path:"components/fire-cursor/glass.css"}],codeNote:"No dependencies and no images. Drawn with WebGL 2, at the screen's refresh rate, and it sleeps when the pointer leaves the page. People who ask for reduced motion keep their normal cursor."};var g=d;export{g as default};
