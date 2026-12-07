import{liquidGallery as f,GALLERY_DEFAULTS as w}from"./liquid-gallery.js";const p=e=>String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;"),d="components/magnetic-smear/",b=[{src:d+"highland.jpg",title:"Highland Escape",text:"Scottish Highlands, Scotland"},{src:d+"alpine.jpg",title:"Alpine Morning",text:"Dolomites, Italy"},{src:d+"bali.jpg",title:"Island Calm",text:"Ubud, Bali"}],k={"1 / 1":"Square","4 / 5":"Portrait","16 / 10":"Wide"},$=[{key:"liquid",label:"Thickness of the glass edge",min:0,max:2,step:.1,def:1,unit:"\xD7",group:"Glass"},{key:"split",label:"Colour split when moving fast",min:0,max:2,step:.1,def:1,unit:"\xD7",group:"Glass"},{key:"bounce",label:"Bounce when it settles",min:0,max:1,step:.05,def:.35,group:"Motion"},{key:"autoplay",label:"Plays by itself every",min:0,max:8,step:.5,def:0,unit:"s",group:"Motion"},{key:"lens",label:"Glass drop under the pointer",toggle:!0,def:!0,group:"Pointer"},{key:"lensSize",label:"Size of the drop",min:80,max:260,step:10,def:150,unit:"px",group:"Pointer"}],g=Object.fromEntries($.map(e=>[e.key,e.def])),a={ratio:"1 / 1",radius:28},c=(e={})=>b.map((t,i)=>({src:e[`pic${i+1}`]||t.src,show:e[`pic${i+1}Preview`]||e[`pic${i+1}`]||t.src,file:e[`pic${i+1}File`],title:e[`title${i+1}`]??t.title,text:t.text})),h=(e,t="show",i="")=>e.map(l=>`${i}<figure class="ui-lg__slide">
${i}  <img src="${p(l[t])}" alt="${p(l.title)}">
${i}  <figcaption><b>${p(l.title)}</b>${l.text?`<span>${p(l.text)}</span>`:""}</figcaption>
${i}</figure>`).join(`
`),q=(e,t="")=>`<div class="ui-lg" data-demo aria-label="Gallery"${t?` style="${t}"`:""}><div class="ui-lg__track">${h(e)}</div></div>`,x=()=>[a.ratio!=="1 / 1"&&`--ui-lg-ratio: ${a.ratio}`,a.radius!==28&&`--ui-lg-r: ${a.radius}px`].filter(Boolean).join("; ");let m={};const r={id:"liquid-gallery",num:"28",category:"Media",name:"Liquid Gallery",status:"New",lead:"Pictures that pour into each other. Drag, and a thick edge of liquid glass sweeps across, bending both pictures and catching the light. Let go and it carries on with your speed, then settles like a weight on a spring. A drop of glass follows the pointer.",summary:"Pictures that pour into each other through an edge of liquid glass.",words:"gallery carousel slider images photos pictures liquid glass refraction webgl shader drag swipe portfolio product slideshow lens",demo:`<div class="demo" style="width:100%;justify-items:center">${q(c())}</div>`,barNote:'<p class="count">Drag the picture sideways, slowly and then fast. Or use the arrows.</p>',controls:[{key:"ratio",label:"Shape",options:Object.entries(k).map(([e,t],i)=>[e,t,!i])}],onControl(e,t,i){e==="ratio"&&(a.ratio=t,i.stage.querySelector(".ui-lg").style.setProperty("--ui-lg-ratio",t),i.stage.querySelector(".ui-lg").style.width=t==="16 / 10"?"min(100%, 760px)":t==="4 / 5"?"min(100%, 440px)":""),i.sync()},setup({stage:e}){r.start=()=>{r.live?.stop(),r.live=f(e.querySelector(".ui-lg"),{...g,...r.opts})},r.start()},tune:{name:"liquid-gallery",plain:["liquid-gallery.css","liquid-gallery.js"],options:$,vars:[{key:"--ui-lg-r",label:"Rounded corners",min:0,max:48,step:2,def:28,unit:"px"}],contentHelp:"Use your own pictures: paste a link or choose a file.",content:b.flatMap((e,t)=>[{key:`pic${t+1}`,label:`Picture ${t+1}`,type:"image"},{key:`title${t+1}`,label:`Title ${t+1}`,type:"text",def:e.title,max:40}]),fill(e,{stage:t}){m=e;const i=t.querySelector(".ui-lg"),l=c(m);r.live?.stop(),i.querySelector(".ui-lg__track").innerHTML=h(l),r.start()},rebuild(e){r.opts=e,r.live?.set({...g,...e})},code({opts:e,vars:t}){t&&t["--ui-lg-r"]?a.radius=parseFloat(t["--ui-lg-r"]):a.radius=28;const i=c(m).map((s,n)=>({...s,out:s.file?s.file:/^components\//.test(s.src)?`photo-${n+1}.jpg`:s.src})),l=Object.entries(e).filter(([s,n])=>n!==w[s]).map(([s,n])=>`${s}: ${n}`),o=`<!-- Put your own pictures in the src of each <img>. Add or remove <figure> blocks as you like. -->
<div class="ui-lg" aria-label="Gallery"${a.ratio!=="1 / 1"?` style="--ui-lg-ratio: ${a.ratio}"`:""}>
  <div class="ui-lg__track">
${h(i,"out","    ")}
  </div>
</div>

<script type="module">
  import { liquidGallery } from "./liquid-gallery.js";

  // The liquid glass. Without this line it is still a row of pictures you can swipe through.
  liquidGallery(document.querySelector(".ui-lg")${l.length?`, { ${l.join(", ")} }`:""});
<\/script>`,u=`"use client";

import { useEffect, useRef } from "react";
import { liquidGallery } from "@/components/ux/liquid-gallery/liquid-gallery";
import "@/components/ux/liquid-gallery/liquid-gallery.css";

const pictures = [
${i.map(s=>`  { src: "/${s.out.replace(/^\//,"")}", title: ${JSON.stringify(s.title)}, text: ${JSON.stringify(s.text)} },`).join(`
`)}
];

export function Gallery() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const gallery = liquidGallery(ref.current!${l.length?`, { ${l.join(", ")} }`:""});
    return () => gallery.stop();
  }, []);
  return (
    <div ref={ref} className="ui-lg" aria-label="Gallery"${a.ratio!=="1 / 1"?` style={{ "--ui-lg-ratio": "${a.ratio}" } as React.CSSProperties}`:""}>
      <div className="ui-lg__track">
        {pictures.map((p) => (
          <figure className="ui-lg__slide" key={p.src}>
            <img src={p.src} alt={p.title} />
            <figcaption><b>{p.title}</b><span>{p.text}</span></figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}`;return{html:o,react:u}}},preview(e,t){e.innerHTML=q(c(),"width:min(78%,250px);--ui-lg-r:20px");const i=e.firstChild,l=f(i,{...g,lensSize:90,bounce:.5});let y=performance.now(),o=!1;i.addEventListener("pointerenter",()=>{o=!0}),i.addEventListener("pointerleave",()=>{o=!1});const u=()=>{if(!i.isConnected)return;const s=(performance.now()-y)/1e3;o||l.point(.5+.3*Math.sin(s*.9),.45+.22*Math.sin(s*1.7)),requestAnimationFrame(u)};u(),t(()=>{o||l.next()},2600)},notes:{problem:["Most galleries slide flat rectangles past each other; nothing about them feels like a material.","Carousels stop dead when you let go, or glide on with a speed you never gave them.","Fancy WebGL galleries usually break the basics: keyboard, screen readers, and working without script."],pattern:["Real pictures in a real swipeable row underneath: it works without the script and is read out properly.","A ridge of liquid glass joins two pictures. It bends both as it passes and catches light along its crest.","The edge wobbles more the faster you move, and fast movement splits colours slightly, like a real lens.","Letting go keeps your speed: it travels as far as that speed would carry it, then settles on a spring with a small overshoot.","A drop of glass follows the pointer on its own spring and magnifies what is under it.","Arrows, dots, arrow keys and swiping. It loops. It can play by itself and waits while you point at it.","With reduced motion it cuts between pictures, with no glass."],limits:["Pictures hosted on another website that does not allow sharing (CORS). It then stays a plain swipeable row.","Long lists of pictures. Each is loaded up front; keep it to about ten."]},files:[{tab:"HTML",name:"index.html",path:"components/liquid-gallery/example.html"},{tab:"CSS",name:"liquid-gallery.css",path:"components/liquid-gallery/liquid-gallery.css"},{tab:"JavaScript",name:"liquid-gallery.js",path:"components/liquid-gallery/liquid-gallery.js"}],codeNote:"No dependencies. Drawn with WebGL 2; without it, it is a plain swipeable row of pictures.",options:Object.entries(w).filter(([e])=>e!=="onChange").map(([e,t])=>[e,`<code>${t}</code>`,""]),checklist:[[1,"Drag with carried speed, arrows, dots, arrow keys, looping, autoplay."],[1,"Works as a plain swipeable row without the script."],[1,"Reduced-motion version: a cut."],[0,"Frame rate on real phones."],[0,"Safari and Firefox."]]};var S=r;export{S as default};
