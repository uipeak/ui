import{magneticSmear as L}from"./magnetic-smear.js";import{magneticGallery as O}from"./magnetic-gallery.js";const E=[500,600,700].map(e=>({family:"Manrope",src:`brand/fonts/manrope-${e}.woff2`,weight:String(e)})),f=[{img:"highland",title:"Highland Escape",place:"Scottish Highlands, Scotland",at:"30% 60%"},{img:"bali",title:"Bali Bliss",place:"Uluwatu Beach, Bali",at:"50% 50%"},{img:"alpine",title:"Alpine Escape",place:"Dolomites, Italy",at:"50% 50%"}],A=(e,s="")=>`<span class="ui-mag"${s}><span class="ui-mag__card">
  <img src="components/magnetic-smear/${e.img}.jpg" alt="" draggable="false" style="object-position:${e.at}">
  <span class="ui-mag__text"><span><span class="ui-mag__title">${e.title}</span><br><span class="ui-mag__place">${e.place}</span></span><button class="ui-mag__cta" type="button">Let\u2019s explore</button></span>
</span></span>`,P=e=>A(f[0],` data-demo${e?` style="--ui-mag-size:${e}px"`:""}`),h='<svg viewBox="0 0 8.485 16.97" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" aria-hidden="true"><path d="M0 16.97 8.485 8.485 0 0"/></svg>',M=(e,s,a,i)=>`<span class="ui-mag-switch" role="group" aria-label="${s}" data-pick="${e}">${a.map(([l,n])=>`<button type="button" data-v="${l}" aria-pressed="${l===i}">${n}</button>`).join("")}</span>`,B=e=>`<div class="ui-mag-demo">
  <div class="ui-mag-gallery" data-demo data-view="gallery" role="group" aria-roledescription="carousel" aria-label="Destinations" style="--ui-mag-size:${e}px">
    ${f.map(s=>A(s)).join(`
    `)}
    <button class="ui-mag__arrow" data-prev type="button" aria-label="Previous">${h}</button>
    <button class="ui-mag__arrow" data-next type="button" aria-label="Next">${h}</button>
  </div>
  <div class="ui-mag-bar">${M("view","Layout",[["gallery","Gallery"],["single","Single"]],"gallery")}${M("theme","Theme",[["light","Light"],["dark","Dark"]],"light")}</div>
</div>`,d={view:"gallery",theme:"light"},N=[{key:"bulge",label:"Bulge",min:0,max:.4,step:.01,def:.2,group:"Field"},{key:"smear",label:"Smear",min:0,max:.3,step:.01,def:.11,group:"Field"},{key:"fringe",label:"Colour fringe",min:0,max:.15,step:.01,def:.05,group:"Field"},{key:"radius",label:"Sharp zone",min:40,max:220,step:5,def:110,unit:"px",group:"Field"},{key:"reach",label:"Reach",min:20,max:240,step:5,def:120,unit:"px",group:"Field"},{key:"response",label:"Response time",min:.15,max:.8,step:.01,def:.34,unit:"s",group:"Physics"},{key:"ratio",label:"Damping",min:.4,max:1,step:.01,def:.72,group:"Physics"},{key:"release",label:"Release time",min:.2,max:1.2,step:.01,def:.52,unit:"s",group:"Physics"},{key:"repel",label:"Repel instead of attract",toggle:!0,def:!1,group:"Physics"}],R=Object.fromEntries(N.map(e=>[e.key,e.def])),v=(e,s)=>{if(!e)return;const a={...R,...s};for(const i of["bulge","smear","fringe","radius","reach","response","ratio","release"])e.options[i]=a[i];e.options.polarity=a.repel?-1:1},q=(e,s)=>[...e.querySelectorAll(".ui-mag__card")].map(a=>{const i=L(a,{pad:72,bleed:24,fonts:E});return v(i,s),i}),T={id:"magnetic-smear",num:"17",category:"Effects",name:"Magnetic Smear",status:"In review",lead:"Cards that behave like soft objects in a magnetic field: they bulge toward the cursor, smear outward and relax with inertia. As a gallery or a single card, light or dark.",summary:"A card that bends toward the cursor and springs back.",words:"magnetic smear hover card effect webgl shader bulge distortion cursor physics spring image gallery carousel light dark",demo:`<div class="demo">${B(260)}</div>`,barNote:'<p class="count">Move the cursor near the cards. The pull depends on distance, so it starts before you touch them.</p>',setup({stage:e,sync:s}){const a=e.querySelector(".ui-mag-gallery"),i=e.querySelector(".ui-mag-bar"),l=()=>a.style.setProperty("--ui-mag-size",Math.max(150,Math.min(260,(e.clientWidth-48)/2.06))+"px");l();const n=this.gallery=O(a,{pad:72,bleed:24,fonts:E});this.live=n.effects,this.live.forEach(r=>v(r,{}));let o;new ResizeObserver(()=>{l(),clearTimeout(o),o=setTimeout(()=>n.refresh(),150)}).observe(e);const u=async(r,t)=>{d[r]=t;for(const c of i.querySelectorAll(`[data-pick="${r}"] button`))c.setAttribute("aria-pressed",String(c.dataset.v===t));if(r==="view"){await n.view(t),s?.();return}t==="dark"?e.dataset.theme="dark":delete e.dataset.theme,await n.theme(t),s?.()};i.addEventListener("click",r=>{const t=r.target.closest("button");t&&u(t.closest("[data-pick]").dataset.pick,t.dataset.v)})},tune:{name:"magnetic-smear",plain:["magnetic-smear.css","magnetic-smear.js","magnetic-gallery.js"],options:N,rebuild(e){(T.live||[]).forEach(s=>v(s,e))},code({opts:e}){const s=Object.entries(e).filter(([r,t])=>r!=="repel"&&t!==R[r]).map(([r,t])=>`${r}: ${t}`);e.repel&&s.push("polarity: -1");const a=s.length?`, {
    ${s.join(`,
    `)},
  }`:"",i=d.theme==="dark",l=i?' data-theme="dark"':"",n=(r,t)=>`${t}<div class="ui-mag">
${t}  <div class="ui-mag__card">
${t}    <img src="${r.img}.jpg" alt="">
${t}    <div class="ui-mag__text">
${t}      <div><span class="ui-mag__title">${r.title}</span><br><span class="ui-mag__place">${r.place}</span></div>
${t}      <button class="ui-mag__cta" type="button">Let\u2019s explore</button>
${t}    </div>
${t}  </div>
${t}</div>`;if(d.view==="single"){const r=`<!-- One card. Swap in your own picture and text.${i?' data-theme="dark" gives the dark card.':' Add data-theme="dark" for the dark card.'} -->
${n(f[0],"").replace('<div class="ui-mag">',`<div class="ui-mag"${l}>`)}

<script type="module">
  import { magneticSmear } from "./magnetic-smear.js";

  // List the web fonts your card uses, so the effect can draw them: { family, src, weight }
  const fx = magneticSmear(document.querySelector(".ui-mag__card")${a});
<\/script>`,t=`"use client";
import { useEffect, useRef } from "react";
import { magneticSmear } from "@/components/ux/magnetic-smear/magnetic-smear";

export function MagneticCard({ children, theme = "${d.theme}" }) {
  const ref = useRef(null);
  useEffect(() => {
    const fx = magneticSmear(ref.current${a});
    return () => fx?.stop();
  }, [theme]);
  return <div className="ui-mag" data-theme={theme}><div ref={ref} className="ui-mag__card">{children}</div></div>;
}`;return{html:r,react:t}}const o=`<!-- Three cards in a gallery. Swap in your own pictures and text.${i?' data-theme="dark" gives the dark cards.':' Add data-theme="dark" for the dark cards.'} -->
<div class="ui-mag-gallery"${l} role="group" aria-roledescription="carousel" aria-label="Destinations">
${f.map(r=>n(r,"  ")).join(`
`)}
  <button class="ui-mag__arrow" data-prev type="button" aria-label="Previous">${h}</button>
  <button class="ui-mag__arrow" data-next type="button" aria-label="Next">${h}</button>
</div>

<script type="module">
  import { magneticGallery } from "./magnetic-gallery.js";

  // List the web fonts your cards use, so the effect can draw them: { family, src, weight }
  const gallery = magneticGallery(document.querySelector(".ui-mag-gallery")${a});
  // gallery.view("single") shows one card. gallery.theme("dark") switches to dark.
<\/script>`,u=`"use client";
import { useEffect, useRef } from "react";
import { magneticGallery } from "@/components/ux/magnetic-smear/magnetic-gallery";

// children: three <div className="ui-mag"><div className="ui-mag__card">\u2026</div></div> cards
export function MagneticGallery({ children, theme = "${d.theme}", view = "gallery" }) {
  const ref = useRef(null), api = useRef(null);
  useEffect(() => {
    api.current = magneticGallery(ref.current${a});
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
}`;return{html:o,react:u}}},preview(e,s){e.innerHTML=P(176);const[a]=q(e,{});if(!a)return;const i={smear:a.options.smear,fringe:a.options.fringe,bulge:a.options.bulge},l={smear:.08,fringe:.035,bulge:.17},n=e.querySelector(".ui-mag__card"),o=document.createElement("span");o.className="mag-pointer",o.setAttribute("aria-hidden","true"),o.innerHTML='<svg viewBox="0 0 24 24"><path d="M5.5 3.2v15.4l4.1-3.9 2.6 6.1 2.6-1.1-2.6-6h5.8z" fill="#111" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>',e.append(o);const u=(m,p,b)=>[p*(.5+.36*Math.sin(.62*m)+.12*Math.sin(1.57*m+1.1)),b*(.5+.28*Math.sin(.83*m+.6)+.1*Math.sin(2.11*m+2.3))];let r=0,t=0,c=0,g=!1;const w=m=>{r+=Math.min(.05,(m-t)/1e3),t=m;const p=n.offsetWidth,b=n.offsetHeight,[_,x]=u(r,p,b),y=n.getBoundingClientRect(),S=e.getBoundingClientRect(),j=y.width/p||1;o.style.transform=`translate(${y.left-S.left+_*j}px, ${y.top-S.top+x*j}px)`,a.drive([_,x]),c=requestAnimationFrame(w)};s(()=>{g||(g=!0,Object.assign(a.options,l),t=performance.now(),c=requestAnimationFrame(w),o.dataset.on="")},200,{pause:()=>{g&&(g=!1,cancelAnimationFrame(c),c=0,delete o.dataset.on,Object.assign(a.options,i),a.drive(null))}});let $;const k=new ResizeObserver(()=>{clearTimeout($),$=setTimeout(()=>a.capture(),120)});k.observe(n),k.observe(e)},files:[{tab:"CSS",name:"magnetic-smear.css",path:"components/magnetic-smear/magnetic-smear.css"},{tab:"JavaScript",name:"magnetic-smear.js",path:"components/magnetic-smear/magnetic-smear.js"},{tab:"Gallery",name:"magnetic-gallery.js",path:"components/magnetic-smear/magnetic-gallery.js"}],codeNote:"No dependencies. Drawn with WebGL 2. Pointer only: it stays still on touch screens and with reduced motion."};var D=T;export{D as default};
