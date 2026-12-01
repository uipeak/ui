import{magneticSmear as w}from"./magnetic-smear.js";import{magneticGallery as k}from"./magnetic-gallery.js";const h=[500,600,700].map(e=>({family:"Manrope",src:`brand/fonts/manrope-${e}.woff2`,weight:String(e)})),m=[{img:"highland",title:"Highland Escape",place:"Scottish Highlands, Scotland",at:"30% 60%"},{img:"bali",title:"Bali Bliss",place:"Uluwatu Beach, Bali",at:"50% 50%"},{img:"alpine",title:"Alpine Escape",place:"Dolomites, Italy",at:"50% 50%"}],f=(e,r="")=>`<span class="ui-mag"${r}><span class="ui-mag__card">
  <img src="components/magnetic-smear/${e.img}.jpg" alt="" draggable="false" style="object-position:${e.at}">
  <span class="ui-mag__text"><span><span class="ui-mag__title">${e.title}</span><br><span class="ui-mag__place">${e.place}</span></span><button class="ui-mag__cta" type="button">Let\u2019s explore</button></span>
</span></span>`,_=e=>f(m[0],` data-demo${e?` style="--ui-mag-size:${e}px"`:""}`),u='<svg viewBox="0 0 8.485 16.97" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" aria-hidden="true"><path d="M0 16.97 8.485 8.485 0 0"/></svg>',y=(e,r,s,i)=>`<span class="ui-mag-switch" role="group" aria-label="${r}" data-pick="${e}">${s.map(([l,n])=>`<button type="button" data-v="${l}" aria-pressed="${l===i}">${n}</button>`).join("")}</span>`,x=e=>`<div class="ui-mag-demo">
  <div class="ui-mag-gallery" data-demo data-view="gallery" role="group" aria-roledescription="carousel" aria-label="Destinations" style="--ui-mag-size:${e}px">
    ${m.map(r=>f(r)).join(`
    `)}
    <button class="ui-mag__arrow" data-prev type="button" aria-label="Previous">${u}</button>
    <button class="ui-mag__arrow" data-next type="button" aria-label="Next">${u}</button>
  </div>
  <div class="ui-mag-bar">${y("view","Layout",[["gallery","Gallery"],["single","Single"]],"gallery")}${y("theme","Theme",[["light","Light"],["dark","Dark"]],"light")}</div>
</div>`,o={view:"gallery",theme:"light"},b=[{key:"bulge",label:"Bulge",min:0,max:.4,step:.01,def:.2,group:"Field"},{key:"smear",label:"Smear",min:0,max:.3,step:.01,def:.11,group:"Field"},{key:"fringe",label:"Colour fringe",min:0,max:.15,step:.01,def:.05,group:"Field"},{key:"radius",label:"Sharp zone",min:40,max:220,step:5,def:110,unit:"px",group:"Field"},{key:"reach",label:"Reach",min:20,max:240,step:5,def:120,unit:"px",group:"Field"},{key:"response",label:"Response time",min:.15,max:.8,step:.01,def:.34,unit:"s",group:"Physics"},{key:"ratio",label:"Damping",min:.4,max:1,step:.01,def:.72,group:"Physics"},{key:"release",label:"Release time",min:.2,max:1.2,step:.01,def:.52,unit:"s",group:"Physics"},{key:"repel",label:"Repel instead of attract",toggle:!0,def:!1,group:"Physics"}],v=Object.fromEntries(b.map(e=>[e.key,e.def])),g=(e,r)=>{if(!e)return;const s={...v,...r};for(const i of["bulge","smear","fringe","radius","reach","response","ratio","release"])e.options[i]=s[i];e.options.polarity=s.repel?-1:1},S=(e,r)=>[...e.querySelectorAll(".ui-mag__card")].map(s=>{const i=w(s,{pad:72,bleed:24,fonts:h});return g(i,r),i}),$={id:"magnetic-smear",num:"17",category:"Effects",name:"Magnetic Smear",status:"In review",lead:"Cards that behave like soft objects in a magnetic field: they bulge toward the cursor, smear outward and relax with inertia. As a gallery or a single card, light or dark.",summary:"A card that bends toward the cursor and springs back.",words:"magnetic smear hover card effect webgl shader bulge distortion cursor physics spring image gallery carousel light dark",demo:`<div class="demo">${x(260)}</div>`,barNote:'<p class="count">Move the cursor near the cards. The pull depends on distance, so it starts before you touch them.</p>',setup({stage:e,sync:r}){const s=e.querySelector(".ui-mag-gallery"),i=e.querySelector(".ui-mag-bar"),l=()=>s.style.setProperty("--ui-mag-size",Math.max(150,Math.min(260,(e.clientWidth-48)/2.06))+"px");l();const n=this.gallery=k(s,{pad:72,bleed:24,fonts:h});this.live=n.effects,this.live.forEach(t=>g(t,{}));let c;new ResizeObserver(()=>{l(),clearTimeout(c),c=setTimeout(()=>n.refresh(),150)}).observe(e);const d=async(t,a)=>{o[t]=a;for(const p of i.querySelectorAll(`[data-pick="${t}"] button`))p.setAttribute("aria-pressed",String(p.dataset.v===a));if(t==="view"){await n.view(a),r?.();return}a==="dark"?e.dataset.theme="dark":delete e.dataset.theme,await n.theme(a),r?.()};i.addEventListener("click",t=>{const a=t.target.closest("button");a&&d(a.closest("[data-pick]").dataset.pick,a.dataset.v)})},tune:{name:"magnetic-smear",plain:["magnetic-smear.css","magnetic-smear.js","magnetic-gallery.js"],options:b,rebuild(e){($.live||[]).forEach(r=>g(r,e))},code({opts:e}){const r=Object.entries(e).filter(([t,a])=>t!=="repel"&&a!==v[t]).map(([t,a])=>`${t}: ${a}`);e.repel&&r.push("polarity: -1");const s=r.length?`, {
    ${r.join(`,
    `)},
  }`:"",i=o.theme==="dark",l=i?' data-theme="dark"':"",n=(t,a)=>`${a}<div class="ui-mag">
${a}  <div class="ui-mag__card">
${a}    <img src="${t.img}.jpg" alt="">
${a}    <div class="ui-mag__text">
${a}      <div><span class="ui-mag__title">${t.title}</span><br><span class="ui-mag__place">${t.place}</span></div>
${a}      <button class="ui-mag__cta" type="button">Let\u2019s explore</button>
${a}    </div>
${a}  </div>
${a}</div>`;if(o.view==="single"){const t=`<!-- One card. Swap in your own picture and text.${i?' data-theme="dark" gives the dark card.':' Add data-theme="dark" for the dark card.'} -->
${n(m[0],"").replace('<div class="ui-mag">',`<div class="ui-mag"${l}>`)}

<script type="module">
  import { magneticSmear } from "./magnetic-smear.js";

  // List the web fonts your card uses, so the effect can draw them: { family, src, weight }
  const fx = magneticSmear(document.querySelector(".ui-mag__card")${s});
<\/script>`,a=`"use client";
import { useEffect, useRef } from "react";
import { magneticSmear } from "@/components/ux/magnetic-smear/magnetic-smear";

export function MagneticCard({ children, theme = "${o.theme}" }) {
  const ref = useRef(null);
  useEffect(() => {
    const fx = magneticSmear(ref.current${s});
    return () => fx?.stop();
  }, [theme]);
  return <div className="ui-mag" data-theme={theme}><div ref={ref} className="ui-mag__card">{children}</div></div>;
}`;return{html:t,react:a}}const c=`<!-- Three cards in a gallery. Swap in your own pictures and text.${i?' data-theme="dark" gives the dark cards.':' Add data-theme="dark" for the dark cards.'} -->
<div class="ui-mag-gallery"${l} role="group" aria-roledescription="carousel" aria-label="Destinations">
${m.map(t=>n(t,"  ")).join(`
`)}
  <button class="ui-mag__arrow" data-prev type="button" aria-label="Previous">${u}</button>
  <button class="ui-mag__arrow" data-next type="button" aria-label="Next">${u}</button>
</div>

<script type="module">
  import { magneticGallery } from "./magnetic-gallery.js";

  // List the web fonts your cards use, so the effect can draw them: { family, src, weight }
  const gallery = magneticGallery(document.querySelector(".ui-mag-gallery")${s});
  // gallery.view("single") shows one card. gallery.theme("dark") switches to dark.
<\/script>`,d=`"use client";
import { useEffect, useRef } from "react";
import { magneticGallery } from "@/components/ux/magnetic-smear/magnetic-gallery";

// children: three <div className="ui-mag"><div className="ui-mag__card">\u2026</div></div> cards
export function MagneticGallery({ children, theme = "${o.theme}", view = "gallery" }) {
  const ref = useRef(null), api = useRef(null);
  useEffect(() => {
    api.current = magneticGallery(ref.current${s});
    return () => api.current?.stop();
  }, []);
  useEffect(() => { api.current?.theme(theme); }, [theme]);
  useEffect(() => { api.current?.view(view); }, [view]);
  return (
    <div ref={ref} className="ui-mag-gallery" data-theme={theme} role="group" aria-roledescription="carousel">
      {children}
      <button className="ui-mag__arrow" data-prev type="button" aria-label="Previous">\u2039</button>
      <button className="ui-mag__arrow" data-next type="button" aria-label="Next">\u203A</button>
    </div>
  );
}`;return{html:c,react:d}}},preview(e){e.innerHTML=_(176),S(e,{})},files:[{tab:"CSS",name:"magnetic-smear.css",path:"components/magnetic-smear/magnetic-smear.css"},{tab:"JavaScript",name:"magnetic-smear.js",path:"components/magnetic-smear/magnetic-smear.js"},{tab:"Gallery",name:"magnetic-gallery.js",path:"components/magnetic-smear/magnetic-gallery.js"}],codeNote:"No dependencies. Drawn with WebGL 2. Pointer only: it stays still on touch screens and with reduced motion."};var N=$;export{N as default};
