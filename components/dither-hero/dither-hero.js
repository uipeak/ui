const de={style:"silk",pattern:"grain",cell:1.5,speed:1,density:1,fade:"centre",interactive:!0,reach:180,flow:1},he={silk:0,mist:1,tide:2,orbit:3,ridge:0},pe={grain:0,pixels:1,dots:2,lines:3},Te={none:0,bottom:1,centre:2,center:2,top:3},Ee=`#version 300 es
in vec2 aPos; out vec2 vUv;
void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`,A=`#version 300 es
precision highp float; precision highp sampler2D;
in vec2 vUv; out vec4 o;
`,Re=A+`uniform sampler2D uVel, uSrc; uniform vec2 uTexel; uniform float uDt, uKeep;
void main(){ o = uKeep * texture(uSrc, vUv - uDt * texture(uVel, vUv).xy * uTexel); }`,ge=A+`uniform sampler2D uSrc; uniform vec2 uPoint; uniform vec3 uAdd; uniform float uRadius, uAspect;
void main(){ vec2 d = vUv - uPoint; d.x *= uAspect; o = texture(uSrc, vUv) + vec4(uAdd, 0.0) * exp(-dot(d, d) / uRadius); }`,ye=A+`uniform sampler2D uVel; uniform vec2 uTexel;
void main(){ float L = texture(uVel, vUv - vec2(uTexel.x, 0)).y, R = texture(uVel, vUv + vec2(uTexel.x, 0)).y, B = texture(uVel, vUv - vec2(0, uTexel.y)).x, T = texture(uVel, vUv + vec2(0, uTexel.y)).x; o = vec4(0.5 * (R - L - T + B), 0, 0, 1); }`,Ae=A+`uniform sampler2D uVel, uCurl; uniform vec2 uTexel; uniform float uDt, uAmount;
void main(){ float L = texture(uCurl, vUv - vec2(uTexel.x, 0)).x, R = texture(uCurl, vUv + vec2(uTexel.x, 0)).x, B = texture(uCurl, vUv - vec2(0, uTexel.y)).x, T = texture(uCurl, vUv + vec2(0, uTexel.y)).x, C = texture(uCurl, vUv).x;
  vec2 f = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L)); f /= length(f) + 1e-4; f *= uAmount * C; f.y = -f.y;
  o = vec4(clamp(texture(uVel, vUv).xy + f * uDt, -600.0, 600.0), 0, 1); }`,we=A+`uniform sampler2D uVel; uniform vec2 uTexel;
void main(){ float L = texture(uVel, vUv - vec2(uTexel.x, 0)).x, R = texture(uVel, vUv + vec2(uTexel.x, 0)).x, B = texture(uVel, vUv - vec2(0, uTexel.y)).y, T = texture(uVel, vUv + vec2(0, uTexel.y)).y; o = vec4(0.5 * (R - L + T - B), 0, 0, 1); }`,be=A+`uniform sampler2D uP, uDiv; uniform vec2 uTexel;
void main(){ float L = texture(uP, vUv - vec2(uTexel.x, 0)).x, R = texture(uP, vUv + vec2(uTexel.x, 0)).x, B = texture(uP, vUv - vec2(0, uTexel.y)).x, T = texture(uP, vUv + vec2(0, uTexel.y)).x; o = vec4((L + R + B + T - texture(uDiv, vUv).x) * 0.25, 0, 0, 1); }`,Ue=A+`uniform sampler2D uP, uVel; uniform vec2 uTexel;
void main(){ float L = texture(uP, vUv - vec2(uTexel.x, 0)).x, R = texture(uP, vUv + vec2(uTexel.x, 0)).x, B = texture(uP, vUv - vec2(0, uTexel.y)).x, T = texture(uP, vUv + vec2(0, uTexel.y)).x; o = vec4(texture(uVel, vUv).xy - 0.5 * vec2(R - L, T - B), 0, 1); }`,Fe=A+`uniform sampler2D uVel, uSrc; uniform vec2 uTexel; uniform float uDt, uRelax, uFade, uPush;
void main(){ vec2 v = texture(uVel, vUv).xy; vec4 d = texture(uSrc, vUv - uDt * v * uTexel);
  d.xy = (d.xy + v * uTexel * uDt * uPush) * uRelax; float len = length(d.xy); if (len > 0.16) d.xy *= 0.16 / len;
  d.z = min(d.z * uFade, 1.4); o = d; }`,De=A+`uniform sampler2D uCarry;
uniform float uTime, uAspect, uDensity, uHasFluid;
uniform int uStyle, uFade;
uniform vec4 uPointer;    // x, y (0 to 1, from the bottom-left), strength, radius (in heights)
uniform vec3 uRing[4];    // x, y, age in seconds (below 0 = none)
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.1; a *= 0.5; } return v; }
// Silk: long soft folds, like cloth moving in slow air.
float cloth(vec2 p, float t){
  vec2 w = vec2(fbm(p * 0.55 + vec2(0.0, t * 0.035)), fbm(p * 0.55 + vec2(5.2, -t * 0.03)));
  vec2 q = p + (w - 0.5) * 2.2;
  float folds = sin(q.x * 2.3 + q.y * 3.4 + w.x * 5.0 + t * 0.11) * 0.5 + sin(q.x * 4.1 - q.y * 1.7 + w.y * 4.0 - t * 0.08) * 0.28;
  return folds * 0.5 + fbm(q * 1.1) * 0.35;
}
void main(){
  vec2 uv = vUv;
  vec4 carry = uHasFluid > 0.5 ? texture(uCarry, uv) : vec4(0.0);
  vec2 at = uv - carry.xy;                                   // the fluid has dragged the field this far
  vec2 scale = vec2(uAspect, 1.0);
  // Rings from clicks: they travel at a steady speed, thin out as they widen, and bend what they pass.
  float ringLight = 0.0;
  for (int i = 0; i < 4; i++) {
    float age = uRing[i].z; if (age < 0.0) continue;
    vec2 d = (uv - uRing[i].xy) * scale; float r = length(d);
    float front = age * 0.62, wide = 0.035 + age * 0.03;
    float amp = exp(-age * 1.05) / sqrt(1.0 + r * 3.0);
    float wave = exp(-pow((r - front) / wide, 2.0)) * amp;
    at -= (d / max(r, 1e-3)) / scale * wave * 0.06 * sin((r - front) / wide * 2.2);
    ringLight += wave;
  }
  vec2 p = vec2((at.x - 0.5) * uAspect, 0.5 - at.y);
  float t = uTime, v;
  if (uStyle == 0) {                                          // silk: lit folds
    float e = 0.02, h = cloth(p, t);
    vec2 g = vec2(cloth(p + vec2(e, 0.0), t) - h, cloth(p + vec2(0.0, e), t) - h) / e;
    vec3 n = normalize(vec3(-g * 0.9, 1.0));
    float lit = max(dot(n, normalize(vec3(-0.5, -0.62, 0.6))), 0.0);
    float sheen = pow(max(dot(n, normalize(vec3(-0.25, -0.3, 0.92))), 0.0), 18.0);
    v = smoothstep(0.25, 1.0, lit) * 0.85 + sheen * 0.35;
  } else if (uStyle == 1) {                                   // mist: soft drifting cloud
    vec2 q = p * 1.35 + vec2(t * 0.04, 0.0);
    q += vec2(fbm(q + t * 0.05), fbm(q + 5.2 - t * 0.045)) * 1.2;
    v = smoothstep(0.3, 0.88, fbm(q));
  } else if (uStyle == 2) {                                   // tide: long bands rolling through
    float w = fbm(p * 1.0 + vec2(0.0, t * 0.045)) * 1.7;
    float s = sin(p.y * 6.5 + p.x * 1.5 + w * 3.2 - t * 0.42) * 0.5 + 0.5;
    float s2 = sin(p.y * 2.9 - p.x * 2.1 + w * 2.0 + t * 0.27) * 0.5 + 0.5;
    v = smoothstep(0.12, 0.95, s * 0.62 + s2 * 0.38) * (0.55 + 0.45 * fbm(p * 1.8 - t * 0.035));
  } else {                                                    // orbit: a glow with slow rings around it
    vec2 c = p - vec2(0.3 * uAspect, -0.12);
    float r = length(c) + (fbm(p * 2.0 + t * 0.045) - 0.5) * 0.24;
    float rings = sin(r * 15.0 - t * 0.5) * 0.5 + 0.5;
    v = exp(-r * 2.4) * 1.3 * (0.5 + 0.5 * rings) + 0.04 * rings;
  }
  vec2 dp = (uv - uPointer.xy) * scale;
  float near = exp(-dot(dp, dp) / (2.0 * uPointer.w * uPointer.w)) * uPointer.z;
  v = v * 0.6 * uDensity + min(carry.z, 1.0) * 0.5 + near * 0.16 + ringLight * 1.0;
  // Room for the words.
  if (uFade == 1) v *= smoothstep(0.02, 0.8, uv.y);
  else if (uFade == 3) v *= smoothstep(0.98, 0.2, uv.y);
  else if (uFade == 2) { vec2 c2 = (uv - 0.5) * vec2(min(uAspect, 2.2) * 0.52, 1.25); float m = smoothstep(0.17, 0.66, length(c2)); v *= m * m * (3.0 - 2.0 * m); }
  o = vec4(clamp(v, 0.0, 1.0), 0.0, 0.0, 1.0);
}`,Pe=A+`uniform sampler2D uField, uNoise;
uniform vec2 uRes; uniform float uCell; uniform int uPattern; uniform vec3 uInk;
float bayer2(vec2 a){ a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer8(vec2 a){ return bayer2(0.25 * a) * 0.0625 + bayer2(0.5 * a) * 0.25 + bayer2(a); }
float light(vec2 px){ return texture(uField, px / uRes).r; }
void main(){
  vec2 px = gl_FragCoord.xy; float c = uCell, a;
  if (uPattern == 0) {                                  // grain: blue noise, each grain grows in and out
    vec2 id = floor(px / c), f = (px - (id + 0.5) * c) / c;
    float v = light((id + 0.5) * c);
    float th = texelFetch(uNoise, ivec2(mod(id, 64.0)), 0).r;
    float g = clamp((v - th * 0.96) / 0.1, 0.0, 1.0); g = g * g * (3.0 - 2.0 * g);
    if (c >= 3.0) { float r = 0.56 * sqrt(g), aa = 0.8 / c; a = smoothstep(r + aa, r - aa, length(f)) * step(0.001, g); }
    else a = g;
    a *= 0.62 + 0.38 * smoothstep(0.0, 0.7, v);          // lighter ink where the light is thin
  } else if (uPattern == 1) {                           // pixels: the classic ordered pattern
    vec2 id = floor(px / c);
    float v = light((id + 0.5) * c), th = bayer8(id) * 0.98 + 0.01;
    a = smoothstep(th - 0.025, th + 0.025, v);
  } else if (uPattern == 2) {                           // dots: a round dot per cell that grows with the light
    float cc = max(c * 2.0, 4.0);
    vec2 id = floor(px / cc), f = (px - (id + 0.5) * cc) / cc;
    float v = light((id + 0.5) * cc), rad = sqrt(v) * 0.6;
    a = smoothstep(rad + 0.9 / cc, rad - 0.9 / cc, length(f)) * smoothstep(0.0, 0.04, v);
  } else {                                              // lines: engraved rows that thicken with the light
    float cc = max(c * 2.0, 4.0);
    float row = floor(px.y / cc), fy = abs(px.y - (row + 0.5) * cc) / cc;
    float v = light(vec2(px.x, (row + 0.5) * cc)), half_ = v * 0.5;
    a = smoothstep(half_ + 0.7 / cc, half_ - 0.7 / cc, fy) * smoothstep(0.0, 0.05, v);
  }
  o = vec4(uInk * a, a);
}`;let ee=null;function _e(){if(ee)return ee;const u=64,P=6,c=new Float32Array(u*u),U=new Uint8Array(u*u),_=[];for(let d=-P;d<=P;d++)for(let h=-P;h<=P;h++)_.push([h,d,Math.exp(-(h*h+d*d)/(2*1.9*1.9))]);let g=12345;const e=()=>(g=g*16807%2147483647)/2147483647;for(let d=0;d<u*u;d++)c[d]=e()*.001;for(let d=0;d<u*u;d++){let h=0,L=1/0;for(let s=0;s<u*u;s++)c[s]<L&&(L=c[s],h=s);U[h]=Math.floor(d/(u*u)*256),c[h]=1/0;const O=h%u,E=h/u|0;for(const[s,M,F]of _){const S=(E+M+u)%u*u+(O+s+u)%u;c[S]!==1/0&&(c[S]+=F)}}return ee=U}function Le(u,P={}){const c={...de,...P},U=matchMedia("(prefers-reduced-motion: reduce)"),_=matchMedia("(prefers-color-scheme: dark)"),g=document.createElement("canvas");g.setAttribute("aria-hidden","true"),u.setAttribute("aria-hidden","true"),u.append(g);const e=g.getContext("webgl2",{premultipliedAlpha:!0,alpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"}),d=()=>{const r=u.dataset.theme,t=r==="dark"||r==="auto"&&_.matches?"dark":r==="light"||r==="auto"?"light":"";t?u.dataset.mode=t:delete u.dataset.mode};d();const h=()=>(u.setAttribute("data-plain",""),g.remove(),{set(){},point(){},stop(){}});if(!e)return h();const L=e.createShader(e.VERTEX_SHADER);e.shaderSource(L,Ee),e.compileShader(L);let O=!1;const E=r=>{const t=e.createShader(e.FRAGMENT_SHADER);if(e.shaderSource(t,r),e.compileShader(t),!e.getShaderParameter(t,e.COMPILE_STATUS))return console.warn("dither hero:",e.getShaderInfoLog(t)),O=!0,null;const a=e.createProgram();e.attachShader(a,L),e.attachShader(a,t),e.bindAttribLocation(a,0,"aPos"),e.linkProgram(a);const l={},m=e.getProgramParameter(a,e.ACTIVE_UNIFORMS);for(let o=0;o<m;o++){const f=e.getActiveUniform(a,o).name.replace(/\[0\]$/,"");l[f]=e.getUniformLocation(a,f)}return{p:a,u:l}},s={advect:E(Re),splat:E(ge),curl:E(ye),vort:E(Ae),div:E(we),pressure:E(be),project:E(Ue),carry:E(Fe),field:E(De),dither:E(Pe)};if(O)return h();e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.disable(e.BLEND);const M=!!(e.getExtension("EXT_color_buffer_float")||e.getExtension("EXT_color_buffer_half_float")),F=(r,t,a,l,m,o)=>{const f=e.createTexture();e.bindTexture(e.TEXTURE_2D,f),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,o),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,o),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,a,r,t,0,l,m,null);const i=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,i),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,f,0),e.viewport(0,0,r,t),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),{tex:f,fbo:i,w:r,h:t,free(){e.deleteTexture(f),e.deleteFramebuffer(i)}}},S=(...r)=>{let t=F(...r),a=F(...r);return{get read(){return t},get write(){return a},swap(){[t,a]=[a,t]},free(){t.free(),a.free()}}},W=e.createTexture();e.bindTexture(e.TEXTURE_2D,W),e.pixelStorei(e.UNPACK_ALIGNMENT,1),e.texImage2D(e.TEXTURE_2D,0,e.R8,64,64,0,e.RED,e.UNSIGNED_BYTE,_e()),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.REPEAT);let v=null,w=null,C=null,q=null,H=null,G=null,D=1,B=0,V=0,T=1,p=1,K=0,j=0;function te(){const r=u.getBoundingClientRect();T=Math.max(1,r.width),p=Math.max(1,r.height),D=Math.min(2,devicePixelRatio||1),T*p*D*D>5e6&&(D=Math.max(1,Math.sqrt(5e6/(T*p))));const t=Math.round(T*D),a=Math.round(p*D);if(t===B&&a===V)return;B=t,V=a,g.width=B,g.height=V;const l=112,m=Math.max(16,Math.min(320,Math.round(l*T/p)));[v,w,C,q,H,G].forEach(f=>f?.free()),M&&(K=m,j=l,v=S(m,l,e.RG16F,e.RG,e.HALF_FLOAT,e.LINEAR),w=S(m,l,e.RGBA16F,e.RGBA,e.HALF_FLOAT,e.LINEAR),C=S(m,l,e.R16F,e.RED,e.HALF_FLOAT,e.NEAREST),q=F(m,l,e.R16F,e.RED,e.HALF_FLOAT,e.NEAREST),H=F(m,l,e.R16F,e.RED,e.HALF_FLOAT,e.NEAREST));const o=Math.min(1,900/T,.6);G=F(Math.max(8,Math.round(T*o)),Math.max(8,Math.round(p*o)),e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,e.LINEAR)}function y(r,t,a,l=[]){e.bindFramebuffer(e.FRAMEBUFFER,t?t.fbo:null),e.viewport(0,0,t?t.w:B,t?t.h:V),e.useProgram(r.p),l.forEach(([m,o],f)=>{e.activeTexture(e.TEXTURE0+f),e.bindTexture(e.TEXTURE_2D,o),e.uniform1i(r.u[m],f)}),a?.(r.u),e.drawArrays(e.TRIANGLE_STRIP,0,4)}let X=0,J=0,re=Math.random()*60,z=!0,Y=!0,$=0;const n={x:0,y:0,vx:0,vy:0,tx:0,ty:0,s:0,on:!1,seen:!1,px:0,py:0,pt:0,mx:0,my:0},R=[];let I=[0,0,0],Q=[0,0,0],N=0;const k=document.createElement("canvas").getContext("2d",{willReadFrequently:!0});function ne(){k.clearRect(0,0,1,1),k.fillStyle="#000",k.fillStyle=getComputedStyle(u).color,k.fillRect(0,0,1,1);const[r,t,a]=k.getImageData(0,0,1,1).data;Q=[r/255,t/255,a/255],N<=1&&(I=Q.slice())}function xe(r){const t=[1/K,1/j],a=T/p,l=Math.max(0,c.flow),m=Math.hypot(n.mx,n.my);if(n.on&&c.interactive&&m>4){const o=[n.tx/T,1-n.ty/p],f=Math.pow(Math.max(40,c.reach)*.3/p,2),i=Math.min(1,r*14)*(.55+.45*l);y(s.splat,v.write,x=>{e.uniform2f(x.uPoint,o[0],o[1]),e.uniform3f(x.uAdd,n.mx*(K/T)*i,-n.my*(j/p)*i,0),e.uniform1f(x.uRadius,f),e.uniform1f(x.uAspect,a)},[["uSrc",v.read.tex]]),v.swap(),y(s.splat,w.write,x=>{e.uniform2f(x.uPoint,o[0],o[1]),e.uniform3f(x.uAdd,0,0,Math.min(1,m/700)*r*16),e.uniform1f(x.uRadius,f*.8),e.uniform1f(x.uAspect,a)},[["uSrc",w.read.tex]]),w.swap(),$=1}if(!($<.002)){y(s.curl,H,o=>e.uniform2f(o.uTexel,...t),[["uVel",v.read.tex]]),y(s.vort,v.write,o=>{e.uniform2f(o.uTexel,...t),e.uniform1f(o.uDt,r),e.uniform1f(o.uAmount,14*l)},[["uVel",v.read.tex],["uCurl",H.tex]]),v.swap(),y(s.div,q,o=>e.uniform2f(o.uTexel,...t),[["uVel",v.read.tex]]);for(let o=0;o<18;o++)y(s.pressure,C.write,f=>e.uniform2f(f.uTexel,...t),[["uP",C.read.tex],["uDiv",q.tex]]),C.swap();y(s.project,v.write,o=>e.uniform2f(o.uTexel,...t),[["uP",C.read.tex],["uVel",v.read.tex]]),v.swap(),y(s.advect,v.write,o=>{e.uniform2f(o.uTexel,...t),e.uniform1f(o.uDt,r),e.uniform1f(o.uKeep,Math.exp(-r*(1.5-.5*Math.min(2,l))))},[["uVel",v.read.tex],["uSrc",v.read.tex]]),v.swap(),y(s.carry,w.write,o=>{e.uniform2f(o.uTexel,...t),e.uniform1f(o.uDt,r),e.uniform1f(o.uRelax,Math.exp(-r*1.15)),e.uniform1f(o.uFade,Math.exp(-r*.95)),e.uniform1f(o.uPush,.5+.5*l)},[["uVel",v.read.tex],["uSrc",w.read.tex]]),w.swap(),$*=Math.exp(-r*.55)}}function oe(r){if(X=0,!Y)return;const t=Math.min(.033,Math.max(.001,(r-J)/1e3||.016));J=r;const a=U.matches;a||(re+=t*c.speed),++N%30===1&&ne();for(let i=0;i<3;i++)I[i]+=(Q[i]-I[i])*Math.min(1,t*7);const l=n.on&&c.interactive&&!a;l&&!n.seen&&(n.x=n.tx,n.y=n.ty,n.vx=n.vy=0,n.seen=!0);for(let i=Math.ceil(t/.004),x=t/i,me=0;me<i;me++)n.vx+=((n.tx-n.x)*150-n.vx*17)*x,n.vy+=((n.ty-n.y)*150-n.vy*17)*x,n.x+=n.vx*x,n.y+=n.vy*x;n.s+=((l?1:0)-n.s)*(1-Math.exp(-t*4)),n.s<.01&&!l&&(n.seen=!1);const m=Math.exp(-t/.09);n.mx*=m,n.my*=m;for(const i of R)i.age+=t;for(;R.length&&R[0].age>3.2;)R.shift();M&&!a&&xe(t);const o=new Float32Array(12).fill(-1);R.slice(-4).forEach((i,x)=>{o[x*3]=i.x/T,o[x*3+1]=1-i.y/p,o[x*3+2]=i.age}),y(s.field,G,i=>{e.uniform1f(i.uTime,re),e.uniform1f(i.uAspect,T/p),e.uniform1f(i.uDensity,c.density),e.uniform1f(i.uHasFluid,M?1:0),e.uniform1i(i.uStyle,he[c.style]??0),e.uniform1i(i.uFade,Te[c.fade]??0),e.uniform4f(i.uPointer,n.x/T,1-n.y/p,n.s,Math.max(40,c.reach)*.5/p),e.uniform3fv(i.uRing,o)},[["uCarry",M?w.read.tex:W]]),e.bindFramebuffer(e.FRAMEBUFFER,null),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),y(s.dither,null,i=>{e.uniform2f(i.uRes,B,V),e.uniform1f(i.uCell,Math.max(1,Math.round(Math.max(1,c.cell)*D))),e.uniform1i(i.uPattern,pe[c.pattern]??0),e.uniform3f(i.uInk,I[0],I[1],I[2])},[["uField",G.tex],["uNoise",W]]);const f=!a||R.length||n.s>.01;z&&f&&(X=requestAnimationFrame(oe))}const b=()=>{!X&&Y&&z&&(J=performance.now(),X=requestAnimationFrame(oe))};function ae(r,t,a){if(n.pt){const l=Math.max(4,a-n.pt)/1e3;n.mx+=((r-n.px)/l-n.mx)*.4,n.my+=((t-n.py)/l-n.my)*.4}n.px=r,n.py=t,n.pt=a,n.tx=r,n.ty=t,n.on=!0,b()}const ie=r=>{const t=u.getBoundingClientRect();return[r.clientX-t.left,r.clientY-t.top,r.clientX>=t.left&&r.clientX<=t.right&&r.clientY>=t.top&&r.clientY<=t.bottom]},ue=r=>{if(!c.interactive||r.pointerType==="touch")return;const[t,a,l]=ie(r);if(!l){n.on=!1,n.pt=0;return}ae(t,a,r.timeStamp)},le=r=>{if(!c.interactive||U.matches)return;const[t,a,l]=ie(r);l&&(R.push({x:t,y:a,age:0}),R.length>4&&R.shift(),b())},ce=()=>{n.on=!1,n.pt=0};addEventListener("pointermove",ue,{passive:!0}),addEventListener("pointerdown",le,{passive:!0}),document.documentElement.addEventListener("pointerleave",ce);const se=new ResizeObserver(()=>{te(),b()});se.observe(u);const fe=new IntersectionObserver(([r])=>{z=r.isIntersecting,z&&b()});fe.observe(u);const Z=()=>{d(),N=Math.max(2,N-N%30),b()},ve=new MutationObserver(Z);return ve.observe(u,{attributes:!0,attributeFilter:["data-theme","style","class"]}),_.addEventListener("change",Z),U.addEventListener("change",b),g.addEventListener("webglcontextlost",r=>{r.preventDefault(),Y=!1,u.setAttribute("data-plain","")}),te(),ne(),b(),{set(r){Object.assign(c,r),b()},point(r,t,a){if(r==null){n.on=!1,n.pt=0;return}ae(r,t,performance.now()),a&&(R.push({x:r,y:t,age:0}),R.length>4&&R.shift())},stop(){Y=!1,cancelAnimationFrame(X),se.disconnect(),fe.disconnect(),ve.disconnect(),removeEventListener("pointermove",ue),removeEventListener("pointerdown",le),document.documentElement.removeEventListener("pointerleave",ce),_.removeEventListener("change",Z),U.removeEventListener("change",b),g.remove()}}}export{de as DITHER_DEFAULTS,Le as ditherHero};
