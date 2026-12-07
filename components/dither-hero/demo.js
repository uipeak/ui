import{ditherHero as b,DITHER_DEFAULTS as y}from"./dither-hero.js";const c=e=>String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;"),m={mist:"Mist",ridge:"Ridge",tide:"Tide",orbit:"Orbit"},S={mist:"radial-gradient(circle at 30% 35%, currentColor 0 18%, transparent 46%), radial-gradient(circle at 72% 68%, currentColor 0 12%, transparent 40%)",ridge:"linear-gradient(125deg, transparent 20%, currentColor 34%, transparent 42%, transparent 55%, currentColor 68%, transparent 78%)",tide:"repeating-linear-gradient(170deg, transparent 0 7px, currentColor 11px 13px, transparent 17px 20px)",orbit:"repeating-radial-gradient(circle at 68% 42%, currentColor 0 2px, transparent 4px 9px)"},C=e=>`<i style="display:block;width:46px;height:46px;border-radius:50%;background:${S[e]};opacity:.75;filter:blur(1.2px);-webkit-mask:radial-gradient(circle,#000 45%,transparent 72%);mask:radial-gradient(circle,#000 45%,transparent 72%)"></i>`,w=[{key:"cell",label:"Grain size",min:2,max:8,step:1,def:3,unit:"px",group:"Look"},{key:"density",label:"Amount of ink",min:.4,max:1.6,step:.05,def:1,unit:"\xD7",group:"Look"},{key:"speed",label:"Drift speed",min:0,max:3,step:.1,def:1,unit:"\xD7",group:"Motion"},{key:"interactive",label:"Answers the pointer",toggle:!0,def:!0,group:"Interaction"},{key:"reach",label:"Light around the pointer",min:80,max:360,step:10,def:180,unit:"px",group:"Interaction"}],k=Object.fromEntries(w.map(e=>[e.key,e.def])),u={title:"Interfaces you can feel",text:"A short line about what you make and who it is for.",button:"Get started"},n={style:"mist",pattern:"pixels",fade:"centre",mode:"light"};let l={...u};const g=(e,t="")=>`${t}<div class="ui-dither-hero__in">
${t}  <h1>${c(e.title)}</h1>
`+(e.text?`${t}  <p>${c(e.text)}</p>
`:"")+(e.button?`${t}  <a class="ui-dither-hero__cta" href="#start"><span>${c(e.button)}</span></a>
`:"")+`${t}</div>`;function x(e,t,r){const o=()=>{const a=(t&&t.dataset.theme||document.body.dataset.theme)==="dark"?"dark":"light";e.forEach(d=>{d.dataset.theme!==a&&(d.dataset.theme=a)}),r?.(a)},i=new MutationObserver(o);i.observe(document.body,{attributes:!0,attributeFilter:["data-theme"]}),t&&i.observe(t,{attributes:!0,attributeFilter:["data-theme"]}),o()}const p={id:"dither-hero",num:"27",category:"Backgrounds",name:"Dither Hero",status:"New",lead:"A living background for the top of a page. A slow field of light drifts behind your headline, drawn in one colour as fine pixels, dots or lines. A soft light follows the pointer, moving through it leaves a wake, and a click sends a ring across it. It clears where your words sit.",summary:"A living dithered background that answers the cursor and clears for your headline.",words:"dither hero background shader webgl halftone pixels dots lines noise texture landing header section animated interactive cursor retro grain",demo:`<div class="demo" style="width:100%"><section class="ui-dither-hero" style="width:100%;min-height:0;height:min(62vh,560px);border-radius:14px"><div class="ui-dither"></div>${g(u)}</section></div>`,barNote:'<p class="count">Move across the background, then click it.</p>',controls:[{key:"look",label:"Style",cards:!0,options:Object.keys(m).map((e,t)=>[e,m[e],!t,C(e)])},{key:"pattern",label:"Drawn as",options:[["pixels","Pixels",!0],["dots","Dots"],["lines","Lines"]]},{key:"fade",label:"Clear at",options:[["centre","Centre",!0],["top","Top"],["bottom","Bottom"],["none","None"]]},{key:"theme",label:"Mode",options:[["light","Light",!0],["dark","Dark"]]}],onControl(e,t,r){e==="look"&&(n.style=t,p.bg?.set({style:t})),(e==="pattern"||e==="fade")&&(n[e]=t,p.bg?.set({[e]:t})),r.sync()},setup(e){const{stage:t}=e,r=t.querySelector(".ui-dither-hero"),o=r.querySelector(".ui-dither");x([r,o],t,i=>{n.mode!==i&&(n.mode=i,e.sync())}),p.bg=b(o,{...k,...n}),r.addEventListener("click",i=>{i.target.closest("a")&&i.preventDefault()})},tune:{name:"dither-hero",plain:["dither-hero.css","dither-hero.js"],options:w,content:[{key:"title",label:"Headline",type:"text",def:u.title,max:60},{key:"text",label:"Line under it",type:"text",def:u.text,max:120},{key:"button",label:"Button",type:"text",def:u.button,max:24}],fill(e,{stage:t}){l={...u,...e};const r=t.querySelector(".ui-dither-hero__in");r&&(r.outerHTML=g(l))},rebuild(e){p.bg?.set({...k,...e})},code({opts:e}){const t={style:n.style,pattern:n.pattern,fade:n.fade,...e},r=s=>typeof s=="string"?`"${s}"`:s,o=Object.entries(t).filter(([s,h])=>h!==y[s]).map(([s,h])=>`${s}: ${r(h)}`),i=o.length?`, {
    ${o.join(`,
    `)},
  }`:"",a=`<!-- Your hero. Change the words; keep the first <div>, which is the background. -->
<section class="ui-dither-hero" data-theme="${n.mode}">
  <div class="ui-dither" data-theme="${n.mode}"></div>
${g(l,"  ")}
</section>

<!-- It works behind any section of your own: put <div class="ui-dither"> first inside something with position: relative. -->

<script type="module">
  import { ditherHero } from "./dither-hero.js";

  ditherHero(document.querySelector(".ui-dither")${i});
<\/script>`,d=`"use client";

import { useEffect, useRef } from "react";
import { ditherHero } from "@/components/ux/dither-hero/dither-hero";
import "@/components/ux/dither-hero/dither-hero.css";

export function Hero() {
  const bg = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const dither = ditherHero(bg.current!${o.length?`, { ${o.join(", ")} }`:""});
    return () => dither.stop();
  }, []);
  return (
    <section className="ui-dither-hero" data-theme="${n.mode}">
      <div ref={bg} className="ui-dither" data-theme="${n.mode}" />
      <div className="ui-dither-hero__in">
        <h1>${c(l.title)}</h1>${l.text?`
        <p>${c(l.text)}</p>`:""}${l.button?`
        <a className="ui-dither-hero__cta" href="#start"><span>${c(l.button)}</span></a>`:""}
      </div>
    </section>
  );
}`;return{html:a,react:d}}},preview(e,t){getComputedStyle(e).position==="static"&&(e.style.position="relative"),e.innerHTML='<div class="ui-dither" style="width:100%;height:100%"></div>';const r=e.firstChild;x([r],null);const o=b(r,{fade:"none",cell:2,density:.9,reach:120,interactive:!1}),i=Object.keys(m),a=["pixels","dots","lines"];let d=0,s=performance.now();const h=()=>{if(!r.isConnected)return;const f=(performance.now()-s)/1e3,v=r.clientWidth,$=r.clientHeight;o.set({interactive:!0}),o.point(v*(.5+.34*Math.sin(f*.7)),$*(.5+.28*Math.sin(f*1.4))),requestAnimationFrame(h)};h(),t(()=>{d++,o.set({style:i[d%i.length],pattern:a[Math.floor(d/i.length)%a.length]})},3200)},notes:{problem:["A hero with a flat colour looks unfinished; one with a stock gradient looks like everyone else's.","Video and heavy 3D backgrounds slow the first screen and fight the headline.","Animated backgrounds usually ignore the visitor."],pattern:["One colour, drawn as a fine dither, so it reads as texture and never as a picture competing with your words.","It clears where the words sit: centre, top or bottom.","A soft light follows the pointer, moving through the field leaves a wake, and a click sends a ring across it.","Four fields (mist, ridge, tide, orbit) and three ways of drawing them (pixels, dots, lines).","It draws only the ink, so your section's own background colour shows through.","It pauses off screen, draws large heroes a little coarser to stay smooth, and holds still with reduced motion.","Without WebGL the section gets a quiet dotted texture instead."],limits:["Behind long text. Keep it to heroes and short sections.","More than one or two on a page. Each is its own drawing surface."]},files:[{tab:"HTML",name:"index.html",path:"components/dither-hero/example.html"},{tab:"CSS",name:"dither-hero.css",path:"components/dither-hero/dither-hero.css"},{tab:"JavaScript",name:"dither-hero.js",path:"components/dither-hero/dither-hero.js"}],codeNote:"No dependencies. Drawn with WebGL 2; without it, a plain dotted texture shows.",options:Object.entries(y).map(([e,t])=>[e,`<code>${t}</code>`,""]),checklist:[[1,"Four styles and three patterns, in light and dark, in any ink colour."],[1,"Pointer light, wake and click rings."],[1,"Pauses off screen. Reduced-motion version: a still field."],[0,"Frame rate on real phones and laptops."],[0,"Safari and Firefox."]]};var H=p;export{H as default};
