import{liquidMeter as d,LIQUID_METER_DEFAULTS as m}from"./liquid-meter.js";const h=[{key:"waves",label:"Size of the splash",min:0,max:2.5,step:.1,def:1,unit:"\xD7",group:"Liquid"},{key:"thickness",label:"How thick the liquid is",min:.3,max:3,step:.1,def:1,unit:"\xD7",group:"Liquid"},{key:"bubbles",label:"Bubbles while it fills",min:0,max:2.5,step:.1,def:1,unit:"\xD7",group:"Liquid"},{key:"droplets",label:"Drops thrown by a splash",min:0,max:2.5,step:.1,def:1,unit:"\xD7",group:"Liquid"},{key:"warnAt",label:"Warn from this share",min:.5,max:1,step:.05,def:.8,group:"Warning"},{key:"simmer",label:"Movement while it warns",min:0,max:2.5,step:.1,def:1,unit:"\xD7",group:"Warning"}],p=Object.fromEntries(h.map(e=>[e.key,e.def])),u={tile:{"--ui-meter-w":"220px","--ui-meter-h":"220px","--ui-meter-r":"48px","--ui-meter-num":"44px"},tank:{"--ui-meter-w":"136px","--ui-meter-h":"280px","--ui-meter-r":"68px","--ui-meter-num":"32px"},circle:{"--ui-meter-w":"220px","--ui-meter-h":"220px","--ui-meter-r":"50%","--ui-meter-num":"44px"}},c=e=>Object.entries(e).map(([a,s])=>`${a}:${s}`).join(";"),b=(e,a)=>`${e} GB`,f=`<style>
.lm-demo { display: grid; justify-items: center; gap: 22px; font-family: var(--ui-font); color: var(--ui-ink); }
.lm-demo header { display: grid; gap: 2px; text-align: center; }
.lm-demo header b { font-size: 19px; font-weight: 600; letter-spacing: -.02em; }
.lm-demo header span { font-size: 14px; color: var(--ui-ink-2); }
.lm-demo nav { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.lm-demo nav button { appearance: none; border: 0; height: 44px; padding: 0 18px; border-radius: 999px; background: var(--ui-fill); box-shadow: var(--ui-shadow); color: inherit; font: 500 14px/1 var(--ui-font); cursor: pointer; touch-action: manipulation; transition: scale 300ms cubic-bezier(.2,.7,.2,1); }
.lm-demo nav button:first-child { background: var(--ui-accent, var(--ui-ink)); color: var(--ui-on-accent, var(--ui-bg)); }
.lm-demo nav button:active { scale: .96; } .lm-demo nav button:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
</style>
<div class="lm-demo">
  <header><b>Storage</b><span>Northwind Drive, 100 GB plan</span></header>
  <div class="ui-meter" aria-label="Storage used"><div class="ui-meter__read"><b class="ui-meter__num"></b><span class="ui-meter__note">of 100 GB used</span></div></div>
  <nav><button type="button" data-add="14">Upload 14 GB</button><button type="button" data-add="-30">Free up 30 GB</button><button type="button" data-set="100">Fill it</button></nav>
</div>`,t={id:"liquid-meter",num:"40",category:"Feedback",name:"Liquid Usage Meter",status:"New",lead:"A usage meter that holds liquid instead of a flat bar. The level is the number. When the number changes the liquid pours in or drains, splashes, throws a few drops and settles. Run the pointer through it and it stirs. Near the limit it starts to simmer and shows warning stripes, so you feel the limit coming before you read it.",summary:"A storage or credits meter that fills, splashes and warns like real liquid.",words:"usage meter storage quota credits limit plan progress gauge liquid water fluid wave splash slosh bubbles physics spring tank fill level battery capacity",demo:`<div class="demo" style="display:grid;justify-items:center;width:100%">${f}</div>`,controls:[{key:"shape2",label:"Vessel",options:[["tile","Tile",!0],["tank","Tank"],["circle","Circle"]]},{key:"theme",label:"Mode",options:[["light","Light",!0],["dark","Dark"]]}],barNote:'<p class="count">Press the buttons to change the amount, and run the pointer through the liquid to stir it.</p>',onControl(e,a,s){if(e==="shape2"){t.shape=a;const i=s.stage.querySelector(".ui-meter");i&&Object.entries(u[a]).forEach(([r,n])=>i.style.setProperty(r,n))}s.sync()},setup({stage:e}){t.live?.stop();const a=e.querySelector(".ui-meter");Object.entries(u[t.shape||"tile"]).forEach(([s,i])=>a.style.setProperty(s,i)),t.live=d(a,{...p,...t.opts,value:46,max:100,format:b}),e.querySelector(".lm-demo nav").addEventListener("click",s=>{const i=s.target.closest("button");!i||!t.live||(i.dataset.set?t.live.set(+i.dataset.set):t.live.add(+i.dataset.add))})},tune:{name:"liquid-meter",plain:["liquid-meter.css","liquid-meter.js"],options:h,rebuild(e){t.opts=e,t.live?.set({...p,...e})},code({opts:e}){const a=Object.entries(e||{}).filter(([o,l])=>l!==m[o]).map(([o,l])=>`${o}: ${l}`),s=t.shape&&t.shape!=="tile"?` style="${c(u[t.shape]).replace(/;/g,"; ").replace(/:/g,": ")}"`:"",i=a.length?`
    ${a.join(`,
    `)},`:"",r=`<!-- The vessel. The big number and the note are optional; the meter fills them in. -->
<div class="ui-meter" aria-label="Storage used"${s}>
  <div class="ui-meter__read">
    <b class="ui-meter__num"></b>
    <span class="ui-meter__note">of 100 GB used</span>
  </div>
</div>

<script type="module">
  import { liquidMeter } from "./liquid-meter.js";

  const meter = liquidMeter(document.querySelector(".ui-meter"), {
    value: 46,
    max: 100,${i}
    format: (value) => value + " GB",
  });

  // Whenever your real number changes:
  // meter.set(60);     the liquid pours up to 60
  // meter.add(-20);    or change it by an amount
<\/script>`,n=`"use client";

import { useEffect, useRef } from "react";
import { liquidMeter, type LiquidMeter } from "@/components/ux/liquid-meter/liquid-meter";
import "@/components/ux/liquid-meter/liquid-meter.css";

export function UsageMeter({ used, total, note }: { used: number; total: number; note: string }) {
  const root = useRef<HTMLDivElement>(null);
  const meter = useRef<LiquidMeter | null>(null);
  useEffect(() => {
    meter.current = liquidMeter(root.current!, { ${["value: used","max: total",...a,'format: (v) => v + " GB"'].join(", ")} });
    return () => meter.current?.stop();
  }, []);
  useEffect(() => { meter.current?.set({ value: used, max: total }); }, [used, total]);
  return (
    <div ref={root} className="ui-meter" aria-label="Storage used"${t.shape&&t.shape!=="tile"?` style={{ ${Object.entries(u[t.shape]).map(([o,l])=>`"${o}": "${l}"`).join(", ")} } as React.CSSProperties}`:""}>
      <div className="ui-meter__read">
        <b className="ui-meter__num" />
        <span className="ui-meter__note">{note}</span>
      </div>
    </div>
  );
}`;return{html:r,react:n}}},preview(e,a){e.innerHTML='<div class="ui-meter" style="--ui-meter-w:116px;--ui-meter-h:116px;--ui-meter-r:30px;--ui-meter-num:24px;pointer-events:none"><div class="ui-meter__read"><b class="ui-meter__num"></b></div></div>';const s=38,i=[64,92,100,22],r=d(e.querySelector(".ui-meter"),{value:s,simmer:0,interactive:!1});let n=!1;a(o=>{e.isConnected&&r&&(r.set(i[o%i.length]),n=!0)},1900,{rest:()=>{n&&r.set(s),n=!1}})},notes:{problem:["A usage bar is the least interesting thing on a billing page, and it is the one that tells people they are about to run out.","A flat bar looks the same at 79% and 81%. Nothing about it says the limit is close until a red banner appears.","Liquid effects are usually a looping wave that never stops and has nothing to do with the number."],pattern:["The height of the liquid is the value. Change the value and the liquid pours up or drains down to it; the big number counts along with it.","The surface is a row of small springs. A change knocks it, the knock spreads both ways, and it settles. A big jump splashes harder than a small one.","While it fills, bubbles rise and pop at the surface. A strong splash throws a few drops, which fall back in.","Run the pointer through the liquid and it stirs: across the surface drags a wake, up or down through it lifts or dips it.","The reading sits on top and flips colour exactly along the surface line, so it stays readable half in and half out of the liquid.","From the warning share on, stripes appear in the liquid, the note changes to your warning words and the surface starts to simmer. Full has heavier stripes. None of this depends on colour.","When nothing is moving, nothing is drawn. It rests completely and costs nothing.","It is a real meter for screen readers: it has a name, a value and a spoken warning.","No WebGL and no dependencies: one small 2D canvas. With reduced motion the level and number change at once and the surface stays flat.","Any shape: set the width, height and corner size and the liquid fills it. A tile, a tall tank and a circle are shown."],limits:["Very small sizes. Under about 64 px there is no room for a splash; use a plain bar.","Dozens on one page moving at once. Each is light, but each one is a canvas.","Values that change many times a second. The liquid needs a moment to be seen; send it the latest number a few times a second at most."]},codeNote:"No dependencies. One small 2D canvas that only draws while the liquid is moving; no WebGL.",options:Object.entries(m).filter(([e])=>!["labels","format","onChange","color","warnColor"].includes(e)).map(([e,a])=>[e,`<code>${a}</code>`,""]),checklist:[[1,"Filling, draining, warning, full, stirring with the pointer. Light and dark. Three shapes. Desktop and phone widths."],[1,"Screen reader value and warning, reduced motion."],[0,"Safari and Firefox."],[0,"Frame rate on real phones and laptops."]]};var v=t;export{v as default};
