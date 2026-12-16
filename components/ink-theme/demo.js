import{inkTheme as S,inkFrames as q,INK_THEME_DEFAULTS as k}from"./ink-theme.js";const I=`<style>
.ink-page { position: relative; box-sizing: border-box; width: 100%; height: 100%; min-height: inherit; display: grid; grid-template-rows: auto 1fr; background: var(--ui-bg); color: var(--ui-ink); font-family: var(--ui-font); container-type: inline-size; overflow: hidden; text-align: left; }
.ink-page nav { display: flex; align-items: center; gap: 28px; padding: 18px clamp(18px, 4cqw, 40px); font-size: 14px; }
.ink-page nav b { display: flex; align-items: center; gap: 9px; font-weight: 600; letter-spacing: -.01em; margin-right: auto; }
.ink-page nav b::before { content: ""; width: 14px; height: 14px; border-radius: 50%; background: currentColor; }
.ink-page nav span { color: var(--ui-ink-2); }
.ink-page main { align-self: center; padding: 8px clamp(18px, 4cqw, 40px) 36px; display: grid; gap: 18px; }
.ink-page small { font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: var(--ui-ink-2); }
.ink-page h2 { margin: 0; padding: 0; text-align: left; text-indent: 0; text-wrap: wrap; font-size: clamp(30px, 6.2cqw, 60px); line-height: 1.02; letter-spacing: -.04em; font-weight: 600; max-width: 13em; }
.ink-page p { margin: 0; max-width: 34em; font-size: clamp(14px, 1.7cqw, 17px); line-height: 1.5; color: var(--ui-ink-2); }
.ink-page .ink-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-top: 10px; }
.ink-page .ink-row div { padding: 16px 18px; border-radius: 18px; background: var(--ui-fill); box-shadow: var(--ui-shadow); display: grid; gap: 4px; }
.ink-page .ink-row b { font-size: clamp(18px, 2.6cqw, 26px); letter-spacing: -.03em; font-weight: 600; }
.ink-page .ink-row i { font-style: normal; font-size: 12px; color: var(--ui-ink-2); }
@container (max-width: 520px) { .ink-page nav span { display: none; } .ink-page .ink-row div:last-child { display: none; } .ink-page .ink-row { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>
<div class="ink-page" data-ink-page>
  <nav><b>Halden</b><span>Work</span><span>Studio</span><span>Journal</span><button class="ui-ink" type="button" aria-label="Dark mode"></button></nav>
  <main>
    <small>Theme switch</small>
    <h2>Day and night, in one drop.</h2>
    <p>Press the drop in the corner. Ink runs out from the button and carries the other theme across the page.</p>
    <div class="ink-row"><div><b>0.9 s</b><i>from edge to edge</i></div><div><b>1 line</b><i>to set up</i></div><div><b>0 kb</b><i>of dependencies</i></div></div>
  </main>
</div>`,f=[{key:"duration",label:"Time to cross the page",min:500,max:1800,step:50,def:950,unit:"ms",group:"Ink"},{key:"wobble",label:"Uneven liquid edge",min:0,max:2,step:.1,def:1,unit:"\xD7",group:"Ink"},{key:"bleed",label:"Dotted ink ahead of the edge",min:0,max:2,step:.1,def:1,unit:"\xD7",group:"Ink"},{key:"ripples",label:"Rings behind the edge",min:0,max:2,step:.1,def:1,unit:"\xD7",group:"Ink"}],w=Object.fromEntries(f.map(e=>[e.key,e.def])),x=e=>(e&&e.dataset.theme||document.body.dataset.theme)==="dark"?"dark":"light",l=e=>`<div data-theme="${e}" style="position:absolute;inset:0;background:var(--ui-bg);color:var(--ui-ink);display:grid;grid-template-rows:auto 1fr;padding:12px 14px 44px;box-sizing:border-box;gap:10px">
  <div style="display:flex;align-items:center;gap:6px"><i style="width:8px;height:8px;border-radius:50%;background:currentColor"></i><i style="width:34px;height:4px;border-radius:4px;background:currentColor;opacity:.25"></i></div><span class="ui-ink" aria-pressed="${e==="dark"}" style="--ui-ink-size:26px;position:absolute;left:14px;bottom:12px;pointer-events:none"></span>
  <div style="display:grid;gap:7px;align-content:center"><i style="width:72%;height:11px;border-radius:6px;background:currentColor"></i><i style="width:48%;height:11px;border-radius:6px;background:currentColor"></i><i style="width:60%;height:4px;border-radius:4px;background:currentColor;opacity:.28;margin-top:3px"></i>
  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:8px"><i style="height:26px;border-radius:8px;background:var(--ui-fill);box-shadow:var(--ui-shadow)"></i><i style="height:26px;border-radius:8px;background:var(--ui-fill);box-shadow:var(--ui-shadow)"></i><i style="height:26px;border-radius:8px;background:var(--ui-fill);box-shadow:var(--ui-shadow)"></i></div></div>
</div>`,i={id:"ink-theme",num:"35",category:"Effects",name:"Ink Theme Switch",status:"New",lead:"A light and dark switch that changes the page with ink. Press the drop and ink runs out from the button across the whole page, with a liquid edge that wobbles and settles. Everything behind the edge is already in the other theme: real text, real buttons, nothing faked.",summary:"A dark mode switch that floods the page with ink from the button.",words:"theme switch toggle dark mode light mode ink flood liquid reveal view transition shader webgl dither night day appearance colour scheme",demo:`<div class="demo" style="display:block;width:100%;height:100%;min-height:inherit">${I}</div>`,barNote:'<p class="count">Press the drop in the corner of the page. Press again to go back.</p>',setup({stage:e}){Object.assign(e.style,{padding:"0",overflow:"hidden",placeItems:"stretch"}),Object.assign(e.querySelector(".stage-in").style,{display:"block",width:"100%",height:"100%",minHeight:"inherit"});const n=e.querySelector("[data-ink-page]");n.dataset.theme=x(e),i.live?.stop(),i.live=S(n.querySelector(".ui-ink"),{...w,...i.opts,target:n}),i.watch?.disconnect(),i.watch=new MutationObserver(()=>i.live?.go(x(e),null,!0)),i.watch.observe(document.body,{attributes:!0,attributeFilter:["data-theme"]})},tune:{name:"ink-theme",plain:["ink-theme.css","ink-theme.js"],options:f,rebuild(e){i.opts=e,i.live?.set({...w,...e})},code({opts:e}){const r=['storage: "theme"',...Object.entries(e||{}).filter(([t,d])=>d!==k[t]).map(([t,d])=>`${t}: ${d}`)],s=`<!-- The switch. Put it anywhere: the ink starts from it. -->
<button class="ui-ink" type="button" aria-label="Dark mode"></button>

<script type="module">
  import { inkTheme } from "./ink-theme.js";

  // Sets data-theme="dark" or "light" on <html>, and remembers the choice.
  // Using Tailwind's dark class? Add  attribute: "class"
  // Only one part of the page? Add  target: document.querySelector("#panel")
  inkTheme(document.querySelector(".ui-ink"), {
    ${r.join(`,
    `)},
  });
<\/script>`,o=`"use client";

import { useEffect, useRef } from "react";
import { inkTheme } from "@/components/ux/ink-theme/ink-theme";
import "@/components/ux/ink-theme/ink-theme.css";

export function ThemeSwitch() {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    // Using Tailwind's dark class? Add  attribute: "class"
    const ink = inkTheme(button.current!, { ${r.join(", ")} });
    return () => ink?.stop();
  }, []);
  return <button ref={button} className="ui-ink" type="button" aria-label="Dark mode" />;
}`;return{html:s,react:o}}},preview(e,n){e.innerHTML='<div style="position:relative;flex:1 1 100%;align-self:stretch;width:100%;height:100%;min-height:inherit;overflow:hidden"><div data-a></div><div data-b></div></div>';const r=e.firstElementChild,s=r.querySelector("[data-a]"),o=r.querySelector("[data-b]");let t=document.body.dataset.theme==="dark"?"dark":"light",d=3,a=null;const y=matchMedia("(prefers-reduced-motion: reduce)");s.innerHTML=l(t),o.style.cssText="position:absolute;inset:0;visibility:hidden";const v=t;let h=!1;const g=()=>{if(!r.isConnected||a)return;const c=t==="dark"?"light":"dark",m=r.getBoundingClientRect();if(y.matches||!m.width){t=c,s.innerHTML=l(t);return}o.innerHTML=l(c),o.style.visibility="visible";const u=27,b=m.height-25,T=Math.hypot(m.width-u,b);a=o.animate(q({x:u,y:b,reach:T,duration:1100,wobble:1.2,seed:++d*7919}).frames,{duration:1100,easing:"linear",fill:"both"}),a.finished.then(()=>{t=c,s.innerHTML=l(t),o.style.visibility="hidden",a.cancel(),a=null}).catch(()=>{a=null})},p=()=>{if(!h){if(a){a.finished.then(p,p);return}t!==v&&g()}};n(g,3200,{start:()=>{h=!0},rest:()=>{h=!1,p()}})},notes:{problem:["Most dark mode switches snap, or fade the whole page through a muddy grey.","A plain circle that grows from the button has been used everywhere and looks mechanical.","Tricks that fake the change with a screenshot or a colour filter show the wrong colours for a moment."],pattern:["Ink starts at the button and runs across the page. Behind its edge the page is already in the new theme.","The edge is liquid, not a circle: a few slow waves swing on it like springs, strong at the start and calmer as it spreads. Every press makes a different splash.","It starts with a burst and then floods steadily, so it never crawls at the end.","A thin bright lip runs along the edge, a few rings follow behind it, and dotted ink bleeds ahead of it. All three can be turned down or off.","The button is a drop. It fills with ink in dark mode, empties in light mode, and squashes as it lets go.","It changes real page colours, so any theme works, not only black and white. The ink takes its colour from the new background.","It can change the whole page or only one panel. Add storage to remember the choice.","Press it again while the ink is still running and a new flood starts from the button straight away.","It is a real button: Tab reaches it, Space or Enter presses it, and screen readers hear whether dark mode is on.","With reduced motion, or in a browser without View Transitions, the theme changes at once."],limits:["Themes that are not set by one attribute or class. The whole change has to happen in one step.","Pages with video or moving content under the ink: the old page is held still while the ink crosses it."]},files:[{tab:"HTML",name:"index.html",path:"components/ink-theme/example.html"},{tab:"CSS",name:"ink-theme.css",path:"components/ink-theme/ink-theme.css"},{tab:"JavaScript",name:"ink-theme.js",path:"components/ink-theme/ink-theme.js"}],codeNote:"No dependencies. Uses View Transitions and WebGL 2; without them the theme still changes, without the ink.",options:Object.entries(k).map(([e,n])=>[e,`<code>${n}</code>`,""]),checklist:[[1,"Whole page and one panel. Light to dark and back. Desktop and phone widths."],[1,"Keyboard, pressed state for screen readers, reduced motion."],[0,"Safari and Firefox."],[0,"Frame rate on real phones and laptops."]]};var M=i;export{M as default};
