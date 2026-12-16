import{createDialog as $}from"./dialog.js";const c=e=>e[0].toUpperCase()+e.slice(1),s=e=>String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;"),u='<button class="ui-dialog__x" type="button" data-close="" aria-label="Close"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg></button>',n={title:"Publish your changes?",text:"Everyone with the link will see the new version straight away. You can go back to the old one at any time.",yes:"Publish",no:"Not yet"},p={title:"Delete this project?",text:"Its pages and files will be deleted for everyone. This can't be undone.",yes:"Delete",no:"Keep it"},h=(e,o,t,{alert:a=!1}={})=>`<dialog class="ui-dialog" id="${e}" data-demo data-variant="${o}"${a?' role="alertdialog"':""} aria-labelledby="${e}-title" aria-describedby="${e}-text"><div class="ui-dialog__shell">${a?"":u}<div class="ui-dialog__body"><h2 class="ui-dialog__title" id="${e}-title">${s(t.title)}</h2><p class="ui-dialog__text" id="${e}-text">${s(t.text)}</p><div class="ui-dialog__actions"><button class="ui-dialog__button" type="button" data-close="cancel">${s(t.no)}</button><button class="ui-dialog__button" type="button" data-close="${a?"delete":"publish"}" data-primary>${s(t.yes)}</button></div></div></div></dialog>`,b=(e,o,t)=>`<button class="ui-dialog__button" type="button" data-demo data-variant="${o}" data-dialog-open="${e}">${s(t)}</button>`,v=e=>`<div class="demo"><span class="tag">${c(e)}</span><div class="dlg-demo">`+b(`dlg-${e}`,e,n.yes+"\u2026")+b(`dlg-${e}-alert`,e,"Delete project\u2026")+`<p class="dlg-said" data-said="${e}" aria-live="polite"></p></div>`+h(`dlg-${e}`,e,n)+h(`dlg-${e}-alert`,e,p,{alert:!0})+"</div>",x=e=>`<div class="dlg-mock" data-variant="${e}" aria-hidden="true"><div class="dlg-mock__panel"><span class="dlg-mock__label">Publish\u2026</span><div class="dlg-mock__in"><b>Publish your changes?</b><i></i><i></i><span><em>Not yet</em><em>Publish</em></span></div></div></div>`,g={id:"dialog",num:"13",category:"Overlays",name:"Dialog",status:"In review",lead:"A window over the page for one question or one task. It pours out of the button you pressed: the button stretches sideways, then fills downwards into the panel, and the words rise in. Closing pours it back.",summary:"A window that pours out of the button you pressed, and back again.",words:"dialog modal popup window confirm alert alertdialog overlay sheet",demo:["filled","bordered"].map(v).join(""),barNote:'<p class="count">Press a button to open a dialog. Close it with a button, Esc, or by clicking outside.<br>The Delete dialog must be answered: click outside and it wobbles.</p>',setup({stage:e}){this.start=(o={})=>{(this.stops||[]).forEach(t=>t.destroy()),this.stops=[...e.querySelectorAll("dialog.ui-dialog")].map(t=>{const a=e.querySelector(`[data-said="${t.dataset.variant}"]`);return $(t,{...o,onOpenChange:(i,{reason:l})=>{!i&&a&&(a.textContent=`Closed by: ${l}`)},onClose:i=>{a&&(a.textContent+=i?` (${i})`:"")}})})},this.start()},tune:{name:"dialog",plain:["dialog.css","dialog.js"],content:[{key:"title",label:"Question",type:"text",def:n.title,max:60},{key:"text",label:"Details",type:"area",def:n.text,max:200},{key:"yes",label:"Main button",type:"text",def:n.yes,max:20},{key:"no",label:"Other button",type:"text",def:n.no,max:20}],options:[{key:"morph",label:"How liquid the opening is",min:0,max:1.5,step:.1,def:1},{key:"stiffness",label:"How quickly it settles",min:.5,max:2,step:.1,def:1,unit:"\xD7"}],fill(e,{stage:o}){const t={...n,...Object.fromEntries(Object.entries(e).filter(([,a])=>a))};["filled","bordered"].forEach(a=>{const i=o.querySelector(`#dlg-${a}`);i&&(i.querySelector(".ui-dialog__title").textContent=t.title,i.querySelector(".ui-dialog__text").textContent=t.text,i.querySelector('[data-close="cancel"]').textContent=t.no,i.querySelector("[data-primary]").textContent=t.yes,o.querySelector(`[data-dialog-open="dlg-${a}"]`).textContent=t.yes+"\u2026")})},rebuild(e){g.start(e)},code({variant:e,size:o,shape:t,opts:a,content:i}){const l={...n,...Object.fromEntries(Object.entries(i).filter(([,r])=>r))},d=Object.entries(a).map(([r,_])=>`${r}: ${_}`).join(", "),m=`data-variant="${e}"`+(o!=="md"?` data-size="${o}"`:"")+(t!=="pill"?` data-shape="${t}"`:""),y=`<button class="ui-dialog__button" data-variant="${e}" type="button" data-dialog-open="publish">${s(l.yes)}</button>

<dialog class="ui-dialog" id="publish" ${m} aria-labelledby="publish-title" aria-describedby="publish-text">
  <div class="ui-dialog__shell">
    <button class="ui-dialog__x" type="button" data-close="" aria-label="Close"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg></button>
    <div class="ui-dialog__body">
      <h2 class="ui-dialog__title" id="publish-title">${s(l.title)}</h2>
      <p class="ui-dialog__text" id="publish-text">${s(l.text)}</p>
      <div class="ui-dialog__actions">
        <button class="ui-dialog__button" type="button" data-close="cancel">${s(l.no)}</button>
        <button class="ui-dialog__button" type="button" data-close="publish" data-primary>${s(l.yes)}</button>
      </div>
    </div>
  </div>
</dialog>

<script type="module">
  import { createDialog } from "./dialog.js";

  // The liquid opening. Any button with data-dialog-open="publish" opens it.
  createDialog(document.querySelector("#publish"), {${d?`
    ${d},`:""}
    onClose: (value) => { if (value === "publish") console.log("Publish!"); },
  });
<\/script>`,f=[`variant="${e}"`,o!=="md"&&`size="${o}"`,t!=="pill"&&`shape="${t}"`,d&&`motion={{ ${d} }}`].filter(Boolean),w=`"use client";

import { useRef, useState } from "react";
import { Dialog } from "@/components/ux/dialog/Dialog";

export function PublishButton() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button ref={button} className="ui-dialog__button" data-variant="${e}" onClick={() => setOpen(true)}>
        ${s(l.yes)}
      </button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        triggerRef={button}
        title="${s(l.title)}"
        description="${s(l.text)}"
        onClose={(value) => value === "publish" && console.log("Publish!")}
        ${f.join(`
        `)}
      >
        <div className="ui-dialog__actions">
          <button className="ui-dialog__button" data-close="cancel">${s(l.no)}</button>
          <button className="ui-dialog__button" data-close="publish" data-primary>${s(l.yes)}</button>
        </div>
      </Dialog>
    </>
  );
}`;return{html:y,react:w}}},preview(e,o){e.innerHTML=x("filled");const t=e.querySelector(".dlg-mock");o(a=>t.toggleAttribute("data-open",a%2===0),1500,{rest:()=>t.removeAttribute("data-open")})},states(e){e.style.setProperty("--cols",2),e.innerHTML="<span></span>"+["Question","Must be answered"].map(o=>`<span class="col">${o}</span>`).join("")+["filled","bordered"].map(o=>`<span class="col">${c(o)}</span>`+[[n,!1],[p,!0]].map(([t,a])=>`<div class="dlg-static"><div class="ui-dialog" data-variant="${o}" data-size="sm"><div class="ui-dialog__shell">${a?"":u.replace("button",'button tabindex="-1"')}<div class="ui-dialog__body"><p class="ui-dialog__title">${t.title}</p><p class="ui-dialog__text">${t.text}</p><div class="ui-dialog__actions"><span class="ui-dialog__button">${t.no}</span><span class="ui-dialog__button" data-primary>${t.yes}</span></div></div></div></div></div>`).join("")).join("")},notes:{problem:["Dialogs appear from nowhere, so people lose track of what they pressed and why.","Focus is left behind on the page, so keyboard and screen reader users can't reach the dialog, or Tab escapes it.","Clicking outside throws away a half-filled form, or does nothing with no sign it was heard.","On phones the buttons sit at the top, out of thumb's reach, and are too small.","After closing, people are dropped at the top of the page instead of where they were."],pattern:["It is the browser's own dialog: the page behind can't be clicked or tabbed into, Esc closes it, and focus returns to the button.","It pours out of the button that opened it and back into it, so people see where it came from.","Every open and close says why (button, Esc, outside click), and your code can say no. A refused close wobbles, so it is clearly heard.","A question that must be answered (Delete) ignores outside clicks and wobbles instead.","On phones the panel sits near the bottom, full width, with full-width buttons."],limits:["Messages that don't need an answer. Use a toast.","Long forms or many steps. Use a page.","A few extra choices next to a button. Use a popover.","Opening one dialog on top of another."]},files:[{tab:"HTML",name:"index.html",path:"components/dialog/example.html"},{tab:"CSS",name:"dialog.css",path:"components/dialog/dialog.css"},{tab:"JavaScript",name:"dialog.js",path:"components/dialog/dialog.js"},{tab:"React",name:"Dialog.tsx",path:"components/dialog/Dialog.tsx"}],codeNote:'No dependencies. Without the script the dialog still opens and closes (with <code>command="show-modal"</code>) and simply fades in; the script adds the liquid opening, the reasons and the wobble. The code shown here is the exact code running on this page. It also needs the shared tokens file.',options:[["data-variant","<code>filled</code> or <code>bordered</code>","A raised panel with a solid main button, or a flat panel drawn with one line."],["data-size","<code>md</code>","Panel width: 380, 480 or 600px. Always fits the screen."],["data-shape","<code>pill</code>","<code>pill</code> for soft 28px corners, <code>rounded</code> to follow your corner setting."],['role="alertdialog"',"off","A question that must be answered. Clicking outside does not close it."],["data-dialog-open","none","Put on any button with the dialog's id to open it from there."],["data-close","none","Put on any button inside to close the dialog with that value."],["morph","<code>1</code>","How liquid the opening is, from 0 (a plain grow) to 1.5."],["stiffness","<code>1</code>","How quickly it settles, from 0.5 (slow and soft) to 2 (quick)."],["onOpenChange","none","Called before it opens or closes, with the reason and a <code>cancel()</code>."],["onClose","none","Called after it closes, with the value of the button that closed it."]],checklist:[[1,"Filled and Bordered variants from the shared token set, in pill and rounded shapes."],[1,"Light and dark themes."],[1,"Keyboard path: Tab stays inside, Esc closes, focus returns to the button."],[1,"Reduced-motion version: a plain fade."],[1,"Phone width: panel near the bottom, full-width buttons, at least 44px tall."],[0,"Builds in a fresh Next.js project with no type or lint errors (not run here)."],[0,"Real phones and Safari. Not tested on devices here."],[0,"Screen reader pass with VoiceOver and TalkBack."]]};var C=g;export{C as default};
