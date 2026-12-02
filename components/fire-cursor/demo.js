import"./fire-cursor.js";const p=()=>window.FireCursor,f=[{key:"radius",label:"Ring size",min:6,max:30,step:1,def:13,unit:"px",group:"Fire"},{key:"embers",label:"Embers",min:0,max:400,step:10,def:160,group:"Fire"},{key:"glassStrength",label:"Glass reflection",min:0,max:1,step:.05,def:.25,group:"Glass"},{key:"hideCursor",label:"Hide the normal cursor",toggle:!0,def:!0,group:"Behaviour"}],u=Object.fromEntries(f.map(s=>[s.key,s.def]));function d(s,r={},t){let e=null,o=r;const n=()=>{e=p().init({...u,...o,container:s,zIndex:3}),t?.(e.running)},i=()=>{e&&e.destroy(),e=null},l=new ResizeObserver(()=>{const a=s.isConnected&&s.clientWidth>0&&s.clientHeight>0;a&&!e&&n(),!a&&e&&i()});return l.observe(s),{get fx(){return e},set(a){o=a,e&&(i(),n())},destroy(){l.disconnect(),i()}}}const h=`<div class="ui-fire" data-demo>
  <div class="ui-fire__card fc-glass fc-glass--lifted">
    <span class="ui-fire__title">Play with fire</span>
    <span class="ui-fire__text">Move the cursor around. Buttons catch small flames on their edges, and the glass card reflects the fire.</span>
    <span class="ui-fire__row"><button class="ui-fire__btn" type="button">Get started</button><button class="ui-fire__btn ui-fire__btn--line fc-glass" type="button">Learn more</button></span>
  </div>
  <span class="ui-fire__still" hidden>The fire is off here: reduced motion is on, or this browser has no WebGL 2.</span>
</div>`,m={id:"fire-cursor",num:"18",category:"Effects",name:"Fire Cursor",status:"In review",lead:"A living ring of fire that follows the pointer. It is simulated, not animated, so the flames never repeat: they rise, swirl, leave trails and throw off embers, and buttons catch small flames on their edges.",summary:"A cursor made of real, simulated fire.",words:"fire cursor flame flames pointer trail embers glow webgl shader simulation hover effect glass",demo:`<div class="demo" style="width:100%">${h}</div>`,barNote:'<p class="count">Move the cursor inside the box. Point at a button to see its edge catch fire.<br>Move fast for flame trails and more embers.</p>',setup({stage:s}){const r=s.querySelector(".ui-fire"),t=r.querySelector(".ui-fire__still");this.live=[d(r,{},e=>{t.hidden=e})]},tune:{name:"fire-cursor",plain:["glass.css","fire-cursor.js"],options:f,rebuild(s){(m.live||[]).forEach(r=>r.set(s))},code({opts:s}){const r=Object.entries(s).filter(([n,i])=>i!==u[n]).map(([n,i])=>`${n}: ${i}`),t=r.length?`{
    ${r.join(`,
    `)},
  }`:"",e=`<!-- Fire Cursor: add these just before </body>. glass.css is optional (the liquid-glass look on .fc-glass elements). -->
<link rel="stylesheet" href="glass.css">
<script src="fire-cursor.js"><\/script>
<script>
  FireCursor.init(${t});
<\/script>`,o=`"use client";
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
}`;return{html:e,react:o}}},preview(s,r){s.innerHTML='<div class="ui-fire ui-fire--mini"><div class="ui-fire__card"><span class="ui-fire__btn fc-glass" data-fire-edge data-fire-grow>Hover me</span></div></div>';const t=s.querySelector(".ui-fire"),e=d(t,{embers:120});let o=!1;r(n=>{const i=e.fx;if(!i||!i.running)return;const l=n*.016,a=t.clientWidth,c=t.clientHeight;i.drive(a/2+a*.3*Math.sin(l*.9),c/2+c*.2*Math.sin(l*1.8)),o=!0},16,{pause:()=>{o&&e.fx&&(e.fx.release(),o=!1)}}),t.addEventListener("pointerenter",()=>{o&&e.fx&&(e.fx.release(),o=!1)})},files:[{tab:"JavaScript",name:"fire-cursor.js",path:"components/fire-cursor/fire-cursor.js"},{tab:"CSS",name:"glass.css",path:"components/fire-cursor/glass.css"}],codeNote:"No dependencies and no images. Drawn with WebGL 2, at the screen's refresh rate, and it sleeps when the pointer leaves the page. People who ask for reduced motion keep their normal cursor."};var b=m;export{b as default};
