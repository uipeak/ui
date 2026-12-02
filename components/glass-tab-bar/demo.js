import"./glass-tab-bar.js";const f=()=>window.GlassTabBar,b="components/glass-tab-bar/",c=[{key:"refraction",label:"Refraction",min:0,max:100,step:1,def:100,group:"Glass"},{key:"dispersion",label:"Colour fringe",min:0,max:100,step:1,def:48,group:"Glass"},{key:"frost",label:"Frost",min:0,max:100,step:1,def:0,group:"Glass"},{key:"light",label:"Rim light",min:0,max:100,step:1,def:80,unit:"%",group:"Glass"},{key:"lightAngle",label:"Light angle",min:-180,max:180,step:5,def:-45,unit:"\xB0",group:"Glass"},{key:"magnetism",label:"Magnetism",min:0,max:.6,step:.05,def:.3,group:"Mercury"},{key:"float",label:"Float toward the cursor",toggle:!0,def:!0,group:"Mercury"}],d=Object.fromEntries(c.map(e=>[e.key,e.def])),u={Home:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10.4 12 4l8 6.4V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M9.5 15.5c1.4 1.1 3.6 1.1 5 0"/></svg>',Sleep:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 14.6A7.5 7.5 0 1 1 9.4 4.5a6 6 0 0 0 10.1 10.1z"/><path d="M16.5 4.5v2.2M15.4 5.6h2.2"/></svg>',Nutrition:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19c.2-8.2 5.2-13.2 14-14-.4 9-5.4 14-14 14z"/><path d="M5 19l7.5-7.5"/></svg>',Activity:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12.5h3.8l2.4-6 4.6 11.5 2.6-5.5H21"/></svg>'},g=(e="")=>`<nav aria-label="Main">
`+Object.entries(u).map(([r,a])=>`${e}  <a href="#">${a}<span>${r}</span></a>`).join(`
`)+`
${e}</nav>`;function p(e,r={}){let a=null,n=r;const o=()=>e.querySelector("nav"),t=()=>{a=f().init(o(),{...d,...n,assetPath:b})},s=()=>{a&&a.destroy(),a=null},l=new ResizeObserver(()=>{const i=e.isConnected&&e.clientWidth>0&&e.clientHeight>0;i&&!a&&t(),!i&&a&&s()});return l.observe(e),{get fx(){return a},set(i){n=i,a&&(s(),t())},destroy(){l.disconnect(),s()}}}const h=(e="",r="")=>`<div class="ui-gtb ${e}"${r} style="background-image:url(${b}backdrop.png)">
  ${g("  ")}
</div>`,m={id:"glass-tab-bar",num:"19",category:"Navigation",name:"Glass Tab Bar",status:"In review",lead:"A floating tab bar made of clear glass. Its edges bend whatever is behind it, and a drop of liquid mercury slides to the tab under the pointer: it stretches, leans into the move, settles with a little wobble, and is pulled toward the cursor.",summary:"Clear glass tabs with a liquid-mercury hover.",words:"tab bar tabbar navigation nav menu dock bottom glass liquid glass refraction mercury drop blob hover magnetic float",demo:`<div class="demo" style="width:100%">${h(""," data-demo")}</div>`,barNote:'<p class="count">Move the cursor across the tabs. The mercury follows, and leans toward the cursor inside a tab.<br>Move around the box and the whole bar drifts toward you.</p>',setup({stage:e}){this.live=[p(e.querySelector(".ui-gtb"))]},tune:{name:"glass-tab-bar",plain:["glass-tab-bar.css","glass-tab-bar.js"],options:c,rebuild(e){(m.live||[]).forEach(r=>r.set(e))},code({opts:e}){const r=Object.entries(e).filter(([t,s])=>s!==d[t]).map(([t,s])=>`${t}: ${s}`),a=t=>`{
${t}  assetPath: "glass-tab-bar/",${r.map(s=>`
${t}  ${s},`).join("")}
${t}}`,n=`<!-- Glass Tab Bar. Keep mercury-drop.png, mercury-bead-a.png and mercury-bead-b.png in the assetPath folder.
     The glass is clear, so put the bar over a photo or texture. -->
<link rel="stylesheet" href="glass-tab-bar.css">

${g()}

<script src="glass-tab-bar.js"><\/script>
<script>
  GlassTabBar.init(document.querySelector('nav[aria-label="Main"]'), ${a("  ")});
<\/script>`,o=`"use client";
import { useEffect, useRef } from "react";
import GlassTabBar from "@/components/ux/glass-tab-bar/glass-tab-bar";
import "@/components/ux/glass-tab-bar/glass-tab-bar.css";

// Copy the three mercury images into /public/glass-tab-bar/.
export function TabBar() {
  const nav = useRef(null);
  useEffect(() => {
    const bar = GlassTabBar.init(nav.current, ${a("    ").replace('"glass-tab-bar/"','"/glass-tab-bar/"')});
    return () => bar.destroy();
  }, []);
  return (
    <nav ref={nav} aria-label="Main">
${Object.keys(u).map(t=>`      <a href="#">{/* icon */}<span>${t}</span></a>`).join(`
`)}
    </nav>
  );
}`;return{html:n,react:o}}},preview(e,r){e.innerHTML=h("ui-gtb--mini");const a=e.querySelector(".ui-gtb"),n=p(a,{float:!1});new ResizeObserver(()=>{const t=a.querySelector("nav");t&&t.offsetWidth&&a.style.setProperty("--ui-gtb-k",Math.min(.82,(a.clientWidth-28)/t.offsetWidth).toFixed(3))}).observe(a);let o=!1;r(t=>{const s=n.fx;!s||!s.running||(s.drive([0,1,2,3,2,1][t%6]),o=!0)},1300,{pause:()=>{o&&n.fx&&(n.fx.release(),o=!1)}}),e.addEventListener("pointerenter",()=>{o&&n.fx&&(n.fx.release(),o=!1)})},files:[{tab:"JavaScript",name:"glass-tab-bar.js",path:"components/glass-tab-bar/glass-tab-bar.js"},{tab:"CSS",name:"glass-tab-bar.css",path:"components/glass-tab-bar/glass-tab-bar.css"}],codeNote:"No dependencies. Needs the three mercury images (mercury-drop.png, mercury-bead-a.png, mercury-bead-b.png) in the assetPath folder. The bending glass shows in Chrome, Edge and other Chromium browsers; Safari and Firefox show a light frosted glass instead. People who ask for reduced motion get no floating or breathing, and the drop moves straight to the tab."};var y=m;export{y as default};
