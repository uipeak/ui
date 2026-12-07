const X={style:"mist",pattern:"pixels",cell:3,speed:1,density:1,fade:"centre",interactive:!0,reach:180},j={mist:0,ridge:1,tide:2,orbit:3},W={pixels:0,dots:1,lines:2},J={none:0,bottom:1,centre:2,center:2,top:3},K=`#version 300 es
in vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`,Q=`#version 300 es
precision highp float;
uniform vec2 uRes;        // canvas size, device px
uniform float uDpr;
uniform float uTime;
uniform int uStyle, uPattern, uFade;
uniform float uCell;      // dither cell, CSS px
uniform float uDensity;
uniform vec3 uInk;
uniform vec4 uPointer;    // x, y (device px, from the top-left), strength, radius
uniform vec2 uVel;        // pointer travel, px per second
uniform vec3 uRing[4];    // x, y, age (0 to 1, below 0 = none)
out vec4 o;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.1; a *= 0.5; }
  return v;
}
// The landscape the light falls on.
float height(vec2 p, float t){
  vec2 q = p + vec2(fbm(p * 0.9 + t * 0.07), fbm(p * 0.9 - t * 0.06 + 4.0)) * 0.9;
  return fbm(q * 1.5 + vec2(t * 0.05, -t * 0.03));
}
// How much ink at a point, 0 to 1.
float field(vec2 px){
  float t = uTime;
  vec2 p = (px - 0.5 * uRes) / uRes.y;                 // centred, same scale both ways
  // The pointer pushes the field aside and leaves a wake behind it.
  vec2 d = px - uPointer.xy;
  float near = exp(-dot(d, d) / (2.0 * uPointer.w * uPointer.w)) * uPointer.z;
  p -= (uVel / uRes.y) * 0.12 * near;
  p += normalize(d + 1e-4) * near * 0.035;
  float v;
  if (uStyle == 0) {                                    // mist: soft drifting cloud
    vec2 q = p * 1.5 + vec2(t * 0.045, 0.0);
    q += vec2(fbm(q + t * 0.06), fbm(q + 5.2 - t * 0.05)) * 1.1;
    v = smoothstep(0.3, 0.9, fbm(q));
  } else if (uStyle == 1) {                             // ridge: a relief lit from the top left
    float e = 0.012, h = height(p, t);
    vec2 g = vec2(height(p + vec2(e, 0.0), t) - h, height(p + vec2(0.0, e), t) - h) / e;
    vec3 n = normalize(vec3(-g * 0.34, 1.0));
    v = clamp(dot(n, normalize(vec3(-0.6, 0.65, 0.5))) * 1.05 - 0.12, 0.0, 1.0);
    v = v * v * 1.15;
  } else if (uStyle == 2) {                             // tide: long bands rolling through
    float w = fbm(p * 1.1 + vec2(0.0, t * 0.05)) * 1.6;
    float s = sin(p.y * 7.0 + p.x * 1.6 + w * 3.2 - t * 0.5) * 0.5 + 0.5;
    float s2 = sin(p.y * 3.1 - p.x * 2.2 + w * 2.0 + t * 0.32) * 0.5 + 0.5;
    v = smoothstep(0.1, 0.95, s * 0.62 + s2 * 0.38) * (0.55 + 0.45 * fbm(p * 2.0 - t * 0.04));
  } else {                                              // orbit: a glow with slow rings around it
    vec2 c = p - vec2(0.38 * uRes.x / uRes.y * 0.5, 0.1);
    float r = length(c) + (fbm(p * 2.2 + t * 0.05) - 0.5) * 0.22;
    float rings = sin(r * 16.0 - t * 0.6) * 0.5 + 0.5;
    v = exp(-r * 2.7) * 1.3 * (0.5 + 0.5 * rings) + 0.035 * rings;
  }
  // Rings from clicks travel outwards and fade.
  for (int i = 0; i < 4; i++) {
    float age = uRing[i].z;
    if (age < 0.0) continue;
    float away = length(px - uRing[i].xy) - age * uRes.y * 0.9;
    float wd = 18.0 * uDpr + age * 30.0 * uDpr;
    v += exp(-away * away / (wd * wd)) * pow(1.0 - age, 1.6) * 0.75;
  }
  v = v * 0.62 * uDensity + near * 0.3;                  // airy by default; the pointer adds its own light
  // Room for the words.
  vec2 uv = px / uRes;
  if (uFade == 1) v *= smoothstep(0.95, 0.2, uv.y);
  else if (uFade == 3) v *= smoothstep(0.05, 0.8, uv.y);
  else if (uFade == 2) { vec2 c2 = (uv - 0.5) * vec2(0.95, 1.3); float m = smoothstep(0.2, 0.74, length(c2)); v *= m * m; }
  return clamp(v, 0.0, 1.0);
}
float bayer2(vec2 a){ a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer8(vec2 a){ return bayer2(0.125 * a) * 0.015625 + bayer2(0.25 * a) * 0.0625 + bayer2(0.5 * a) * 0.25 + bayer2(a) ; }
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);     // from the top-left, device px
  float cell = max(1.0, floor(uCell * uDpr + 0.5));
  float a;
  if (uPattern == 0) {                                  // pixels: ordered dither, one square per cell
    vec2 id = floor(px / cell);
    float v = field((id + 0.5) * cell);
    a = step(fract(bayer8(id)) * 0.98 + 0.01, v);
  } else if (uPattern == 1) {                           // dots: a round dot per cell that grows with the light
    float c = cell * 2.0;
    vec2 id = floor(px / c), f = (px - (id + 0.5) * c) / c;
    float v = field((id + 0.5) * c);
    float rad = sqrt(v) * 0.62;
    a = smoothstep(rad + 0.9 / c, rad - 0.9 / c, length(f)) * smoothstep(0.0, 0.04, v);
  } else {                                              // lines: engraved rows that thicken with the light
    float c = cell * 2.0;
    float row = floor(px.y / c), fy = abs(px.y - (row + 0.5) * c) / c;
    float v = field(vec2(px.x, (row + 0.5) * c));
    float half_ = v * 0.5;
    a = smoothstep(half_ + 0.7 / c, half_ - 0.7 / c, fy) * smoothstep(0.0, 0.05, v);
  }
  o = vec4(uInk * a, a);
}`;function Z(r,Y={}){const l={...X,...Y},A=matchMedia("(prefers-reduced-motion: reduce)"),F=matchMedia("(prefers-color-scheme: dark)"),f=document.createElement("canvas");f.setAttribute("aria-hidden","true"),r.setAttribute("aria-hidden","true"),r.append(f);const o=f.getContext("webgl2",{premultipliedAlpha:!0,alpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"low-power"}),D=()=>{const t=r.dataset.theme;r.dataset.mode=t==="dark"||t==="auto"&&F.matches?"dark":t==="light"||t==="auto"?"light":"",r.dataset.mode||delete r.dataset.mode};if(D(),!o)return r.setAttribute("data-plain",""),{set(){},stop(){f.remove()}};const g=o.createProgram();for(const[t,a]of[[o.VERTEX_SHADER,K],[o.FRAGMENT_SHADER,Q]]){const n=o.createShader(t);if(o.shaderSource(n,a),o.compileShader(n),!o.getShaderParameter(n,o.COMPILE_STATUS))return console.warn("dither hero:",o.getShaderInfoLog(n)),r.setAttribute("data-plain",""),{set(){},stop(){f.remove()}};o.attachShader(g,n)}o.bindAttribLocation(g,0,"aPos"),o.linkProgram(g),o.useProgram(g);const s=Object.fromEntries(["uRes","uDpr","uTime","uStyle","uPattern","uFade","uCell","uDensity","uInk","uPointer","uVel","uRing"].map(t=>[t,o.getUniformLocation(g,t)]));o.bindBuffer(o.ARRAY_BUFFER,o.createBuffer()),o.bufferData(o.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),o.STATIC_DRAW),o.enableVertexAttribArray(0),o.vertexAttribPointer(0,2,o.FLOAT,!1,0,0),o.disable(o.BLEND);let i=1,y=0,x=0,b=0,P=0,k=Math.random()*40,E=!0,S=!0;const e={x:-9999,y:-9999,tx:-9999,ty:-9999,s:0,on:!1,vx:0,vy:0,px:0,py:0,pt:0},c=[];let m=[0,0,0],M=null,w=0;const R=document.createElement("canvas").getContext("2d",{willReadFrequently:!0});function C(){R.clearRect(0,0,1,1),R.fillStyle="#000",R.fillStyle=getComputedStyle(r).color,R.fillRect(0,0,1,1);const[t,a,n]=R.getImageData(0,0,1,1).data;M=[t/255,a/255,n/255],w||(m=M.slice())}function _(){const t=r.getBoundingClientRect();i=Math.min(2,devicePixelRatio||1),t.width*t.height*i*i>32e5&&(i=Math.max(1,Math.sqrt(32e5/(t.width*t.height)))),y=Math.max(1,Math.round(t.width*i)),x=Math.max(1,Math.round(t.height*i)),(f.width!==y||f.height!==x)&&(f.width=y,f.height=x)}function I(t){if(b=0,!S)return;const a=Math.min(.05,(t-P)/1e3||0);P=t;const n=A.matches;n||(k+=a*l.speed),++w%30===1&&C();for(let u=0;u<3;u++)m[u]+=(M[u]-m[u])*Math.min(1,a*8);const d=1-Math.exp(-a*9);e.on&&e.s<.02&&(e.x=e.tx,e.y=e.ty),e.x+=(e.tx-e.x)*d,e.y+=(e.ty-e.y)*d,e.s+=((e.on&&l.interactive&&!n?1:0)-e.s)*(1-Math.exp(-a*5));const v=Math.exp(-a/.18);e.vx*=v,e.vy*=v;for(const u of c)u.age+=a/1.6;for(;c.length&&c[0].age>=1;)c.shift();o.viewport(0,0,y,x),o.clearColor(0,0,0,0),o.clear(o.COLOR_BUFFER_BIT),o.uniform2f(s.uRes,y,x),o.uniform1f(s.uDpr,i),o.uniform1f(s.uTime,k),o.uniform1i(s.uStyle,j[l.style]??0),o.uniform1i(s.uPattern,W[l.pattern]??0),o.uniform1i(s.uFade,J[l.fade]??0),o.uniform1f(s.uCell,Math.max(1,l.cell)),o.uniform1f(s.uDensity,l.density),o.uniform3f(s.uInk,m[0],m[1],m[2]),o.uniform4f(s.uPointer,e.x*i,e.y*i,e.s,Math.max(20,l.reach)*i*.5),o.uniform2f(s.uVel,e.vx*i,e.vy*i);const h=new Float32Array(12).fill(-1);c.slice(-4).forEach((u,L)=>{h[L*3]=u.x*i,h[L*3+1]=u.y*i,h[L*3+2]=u.age}),o.uniform3fv(s.uRing,h),o.drawArrays(o.TRIANGLE_STRIP,0,4);const N=!n||c.length||e.s>.01;E&&N&&(b=requestAnimationFrame(I))}const p=()=>{!b&&S&&E&&(P=performance.now(),b=requestAnimationFrame(I))},q=t=>{const a=r.getBoundingClientRect();return[t.clientX-a.left,t.clientY-a.top,t.clientX>=a.left&&t.clientX<=a.right&&t.clientY>=a.top&&t.clientY<=a.bottom]},B=t=>{if(!l.interactive||t.pointerType==="touch")return;const[a,n,d]=q(t);if(e.on=d,!d)return;const v=t.timeStamp;if(e.pt){const h=Math.max(1,v-e.pt)/1e3;e.vx+=((a-e.px)/h-e.vx)*.3,e.vy+=((n-e.py)/h-e.vy)*.3}e.px=a,e.py=n,e.pt=v,e.tx=a,e.ty=n,p()},O=t=>{if(!l.interactive||A.matches)return;const[a,n,d]=q(t);d&&(c.push({x:a,y:n,age:0}),c.length>4&&c.shift(),p())},z=()=>{e.on=!1};addEventListener("pointermove",B,{passive:!0}),addEventListener("pointerdown",O,{passive:!0}),document.addEventListener("pointerleave",z);const U=new ResizeObserver(()=>{_(),p()});U.observe(r);const V=new IntersectionObserver(([t])=>{E=t.isIntersecting,E&&p()});V.observe(r);const T=()=>{D(),w=Math.max(1,w-w%30),p()},H=new MutationObserver(T);H.observe(r,{attributes:!0,attributeFilter:["data-theme","style","class"]}),F.addEventListener("change",T),A.addEventListener("change",p);const G=t=>{t.preventDefault(),S=!1,r.setAttribute("data-plain","")};return f.addEventListener("webglcontextlost",G),_(),C(),p(),{set(t){Object.assign(l,t),p()},point(t,a,n){if(t==null){e.on=!1;return}const d=performance.now();if(e.pt){const v=Math.max(1,d-e.pt)/1e3;e.vx+=((t-e.px)/v-e.vx)*.3,e.vy+=((a-e.py)/v-e.vy)*.3}e.px=t,e.py=a,e.pt=d,e.tx=t,e.ty=a,e.on=!0,n&&(c.push({x:t,y:a,age:0}),c.length>4&&c.shift()),p()},stop(){S=!1,cancelAnimationFrame(b),U.disconnect(),V.disconnect(),H.disconnect(),removeEventListener("pointermove",B),removeEventListener("pointerdown",O),document.removeEventListener("pointerleave",z),F.removeEventListener("change",T),A.removeEventListener("change",p),f.remove()}}}export{X as DITHER_DEFAULTS,Z as ditherHero};
