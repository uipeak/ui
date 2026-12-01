import{magneticSmear as u}from"./magnetic-smear.js";const g=[500,600,700].map(e=>({family:"Manrope",src:`brand/fonts/manrope-${e}.woff2`,weight:String(e)})),i=e=>`<span class="ui-mag" data-demo${e?` style="--ui-mag-size:${e}px"`:""}><span class="ui-mag__card">
  <img src="components/magnetic-smear/highland.jpg" alt="" draggable="false">
  <span class="ui-mag__text"><span><span class="ui-mag__title">Highland Escape</span><br><span class="ui-mag__place">Scottish Highlands, Scotland</span></span><span class="ui-mag__cta">Let\u2019s explore</span></span>
</span></span>`,c=[{key:"bulge",label:"Bulge",min:0,max:.4,step:.01,def:.2,group:"Field"},{key:"smear",label:"Smear",min:0,max:.3,step:.01,def:.11,group:"Field"},{key:"fringe",label:"Colour fringe",min:0,max:.15,step:.01,def:.05,group:"Field"},{key:"radius",label:"Sharp zone",min:40,max:220,step:5,def:110,unit:"px",group:"Field"},{key:"reach",label:"Reach",min:20,max:240,step:5,def:120,unit:"px",group:"Field"},{key:"response",label:"Response time",min:.15,max:.8,step:.01,def:.34,unit:"s",group:"Physics"},{key:"ratio",label:"Damping",min:.4,max:1,step:.01,def:.72,group:"Physics"},{key:"release",label:"Release time",min:.2,max:1.2,step:.01,def:.52,unit:"s",group:"Physics"},{key:"repel",label:"Repel instead of attract",toggle:!0,def:!1,group:"Physics"}],o=Object.fromEntries(c.map(e=>[e.key,e.def])),m=(e,a)=>{if(!e)return;const s={...o,...a};for(const t of["bulge","smear","fringe","radius","reach","response","ratio","release"])e.options[t]=s[t];e.options.polarity=s.repel?-1:1},l=(e,a)=>[...e.querySelectorAll(".ui-mag__card")].map(s=>{const t=u(s,{pad:72,bleed:24,fonts:g});return m(t,a),t}),p={id:"magnetic-smear",num:"17",category:"Effects",name:"Magnetic Smear",status:"In review",lead:"A card that behaves like a soft object in a magnetic field: it bulges toward the cursor, smears outward and relaxes with inertia.",summary:"A card that bends toward the cursor and springs back.",words:"magnetic smear hover card effect webgl shader bulge distortion cursor physics spring image",demo:`<div class="demo">${i(260)}</div>`,barNote:'<p class="count">Move the cursor near the card. The pull depends on distance, so it starts before you touch it.</p>',setup({stage:e}){this.live=l(e,{})},tune:{name:"magnetic-smear",plain:["magnetic-smear.css","magnetic-smear.js"],options:c,rebuild(e){(p.live||[]).forEach(a=>m(a,e))},code({opts:e}){const a=Object.entries(e).filter(([r,n])=>r!=="repel"&&n!==o[r]).map(([r,n])=>`${r}: ${n}`);e.repel&&a.push("polarity: -1");const s=a.length?`, {
    ${a.join(`,
    `)},
  }`:"",t=`<!-- The card's parent needs position: relative. Any card works: keep your own HTML. -->
<div class="ui-mag">
  <div class="card">Your card</div>
</div>

<script type="module">
  import { magneticSmear } from "./magnetic-smear.js";

  // List the web fonts your card uses, so the effect can draw them: { family, src, weight }
  const fx = magneticSmear(document.querySelector(".ui-mag .card")${s});
<\/script>`,d=`"use client";
import { useEffect, useRef } from "react";
import { magneticSmear } from "@/components/ux/magnetic-smear/magnetic-smear";

export function MagneticCard({ children }) {
  const ref = useRef(null);
  useEffect(() => {
    const fx = magneticSmear(ref.current${s});
    return () => fx?.stop();
  }, []);
  return <div className="ui-mag"><div ref={ref}>{children}</div></div>;
}`;return{html:t,react:d}}},preview(e){e.innerHTML=i(176),l(e,{})},files:[{tab:"CSS",name:"magnetic-smear.css",path:"components/magnetic-smear/magnetic-smear.css"},{tab:"JavaScript",name:"magnetic-smear.js",path:"components/magnetic-smear/magnetic-smear.js"}],codeNote:"No dependencies. Drawn with WebGL 2. Pointer only: it stays still on touch screens and with reduced motion."};var h=p;export{h as default};
