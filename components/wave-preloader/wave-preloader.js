const ce={drift:{type:0,rot:-.38,dir:1,len:.33,a:[.07,7.5,.085,0],b:[.055,6.5,.05,1.5,.75],c:["#0b2fb9","#1d7de8","#ff9a1c","#1560d8","#ff5b2b","#ffd23e"]},sway:{type:0,rot:1.68,dir:-1,len:.4,a:[.07,8,.06,.4],b:[.06,8,.035,1,.6],c:["#4a3ed6","#ff3a3c","#ff7bb1","#6a5cf0","#ff5b4b","#c68ae8"]},halo:{type:1,rot:0,dir:1,len:0,a:[0,0,0,0],b:[0,0,0,0,0],c:["#1f90a1","#06141c","#f3d54b","#1f90a1","#06141c","#f3d54b"]},tide:{type:0,rot:1.47,dir:1,len:.42,a:[.09,6.5,.08,2],b:[.07,6.5,.04,2.9,.5],c:["#ff8b13","#f0352b","#14110f","#ffb449","#ff4b3b","#3a1210"]},whirl:{type:2,rot:0,dir:-1,len:0,a:[0,0,0,0],b:[0,0,0,0,0],c:["#3a5ee0","#f1e25b","#40b98b","#3a5ee0","#f1e25b","#40b98b"]},smoke:{type:0,rot:1.5708,dir:-1,len:.43,a:[.08,7,.055,1],b:[.09,5,.07,3.2,.8],c:["#bdb6a8","#17161a","#2b2b2f","#f6c962","#f1b34b","#eadcb4"]}},be={style:"drift",speed:1,motion:1,dot:2.5,interactive:!0,counter:!0,bar:!0,track:!0,minTime:1.2,exit:!0,remove:!0,messages:[[0,"Loading"],[.38,"Preparing interface"],[.74,"Almost there"],[1,"Ready"]]},le=7,xe=`#version 300 es
in vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`,ye=`#version 300 es
precision highp float;
uniform vec2 uRes, uM, uV, uCtr;
uniform float uT, uH, uPress, uProg, uOut, uS, uCell, uType, uRot, uDir, uLen, uMotion, uDark;
uniform vec4 uA; uniform float uB[5];
uniform vec3 uC[6], uBg;
out vec4 o;
vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float max3(vec3 v){ return max(v.x, max(v.y, v.z)); }
// One soft ribbon. Its length is the progress; it ripples in place and bends toward the pointer.
vec4 ribbon(vec2 u, vec2 mu, float A, float K, float W, float ph, vec3 c0, vec3 c1, vec3 c2){
  float t = uT * uDir;
  A *= uMotion;
  float f = A * (sin(K * u.x - t + ph) + 0.22 * sin(1.7 * K * u.x + 2.0 * t + ph * 2.0));
  float df = A * K * (cos(K * u.x - t + ph) + 0.374 * cos(1.7 * K * u.x + 2.0 * t + ph * 2.0));
  float pull = exp(-pow((u.x - mu.x) / 0.13, 2.0)) * uH;
  f += pull * clamp(mu.y - f, -0.14, 0.14) * 0.5;
  float d = (u.y - f) / sqrt(1.0 + df * df);
  float w = W * (0.75 + 0.25 * sin(1.3 * K * u.x + t + ph)) * (1.0 + 0.25 * pull);
  float a = exp(-pow(d / (w * (d > 0.0 ? 1.7 : 0.85)), 2.0));
  float tip = -uLen + 2.0 * uLen * (0.34 + 0.66 * uProg);
  a *= smoothstep(-uLen, -uLen + 0.16, u.x) * smoothstep(tip + 0.02, tip - 0.14, u.x);
  float s = clamp((u.x + uLen) / (2.0 * uLen) + 0.1 * sin(t + u.y * 9.0 + ph), 0.0, 1.0);
  vec3 col = s < 0.5 ? mix(c0, c1, smoothstep(0.0, 0.5, s)) : mix(c1, c2, smoothstep(0.5, 1.0, s));
  return vec4(col, a);
}
void main(){
  vec2 fp = gl_FragCoord.xy;
  vec2 p = (fp - uCtr) / uS;
  vec2 mN = (uM - uCtr) / uS;
  float t = uT * uDir;
  vec3 P = uBg;
  if (uType < 0.5) {
    vec2 u = rot(p, -uRot), mu = rot(mN, -uRot);
    vec4 r2 = ribbon(u, mu, uB[0], uB[1], uB[2], uB[3], uC[3], uC[4], uC[5]);
    P = mix(P, r2.rgb, r2.a * uB[4]);
    vec4 r1 = ribbon(u, mu, uA.x, uA.y, uA.z, uA.w, uC[0], uC[1], uC[2]);
    P = mix(P, r1.rgb, r1.a);
  } else {
    p = (p - mN * 0.06 * uH * exp(-dot(mN, mN) / 0.2)) / mix(0.5, 1.0, uProg);
    if (uType < 1.5) {                                   // halo: a dark core orbiting inside a glowing disc
      float ang = atan(p.y, p.x), d = length(p);
      float R = 0.2 * (1.0 + uMotion * (0.03 * sin(2.0 * ang + t) + 0.02 * sin(3.0 * ang - 2.0 * t)));
      vec2 oc = 0.07 * uMotion * vec2(cos(t), sin(t));
      float core = smoothstep(0.24, 0.02, length(p - oc));
      vec3 col = mix(uC[0], uC[1], core);
      float soft = pow(0.5 + 0.5 * cos(ang - t - 2.4), 1.4);
      float bl = mix(0.02, 0.07, soft);
      float body = 1.0 - smoothstep(R - bl, R + bl, d);
      float halo = exp(-max(d - R, 0.0) / 0.05) * (0.25 + 0.6 * soft);
      P = mix(P, uC[2], halo * (1.0 - body)); P = mix(P, mix(uC[2], col, smoothstep(0.0, 0.7, body)), body);
    } else {                                             // whirl: two soft arms turning around the centre
      float ang = atan(p.y, p.x), r = length(p);
      float arms = pow(0.5 + 0.5 * cos(2.0 * ang + 15.0 * r - 2.0 * t), 1.4);
      float env = smoothstep(0.33, 0.1, r) * smoothstep(0.0, 0.04, r);
      vec3 col = mix(uC[0], uC[1], 0.5 + 0.5 * cos(ang + 7.5 * r - t));
      col = mix(col, uC[2], smoothstep(0.16, 0.02, r) * 0.7);
      P = mix(P, col, arms * env * 0.92);
    }
    P = mix(uBg, P, 0.35 + 0.65 * uProg);
  }

  // Dots. The ink is the purest colour that, at this dot coverage, averages back to the smooth picture,
  // so switching between smooth and dotted never shifts the colour.
  float c; vec3 ink;
  if (uDark > 0.5) { c = clamp(max3((P - uBg) / (1.0 - uBg)), 0.0, 1.0); ink = clamp(uBg + (P - uBg) / max(c, 1e-3), 0.0, 1.0); }
  else { c = clamp(max3((uBg - P) / uBg), 0.0, 1.0); ink = clamp(uBg - (uBg - P) / max(c, 1e-3), 0.0, 1.0); }
  c *= 1.0 - smoothstep(0.2, 1.0, uOut);                 // on exit the dots shrink away to nothing
  vec2 dm = fp - uM; float dd = length(dm) / uS;
  float lens = exp(-dd * dd / (0.17 * 0.17)) * uH;
  float sp = min(length(uV), 1.0);
  vec2 g = rot(dm * (1.0 - 0.42 * lens), 0.5236 + lens * sp * 0.9) / uCell + rot(uM, 0.5236) / uCell;
  float T = 0.5 + 0.25 * (cos(6.2832 * g.x) + cos(6.2832 * g.y));
  float aa = 1.15 / uCell;
  float thr = 1.0 - T + (hash(floor(g + 0.5)) - 0.5) * 0.16;
  float dots = smoothstep(-aa, aa, c * (1.0 + 2.0 * aa) - aa - thr);
  float v = clamp(dot(ink, vec3(0.3, 0.55, 0.15)) * 1.6, 0.2, 0.8);
  vec3 dl = ink * 0.55 + 0.05;
  float T2 = 0.5 + 0.25 * (cos(6.2832 * (g.x + 0.5)) + cos(6.2832 * (g.y + 0.5)));
  float d2 = smoothstep(-aa, aa, v - (1.0 - T2));
  vec3 D = mix(uBg, clamp(mix(ink - v * dl, ink + (1.0 - v) * dl, d2), 0.0, 1.0), dots);

  // Dots live in a soft circle around the pointer; pressing, or leaving, spreads them across everything.
  float pa = atan(dm.y, dm.x);
  float reach = 0.3 + uPress * 2.5;
  float lh = uH * smoothstep(reach, reach - 0.22, dd + 0.02 * sin(pa * 5.0 + uT * 2.0) + 0.015 * sin(pa * 9.0 - uT));
  lh = max(lh, smoothstep(0.0, 0.2, uOut));
  vec3 outc = pow(clamp(mix(P, D, lh), 0.0, 1.0), vec3(1.0 / 2.2));
  outc += (hash(fp) - 0.5) * (1.0 - lh) * (0.012 + 0.05 * c);   // a little paper grain, and no colour banding
  o = vec4(outc, 1.0);
}`,V=a=>[1,3,5].map(v=>Math.pow(parseInt(a.slice(v,v+2),16)/255,2.2)),fe={light:"#f3efe6",cream:"#f3efe6",white:"#ffffff",dark:"#0d0d0f"};function W(a,v,u,x){const h=6.2832/u,f=Math.max(1,Math.ceil(x/.004)),M=x/f;for(let T=0;T<f;T++)a.v+=(h*h*(v-a.x)-2*h*a.v)*M,a.x+=a.v*M}function we(a,v={}){const u={...be,...v},x=matchMedia("(prefers-reduced-motion: reduce)"),h=a.hasAttribute("data-inline");a.classList.add("ui-wave"),a.setAttribute("role","progressbar"),a.setAttribute("aria-valuemin","0"),a.setAttribute("aria-valuemax","100"),a.hasAttribute("aria-label")||a.setAttribute("aria-label","Loading"),a.innerHTML='<canvas aria-hidden="true"></canvas><div class="ui-wave__foot"><div class="ui-wave__count" aria-hidden="true"><span>000</span><sup>%</sup></div><div class="ui-wave__status"></div><div class="ui-wave__bar"><i></i></div></div>';const f=a.querySelector("canvas"),M=a.querySelector(".ui-wave__count span"),T=a.querySelector(".ui-wave__status"),me=a.querySelector(".ui-wave__bar i"),y=document.documentElement,U=y.style.overflow;h||(y.style.overflow="hidden");const e=f.getContext("webgl2",{antialias:!1,alpha:!1,premultipliedAlpha:!1});let c=null;const s={};if(e){c=e.createProgram();for(const[t,n]of[[e.VERTEX_SHADER,xe],[e.FRAGMENT_SHADER,ye]]){const i=e.createShader(t);if(e.shaderSource(i,n),e.compileShader(i),!e.getShaderParameter(i,e.COMPILE_STATUS)){console.warn(e.getShaderInfoLog(i)),c=null;break}e.attachShader(c,i)}if(c&&(e.bindAttribLocation(c,0,"aPos"),e.linkProgram(c),e.getProgramParameter(c,e.LINK_STATUS)||(c=null)),c){e.useProgram(c),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);const t=e.getProgramParameter(c,e.ACTIVE_UNIFORMS);for(let n=0;n<t;n++){const i=e.getActiveUniform(c,n).name.replace("[0]","");s[i]=e.getUniformLocation(c,i)}}}c||(a.setAttribute("data-flat",""),f.remove());const R=matchMedia("(prefers-color-scheme: dark)"),de=()=>{const t=a.dataset.theme;return t==="auto"?R.matches?"dark":"light":t in fe?t:"light"},p={bg:[],cols:[]},l={bg:null,cols:null};let K="";function w(){const t=de(),n=t==="dark";if(a.dataset.mode=n?"dark":"light",a.toggleAttribute("data-counter",!!u.counter),a.toggleAttribute("data-bar",!!u.bar),!c)return;const i=ce[u.style]||ce.drift;p.cols=i.c.flatMap(b=>{const m=V(b);return n&&.2126*m[0]+.7152*m[1]+.0722*m[2]<.03?V("#e4ded2"):m}),p.bg=V(fe[t]),(!l.bg||x.matches)&&(l.bg=p.bg.slice(),l.cols=p.cols.slice()),K!==u.style&&(K=u.style,e.useProgram(c),e.uniform1f(s.uType,i.type),e.uniform1f(s.uRot,i.rot),e.uniform1f(s.uDir,i.dir),e.uniform1f(s.uLen,i.len),e.uniform4fv(s.uA,new Float32Array(i.a)),e.uniform1fv(s.uB,new Float32Array(i.b)),l.cols&&(l.cols=p.cols.slice()))}w();const z=new MutationObserver(w);z.observe(a,{attributes:!0,attributeFilter:["data-theme"]}),R.addEventListener("change",w);const o={on:!1,down:!1,tx:.5,ty:.5,x:.5,y:.5,vx:0,vy:0,off:0},_={x:0,v:0},Y={x:0,v:0},S={x:0,v:0},G=t=>{const n=a.getBoundingClientRect();o.tx=(t.clientX-n.left)/n.width,o.ty=1-(t.clientY-n.top)/n.height},X=t=>{G(t),_.x<.02&&(o.x=o.tx,o.y=o.ty),o.on=!0,clearTimeout(o.off)},j=[["pointerenter",X],["pointermove",t=>{G(t),o.on=!0}],["pointerdown",t=>{X(t),o.down=!0}],["pointerup",t=>{o.down=!1,t.pointerType==="touch"&&(clearTimeout(o.off),o.off=setTimeout(()=>o.on=!1,900))}],["pointercancel",()=>{o.down=!1,o.on=!1}],["pointerleave",t=>{o.down=!1,t.pointerType!=="touch"&&(o.on=!1)}]];j.forEach(([t,n])=>a.addEventListener(t,n,{passive:!0}));const r={target:0,shown:0,manual:!u.track,born:performance.now(),finishing:null,phase:"load",t:0};let B=null,D=new Promise(t=>B=t),F=document.readyState==="complete";const $=()=>{F=!0};F||addEventListener("load",$,{once:!0});let J=!document.fonts;document.fonts?.ready.then(()=>J=!0);function he(t){const n=[...document.images],i=n.length?n.filter(E=>E.complete).length/n.length:1,b=1-Math.exp(-t/2.2),m=.15+.55*i+.15*(J?1:0)+.15*(document.readyState!=="loading"?1:0);return F?1:Math.min(.92,Math.max(m*.92,b*.85))}let C=1,g=0,O=!0,L=performance.now(),q=0,Q="",Z="";const ee=()=>{C=Math.min(2,devicePixelRatio||1);const t=Math.max(1,Math.round(a.clientWidth*C)),n=Math.max(1,Math.round(a.clientHeight*C));(f.width!==t||f.height!==n)&&(f.width=t,f.height=n)},te=new ResizeObserver(ee);te.observe(a),ee();const ae=new IntersectionObserver(([t])=>{O=t.isIntersecting,k()});ae.observe(a);const oe=()=>k();document.addEventListener("visibilitychange",oe);function ne(t){g=0;const n=Math.min(.05,Math.max(.001,(t-L)/1e3));L=t;const i=x.matches;i||(q=(q+n*u.speed)%le);const b=(t-r.born)/1e3;if(!r.manual&&r.phase==="load"&&(r.target=Math.max(r.target,he(b))),r.phase==="load"?(r.shown+=(r.target-r.shown)*(1-Math.exp(-n*(i?12:4))),r.target>=1&&r.shown>.995&&b>=u.minTime&&(r.shown=1,r.phase="hold",r.t=0)):r.t+=n,r.phase==="hold"&&r.t>.35&&(u.exit||r.finishing)&&(r.phase="out",r.t=0,a.setAttribute("data-leaving","")),r.phase==="out"&&r.t>(i?.1:1)&&!a.hasAttribute("data-gone")){a.setAttribute("data-gone",""),h||(y.style.overflow=U);const d=B;setTimeout(()=>{d(),u.remove&&r.phase==="out"&&I.stop(!0)},i?0:620)}W(S,r.phase==="out"&&!i?1:0,r.phase==="out"?1.3:.05,n);const m=String(Math.round(r.shown*100)).padStart(3,"0");m!==Q&&(M.textContent=Q=m,a.setAttribute("aria-valuenow",String(+m))),me.style.transform=`scaleX(${r.shown.toFixed(4)})`;const E=(u.messages.filter(d=>r.shown>=d[0]).pop()||["",""])[1];E!==Z&&(T.textContent=Z=E);const re=u.interactive&&!i;W(_,re&&o.on?1:0,o.on?.6:1,n),W(Y,re&&o.down?1:0,o.down?.9:1.1,n);const ie=1-Math.exp(-n*10),pe=o.x,ge=o.y;o.x+=(o.tx-o.x)*ie,o.y+=(o.ty-o.y)*ie;const se=1-Math.exp(-n*6);if(o.vx+=((o.x-pe)/n*.5-o.vx)*se,o.vy+=((o.y-ge)/n*.5-o.vy)*se,c&&O&&!document.hidden&&f.width>1){const d=f.width,A=f.height,ve=Math.min(A,d/.75)*(u.counter?.94:1);e.useProgram(c),e.viewport(0,0,d,A);const ue=1-Math.exp(-n*8);l.bg=l.bg.map((P,N)=>P+(p.bg[N]-P)*ue),l.cols=l.cols.map((P,N)=>P+(p.cols[N]-P)*ue),e.uniform3fv(s.uBg,new Float32Array(l.bg)),e.uniform3fv(s.uC,new Float32Array(l.cols)),e.uniform1f(s.uDark,.2126*l.bg[0]+.7152*l.bg[1]+.0722*l.bg[2]<.3?1:0),e.uniform2f(s.uRes,d,A),e.uniform2f(s.uCtr,d*.5,A*(u.counter?.57:.5)),e.uniform1f(s.uS,ve),e.uniform2f(s.uM,o.x*d,o.y*A),e.uniform2f(s.uV,o.vx,o.vy),e.uniform1f(s.uT,q/le*6.283185307),e.uniform1f(s.uMotion,i?.35:u.motion),e.uniform1f(s.uH,Math.max(0,Math.min(1,_.x))),e.uniform1f(s.uPress,Math.max(0,Math.min(1,Y.x))),e.uniform1f(s.uProg,r.shown),e.uniform1f(s.uOut,Math.max(0,Math.min(1,S.x))),e.uniform1f(s.uCell,Math.max(3.2,u.dot*C)),e.drawArrays(e.TRIANGLES,0,3)}H||k()}let H=!1;function k(){if(!(H||g)){if(!O||document.hidden){g=setTimeout(()=>{g=0,L=performance.now(),ne(L)},250);return}g=requestAnimationFrame(ne)}}k();const I={progress(t){r.manual=!0,r.target=Math.max(r.target,Math.min(1,Math.max(0,+t||0)))},done(){return r.target=1,r.finishing=!0,D},set(t){Object.assign(u,t),w()},reset(){Object.assign(r,{target:0,shown:0,born:performance.now(),finishing:null,phase:"load",t:0}),S.x=S.v=0,D=I.finished=new Promise(t=>B=t),a.removeAttribute("data-leaving"),a.removeAttribute("data-gone"),h||(y.style.overflow="hidden")},finished:D,stop(t){H=!0,cancelAnimationFrame(g),clearTimeout(g),te.disconnect(),ae.disconnect(),z.disconnect(),R.removeEventListener("change",w),document.removeEventListener("visibilitychange",oe),removeEventListener("load",$),j.forEach(([n,i])=>a.removeEventListener(n,i)),h||(y.style.overflow=U),e?.getExtension("WEBGL_lose_context")?.loseContext(),t&&a.remove()}};return I}export{be as WAVE_DEFAULTS,ce as WAVE_STYLES,we as wavePreloader};
