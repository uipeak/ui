import{videoUpload as n}from"../video-upload/video-upload.js";import{sampleClip as p,pretend as u}from"../video-upload/demo.js";const l="showcase/video-upload/index.html",s={id:"upload-screen",num:"38",category:"Forms",name:"Video Upload Screen",status:"New",lead:"A complete upload screen for a made-up video platform, built round Video Upload. A drop zone says where the video goes. Choose one and its preview takes the drop zone's place, a stream pours from it, and the bar fills with the video's own frames. The dialog follows along: the title becomes the file name, the status counts megabytes, and Next unlocks when the upload is in.",summary:"A full upload dialog for a video platform, built round Video Upload.",words:"video upload screen dialog modal page creator studio platform drop zone browse files steps wizard showcase concept template uploader frames liquid",demo:'<div class="demo" style="display:block;width:100%;height:100%;min-height:inherit"><iframe data-screen title="Video upload screen" loading="lazy" style="display:block;width:100%;height:560px;border:0;background:transparent"></iframe></div>',barNote:`<p class="count">Drop a video on the dashed area, or press \u201CUse a sample clip\u201D. Nothing is uploaded. <a href="${l}" target="_blank" rel="noopener">Open it full screen</a></p>`,setup({stage:e}){Object.assign(e.style,{padding:"0",overflow:"hidden",placeItems:"stretch"}),Object.assign(e.querySelector(".stage-in").style,{display:"block",width:"100%",maxWidth:"none",height:"100%",minHeight:"inherit"});const o=e.querySelector("[data-screen]");o.src||(o.src=l+"?frame");const i=()=>{const t=Math.max(420,e.clientHeight);Math.abs(o.offsetHeight-t)>1&&(o.style.height=t+"px")};s.watch?.disconnect(),s.watch=new ResizeObserver(i),s.watch.observe(e),i()},tune:{name:"upload-screen",plain:["video-upload.css","video-upload.js"],options:[],rebuild(){},code(){return{html:`<!-- The screen is a dialog with Video Upload in the middle. These are the settings it uses. -->
<div class="ui-vu" style="--ui-vu-w: min(540px, 100%); --ui-vu-h: 64px; --ui-vu-drop-w: min(540px, 100%); --ui-vu-drop-h: 214px">
  <input type="file" accept="video/*" aria-label="Upload a video">
</div>

<script type="module">
  import { videoUpload } from "./video-upload.js";

  const title = document.querySelector("#title"), next = document.querySelector("#next");
  videoUpload(document.querySelector(".ui-vu"), {
    previewHeight: 196,          // a larger preview, to suit a dialog
    particles: 1500,
    upload: (file, progress) => {
      title.textContent = file.name.replace(/\\.[^.]+$/, "");
      return send(file, progress);   // your own upload. Call progress(0..1) as it goes up
    },
    onDone: () => { next.disabled = false; },
  });
<\/script>`,react:`"use client";

import { useEffect, useRef, useState } from "react";
import { videoUpload } from "@/components/ux/video-upload/video-upload";
import "@/components/ux/video-upload/video-upload.css";

export function UploadScreen({ send }: { send: (file: File, progress: (v: number) => void) => Promise<unknown> }) {
  const root = useRef<HTMLDivElement>(null);
  const [title, setTitle] = useState("Upload a video");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const bar = videoUpload(root.current!, {
      previewHeight: 196, particles: 1500,
      upload: (file, progress) => { setTitle(file.name.replace(/\\.[^.]+$/, "")); setReady(false); return send(file, progress); },
      onDone: () => setReady(true),
    });
    return () => bar?.stop();
  }, [send]);
  return (
    <section role="dialog" aria-modal="true" aria-label={title}>
      <h2>{title}</h2>
      <div ref={root} className="ui-vu" style={{ "--ui-vu-w": "min(540px, 100%)", "--ui-vu-h": "64px", "--ui-vu-drop-w": "min(540px, 100%)", "--ui-vu-drop-h": "214px" } as React.CSSProperties}>
        <input type="file" accept="video/*" aria-label="Upload a video" />
      </div>
      <button disabled={!ready}>Next</button>
    </section>
  );
}`}}},preview(e,o){e.innerHTML=`<div style="flex:1 1 100%;align-self:stretch;width:100%;height:100%;min-height:inherit;display:grid;place-items:center;overflow:hidden">
      <div data-theme="light" style="width:82%;height:84%;border-radius:14px;background:#fff;color:var(--ui-ink);box-shadow:0 1px 2px rgb(0 0 0 / .06),0 8px 24px rgb(0 0 0 / .12),0 0 0 1px rgb(0 0 0 / .05);display:grid;grid-template-rows:auto 1fr;overflow:hidden">
        <div style="display:flex;align-items:center;gap:5px;padding:9px 11px;border-bottom:1px solid rgb(0 0 0 / .08)"><i style="width:44px;height:5px;border-radius:4px;background:currentColor"></i><i style="margin-left:auto;width:7px;height:7px;border-radius:50%;background:currentColor;opacity:.25"></i><i style="width:7px;height:7px;border-radius:50%;background:currentColor;opacity:.25"></i></div>
        <div style="display:grid;place-items:end center;padding-bottom:16px"><div class="ui-vu" style="--ui-vu-w:150px;--ui-vu-h:22px;--ui-vu-drop-w:150px;--ui-vu-drop-h:46px;font-size:8px;pointer-events:none"><input type="file" tabindex="-1" aria-label="Upload a video"></div></div>
      </div></div>`;const i=e.querySelector(".ui-vu"),t=n(i,{renderer:"2d",particles:320,spread:.45,previewHeight:46,labels:{empty:"",drop:"Drop a video",browse:"",done:"Uploaded"}});i.querySelectorAll(".ui-vu__text, .ui-vu__pct").forEach(r=>r.style.display="none");const a=i.querySelector(".ui-vu__drop");a&&(a.tabIndex=-1,Object.assign(a.style,{borderRadius:"9px",padding:"4px",gap:"2px",fontSize:"8px"}),a.querySelector("svg").style.cssText="width:12px;height:12px;margin:0",a.querySelector("b").style.fontSize="8px");let d=0;o(()=>{!i.isConnected||!t||t.state==="uploading"||(clearTimeout(d),t.start("coast.mp4",p()),u(2600)(null,r=>t.progress(r)).then(()=>{t.done(),d=setTimeout(()=>t.reset(),1700)}))},5600)},notes:{problem:["Upload components are usually shown alone on a blank page, which says little about how they sit in a real product.","A real upload screen has more to do than show progress: it has to say where the file goes, what it is called, and what happens next."],pattern:["A dialog for a made-up video platform, with Video Upload as the centre of it.","A large dashed drop zone with an upload icon, a plain instruction and a Browse files action. It reacts when a file is dragged over it.","Choose a video and the drop zone gives way to its preview. The bar then fills with the video's own frames, with the liquid front, the stream and the particles of Video Upload.","The dialog follows the upload: the title becomes the file name, the status line counts megabytes and time left, and the first step gets a tick.","When the upload is in, the preview drops into the bar, a short confirmation takes its place, and Next unlocks.","Four steps are shown (Upload, Details, Checks, Visibility) so it reads as part of a longer journey. Only the first is built.","It works with any video you drop on it, and with a sample clip for anyone without one. The upload is pretend: nothing leaves the page."],limits:["It is a concept screen, not a product: the steps after Upload are not built.","The platform is made up. Swap in your own name, steps and wording."]},files:[{tab:"HTML",name:"index.html",path:"components/video-upload/example.html"},{tab:"CSS",name:"video-upload.css",path:"components/video-upload/video-upload.css"},{tab:"JavaScript",name:"video-upload.js",path:"components/video-upload/video-upload.js"}],codeNote:"Built with Video Upload. No dependencies.",options:[["previewHeight","<code>196</code>",""],["particles","<code>1500</code>",""]],checklist:[[1,"A real video through Browse files, the sample clip, finish, Next, Cancel. Desktop and phone widths."],[0,"Safari, Firefox and real phones."]]};var m=s;export{m as default};
