const fe={reach:.32,stretch:.7,flare:.6,frost:1,split:1,shine:0,burn:0,liquid:1,float:1,shimmer:1,drift:0,bounce:.3,onChange:null},he=`#version 300 es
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
}`,pe=`#version 300 es
void main(){ vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2. - 1., 0., 1.); }`,ve=`#version 300 es
precision highp float;
uniform sampler2D uScene; uniform vec2 uRes;
uniform float uDpr, uReach, uStretch, uFlare, uFrost, uShine, uSplit, uLiquid, uVel, uSlosh, uTime, uDark, uBurn;
out vec4 o;
vec4 scene(vec2 p){ vec2 uv = p / uRes; vec2 e = step(vec2(0.), uv) * step(uv, vec2(1.)); return textureLod(uScene, uv, 0.) * e.x * e.y; }   // always the sharp copy: no seam where the lens begins
vec4 sceneSoft(vec2 p, float lod){ vec2 uv = p / uRes; vec2 e = step(vec2(0.), uv) * step(uv, vec2(1.)); return textureLod(uScene, uv, lod) * e.x * e.y; }
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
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
  // Heat: slow rising noise. It shimmers the picture slightly and feeds the glowing edges below.
  vec2 hq = p / (uRes.y * .22);
  float n1 = noise(hq + vec2(0., -uTime * .32)), n2 = noise(hq * 2.1 + vec2(uTime * .11, -uTime * .5));
  sx += (n1 - .5) * 9. * uDpr * g2 * uBurn; sy += (n2 - .5) * 7. * uDpr * g2 * uBurn;
  // Blur: 26 soft samples, each pixel starting at a slightly different place so no steps or bands show.
  float spread = g2 * (uFrost * 56. * uDpr + abs(uVel) * .03);
  float jit = fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715))));
  float lod = log2(max(1., spread / 26. * 2.6));                    // each sample reads a pre-softened copy as wide as the gap to the next, so fine lines never shimmer
  vec3 col = vec3(0.), cw = vec3(0.); float al = 0., aw = 0.;
  for (int i = 0; i < 26; i++) {
    float u = (float(i) + jit) / 26. - .5, w = exp(-u * u * 9.);
    float lift = sin(float(i) * 2.39996 + jit * 6.2832) * spread * .12;     // a little up and down too, as a real lens would
    vec4 c = sceneSoft(vec2(sx + u * spread, sy + lift), lod);
    vec3 tint = w * max(vec3(0.), 1. + uSplit * 1.1 * g2 * vec3(u, 0., -u));   // red leans one way and blue the other: a soft colour fringe
    col += c.rgb * tint; cw += tint; al += c.a * w; aw += w;
  }
  o = vec4(col / cw, al / aw);
  // Burning edges: where a softened card edge fades out, lay a band of ember colour that flickers slowly and bleeds outwards.
  float a = o.a, band = clamp(4. * a * (1. - a), 0., 1.); band *= band * (3. - 2. * band);   // widest and softest in the middle of the fade, nothing at either end
  vec3 ember = mix(vec3(1., .80, .30), vec3(1., .40, .10), smoothstep(.12, .5, a));    // pale gold outside, orange in the middle
  ember = mix(ember, vec3(.95, .14, .38), smoothstep(.5, .88, a));                       // deep pink where it meets the card
  ember = mix(ember, vec3(.52, .30, 1.), n2 * .38);                                      // drifting touches of violet
  float glowA = clamp(band * smoothstep(.04, .5, g) * uBurn * (.28 + .44 * n1) * mix(1., .8, uDark), 0., .5);
  o = o * (1. - glowA) + vec4(ember * glowA, glowA);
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
}`;function se(o,U,u,_,f){const e=6.283185/u,S=Math.max(1,Math.ceil(f/.004)),v=f/S;for(let c=0;c<S;c++)o.v+=(e*e*(U-o.x)-2*_*e*o.v)*v,o.x+=o.v*v}function ge(o,U={}){const u={...fe,...U},_=o.querySelector(".ui-lc__track");if(!_)return null;const f=document.createElement("canvas");f.className="ui-lc__canvas",f.setAttribute("aria-hidden","true");const e=f.getContext("webgl2",{premultipliedAlpha:!0,alpha:!0,antialias:!1});if(!e)return null;const S=(t,a)=>{const r=e.createProgram();for(const[l,m]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,a]]){const p=e.createShader(l);if(e.shaderSource(p,m),e.compileShader(p),!e.getShaderParameter(p,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(p));e.attachShader(r,p)}if(e.bindAttribLocation(r,0,"aPos"),e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(r));const s={};for(let l=0,m=e.getProgramParameter(r,e.ACTIVE_UNIFORMS);l<m;l++){const p=e.getActiveUniform(r,l).name;s[p]=e.getUniformLocation(r,p)}return{p:r,u:s}},v=S(he,me),c=S(pe,ve),W=e.createVertexArray();e.bindVertexArray(W),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);const ue=e.createVertexArray(),I=e.createTexture(),H=e.createFramebuffer();o.append(f),o.dataset.live="",o.hasAttribute("tabindex")||(o.tabIndex=0),o.setAttribute("role",o.getAttribute("role")||"region"),o.setAttribute("aria-roledescription","carousel");const E=matchMedia("(prefers-reduced-motion: reduce)");let d=[],g=0,j=0,x=1,R=0,Y=0,z=0,h=1,M=0,q=0,C=!0,L=!0,w="free",K=0,k=-1,n=null,A=0;const i={x:0,v:0},D={x:0,v:0};let P=0,B=0,X=1;const N=new ResizeObserver(()=>J());function ce(t){const a=e.createTexture(),r={tex:a,aspect:1,ok:!1},s=()=>{const l=t.naturalWidth||t.videoWidth||t.width,m=t.naturalHeight||t.videoHeight||t.height;if(!(!l||!m||!L)){e.bindTexture(e.TEXTURE_2D,a),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0);try{e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,t)}catch{return}e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),r.aspect=l/m,r.ok=!0,T()}};return t.tagName==="IMG"&&!t.complete?t.addEventListener("load",s,{once:!0}):s(),r.put=s,r}function Q(){for(const t of d)e.deleteTexture(t.tex);d=[..._.querySelectorAll(".ui-lc__slide")].map(t=>Object.assign(ce(t.querySelector("img, canvas, video")),{fig:t})),d[0]&&N.observe(d[0].fig),J()}function J(){const t=o.getBoundingClientRect();g=t.width,j=t.height*1.5,x=Math.min(2,devicePixelRatio||1);const a=d[0]?.fig;if(!a||!g)return;R=a.offsetWidth,Y=a.offsetHeight,z=parseFloat(getComputedStyle(a).borderTopLeftRadius)||0,h=R+(parseFloat(getComputedStyle(_).columnGap)||0);const r=Math.round(g*x),s=Math.round(j*x);if(f.width!==r||f.height!==s){f.width=r,f.height=s,e.bindTexture(e.TEXTURE_2D,I),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,r,s,0,e.RGBA,e.UNSIGNED_BYTE,null);for(const[l,m]of[[e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,l,m);e.bindFramebuffer(e.FRAMEBUFFER,H),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,I,0)}T()}function le(){const t=d.length,a=f.width,r=f.height;e.bindFramebuffer(e.FRAMEBUFFER,H),e.viewport(0,0,a,r),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.useProgram(v.p),e.bindVertexArray(W),e.uniform2f(v.u.uRes,a,r),e.activeTexture(e.TEXTURE0),e.uniform1i(v.u.uTex,0);const s=Math.floor((i.x-g/2-R)/h),l=Math.ceil((i.x+g/2+R)/h),m=46*x;for(const p of[1,0])for(let y=s;y<=l;y++){const O=d[(y%t+t)%t];if(!O.ok)continue;const re=g/2+y*h-i.x,G=Math.min(1,Math.abs(re-g/2)/(g/2)),V=1-.07*G*G*(3-2*G),oe=R*V*x,ie=Y*V*x,ne=p?m*2:2,de=E.matches?0:Math.sin(B*.9+y*1.9)*2.6*u.float*X*x;e.uniform4f(v.u.uRect,re*x,r/2+de,oe+ne*2,ie+ne*2),e.uniform2f(v.u.uCard,oe,ie),e.uniform1f(v.u.uRad,z*V*x),e.uniform1f(v.u.uShadow,p?m:0),e.uniform1f(v.u.uTexAspect,O.aspect),e.bindTexture(e.TEXTURE_2D,O.tex),e.drawArrays(e.TRIANGLE_STRIP,0,4)}e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,a,r),e.clear(e.COLOR_BUFFER_BIT),e.disable(e.BLEND),e.useProgram(c.p),e.bindVertexArray(ue),e.bindTexture(e.TEXTURE_2D,I),e.generateMipmap(e.TEXTURE_2D),e.uniform2f(c.u.uRes,a,r),e.uniform1f(c.u.uDpr,x),e.uniform1f(c.u.uStretch,u.stretch),e.uniform1f(c.u.uFlare,u.flare),e.uniform1f(c.u.uReach,Math.max(0,Math.min(u.reach,.5,(g-R-28)/(2*g)))),e.uniform1f(c.u.uFrost,u.frost),e.uniform1f(c.u.uShine,u.shine),e.uniform1f(c.u.uSplit,u.split),e.uniform1f(c.u.uLiquid,E.matches?0:u.liquid),e.uniform1f(c.u.uVel,E.matches?0:A*x),e.uniform1f(c.u.uSlosh,D.x),e.uniform1f(c.u.uTime,B),e.uniform1f(c.u.uBurn,u.burn),e.uniform1f(c.u.uDark,o.closest("[data-theme]")?.dataset.theme==="dark"?1:0),e.drawArrays(e.TRIANGLES,0,3)}function Z(t){if(M=0,!L)return;const a=Math.min(.05,Math.max(.001,(t-q)/1e3));q=t;const r=E.matches?0:u.drift;n||(w==="spring"?(se(i,P,.78,1-.5*Math.min(1,Math.max(0,u.bounce)),a),Math.abs(P-i.x)<.05&&Math.abs(i.v)<1&&(i.x=P,i.v=0,r&&!o.matches(":focus-visible")?(w="wait",K=t+2200):w="rest")):w==="wait"?t>K&&(w="free"):w==="free"&&(i.v+=(r-i.v)*(1-Math.exp(-a/.85)),i.x+=i.v*a,!r&&Math.abs(i.v)<70&&b(Math.round((i.x+i.v*.25)/h)))),A+=(i.v-A)*(1-Math.exp(-a/.09)),B+=a*Math.max(0,u.shimmer),se(D,Math.max(-1,Math.min(1,A/900)),.7,.3,a),X+=((Math.abs(A)<30&&!n?1:0)-X)*(1-Math.exp(-a/.6));const s=(Math.round(i.x/h)%d.length+d.length)%d.length;s!==k&&d.length&&(k=s,d.forEach((m,p)=>m.fig.toggleAttribute("data-active",p===s)),u.onChange?.(s)),le();const l=!n&&w==="rest"&&Math.abs(A)<1&&Math.abs(D.x)<.003&&Math.abs(D.v)<.01;C&&!(E.matches&&l)&&(M=requestAnimationFrame(Z))}const T=()=>{!M&&L&&(q=performance.now(),M=requestAnimationFrame(Z))};function b(t){P=t*h,w="spring",T()}function $(t){t.button||(n={id:t.pointerId,x:t.clientX,start:i.x,moved:0,last:t.clientX,t:t.timeStamp,v:0},o.setPointerCapture(t.pointerId),i.v=0)}function ee(t){if(!n||t.pointerId!==n.id)return;const a=Math.max(1,t.timeStamp-n.t)/1e3,r=t.clientX-n.last;n.v+=(-r/a-n.v)*.4,n.last=t.clientX,n.t=t.timeStamp,n.moved+=Math.abs(r),n.moved>4&&(o.dataset.dragging=""),i.x=n.start-(t.clientX-n.x),i.v=n.v,T()}function F(t){if(!n||t.pointerId!==n.id)return;const a=n;if(n=null,delete o.dataset.dragging,a.moved<=4){const r=o.getBoundingClientRect();b(Math.round((i.x+t.clientX-r.left-g/2)/h));return}if(i.v=t.timeStamp-a.t>80?0:Math.max(-5e3,Math.min(5e3,a.v)),u.drift&&!E.matches){w="free",T();return}b(Math.round((i.x+i.v*.3)/h))}function te(t){const a=t.key==="ArrowRight"?1:t.key==="ArrowLeft"?-1:0;a&&(t.preventDefault(),b(Math.round(i.x/h)+a))}o.addEventListener("pointerdown",$),o.addEventListener("pointermove",ee),o.addEventListener("pointerup",F),o.addEventListener("pointercancel",F),o.addEventListener("keydown",te),N.observe(o);const ae=new IntersectionObserver(([t])=>{C=t.isIntersecting,C&&T()});return ae.observe(o),Q(),{go:t=>{const a=d.length,r=Math.round(i.x/h),s=(r%a+a)%a;let l=((t-s)%a+a)%a;l>a/2&&(l-=a),b(r+l)},next:()=>b(Math.round(i.x/h)+1),prev:()=>b(Math.round(i.x/h)-1),set:t=>{Object.assign(u,t),w==="rest"&&u.drift&&(w="free"),T()},reload:Q,redraw:()=>{for(const t of d)t.put()},get index(){return k},stop(){L=!1,cancelAnimationFrame(M),N.disconnect(),ae.disconnect();for(const[t,a]of[["pointerdown",$],["pointermove",ee],["pointerup",F],["pointercancel",F],["keydown",te]])o.removeEventListener(t,a);f.remove(),delete o.dataset.live,d.forEach(t=>t.fig.removeAttribute("data-active"))}}}export{fe as LIQUID_CAROUSEL_DEFAULTS,ge as liquidCarousel};
