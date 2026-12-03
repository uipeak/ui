/*!
 * Fire Button — a button that catches fire on hover. The flames are the Fire Cursor simulation
 * (same heat field, rising air, curl swirl, uneven cooling, colour ramp, flame licks and embers),
 * fed from the button's outline instead of a ring around the pointer. The cursor stays normal.
 * (c) 2026 Harshil Acharya · UI Peak
 */const fe=44,le=96,he=30,ee=`#version 300 es
precision highp float; out vec2 vUv;
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vUv = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }`,te=`
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.07 + 13.1; a *= .5; } return s; }
float sdRR(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }`,ie=`#version 300 es
precision highp float; precision highp sampler2D;
in vec2 vUv; out vec4 o;
uniform sampler2D uPrev; uniform vec2 uView, uE, uC, uV; uniform vec4 uRect;
uniform float dt, uT, uOn, uIgn, uRad, uHov, uOut;`+te+`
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
}`,se=`#version 300 es
precision highp float; precision highp sampler2D;
in vec2 vUv; out vec4 o;
uniform sampler2D uHeat; uniform vec2 uView; uniform vec4 uRect; uniform float uT, uLight, uRad, uOn;`+te+`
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
}`,ce=`#version 300 es
precision highp float; in vec4 aE; uniform vec2 uView; uniform float uDpr; out float vL; out float vH;
void main(){ vL = aE.z; vH = fract(aE.w * 7.13); gl_Position = vec4(aE.x / uView.x * 2. - 1., 1. - aE.y / uView.y * 2., 0., 1.);
  gl_PointSize = (aE.w < .25 ? .8 : 1. + 1.1 * fract(aE.w * 3.7)) * uDpr * (.6 + .4 * aE.z); }`,ue=`#version 300 es
precision highp float; in float vL; in float vH; out vec4 o;
void main(){ float d = length(gl_PointCoord - .5); float a = (1. - smoothstep(.1, .5, d)) * vL * vL * .65;
  vec3 c = mix(vec3(1., .35, .06), vec3(1., .85, .45), vH * vL); o = vec4(c * a, a); }`,I=90;function ve(s,re={}){const C={destroy(){},running:!1};if(!s||typeof window>"u"||!window.matchMedia)return C;const X=matchMedia("(prefers-reduced-motion: reduce)");if(re.respectReducedMotion!==!1&&X.matches)return C;let e=null,u=null,f=null,g=0,y=!0,E=[],A=0,w=0,p=0,d=0,F=1,h=[0,0,0,0],M=0,H=1,P=0,V=0,m=0,x=0,D=0,_=0,k=0,L=0;const b={x:0,y:0},c={x:-999,y:-999,lx:0,ly:0,vx:0,vy:0},v=[],S=new Float32Array(I*4);function oe(){if(u=document.createElement("canvas"),u.className="fb-fire",u.setAttribute("aria-hidden","true"),e=u.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1}),!e||!(e.getExtension("EXT_color_buffer_float")||e.getExtension("EXT_color_buffer_half_float")))return e=null,!1;const t=(o,l)=>{const a=e.createShader(o);if(e.shaderSource(a,l),e.compileShader(a),!e.getShaderParameter(a,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(a));return a},r=(o,l,a)=>{const n=e.createProgram();if(e.attachShader(n,t(e.VERTEX_SHADER,o)),e.attachShader(n,t(e.FRAGMENT_SHADER,l)),e.linkProgram(n),!e.getProgramParameter(n,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(n));const R={};for(const T of a)R[T]=e.getUniformLocation(n,T);return{p:n,u:R}};try{f={sim:r(ee,ie,["uPrev","uView","uE","uC","uV","uRect","dt","uT","uOn","uIgn","uRad","uHov","uOut"]),draw:r(ee,se,["uHeat","uView","uRect","uT","uLight","uRad","uOn"]),em:r(ce,ue,["uView","uDpr"])}}catch(o){return console.warn("[fire-button] off:",o.message),e=null,!1}f.vao=e.createVertexArray(),f.evao=e.createVertexArray(),f.ebuf=e.createBuffer(),e.bindVertexArray(f.evao),e.bindBuffer(e.ARRAY_BUFFER,f.ebuf),e.bufferData(e.ARRAY_BUFFER,S.byteLength,e.DYNAMIC_DRAW);const i=e.getAttribLocation(f.em.p,"aE");return e.enableVertexAttribArray(i),e.vertexAttribPointer(i,4,e.FLOAT,!1,0,0),e.bindVertexArray(null),u.addEventListener("webglcontextlost",o=>{o.preventDefault(),$()}),s.prepend(u),!0}function N(t,r){const i=e.createTexture();e.bindTexture(e.TEXTURE_2D,i),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RG16F,t,r,0,e.RG,e.HALF_FLOAT,null);const o=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,o),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,i,0),e.viewport(0,0,t,r),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),{t:i,f:o}}function q(){const t=s.offsetWidth,r=s.offsetHeight;p=t+44*2,d=r+96+30,h=[44,96,t,r],M=Math.min(parseFloat(getComputedStyle(s).borderTopLeftRadius)||0,r/2,t/2),F=Math.min(devicePixelRatio||1,2),Object.assign(u.style,{left:-(44+s.clientLeft)+"px",top:-(96+s.clientTop)+"px",width:p+"px",height:d+"px"});const i=Math.round(p*F),o=Math.round(d*F);(u.width!==i||u.height!==o)&&(u.width=i,u.height=o);const l=Math.ceil(p/1.5),a=Math.ceil(d/1.5);if(l!==A||a!==w){for(const n of E)e.deleteTexture(n.t),e.deleteFramebuffer(n.f);A=l,w=a,E=[N(A,w),N(A,w)]}}function ae(){const t=getComputedStyle(s).color.match(/[\d.]+/g);H=t?(.2126*t[0]+.7152*t[1]+.0722*t[2])/255>.5?1:0:1}const z=(t,r)=>{const i=u.getBoundingClientRect();return[(t-i.left)*p/(i.width||1),(r-i.top)*d/(i.height||1)]};function G(t,r){if(!y||X.matches)return;if(!e&&!oe()){y=!1;return}q(),ae();const[i,o]=t==null?[h[0]+h[2]/2,h[1]+h[3]/2]:z(t,r);x<.25&&(b.x=i,b.y=o,_=0),c.x=c.lx=i,c.y=c.ly=o,m=1,D=0,s.classList.add("fb-on"),g||(V=0,g=requestAnimationFrame(Z))}function W(){if(m){m=0,s.classList.remove("fb-on");for(let t=0;t<12&&v.length<I;t++)Y(!0)}}function Y(t){const[r,i,o,l]=h,a=M,n=Math.random();let R,T;if(n<.72)R=r+a*.6+Math.random()*(o-a*1.2),T=i-1;else{const ne=n>.86,B=(Math.random()*.5+.5)*Math.PI/2;R=ne?r+o-a+Math.sin(B)*a:r+a-Math.sin(B)*a,T=i+a-Math.cos(B)*a}if(Math.hypot(R-b.x,T-b.y)>_&&!t)return;const U=Math.random()<.35;v.push({x:R,y:T,vx:c.vx*.05+(Math.random()-.5)*(U?90:34),vy:-(U?80:26)-Math.random()*(t?70:40),life:1,rate:1/(U?.25+Math.random()*.3:.6+Math.random()*.9),s:U?Math.random()*.25:.25+Math.random()*.75})}const j=t=>{t.pointerType&&t.pointerType!=="mouse"&&t.pointerType!=="pen"||G(t.clientX,t.clientY)},K=t=>{if(!m||!u)return;const[r,i]=z(t.clientX,t.clientY);c.x=r,c.y=i},O=()=>W(),J=()=>{s.matches(":focus-visible")&&G(null,null)},Q=()=>W();s.addEventListener("pointerenter",j),s.addEventListener("pointermove",K,{passive:!0}),s.addEventListener("pointerleave",O),s.addEventListener("focus",J),s.addEventListener("blur",Q),addEventListener("blur",O);function Z(t){if(g=0,!y||!e)return;const r=Math.min((t-(V||t))/1e3,1/30)||1/120;V=t,P+=r,(s.offsetWidth+44*2!==p||s.offsetHeight+96+30!==d)&&q(),x+=((m?1:0)-x)*(1-Math.exp(-r*(m?6:.95))),D+=((m?0:1)-D)*(1-Math.exp(-r*5)),m&&(_+=r*430);const i=1-Math.exp(-r*12);for(c.vx+=(Math.max(-2e3,Math.min(2e3,(c.x-c.lx)/r))-c.vx)*i,c.vy+=(Math.max(-2e3,Math.min(2e3,(c.y-c.ly)/r))-c.vy)*i,c.lx=c.x,c.ly=c.y,L+=r*20*x*x;L>=1&&v.length<I;)L-=1,Y(!1);L>1&&(L=0);for(let a=v.length-1;a>=0;a--){const n=v[a];if(n.life-=r*n.rate,n.life<=0){v.splice(a,1);continue}n.vy-=70*r,n.vx*=Math.exp(-r*2),n.vy*=Math.exp(-r*1.1),n.x+=(n.vx+Math.sin(P*8+n.s*40)*20)*r,n.y+=n.vy*r}e.disable(e.BLEND),e.useProgram(f.sim.p),e.bindVertexArray(f.vao),e.bindFramebuffer(e.FRAMEBUFFER,E[1].f),e.viewport(0,0,A,w),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,E[0].t);const o=f.sim.u;e.uniform1i(o.uPrev,0),e.uniform2f(o.uView,p,d),e.uniform2f(o.uE,b.x,b.y),e.uniform2f(o.uC,c.x,c.y),e.uniform2f(o.uV,c.vx,c.vy),e.uniform4f(o.uRect,h[0],h[1],h[2],h[3]),e.uniform1f(o.dt,r),e.uniform1f(o.uT,P),e.uniform1f(o.uOn,x),e.uniform1f(o.uIgn,_),e.uniform1f(o.uRad,M),e.uniform1f(o.uHov,m),e.uniform1f(o.uOut,D),e.drawArrays(e.TRIANGLES,0,3),E.reverse(),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,u.width,u.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA);const l=f.draw.u;if(e.useProgram(f.draw.p),e.bindVertexArray(f.vao),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,E[0].t),e.uniform1i(l.uHeat,0),e.uniform2f(l.uView,p,d),e.uniform4f(l.uRect,h[0],h[1],h[2],h[3]),e.uniform1f(l.uT,P),e.uniform1f(l.uLight,H),e.uniform1f(l.uRad,M),e.uniform1f(l.uOn,x),e.drawArrays(e.TRIANGLES,0,3),v.length&&(v.forEach((a,n)=>S.set([a.x,a.y,a.life,a.s],n*4)),e.useProgram(f.em.p),e.bindVertexArray(f.evao),e.bindBuffer(e.ARRAY_BUFFER,f.ebuf),e.bufferSubData(e.ARRAY_BUFFER,0,S,0,v.length*4),e.uniform2f(f.em.u.uView,p,d),e.uniform1f(f.em.u.uDpr,F),e.drawArrays(e.POINTS,0,v.length)),e.bindVertexArray(null),m&&(k=t+3200),t<k||v.length)g=requestAnimationFrame(Z);else{x=0,_=0,e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT);for(const a of E)e.bindFramebuffer(e.FRAMEBUFFER,a.f),e.clear(e.COLOR_BUFFER_BIT);e.bindFramebuffer(e.FRAMEBUFFER,null)}}function $(){if(!(!y&&!u)&&(y=!1,g&&cancelAnimationFrame(g),g=0,s.removeEventListener("pointerenter",j),s.removeEventListener("pointermove",K),s.removeEventListener("pointerleave",O),s.removeEventListener("focus",J),s.removeEventListener("blur",Q),removeEventListener("blur",O),s.classList.remove("fb-on"),u)){u.remove();const t=e&&e.getExtension("WEBGL_lose_context");t&&t.loseContext(),u=null}}return{running:!0,destroy:$}}export{ve as ignite};
