const de={reach:.32,stretch:.7,flare:.6,frost:1,split:1,shine:1,liquid:1,float:1,drift:0,bounce:.3,onChange:null},he=`#version 300 es
in vec2 aPos; uniform vec2 uRes; uniform vec4 uRect; out vec2 vP;
void main(){ vP = (aPos - .5) * uRect.zw; vec2 p = uRect.xy + vP; gl_Position = vec4(p.x / uRes.x * 2. - 1., 1. - p.y / uRes.y * 2., 0., 1.); }`,me=`#version 300 es
precision highp float;
uniform sampler2D uTex; uniform vec2 uCard; uniform float uRad, uTexAspect, uShadow;
in vec2 vP; out vec4 o;
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
void main(){
  if (uShadow > 0.) {                                             // a soft shadow under the card
    float d = box(vP - vec2(0., uShadow * .42), uCard * .5 - uShadow * .22, uRad);
    float a = 1. - smoothstep(-uShadow * .7, uShadow, d); o = vec4(0., 0., 0., .34 * a * a); return;
  }
  float a = 1. - smoothstep(-1., 1., box(vP, uCard * .5, uRad));
  vec2 uv = vP / uCard; float ca = uCard.x / uCard.y;             // fill the card without squashing the picture
  if (uTexAspect > ca) uv.x *= ca / uTexAspect; else uv.y *= uTexAspect / ca;
  o = texture(uTex, uv + .5) * a;
}`,ve=`#version 300 es
void main(){ vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2. - 1., 0., 1.); }`,pe=`#version 300 es
precision highp float;
uniform sampler2D uScene; uniform vec2 uRes;
uniform float uDpr, uReach, uStretch, uFlare, uFrost, uShine, uSplit, uLiquid, uVel, uSlosh, uTime, uDark;
out vec4 o;
vec4 scene(vec2 p){ vec2 uv = p / uRes; vec2 e = step(vec2(0.), uv) * step(uv, vec2(1.)); return texture(uScene, uv) * e.x * e.y; }
void main(){
  vec2 p = gl_FragCoord.xy; float half_ = uRes.x * .5, side = p.x < half_ ? -1. : 1.;
  float d = abs(p.x - half_) / half_;                               // 0 in the middle, 1 at either side
  float start = 1. - 2. * uReach;
  float g = clamp((d - start) / max(1e-4, 2. * uReach), 0., 1.);    // 0 where the lens begins, 1 at the side
  if (g <= 0.) { o = scene(p); return; }                            // the clear middle costs one lookup
  float g2 = g * g * (3. - 2. * g) * g;                             // eases in, so the lens has no visible start
  // Liquid: the side the row is moving towards pulls harder, and the surface ripples with speed.
  float lean = 1. + .45 * uSlosh * side * uLiquid;
  float ripple = (.25 + abs(uSlosh)) * uLiquid * sin(p.y / (88. * uDpr) + uTime * 1.3 + side * 1.7) * 7. * uDpr * g2;
  // Sideways: look further in than where we are, more so near the side, so cards are pulled outwards.
  float pull = min(uStretch, .85) * lean * uReach * 1.15 * g * g;
  float sx = half_ + side * (d - pull) * half_ + ripple;
  // Up and down: look closer to the middle line near the side, so cards flare taller.
  float sy = uRes.y * .5 + (p.y - uRes.y * .5) / (1. + uFlare * lean * .55 * g2);
  float spread = g2 * (uFrost * 46. * uDpr + abs(uVel) * .03);
  float f = uSplit * g2 * 2.2 * uDpr;
  vec4 acc = vec4(0.); float sum = 0.;
  for (int i = 0; i < 13; i++) {                                    // soft streak along the direction of travel
    float t = float(i) / 12. - .5, w = 1. - abs(t) * 1.2;
    vec2 q = vec2(sx + t * spread, sy);
    vec4 cr = scene(q + vec2(f, 0.)), cg = scene(q), cb = scene(q - vec2(f, 0.));
    acc += vec4(cr.r, cg.g, cb.b, (cr.a + cg.a + cb.a) / 3.) * w; sum += w;
  }
  o = acc / sum;
  // Light on the lens. Everything here drifts slowly on its own and shifts when the liquid moves.
  vec2 q = vec2((p.x - half_) / uRes.y, p.y / uRes.y);              // same scale both ways, so shapes stay round
  float wide = half_ / uRes.y, T = uTime, sway = uSlosh * uLiquid;
  vec3 cool = vec3(.72, .85, 1.), warm = vec3(1., .88, .74);
  // Reflections: two broad, soft bands of light crossing the lens at different angles and speeds.
  float b1 = smoothstep(.35, 1., sin(dot(q, vec2(2.3, 1.2)) * 2.6 + T * .33 + sway * 2.4 + side));
  float b2 = smoothstep(.5, 1., sin(dot(q, vec2(-1.4, 2.1)) * 3.4 - T * .21 + sway * 1.6));
  // A flare on each side: a soft glow, a thin wide streak through it, and two faint ghosts.
  vec2 c = vec2(side * (wide - .16 - .05 * sin(T * .27 + side)) - sway * .12, .5 + .2 * sin(T * .19 + side * 2.1));
  vec2 dq = q - c; float rr = dot(dq, dq);
  float glow = exp(-rr / .020);
  float streak = exp(-pow(dq.y / .010, 2.)) * exp(-pow(dq.x / .46, 2.));
  vec2 g1c = c - vec2(side * .17, .11 * sin(T * .23)), g2c = c - vec2(side * .30, -.14 * cos(T * .17));
  float ghost1 = smoothstep(.062, .050, length(q - g1c)) * (.55 + .45 * smoothstep(.02, .06, length(q - g1c)));
  float ghost2 = smoothstep(.034, .026, length(q - g2c));
  float rows = smoothstep(0., .24, q.y) * smoothstep(1., .76, q.y);  // the light fades out towards the top and bottom, so it has no edge
  float k = uShine * smoothstep(0., .5, g) * rows * mix(1., .5, uDark);                  // only on the lens, never over the clear middle
  float aCool = clamp(k * (.14 * b1 + .10 * ghost1 + .22 * streak), 0., .32);
  float aWarm = clamp(k * (.11 * b2 + .11 * ghost2 + .24 * glow), 0., .32);
  float aMilk = clamp(.10 * uShine * g2 * g * rows, 0., .3) * mix(1., .3, uDark);   // a milky edge, much fainter on a dark page
  o = o * (1. - aCool) + vec4(cool * aCool, aCool);
  o = o * (1. - aWarm) + vec4(warm * aWarm, aWarm);
  o = o * (1. - aMilk) + vec4(aMilk);
}`;function se(o,U,l,w,d){const e=6.283185/l,S=Math.max(1,Math.ceil(d/.004)),p=d/S;for(let u=0;u<S;u++)o.v+=(e*e*(U-o.x)-2*w*e*o.v)*p,o.x+=o.v*p}function ge(o,U={}){const l={...de,...U},w=o.querySelector(".ui-lc__track");if(!w)return null;const d=document.createElement("canvas");d.className="ui-lc__canvas",d.setAttribute("aria-hidden","true");const e=d.getContext("webgl2",{premultipliedAlpha:!0,alpha:!0,antialias:!1});if(!e)return null;const S=(t,a)=>{const r=e.createProgram();for(const[c,m]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,a]]){const v=e.createShader(c);if(e.shaderSource(v,m),e.compileShader(v),!e.getShaderParameter(v,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(v));e.attachShader(r,v)}if(e.bindAttribLocation(r,0,"aPos"),e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(r));const s={};for(let c=0,m=e.getProgramParameter(r,e.ACTIVE_UNIFORMS);c<m;c++){const v=e.getActiveUniform(r,c).name;s[v]=e.getUniformLocation(r,v)}return{p:r,u:s}},p=S(he,me),u=S(ve,pe),W=e.createVertexArray();e.bindVertexArray(W),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);const ue=e.createVertexArray(),I=e.createTexture(),H=e.createFramebuffer();o.append(d),o.dataset.live="",o.hasAttribute("tabindex")||(o.tabIndex=0),o.setAttribute("role",o.getAttribute("role")||"region"),o.setAttribute("aria-roledescription","carousel");const b=matchMedia("(prefers-reduced-motion: reduce)");let f=[],g=0,Y=0,x=1,A=0,z=0,j=0,h=1,M=0,q=0,C=!0,L=!0,E="free",K=0,k=-1,n=null,_=0;const i={x:0,v:0},F={x:0,v:0};let D=0,X=0,N=1;const B=new ResizeObserver(()=>J());function ce(t){const a=e.createTexture(),r={tex:a,aspect:1,ok:!1},s=()=>{const c=t.naturalWidth||t.videoWidth||t.width,m=t.naturalHeight||t.videoHeight||t.height;if(!(!c||!m||!L)){e.bindTexture(e.TEXTURE_2D,a),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0);try{e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,t)}catch{return}e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),r.aspect=c/m,r.ok=!0,R()}};return t.tagName==="IMG"&&!t.complete?t.addEventListener("load",s,{once:!0}):s(),r.put=s,r}function Q(){for(const t of f)e.deleteTexture(t.tex);f=[...w.querySelectorAll(".ui-lc__slide")].map(t=>Object.assign(ce(t.querySelector("img, canvas, video")),{fig:t})),f[0]&&B.observe(f[0].fig),J()}function J(){const t=o.getBoundingClientRect();g=t.width,Y=t.height*1.5,x=Math.min(2,devicePixelRatio||1);const a=f[0]?.fig;if(!a||!g)return;A=a.offsetWidth,z=a.offsetHeight,j=parseFloat(getComputedStyle(a).borderTopLeftRadius)||0,h=A+(parseFloat(getComputedStyle(w).columnGap)||0);const r=Math.round(g*x),s=Math.round(Y*x);if(d.width!==r||d.height!==s){d.width=r,d.height=s,e.bindTexture(e.TEXTURE_2D,I),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,r,s,0,e.RGBA,e.UNSIGNED_BYTE,null);for(const[c,m]of[[e.TEXTURE_MIN_FILTER,e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,c,m);e.bindFramebuffer(e.FRAMEBUFFER,H),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,I,0)}R()}function le(){const t=f.length,a=d.width,r=d.height;e.bindFramebuffer(e.FRAMEBUFFER,H),e.viewport(0,0,a,r),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.useProgram(p.p),e.bindVertexArray(W),e.uniform2f(p.u.uRes,a,r),e.activeTexture(e.TEXTURE0),e.uniform1i(p.u.uTex,0);const s=Math.floor((i.x-g/2-A)/h),c=Math.ceil((i.x+g/2+A)/h),m=46*x;for(const v of[1,0])for(let y=s;y<=c;y++){const O=f[(y%t+t)%t];if(!O.ok)continue;const re=g/2+y*h-i.x,G=Math.min(1,Math.abs(re-g/2)/(g/2)),V=1-.07*G*G*(3-2*G),oe=A*V*x,ie=z*V*x,ne=v?m*2:2,fe=b.matches?0:Math.sin(X*.9+y*1.9)*2.6*l.float*N*x;e.uniform4f(p.u.uRect,re*x,r/2+fe,oe+ne*2,ie+ne*2),e.uniform2f(p.u.uCard,oe,ie),e.uniform1f(p.u.uRad,j*V*x),e.uniform1f(p.u.uShadow,v?m:0),e.uniform1f(p.u.uTexAspect,O.aspect),e.bindTexture(e.TEXTURE_2D,O.tex),e.drawArrays(e.TRIANGLE_STRIP,0,4)}e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,a,r),e.clear(e.COLOR_BUFFER_BIT),e.disable(e.BLEND),e.useProgram(u.p),e.bindVertexArray(ue),e.bindTexture(e.TEXTURE_2D,I),e.uniform1i(u.u.uScene,0),e.uniform2f(u.u.uRes,a,r),e.uniform1f(u.u.uDpr,x),e.uniform1f(u.u.uStretch,l.stretch),e.uniform1f(u.u.uFlare,l.flare),e.uniform1f(u.u.uReach,Math.max(0,Math.min(l.reach,.5,(g-A-28)/(2*g)))),e.uniform1f(u.u.uFrost,l.frost),e.uniform1f(u.u.uShine,l.shine),e.uniform1f(u.u.uSplit,l.split),e.uniform1f(u.u.uLiquid,b.matches?0:l.liquid),e.uniform1f(u.u.uVel,b.matches?0:_*x),e.uniform1f(u.u.uSlosh,F.x),e.uniform1f(u.u.uTime,X),e.uniform1f(u.u.uDark,o.closest("[data-theme]")?.dataset.theme==="dark"?1:0),e.drawArrays(e.TRIANGLES,0,3)}function Z(t){if(M=0,!L)return;const a=Math.min(.05,Math.max(.001,(t-q)/1e3));q=t;const r=b.matches?0:l.drift;n||(E==="spring"?(se(i,D,.78,1-.5*Math.min(1,Math.max(0,l.bounce)),a),Math.abs(D-i.x)<.05&&Math.abs(i.v)<1&&(i.x=D,i.v=0,r&&!o.matches(":focus-visible")?(E="wait",K=t+2200):E="rest")):E==="wait"?t>K&&(E="free"):E==="free"&&(i.v+=(r-i.v)*(1-Math.exp(-a/.85)),i.x+=i.v*a,!r&&Math.abs(i.v)<70&&T(Math.round((i.x+i.v*.25)/h)))),_+=(i.v-_)*(1-Math.exp(-a/.09)),X+=a,se(F,Math.max(-1,Math.min(1,_/900)),.7,.3,a),N+=((Math.abs(_)<30&&!n?1:0)-N)*(1-Math.exp(-a/.6));const s=(Math.round(i.x/h)%f.length+f.length)%f.length;s!==k&&f.length&&(k=s,f.forEach((m,v)=>m.fig.toggleAttribute("data-active",v===s)),l.onChange?.(s)),le();const c=!n&&E==="rest"&&Math.abs(_)<1&&Math.abs(F.x)<.003&&Math.abs(F.v)<.01;C&&!(b.matches&&c)&&(M=requestAnimationFrame(Z))}const R=()=>{!M&&L&&(q=performance.now(),M=requestAnimationFrame(Z))};function T(t){D=t*h,E="spring",R()}function $(t){t.button||(n={id:t.pointerId,x:t.clientX,start:i.x,moved:0,last:t.clientX,t:t.timeStamp,v:0},o.setPointerCapture(t.pointerId),i.v=0)}function ee(t){if(!n||t.pointerId!==n.id)return;const a=Math.max(1,t.timeStamp-n.t)/1e3,r=t.clientX-n.last;n.v+=(-r/a-n.v)*.4,n.last=t.clientX,n.t=t.timeStamp,n.moved+=Math.abs(r),n.moved>4&&(o.dataset.dragging=""),i.x=n.start-(t.clientX-n.x),i.v=n.v,R()}function P(t){if(!n||t.pointerId!==n.id)return;const a=n;if(n=null,delete o.dataset.dragging,a.moved<=4){const r=o.getBoundingClientRect();T(Math.round((i.x+t.clientX-r.left-g/2)/h));return}if(i.v=t.timeStamp-a.t>80?0:Math.max(-5e3,Math.min(5e3,a.v)),l.drift&&!b.matches){E="free",R();return}T(Math.round((i.x+i.v*.3)/h))}function te(t){const a=t.key==="ArrowRight"?1:t.key==="ArrowLeft"?-1:0;a&&(t.preventDefault(),T(Math.round(i.x/h)+a))}o.addEventListener("pointerdown",$),o.addEventListener("pointermove",ee),o.addEventListener("pointerup",P),o.addEventListener("pointercancel",P),o.addEventListener("keydown",te),B.observe(o);const ae=new IntersectionObserver(([t])=>{C=t.isIntersecting,C&&R()});return ae.observe(o),Q(),{go:t=>{const a=f.length,r=Math.round(i.x/h),s=(r%a+a)%a;let c=((t-s)%a+a)%a;c>a/2&&(c-=a),T(r+c)},next:()=>T(Math.round(i.x/h)+1),prev:()=>T(Math.round(i.x/h)-1),set:t=>{Object.assign(l,t),E==="rest"&&l.drift&&(E="free"),R()},reload:Q,redraw:()=>{for(const t of f)t.put()},get index(){return k},stop(){L=!1,cancelAnimationFrame(M),B.disconnect(),ae.disconnect();for(const[t,a]of[["pointerdown",$],["pointermove",ee],["pointerup",P],["pointercancel",P],["keydown",te]])o.removeEventListener(t,a);d.remove(),delete o.dataset.live,f.forEach(t=>t.fig.removeAttribute("data-active"))}}}export{de as LIQUID_CAROUSEL_DEFAULTS,ge as liquidCarousel};
