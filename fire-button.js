/*!
 * Fire Button — a button that catches fire on hover. The flames are the Fire Cursor simulation
 * (same heat field, rising air, curl swirl, uneven cooling, colour ramp, flame licks and embers),
 * fed from the button's outline instead of a ring around the pointer. The cursor stays normal.
 * The sound of the fire is made live with Web Audio and follows the flames.
 * (c) 2026 Harshil Acharya · UI Peak
 */const xe=44,Te=96,Ee=30,ce=`#version 300 es
precision highp float; out vec2 vUv;
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vUv = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }`,ue=`
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.07 + 13.1; a *= .5; } return s; }
float sdRR(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }`,ve=`#version 300 es
precision highp float; precision highp sampler2D;
in vec2 vUv; out vec4 o;
uniform sampler2D uPrev; uniform vec2 uView, uE, uC, uV; uniform vec4 uRect;
uniform float dt, uT, uOn, uIgn, uRad, uHov, uOut;`+ue+`
vec2 curl(vec2 p){ float e = 1.5; float n1 = fbm(p + vec2(0, e) * .01), n2 = fbm(p - vec2(0, e) * .01), n3 = fbm(p + vec2(e, 0) * .01), n4 = fbm(p - vec2(e, 0) * .01);
  return vec2(n1 - n2, -(n3 - n4)) / (2. * e * .01); }
void main(){
  vec2 p = vec2(vUv.x, 1. - vUv.y) * uView;                 // CSS px, y down
  vec2 c = uRect.xy + uRect.zw * .5, b = uRect.zw * .5;
  float sd = sdRR(p - c, b, uRad);
  vec2 n = normalize(vec2(sdRR(p + vec2(1, 0) - c, b, uRad) - sdRR(p - vec2(1, 0) - c, b, uRad),
                          sdRR(p + vec2(0, 1) - c, b, uRad) - sdRR(p - vec2(0, 1) - c, b, uRad)) + 1e-5);
  // air: rising and swirling, as in the Fire Cursor; a little stronger just above the hot button
  vec2 sw = curl(p * .042 + vec2(0., uT * .9)) * .55;
  float lift = 1. + .35 * exp(-max(sd, 0.) / 18.);
  vec2 vel = vec2(0., -(52. + 38. * noise(p * .07 + vec2(0., uT * 2.))) * lift) + sw * 50.;
  // the pointer moving across the button stirs the flames a little
  vec2 dc = p - uC; vel += uV * .22 * exp(-dot(dc, dc) / (70. * 70.)) * uHov;
  // the button is solid: air can't pass through it, so flames slide around its curve and gather on top
  float near = exp(-max(sd, 0.) / 9.);
  vel -= n * min(dot(vel, n), 0.) * near;
  vec2 back = p - vel * dt;
  vec2 hs = texture(uPrev, vec2(back.x / uView.x, 1. - back.y / uView.y)).rg;
  float h = hs.r, s = hs.g;
  // uneven cooling: some tongues survive longer and climb higher
  float cool = 2.7 + 4.6 * fbm(p * .055 + vec2(uT * .7, uT * 1.6)) + smoothstep(48., 88., uRect.y - p.y) * 6.;
  float h2 = h * exp(-cool * dt);
  s = s * exp(-1.4 * dt) + (h - h2) * (.05 + .7 * uOut);         // what burns away turns to smoke, more as the fire goes out
  h = h2;
  if (sd < -1.5) { h *= exp(-30. * dt); s *= exp(-30. * dt); }      // nothing burns inside the button
  float fade = smoothstep(0., 10., p.x) * smoothstep(0., 10., uView.x - p.x) * smoothstep(0., 16., p.y);
  h *= fade; s *= fade;                                             // and nothing piles up at the canvas edges
  // source: a ragged band of flame along the outline, strongest on top, weakest underneath
  float band = exp(-pow((sd - 1.2) / 3.4, 2.));
  float side = .18 + .82 * smoothstep(-1., 1., -n.y);
  float pattern = smoothstep(.3, .75, fbm(vec2(p.x * .048 - p.y * .03 + uT * .15, uT * 1.1)));
  float flick = .55 + .8 * fbm(vec2(p.x * .045 + p.y * .05 - uT * 1.3, uT * 7.));
  float flutter = .8 + .2 * noise(vec2(uT * 13., 1.7)) + .08 * sin(uT * 31. + sin(uT * 7.) * 2.);
  // catching: the flames spread from where the pointer came in, with a bright leading edge
  float de = length(p - uE);
  float ign = smoothstep(uIgn, uIgn - 34., de);
  float flash = 1. + .7 * exp(-pow((de - uIgn + 16.) / 16., 2.)) * step(uIgn, 600.);
  // going out: patches die one after another instead of all at once
  float pat = fbm(vec2(p.x * .028 + p.y * .02, 3.7)) * 1.35 - .2;
  float alive = 1. - smoothstep(pat - .15, pat + .15, (1. - uOn) * 1.45 - .4);
  float boost = 1. + .3 * exp(-dot(dc, dc) / (55. * 55.)) * uHov;
  float src = band * side * flick * flutter * (.26 + 1.1 * pattern) * ign * flash * alive * pow(uOn, .35) * boost;
  src = clamp(src, 0., 1.15);
  o = vec4(max(h, src) + src * .12, s, 0., 1.);
}`,pe=`#version 300 es
precision highp float; precision highp sampler2D;
in vec2 vUv; out vec4 o;
uniform sampler2D uHeat; uniform vec2 uView; uniform vec4 uRect; uniform float uT, uLight, uRad, uOn;`+ue+`
vec3 ramp(float h){
  vec3 c = mix(vec3(.45, .04, .01), vec3(.95, .22, .02), smoothstep(.05, .32, h));
  c = mix(c, vec3(1., .55, .08), smoothstep(.28, .6, h));
  c = mix(c, vec3(1., .86, .4), smoothstep(.55, .9, h));
  return mix(c, vec3(1., .97, .86), smoothstep(.75, 1.1, h)) * 1.12;
}
float heat(vec2 q){ return texture(uHeat, vec2(q.x / uView.x, 1. - q.y / uView.y)).r; }
void main(){
  vec2 p = vec2(vUv.x, 1. - vUv.y) * uView;
  vec2 c = uRect.xy + uRect.zw * .5, b = uRect.zw * .5;
  float sd = sdRR(p - c, b, uRad);
  // the button's own surface: its outline glows like a hot edge and firelight washes across it
  float hb = (heat(p + vec2(0., -5.)) + heat(p + vec2(6., -2.)) + heat(p + vec2(-6., -2.)) + heat(p + vec2(0., 4.))) * .25;
  float rim = exp(-pow((sd + .9) / 1.25, 2.)) * clamp(hb * 1.7, 0., 1.);
  float wash = (1. - smoothstep(-1., 1., sd)) * exp(sd / 9.) * clamp(hb * 1.3, 0., 1.);
  vec4 S = vec4(vec3(1., .5, .14) * wash * mix(.55, .4, uLight) + vec3(1., .62, .22) * rim * 1.15, 0.);
  S.a = clamp(max(S.r, max(S.g, S.b)), 0., 1.) * mix(.8, .65, uLight);
  // smoke: a faint grey haze that drifts up as the fire dies
  vec2 hs = texture(uHeat, vUv).rg;
  float sa = smoothstep(.02, .5, hs.g) * mix(.1, .08, uLight) * smoothstep(-1., 3., sd);
  vec4 smoke = vec4(mix(vec3(.62), vec3(.22), uLight) * sa, sa);
  // flames, with heat shimmer and fine rising licks
  vec2 sh = vec2(noise(p * .09 + vec2(0., uT * 6.)), noise(p * .09 + vec2(7., uT * 5.))) - .5;
  float h = texture(uHeat, vUv + sh * 2.2 / uView).r;
  float lick = fbm(vec2(p.x * .22, p.y * .1 + uT * 5.5)) * .7 + noise(vec2(p.x * .55, p.y * .24 + uT * 9.)) * .3;
  h *= .62 + .75 * lick;
  h *= .9 + .1 * noise(vec2(uT * 17., p.y * .02));
  vec3 col = ramp(h);
  float a = smoothstep(.05, .26, h) * mix(.95, 1., uLight);
  col = mix(col, col * vec3(.95, .82, .75), uLight * (1. - smoothstep(.5, .9, h)) * .25);
  // over the face of the button the flames fade out, so the label always reads clearly
  float face = mix(.08, 1., smoothstep(-8., -1.5, sd));
  a *= face; col *= face;
  vec4 F = vec4(col * a, a);
  vec4 under = S + smoke * (1. - S.a);
  o = F + under * (1. - F.a);
}`,de=`#version 300 es
precision highp float; in vec4 aE; uniform vec2 uView; uniform float uDpr; out float vL; out float vH;
void main(){ vL = aE.z; vH = fract(aE.w * 7.13); gl_Position = vec4(aE.x / uView.x * 2. - 1., 1. - aE.y / uView.y * 2., 0., 1.);
  gl_PointSize = (aE.w < .25 ? .8 : 1. + 1.1 * fract(aE.w * 3.7)) * uDpr * (.6 + .4 * aE.z); }`,me=`#version 300 es
precision highp float; in float vL; in float vH; out vec4 o;
void main(){ float d = length(gl_PointCoord - .5); float a = (1. - smoothstep(.1, .5, d)) * vL * vL * .65;
  vec3 c = mix(vec3(1., .35, .06), vec3(1., .85, .45), vH * vL); o = vec4(c * a, a); }`,Q=90,q=(r,P)=>{const L=Math.floor(r),D=r-L,e=D*D*(3-2*D),f=v=>{const m=Math.sin((v+P*57.13)*127.1)*43758.5453;return m-Math.floor(m)};return f(L)+(f(L+1)-f(L))*e};function ge(r,P=1){const L=r.sampleRate,D=(n,o)=>{const t=r.createBuffer(2,Math.round(n*L),L);for(let i=0;i<2;i++)o(t.getChannelData(i));return t},e=D(2.5,n=>{for(let o=0;o<n.length;o++)n[o]=Math.random()*2-1}),f=D(3.1,n=>{let o=0;for(let t=0;t<n.length;t++)o=(o+.02*(Math.random()*2-1))/1.02,n[t]=o*3.5}),v=(n,o=1)=>{const t=r.createBufferSource();return t.buffer=n,t.loop=!0,t.playbackRate.value=o,t},m=(n,o,t)=>{const i=r.createBiquadFilter();return i.type=n,i.frequency.value=o,i.Q.value=t,i},y=n=>{const o=r.createGain();return o.gain.value=n,o},A=y(0),x=r.createDynamicsCompressor();x.threshold.value=-9,x.knee.value=10,x.ratio.value=4,x.attack.value=.004,x.release.value=.2;const S=r.createStereoPanner?r.createStereoPanner():y(1),b=r.createWaveShaper(),_=new Float32Array(2049);for(let n=0;n<_.length;n++){const o=n/1024-1,t=Math.abs(o);_[n]=Math.sign(o)*(t<.6?t:.6+.35*Math.tanh((t-.6)/.35))}b.curve=_,A.connect(x),x.connect(S),S.connect(b),b.connect(r.destination);const B=y(0),d=y(0),C=y(0),H=v(f,.92),V=v(f,1.37),I=v(e);H.connect(m("highpass",70,.7)).connect(m("lowpass",420,.6)).connect(B).connect(A),V.connect(m("bandpass",260,1.1)).connect(d).connect(A),I.connect(m("highpass",2400,.5)).connect(m("lowpass",7500,.5)).connect(C).connect(A),H.start(),V.start(),I.start();const T=[];for(let n=0;n<14;n++){const o=.004+Math.random()*(n<10?.014:.04),t=n%4===3?2+n%3:1;T.push(D(o+.012*t,i=>{const g=Math.round(o*L);for(let E=0;E<t;E++){const h=Math.round(E*(.004+Math.random()*.01)*L),M=E?.35+Math.random()*.5:1;for(let U=0;U<g&&h+U<i.length;U++)i[h+U]+=(Math.random()*2-1)*M*Math.exp(-U/(g*.16))*Math.min(1,U/6)}}))}const w=y(.52*P);w.connect(x);let F=0,O=-1;function N(n,o){const t=r.createBufferSource(),i=r.createGain(),g=r.createBiquadFilter();t.buffer=T[Math.random()*T.length|0],t.playbackRate.value=.65+Math.random()*1.1,Math.random()<.5?(g.type="highpass",g.frequency.value=400+Math.random()*900,g.Q.value=.5):(g.type="bandpass",g.frequency.value=1e3+Math.pow(Math.random(),1.6)*4500,g.Q.value=.4+Math.random()*.7);const E=Math.random()<.14?1.6:.25+Math.random()*.75;i.gain.value=E*(.45+.55*o);let h=i;if(r.createStereoPanner){const M=r.createStereoPanner();M.pan.value=(Math.random()*2-1)*.45,i.connect(M),h=M}t.connect(g),g.connect(i),h.connect(w),t.start(n)}return{update(n,o,t){O<0&&(O=n);const i=n-O,g=Math.min(1,o*1.15);A.gain.setTargetAtTime(g*.3*P,n,.05),S.pan&&S.pan.setTargetAtTime(Math.max(-.6,Math.min(.6,t)),n,.12),B.gain.setTargetAtTime(.3+.45*q(i*1.7,1)+.18*q(i*6.3,2),n,.07),d.gain.setTargetAtTime((.2+.9*Math.pow(q(i*4.1,3),2))*(.6+.4*q(i*11,4)),n,.04),C.gain.setTargetAtTime(.012+.02*q(i*2.3,5),n,.1);const E=o>.015?2.5+26*Math.pow(o,1.6):0;for(F<n&&(F=n+(E?-Math.log(1-Math.random())/E:0));E&&F<n+.1;)N(F,o),F+=-Math.log(1-Math.random())/E;E||(F=n)},whoosh(n){const o=v(e),t=m("bandpass",260,1.4),i=y(0);t.frequency.setValueAtTime(260,n),t.frequency.exponentialRampToValueAtTime(1500,n+.32),t.frequency.exponentialRampToValueAtTime(700,n+.8),i.gain.setValueAtTime(0,n),i.gain.linearRampToValueAtTime(.26*P,n+.07),i.gain.setTargetAtTime(0,n+.12,.22),o.connect(t).connect(i).connect(x),o.start(n),o.stop(n+1.4)},stop(){try{H.stop(),V.stop(),I.stop()}catch{}b.disconnect()}}}function Re(r,P={}){const L={destroy(){},running:!1};if(!r||typeof window>"u"||!window.matchMedia)return L;const D=matchMedia("(prefers-reduced-motion: reduce)");if(P.respectReducedMotion!==!1&&D.matches)return L;let e=null,f=null,v=null,m=0,y=!0,A=[],x=0,S=0,b=0,_=0,B=1,d=[0,0,0,0],C=0,H=1,V=0,I=0,T=0,w=0,F=0,O=0,N=0,n=0;const o={x:0,y:0},t={x:-999,y:-999,lx:0,ly:0,vx:0,vy:0},i=[],g=new Float32Array(Q*4),E=P.sound!==!1;let h=null,M=null;function U(){if(!E||h||!y)return;const a=window.AudioContext||window.webkitAudioContext;if(a){try{h=new a,M=ge(h,P.volume==null?1:+P.volume)}catch{h=M=null;return}!T&&w<.01&&h.suspend()}}const j=["pointerdown","keydown","touchend"];E&&j.forEach(a=>addEventListener(a,U,{capture:!0,passive:!0}));const K=()=>{document.hidden&&h&&h.state==="running"&&(W(),h.suspend())};document.addEventListener("visibilitychange",K);function le(){if(f=document.createElement("canvas"),f.className="fb-fire",f.setAttribute("aria-hidden","true"),e=f.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1}),!e||!(e.getExtension("EXT_color_buffer_float")||e.getExtension("EXT_color_buffer_half_float")))return e=null,!1;const a=(c,R)=>{const u=e.createShader(c);if(e.shaderSource(u,R),e.compileShader(u),!e.getShaderParameter(u,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(u));return u},s=(c,R,u)=>{const l=e.createProgram();if(e.attachShader(l,a(e.VERTEX_SHADER,c)),e.attachShader(l,a(e.FRAGMENT_SHADER,R)),e.linkProgram(l),!e.getProgramParameter(l,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(l));const k={};for(const X of u)k[X]=e.getUniformLocation(l,X);return{p:l,u:k}};try{v={sim:s(ce,ve,["uPrev","uView","uE","uC","uV","uRect","dt","uT","uOn","uIgn","uRad","uHov","uOut"]),draw:s(ce,pe,["uHeat","uView","uRect","uT","uLight","uRad","uOn"]),em:s(de,me,["uView","uDpr"])}}catch(c){return console.warn("[fire-button] off:",c.message),e=null,!1}v.vao=e.createVertexArray(),v.evao=e.createVertexArray(),v.ebuf=e.createBuffer(),e.bindVertexArray(v.evao),e.bindBuffer(e.ARRAY_BUFFER,v.ebuf),e.bufferData(e.ARRAY_BUFFER,g.byteLength,e.DYNAMIC_DRAW);const p=e.getAttribLocation(v.em.p,"aE");return e.enableVertexAttribArray(p),e.vertexAttribPointer(p,4,e.FLOAT,!1,0,0),e.bindVertexArray(null),f.addEventListener("webglcontextlost",c=>{c.preventDefault(),se()}),r.prepend(f),!0}function J(a,s){const p=e.createTexture();e.bindTexture(e.TEXTURE_2D,p),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RG16F,a,s,0,e.RG,e.HALF_FLOAT,null);const c=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,c),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,p,0),e.viewport(0,0,a,s),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),{t:p,f:c}}function Z(){const a=r.offsetWidth,s=r.offsetHeight;b=a+44*2,_=s+96+30,d=[44,96,a,s],C=Math.min(parseFloat(getComputedStyle(r).borderTopLeftRadius)||0,s/2,a/2),B=Math.min(devicePixelRatio||1,2),Object.assign(f.style,{left:-(44+r.clientLeft)+"px",top:-(96+r.clientTop)+"px",width:b+"px",height:_+"px"});const p=Math.round(b*B),c=Math.round(_*B);(f.width!==p||f.height!==c)&&(f.width=p,f.height=c);const R=Math.ceil(b/1.5),u=Math.ceil(_/1.5);if(R!==x||u!==S){for(const l of A)e.deleteTexture(l.t),e.deleteFramebuffer(l.f);x=R,S=u,A=[J(x,S),J(x,S)]}}function fe(){const a=getComputedStyle(r).color.match(/[\d.]+/g);H=a?(.2126*a[0]+.7152*a[1]+.0722*a[2])/255>.5?1:0:1}const $=(a,s)=>{const p=f.getBoundingClientRect();return[(a-p.left)*b/(p.width||1),(s-p.top)*_/(p.height||1)]};function ee(a,s){if(!y||D.matches)return;if(!e&&!le()){y=!1;return}Z(),fe();const[p,c]=a==null?[d[0]+d[2]/2,d[1]+d[3]/2]:$(a,s);w<.25&&(o.x=p,o.y=c,O=0),t.x=t.lx=p,t.y=t.ly=c,T=1,F=0,r.classList.add("fb-on"),h&&(h.state!=="running"&&h.resume(),w<.25&&M.whoosh(h.currentTime+.02)),m||(I=0,m=requestAnimationFrame(ie))}function W(){if(T){T=0,r.classList.remove("fb-on");for(let a=0;a<12&&i.length<Q;a++)te(!0)}}function te(a){const[s,p,c,R]=d,u=C,l=Math.random();let k,X;if(l<.72)k=s+u*.6+Math.random()*(c-u*1.2),X=p-1;else{const he=l>.86,Y=(Math.random()*.5+.5)*Math.PI/2;k=he?s+c-u+Math.sin(Y)*u:s+u-Math.sin(Y)*u,X=p+u-Math.cos(Y)*u}if(Math.hypot(k-o.x,X-o.y)>O&&!a)return;const z=Math.random()<.35;i.push({x:k,y:X,vx:t.vx*.05+(Math.random()-.5)*(z?90:34),vy:-(z?80:26)-Math.random()*(a?70:40),life:1,rate:1/(z?.25+Math.random()*.3:.6+Math.random()*.9),s:z?Math.random()*.25:.25+Math.random()*.75})}const ne=a=>{a.pointerType&&a.pointerType!=="mouse"&&a.pointerType!=="pen"||ee(a.clientX,a.clientY)},ae=a=>{if(!T||!f)return;const[s,p]=$(a.clientX,a.clientY);t.x=s,t.y=p},G=()=>W(),re=()=>{r.matches(":focus-visible")&&ee(null,null)},oe=()=>W();r.addEventListener("pointerenter",ne),r.addEventListener("pointermove",ae,{passive:!0}),r.addEventListener("pointerleave",G),r.addEventListener("focus",re),r.addEventListener("blur",oe),addEventListener("blur",G);function ie(a){if(m=0,!y||!e)return;const s=Math.min((a-(I||a))/1e3,1/30)||1/120;I=a,V+=s,(r.offsetWidth+44*2!==b||r.offsetHeight+96+30!==_)&&Z(),w+=((T?1:0)-w)*(1-Math.exp(-s*(T?6:.95))),F+=((T?0:1)-F)*(1-Math.exp(-s*5)),T&&(O+=s*430);const p=1-Math.exp(-s*12);for(t.vx+=(Math.max(-2e3,Math.min(2e3,(t.x-t.lx)/s))-t.vx)*p,t.vy+=(Math.max(-2e3,Math.min(2e3,(t.y-t.ly)/s))-t.vy)*p,t.lx=t.x,t.ly=t.y,M&&h.state==="running"&&M.update(h.currentTime,w,(t.x-(d[0]+d[2]/2))/(d[2]/2||1)*.5),n+=s*20*w*w;n>=1&&i.length<Q;)n-=1,te(!1);n>1&&(n=0);for(let u=i.length-1;u>=0;u--){const l=i[u];if(l.life-=s*l.rate,l.life<=0){i.splice(u,1);continue}l.vy-=70*s,l.vx*=Math.exp(-s*2),l.vy*=Math.exp(-s*1.1),l.x+=(l.vx+Math.sin(V*8+l.s*40)*20)*s,l.y+=l.vy*s}e.disable(e.BLEND),e.useProgram(v.sim.p),e.bindVertexArray(v.vao),e.bindFramebuffer(e.FRAMEBUFFER,A[1].f),e.viewport(0,0,x,S),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,A[0].t);const c=v.sim.u;e.uniform1i(c.uPrev,0),e.uniform2f(c.uView,b,_),e.uniform2f(c.uE,o.x,o.y),e.uniform2f(c.uC,t.x,t.y),e.uniform2f(c.uV,t.vx,t.vy),e.uniform4f(c.uRect,d[0],d[1],d[2],d[3]),e.uniform1f(c.dt,s),e.uniform1f(c.uT,V),e.uniform1f(c.uOn,w),e.uniform1f(c.uIgn,O),e.uniform1f(c.uRad,C),e.uniform1f(c.uHov,T),e.uniform1f(c.uOut,F),e.drawArrays(e.TRIANGLES,0,3),A.reverse(),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,f.width,f.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA);const R=v.draw.u;if(e.useProgram(v.draw.p),e.bindVertexArray(v.vao),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,A[0].t),e.uniform1i(R.uHeat,0),e.uniform2f(R.uView,b,_),e.uniform4f(R.uRect,d[0],d[1],d[2],d[3]),e.uniform1f(R.uT,V),e.uniform1f(R.uLight,H),e.uniform1f(R.uRad,C),e.uniform1f(R.uOn,w),e.drawArrays(e.TRIANGLES,0,3),i.length&&(i.forEach((u,l)=>g.set([u.x,u.y,u.life,u.s],l*4)),e.useProgram(v.em.p),e.bindVertexArray(v.evao),e.bindBuffer(e.ARRAY_BUFFER,v.ebuf),e.bufferSubData(e.ARRAY_BUFFER,0,g,0,i.length*4),e.uniform2f(v.em.u.uView,b,_),e.uniform1f(v.em.u.uDpr,B),e.drawArrays(e.POINTS,0,i.length)),e.bindVertexArray(null),T&&(N=a+3200),a<N||i.length)m=requestAnimationFrame(ie);else{h&&h.state==="running"&&h.suspend(),w=0,O=0,e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT);for(const u of A)e.bindFramebuffer(e.FRAMEBUFFER,u.f),e.clear(e.COLOR_BUFFER_BIT);e.bindFramebuffer(e.FRAMEBUFFER,null)}}function se(){if(!(!y&&!f)&&(y=!1,m&&cancelAnimationFrame(m),m=0,r.removeEventListener("pointerenter",ne),r.removeEventListener("pointermove",ae),r.removeEventListener("pointerleave",G),r.removeEventListener("focus",re),r.removeEventListener("blur",oe),removeEventListener("blur",G),r.classList.remove("fb-on"),j.forEach(a=>removeEventListener(a,U,{capture:!0})),document.removeEventListener("visibilitychange",K),M&&M.stop(),h&&h.close(),h=M=null,f)){f.remove();const a=e&&e.getExtension("WEBGL_lose_context");a&&a.loseContext(),f=null}}return{running:!0,destroy:se}}export{ge as createFireSound,Re as ignite};
