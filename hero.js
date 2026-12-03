// UI Peak hero: six working controls that float around the headline, each one changing the page,
// over one WebGL shader that bends around the cursor and around every control.
// The website loads this file and calls mount(heroElement, { theme, onTheme, go }).
const HTML = "<section class=\"uph-live\" aria-label=\"Live controls for this page\"><div class=\"body\" data-b=\"light\"><div class=\"grip\">Switch</div><div class=\"row\"><span data-h=\"l-light\">Light</span><button class=\"sw\" data-ctl role=\"switch\" aria-checked=\"false\" aria-label=\"Light mode\" data-c=\"light\"></button></div></div><div class=\"body\" data-b=\"pattern\"><div class=\"grip\">Segmented</div><div class=\"seg\" data-ctl role=\"radiogroup\" aria-label=\"Background pattern\" data-c=\"pattern\"><button role=\"radio\" aria-checked=\"true\">Dots</button><button role=\"radio\" aria-checked=\"false\" tabindex=\"-1\">Lines</button><button role=\"radio\" aria-checked=\"false\" tabindex=\"-1\">Mesh</button></div></div><div class=\"body\" data-b=\"pull\"><div class=\"grip\">Range <span data-h=\"v-pull\" style=\"margin-left:auto;margin-right:8px\">60</span></div><input class=\"rng\" data-ctl type=\"range\" min=\"0\" max=\"100\" value=\"60\" aria-label=\"Pull strength\" data-c=\"pull\"></div><div class=\"body\" data-b=\"pulse\"><div class=\"grip\">Hold to confirm</div><button class=\"hold\" data-ctl data-c=\"pulse\"><b>Hold to pulse</b><b aria-hidden=\"true\">Hold to pulse</b></button></div><div class=\"body\" data-b=\"density\"><div class=\"grip\">Stepper</div><div class=\"step\" data-ctl role=\"group\" aria-label=\"Density\"><button aria-label=\"Less dense\" data-c=\"less\">&minus;</button><output data-c=\"dens\" aria-live=\"polite\"><span>1<br>2<br>3<br>4<br>5</span></output><button aria-label=\"More dense\" data-c=\"more\">+</button></div></div><div class=\"body\" data-b=\"gravity\"><div class=\"grip\">Switch</div><div class=\"row\"><span data-h=\"l-grav\">Gravity</span><button class=\"sw\" data-ctl role=\"switch\" aria-checked=\"false\" aria-label=\"Gravity\" data-c=\"grav\"></button></div></div></section>"

export function mount(hero, opts) {
    if (!hero.querySelector(".body")) hero.insertAdjacentHTML("beforeend", HTML)
    const $ = (s) => hero.querySelector(s)
    const copy = $("[data-h=copy]"), wrap = hero.parentElement
    // The "19 components" line is gone: the waitlist line under the buttons does that job now.
    hero.querySelectorAll(".copy > .eyebrow").forEach((el) => el.remove())
    const old = $(".uph-field"); if (old) old.remove()
    const canvas = document.createElement("canvas"); canvas.className = "upf uph-live"; canvas.setAttribute("aria-hidden", "true"); wrap.prepend(canvas)
    // The navigation belongs to the whole page, so it leaves the hero and stays on screen.
    const head = $(".top")
    if (head) {
        head.classList.add("upn"); document.body.append(head)
        const link = head.querySelector(".link"), logo = head.querySelector(".logo"), pill = head.querySelector(".pill")
        const side = document.createElement("div"); side.className = "upn-side"; if (link) side.append(link); head.prepend(side)
        if (pill) pill.innerHTML = "<span class=\"lg\">Get early access</span><span class=\"sm\">Early access</span>"
        // The logo is drawn in three parts so it can move on hover: the wave, its dot, and the written word.
        fetch(new URL("brand/logo.svg", import.meta.url)).then((r) => (r.ok ? r.text() : Promise.reject())).then((txt) => {
            const svg = new DOMParser().parseFromString(txt, "image/svg+xml").documentElement
            const parts = [...svg.children].filter((n) => /^(path|circle)$/.test(n.tagName))
            if (dead || parts.length !== 3 || !svg.getAttribute("viewBox")) return
            const make = (cls, nodes) => { const sp = document.createElement("span"); sp.className = cls; const c = svg.cloneNode(false); c.removeAttribute("width"); c.removeAttribute("height"); c.setAttribute("aria-hidden", "true"); nodes.forEach((n) => { const k = n.cloneNode(true); k.setAttribute("fill", "currentColor"); c.append(k) }); sp.append(c); return sp }
            const mark = make("lm", [parts[0], parts[1]]), word = make("lp", [parts[2]])
            mark.querySelector("path").classList.add("lw"); mark.querySelector("circle").classList.add("ld")
            logo.append(mark, word); logo.classList.add("live")
            const play = () => { if (calm.matches || logo.classList.contains("play")) return; logo.classList.add("play") }
            on(logo, "pointerenter", play); on(logo, "focus", play); on(logo, "pointerdown", play)
            on(word, "animationend", () => logo.classList.remove("play"))
        }).catch(() => {})
    }
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)")
    const state = { theme: opts.theme === "light" ? 1 : 0, mode: 0, pull: 0.6, density: 3, gravity: false }
    const CELLS = [28, 22, 17, 13, 10]
    const off = []
    const on = (el, ev, fn, o) => { el.addEventListener(ev, fn, o); off.push(() => el.removeEventListener(ev, fn, o)) }

    // A damped spring, stepped in small slices so every screen rate looks the same.
    function spring(s, target, response, ratio, dt) {
        const w = 6.283185 / response, n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n
        for (let i = 0; i < n; i++) { s.v += (w * w * (target - s.x) - 2 * ratio * w * s.v) * h; s.x += s.v * h }
    }
    const sTheme = { x: state.theme, v: 0 }, sCell = { x: CELLS[2], v: 0 }, sPull = { x: 0, v: 0 }
    const sMode = [{ x: 1, v: 0 }, { x: 0, v: 0 }, { x: 0, v: 0 }]
    const pulse = { x: 0, y: 0, t: -1e7 }
    const cursor = { x: -999, y: -999, k: { x: 0, v: 0 }, on: false }

    const FS = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uTime, uDpr, uPull, uCell, uTheme, uCalm;
uniform vec3 uMode, uCursor, uPulse; uniform vec4 uBody[6], uCopy; uniform vec2 uHalf[6];
out vec4 o;
void well(vec2 p, vec2 c, float r, float k, inout vec2 q, inout float lift) {
  vec2 d = p - c; float f = exp(-dot(d, d) / (r * r));
  q += d * f * k; lift += f * min(1.0, abs(k) * 4.0 + 0.25);
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y), q = p; float lift = 0.0;
  float cover = 0.0, rad = 20.0 * uDpr;
  for (int i = 0; i < 6; i++) {
    well(p, uBody[i].xy, uBody[i].z, 0.55 * uPull, q, lift);
    vec2 dq = abs(p - uBody[i].xy) - uHalf[i] + rad;                       // each panel is a rounded box: keep the pattern out of it
    float sd = length(max(dq, 0.0)) + min(max(dq.x, dq.y), 0.0) - rad;
    cover = max(cover, 1.0 - smoothstep(-1.0 * uDpr, 5.0 * uDpr, sd));
  }
  well(p, uCursor.xy, 150.0 * uDpr, 0.9 * uPull * uCursor.z, q, lift);
  vec2 pd = p - uPulse.xy; float pr = length(pd), front = pr - uPulse.z * 900.0 * uDpr, sg = 70.0 * uDpr;
  float ring = exp(-front * front / (sg * sg)) * exp(-uPulse.z * 1.6) * step(0.0, uPulse.z);
  q += pd / max(pr, 1.0) * ring * 46.0 * uDpr; lift += ring * 1.4;
  vec2 cd = (p - uCopy.xy) / uCopy.zw; float quiet = smoothstep(0.55, 1.25, length(cd));
  quiet = mix(quiet, 1.0, uCalm);
  lift *= mix(0.3, 1.0, quiet) * (1.0 - uCalm);
  float cell = uCell * uDpr, aa = 0.9 / cell;
  q.y += sin(q.x / cell * 0.21 + uTime * 0.5) * cell * 0.5 * (uMode.y + 0.25 * uMode.z);
  vec2 g = fract(q / cell) - 0.5; float l = min(lift, 1.6);
  float breathe = 0.5 + 0.5 * sin(uTime * 0.7 + (q.x + q.y) / cell * 0.16);
  float px = uDpr / cell;                                              // one screen pixel, in cells
  float rd = max(0.85 * px, 0.058 + 0.012 * breathe + 0.035 * l);       // micro dots: they brighten near a panel more than they grow
  float dots = smoothstep(rd + aa, rd - aa, length(g));
  float lw = (0.38 + 0.22 * l) * px;                                    // hairlines, a touch heavier near a panel
  float lines = smoothstep(lw + aa, lw - aa, abs(g.y));
  float mesh = max(lines, smoothstep(lw + aa, lw - aa, abs(g.x)));
  float a = dots * uMode.x + lines * uMode.y + mesh * uMode.z;
  float strength = (0.15 + 0.04 * breathe + 0.3 * min(l, 1.0)) * mix(1.0, 0.8, uTheme) * mix(0.42, 1.0, quiet) * mix(1.0, 0.5, uCalm);
  vec3 bg = mix(vec3(0.039, 0.039, 0.043), vec3(0.961, 0.961, 0.969), uTheme);
  vec3 fg = mix(vec3(0.961, 0.961, 0.969), vec3(0.114, 0.114, 0.122), uTheme);
  a *= 1.0 - 0.35 * cover * (1.0 - uCalm);                             // a softer field behind each glass panel, still there to blur
  o = vec4(mix(bg, fg, clamp(a * strength, 0.0, 1.0)), 1.0);
}`
    const VS = `#version 300 es
in vec2 aPos; void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`
    let gl = null, dpr = 1, W = 0, H = 0, VW = 0, VH = 0, heroTop = 0
    const U = {}
    const noGL = () => { gl = null; hero.classList.add("nogl"); canvas.style.display = "none" }
    try {
        gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" })
        if (!gl) throw 0
        const prog = gl.createProgram()
        for (const [t, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
            const sh = gl.createShader(t); gl.shaderSource(sh, src); gl.compileShader(sh)
            if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh))
            gl.attachShader(prog, sh)
        }
        gl.bindAttribLocation(prog, 0, "aPos"); gl.linkProgram(prog)
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog))
        gl.useProgram(prog)
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
        for (const n of ["uRes", "uTime", "uDpr", "uPull", "uCell", "uTheme", "uMode", "uCursor", "uPulse", "uBody", "uCopy", "uCalm", "uHalf"]) U[n] = gl.getUniformLocation(prog, n)
        on(canvas, "webglcontextlost", (e) => { e.preventDefault(); noGL() })
    } catch (e) { if (e) console.warn(e); noGL() }

    // The panels: each is a body with a home, a spring and some weight.
    const bodies = [...hero.querySelectorAll(".body")].map((el, i) => ({ el, i, x: 0, y: 0, vx: 0, vy: 0, hx: 0, hy: 0, w: 0, h: 0, rot: 0, drag: null, seed: i * 1.7 + 0.4, born: 0, hover: false, ease: 1 }))
    const HOMES = [[0.15, 0.3], [0.85, 0.27], [0.105, 0.62], [0.895, 0.6], [0.3, 0.86], [0.7, 0.86]]
    let wide = true, started = false, copyBox = [0, 0, 1, 1]
    function layout() {
        hero.style.minHeight = ""
        VW = window.innerWidth; VH = window.innerHeight
        const r = hero.getBoundingClientRect(); W = r.width; wide = W >= 1024
        if (W < 1) return
        for (const b of bodies) { b.w = b.el.offsetWidth; b.h = b.el.offsetHeight }
        if (wide) {
            // On large and ultra-wide screens the composition keeps its proportions and stays centred.
            H = r.height
            const SW = Math.min(W, 1480), SH = Math.min(H, 940), T = (H - SH) / 2
            copy.style.paddingTop = Math.round(T + Math.min(220, Math.max(120, SH * 0.22))) + "px"
            bodies.forEach((b, i) => { b.hx = b.fx != null ? b.fx * W : W / 2 + (HOMES[i][0] - 0.5) * SW; b.hy = b.fy != null ? b.fy * H : T + HOMES[i][1] * SH })
        }
        else {
            copy.style.paddingTop = ""
            const cols = W < 560 ? 2 : 3, rows = Math.ceil(bodies.length / cols), rowH = 122
            const top = copy.offsetTop + copy.offsetHeight + 36, colW = Math.min(W / cols, 200), left = (W - colW * cols) / 2
            H = top + rows * rowH + 56; hero.style.minHeight = H + "px"
            bodies.forEach((b, i) => { b.hx = b.fx != null ? b.fx * W : left + colW * ((i % cols) + 0.5); b.hy = b.fy != null ? b.fy * H : top + rowH * (Math.floor(i / cols) + 0.5) })
        }
        const a = copy.firstElementChild, z = copy.lastElementChild, t = copy.offsetTop + a.offsetTop, bt = copy.offsetTop + z.offsetTop + z.offsetHeight, cw = Math.min(W - 24, 700)
        copyBox = [W / 2, (t + bt) / 2, cw / 2 + 40, (bt - t) / 2 + 40]
        dpr = Math.min(1.5, window.devicePixelRatio || 1)
        const fw = canvas.clientWidth || VW, fh = canvas.clientHeight || VH
        canvas.width = Math.round(fw * dpr); canvas.height = Math.round(fh * dpr)
        if (gl) gl.viewport(0, 0, canvas.width, canvas.height)
        // The hero stays pinned for a stretch of scrolling (dist) while it fades and the library rises over it.
        dist = Math.round(VH * 0.7)
        wrap.style.height = H + dist + "px"
        hero.style.top = Math.min(0, VH - H) + "px"
        below.length = 0; { let n = (wrap.closest("[data-framer-name='Hero & search']") || wrap).nextElementSibling; while (n) { below.push(n); n = n.nextElementSibling } }
        below.forEach((el, i) => { el.style.position = "relative"; el.style.zIndex = "2"; if (i === 0) el.style.marginTop = -dist + "px" })
        onScroll()
        if (!started) for (const b of bodies) { b.x = b.hx; b.y = b.hy + (calm.matches ? 0 : 70) }
    }

    // Scroll hand-over: the hero fades in place, the library comes into focus over the same field.
    const below = []
    let dist = 1, prog = 0, calmAt = 0
    const live = hero.querySelector("section.uph-live")
    const sCalm = { x: 0, v: 0 }
    function onScroll() {
        const wr = wrap.getBoundingClientRect(), hr = hero.getBoundingClientRect()
        heroTop = hr.top
        const pinned = -wr.top - Math.max(0, H - VH)
        const p = Math.min(1, Math.max(0, pinned / (dist * 0.75))), ph = Math.min(1, p / 0.8), e = ph * ph * (3 - 2 * ph)
        if (p === prog && started) return
        prog = p; calmAt = performance.now()
        if (p > 0.05) for (const b of bodies) if (b.drag) { b.drag = null; b.el.classList.remove("drag"); settle(b) }   // scrolling away lets go of a held panel
        const move = !calm.matches
        hero.style.opacity = p > 0 ? String(1 - e) : ""
        const pb = Math.min(1, p * 1.7), eb = pb * pb * (3 - 2 * pb)
        if (live) live.style.opacity = p > 0 ? String(1 - eb) : ""
        hero.style.transform = move && p > 0 ? "translate3d(0," + (-28 * e).toFixed(1) + "px,0) scale(" + (1 - 0.04 * e).toFixed(4) + ")" : ""
        hero.style.pointerEvents = p > 0.5 ? "none" : ""
        hero.inert = p >= 1
        const q = Math.min(1, Math.max(0, (p - 0.22) / 0.68)), f = q * q * (3 - 2 * q)
        for (const el of below) {
            el.style.opacity = f >= 1 ? "" : String(f)
            el.style.transform = move && f < 1 ? "translate3d(0," + (56 * (1 - f)).toFixed(1) + "px,0)" : ""
            el.style.pointerEvents = f < 0.4 ? "none" : ""
        }
        if (head) head.classList.toggle("upn--solid", H > VH + 4 ? window.scrollY > 24 : p > 0.5)
        run()
    }
    on(window, "scroll", onScroll, { passive: true })

    const TOP = 84   // panels stay below the navigation
    function settle(b) {
        const x0 = b.w / 2 + 8, x1 = W - b.w / 2 - 8, y0 = b.h / 2 + TOP, y1 = H - b.h / 2 - 14
        let x = Math.min(x1, Math.max(x0, b.x)), y = Math.min(y1, Math.max(y0, b.y))
        for (let n = 0; n < 5; n++) for (const o of bodies) {            // if it was dropped on another panel, slide it to the nearest clear spot
            if (o === b) continue
            const gx = (b.w + o.w) / 2 + 10, gy = (b.h + o.h) / 2 + 10
            if (Math.abs(x - o.hx) >= gx || Math.abs(y - o.hy) >= gy) continue
            const spots = [[o.hx - gx, y], [o.hx + gx, y], [x, o.hy - gy], [x, o.hy + gy]].filter((c) => c[0] >= x0 && c[0] <= x1 && c[1] >= y0 && c[1] <= y1)
            if (!spots.length) continue
            spots.sort((p, q) => Math.hypot(p[0] - x, p[1] - y) - Math.hypot(q[0] - x, q[1] - y)); x = spots[0][0]; y = spots[0][1]
        }
        b.hx = Math.min(W - b.w / 2 - 8, Math.max(b.w / 2 + 8, x)); b.hy = Math.min(H - b.h / 2 - 14, Math.max(b.h / 2 + TOP, y))
        b.fx = b.hx / W; b.fy = b.hy / H; b.vx = b.vy = 0
    }
    function physics(dt, now) {
        const still = calm.matches
        for (const b of bodies) {
            if (now < b.born) continue
            if (b.drag) {
                // A dragged panel follows the pointer, but never past the hero's edges or under the navigation.
                const tx = Math.min(W - b.w / 2 - 8, Math.max(b.w / 2 + 8, b.drag.px - b.drag.ox)), ty = Math.min(H - b.h / 2 - 14, Math.max(b.h / 2 + TOP, b.drag.py - b.drag.oy))
                b.vx += ((tx - b.x) * 900 - b.vx * 46) * dt; b.vy += ((ty - b.y) * 900 - b.vy * 46) * dt
            } else if (state.gravity) {
                b.vy += 2600 * dt; b.vx -= b.vx * 1.4 * dt
            } else {
                b.ease += ((b.hover ? 0 : 1) - b.ease) * Math.min(1, dt * 5)
                const t = now / 1000, dx = still ? 0 : Math.sin(t * 0.5 + b.seed) * 7 * b.ease, dy = still ? 0 : Math.cos(t * 0.37 + b.seed * 2.1) * 9 * b.ease
                const k = still ? 400 : 62, c = still ? 40 : 7.4, lift = b.hover || b.demo ? 5 : 0
                b.vx += ((b.hx + dx - b.x) * k - b.vx * c) * dt; b.vy += ((b.hy + dy - lift - b.y) * k - b.vy * c) * dt
            }
            b.x += b.vx * dt; b.y += b.vy * dt
            const minX = b.w / 2 + 8, maxX = W - b.w / 2 - 8, maxY = H - b.h / 2 - 14, minY = b.h / 2 + TOP
            if (b.x < minX) { b.x = minX; b.vx = Math.abs(b.vx) * 0.4 } else if (b.x > maxX) { b.x = maxX; b.vx = -Math.abs(b.vx) * 0.4 }
            if (b.y > maxY) { b.y = maxY; b.vy = -Math.abs(b.vy) * 0.28; if (Math.abs(b.vy) < 40) b.vy = 0 }
            else if (b.y < minY && b.vy < 0) { b.y = minY; b.vy = Math.abs(b.vy) * 0.3 }
        }
        for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
            const a = bodies[i], b = bodies[j]; if (now < a.born || now < b.born) continue
            const dx = b.x - a.x, dy = b.y - a.y, ox = (a.w + b.w) / 2 + 6 - Math.abs(dx), oy = (a.h + b.h) / 2 + 6 - Math.abs(dy)
            if (ox <= 0 || oy <= 0) continue
            const horiz = ox < oy, s = (horiz ? dx : dy) < 0 ? -1 : 1, o = horiz ? ox : oy
            const ma = a.drag ? 0 : 1, mb = b.drag ? 0 : 1, m = ma + mb || 1, ax = horiz ? "x" : "y", av = horiz ? "vx" : "vy"
            a[ax] -= s * o * ma / m; b[ax] += s * o * mb / m
            const rel = (b[av] - a[av]) * s
            if (rel < 0) { const jn = -1.3 * rel / m; a[av] -= s * jn * ma; b[av] += s * jn * mb }
        }
        for (const b of bodies) {
            const aim = Math.max(-9, Math.min(9, b.vx * 0.012)); b.rot += (aim - b.rot) * Math.min(1, dt * 9)
            b.el.style.transform = "translate3d(" + (b.x - b.w / 2).toFixed(2) + "px," + (b.y - b.h / 2).toFixed(2) + "px,0) rotate(" + b.rot.toFixed(2) + "deg)"
        }
    }

    // Frame loop: runs only while the hero is on screen and the tab is visible.
    let raf = 0, last = 0, dead = false
    const t0 = performance.now(), bodyData = new Float32Array(24), halfData = new Float32Array(12)
    function frame(now) {
        raf = requestAnimationFrame(frame)
        const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000)); last = now
        const still = calm.matches, snap = still ? 0.02 : 1
        physics(dt, now)
        spring(sTheme, state.theme, 0.5 * snap, 1, dt); spring(sCell, CELLS[state.density - 1], 0.7 * snap, 0.62, dt); spring(sPull, state.pull, 0.5 * snap, 0.7, dt)
        sMode.forEach((s, i) => spring(s, state.mode === i ? 1 : 0, 0.55 * snap, 1, dt))
        spring(cursor.k, cursor.on ? 1 : 0, 0.45, 1, dt)
        spring(sCalm, prog, 0.35 * snap, 1, dt)
        if (prog >= 1 && now - calmAt > 1200) { cancelAnimationFrame(raf); raf = 0 }   // the hero is gone: leave the field still
        if (!gl) return
        const calmNow = Math.min(1, Math.max(0, sCalm.x)), oy = heroTop
        bodies.forEach((b, i) => { bodyData[i * 4] = b.x * dpr; bodyData[i * 4 + 1] = (b.y + oy) * dpr; bodyData[i * 4 + 2] = b.w * (wide ? 0.62 : 0.5) * dpr; halfData[i * 2] = b.w / 2 * dpr; halfData[i * 2 + 1] = b.h / 2 * dpr })
        gl.uniform2f(U.uRes, canvas.width, canvas.height); gl.uniform1f(U.uDpr, dpr)
        gl.uniform1f(U.uTime, still ? 0 : (now - t0) / 1000)
        gl.uniform1f(U.uCalm, calmNow)
        gl.uniform1f(U.uPull, sPull.x * (1 - calmNow)); gl.uniform1f(U.uCell, Math.max(8, sCell.x)); gl.uniform1f(U.uTheme, Math.min(1, Math.max(0, sTheme.x)))
        gl.uniform3f(U.uMode, sMode[0].x, sMode[1].x, sMode[2].x)
        gl.uniform3f(U.uCursor, cursor.x * dpr, cursor.y * dpr, cursor.k.x)
        gl.uniform3f(U.uPulse, pulse.x * dpr, (pulse.y + oy) * dpr, still ? -1 : (now - pulse.t) / 1000)
        gl.uniform4fv(U.uBody, bodyData); gl.uniform2fv(U.uHalf, halfData); gl.uniform4f(U.uCopy, copyBox[0] * dpr, (copyBox[1] + oy) * dpr, copyBox[2] * dpr, copyBox[3] * dpr)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    function run() { const go = !document.hidden && !dead && (prog < 1 || performance.now() - calmAt < 1200); if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(frame) } else if (!go && raf) { cancelAnimationFrame(raf); raf = 0 } }
    on(document, "visibilitychange", run)

    // Pointer: the cursor bends the field; panels can be dragged and thrown.
    const local = (e) => { const r = hero.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
    on(window, "pointermove", (e) => { if (e.pointerType === "mouse") { cursor.x = e.clientX; cursor.y = e.clientY; cursor.on = true } }, { passive: true })
    on(document.documentElement, "pointerleave", () => { cursor.on = false })
    for (const b of bodies) {
        on(b.el, "pointerenter", () => { b.hover = true }); on(b.el, "pointerleave", () => { b.hover = false })
        on(b.el, "focusin", () => { b.hover = true }); on(b.el, "focusout", () => { b.hover = false })
        on(b.el, "pointerdown", (e) => {
            if (e.button || e.target.closest("[data-ctl]")) return
            if (e.pointerType !== "mouse" && !e.target.closest(".grip")) return
            const p = local(e); b.drag = { px: p[0], py: p[1], ox: p[0] - b.x, oy: p[1] - b.y }
            b.el.setPointerCapture(e.pointerId); b.el.classList.add("drag"); e.preventDefault()
        })
        on(b.el, "pointermove", (e) => { if (b.drag) { const p = local(e); b.drag.px = p[0]; b.drag.py = p[1] } })
        // Dropped panels stay where they are put: the drop point becomes the panel's new home, with no leftover motion.
        const drop = () => { if (!b.drag) return; b.drag = null; b.el.classList.remove("drag"); settle(b) }
        on(b.el, "pointerup", drop); on(b.el, "pointercancel", drop)
    }

    // The controls. Each one changes the page you are looking at.
    const light = $("[data-c=light]"), grav = $("[data-c=grav]")
    light.setAttribute("aria-checked", String(state.theme === 1))
    on(light, "click", () => { const v = light.getAttribute("aria-checked") !== "true"; light.setAttribute("aria-checked", String(v)); state.theme = v ? 1 : 0; opts.onTheme(v ? "light" : "dark") })
    on(grav, "click", () => { const v = grav.getAttribute("aria-checked") !== "true"; grav.setAttribute("aria-checked", String(v)); state.gravity = v; if (!v) for (const b of bodies) b.vy -= 300 })

    const seg = $("[data-c=pattern]"), segOpts = [...seg.children]
    function pick(i, focus) { state.mode = i; seg.style.setProperty("--i", i); segOpts.forEach((o, n) => { o.setAttribute("aria-checked", String(n === i)); o.tabIndex = n === i ? 0 : -1 }); if (focus) segOpts[i].focus() }
    segOpts.forEach((o, i) => on(o, "click", () => pick(i)))
    on(seg, "keydown", (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); pick((state.mode + d + 3) % 3, true) } })

    const rng = $("[data-c=pull]"), rngOut = $("[data-h=v-pull]")
    const setPull = () => { state.pull = rng.value / 100; rng.style.setProperty("--v", rng.value + "%"); rngOut.textContent = rng.value }
    on(rng, "input", setPull); setPull()

    const densOut = $("[data-c=dens]"), densRoll = densOut.querySelector("span"), less = $("[data-c=less]"), more = $("[data-c=more]")
    function dens(d) { state.density = Math.max(1, Math.min(5, state.density + d)); densRoll.style.setProperty("--n", state.density - 1); less.disabled = state.density === 1; more.disabled = state.density === 5; densOut.setAttribute("aria-label", "Density " + state.density) }
    on(less, "click", () => dens(-1)); on(more, "click", () => dens(1)); dens(0)

    const hold = $("[data-c=pulse]"); let holdRaf = 0, holdAt = 0
    function fire() {
        const b = bodies[3]; pulse.x = b.x; pulse.y = b.y; pulse.t = performance.now()
        hold.classList.remove("done"); void hold.offsetWidth; hold.classList.add("done")
        for (const o of bodies) { if (o === b) continue; const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy) || 1, k = calm.matches ? 0 : 900 * Math.exp(-d / 900); o.vx += dx / d * k; o.vy += dy / d * k }
    }
    function holdStep(now) { const p = Math.min(1, (now - holdAt) / 650); hold.style.setProperty("--p", p); if (p < 1) holdRaf = requestAnimationFrame(holdStep); else { holdRaf = 0; fire(); setTimeout(() => { if (!holdRaf) hold.style.setProperty("--p", 0) }, 260) } }
    const holdStart = () => { if (holdRaf) return; holdAt = performance.now(); holdRaf = requestAnimationFrame(holdStep) }
    const holdEnd = () => { if (holdRaf) { cancelAnimationFrame(holdRaf); holdRaf = 0; hold.style.setProperty("--p", 0) } }
    on(hold, "pointerdown", holdStart); on(hold, "pointerup", holdEnd); on(hold, "pointerleave", holdEnd); on(hold, "pointercancel", holdEnd)
    on(hold, "keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); holdStart() } })
    on(hold, "keyup", holdEnd); on(hold, "blur", holdEnd); on(hold, "contextmenu", (e) => e.preventDefault())

    const hint = $("[data-h=hint]"); if (hint) { hint.textContent = "Everything here is live. Try it."; hint.classList.add("fresh") }

    // The first time someone uses the hero, the hint steps back to its quiet style.
    let used = false
    const touched = () => { if (used) return; used = true; if (hint) hint.classList.remove("fresh") }
    for (const b of bodies) { on(b.el, "pointerdown", touched); on(b.el, "keydown", touched) }
    on(rng, "input", touched)

    // A short self-demo, once per visit: each control shows what it does to the page, then hands over.
    // It stops at once if the visitor clicks, taps, scrolls, types or points at a widget.
    let demoOn = false
    const demoTimers = [], demoRafs = []
    const later = (ms, fn) => demoTimers.push(setTimeout(fn, ms))
    const focusOn = (b) => { bodies.forEach((o) => { o.demo = o === b; o.el.classList.toggle("demo", o === b) }) }
    function slide(from, to, ms, done) {
        const t0 = performance.now()
        const step = (now) => {
            const t = Math.min(1, (now - t0) / ms), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
            rng.value = String(Math.round(from + (to - from) * e)); setPull()
            if (t < 1) demoRafs.push(requestAnimationFrame(step)); else if (done) done()
        }
        demoRafs.push(requestAnimationFrame(step))
    }
    function stopDemo() {
        if (!demoOn) return
        demoOn = false
        demoTimers.forEach(clearTimeout); demoRafs.forEach(cancelAnimationFrame)
        focusOn(null); light.classList.remove("peek")
        if (state.mode !== base.mode) pick(base.mode)
        if (rng.value !== base.pull) { rng.value = base.pull; setPull() }
        if (state.density !== base.density) dens(base.density - state.density)
        holdEnd()
        offDemo.forEach((f) => f())
    }
    let base = null, offDemo = []
    function startDemo() {
        if (demoOn || used || dead || calm.matches || prog > 0 || document.hidden) return
        try { if (sessionStorage.getItem("uipeak-hero-demo")) return; sessionStorage.setItem("uipeak-hero-demo", "1") } catch (e) {}
        demoOn = true
        base = { mode: state.mode, pull: rng.value, density: state.density }
        const quit = () => stopDemo()
        for (const ev of ["pointerdown", "wheel", "keydown", "touchstart"]) { window.addEventListener(ev, quit, { capture: true, passive: true }); offDemo.push(() => window.removeEventListener(ev, quit, { capture: true })) }
        window.addEventListener("scroll", quit, { passive: true }); offDemo.push(() => window.removeEventListener("scroll", quit))
        for (const b of bodies) { b.el.addEventListener("pointerenter", quit); offDemo.push(() => b.el.removeEventListener("pointerenter", quit)) }
        const [bLight, bSeg, bRange, bHold, bStep] = bodies
        focusOn(bLight); light.classList.add("peek")
        later(380, () => light.classList.remove("peek"))
        later(620, () => { focusOn(bSeg); pick((base.mode + 1) % 3) })
        later(1020, () => pick((base.mode + 2) % 3))
        later(1420, () => pick(base.mode))
        later(1850, () => { focusOn(bRange); const from = +base.pull, to = from > 70 ? from - 35 : from + 30; slide(from, to, 450, () => later(120, () => slide(to, from, 450))) })
        later(3000, () => { focusOn(bStep); dens(state.density < 5 ? 1 : -1) })
        later(3450, () => dens(base.density - state.density))
        later(3850, () => { focusOn(bHold); holdStart() })
        later(4900, () => { focusOn(null); demoOn = false; offDemo.forEach((f) => f()) })
    }
    hero.querySelectorAll("[data-go]").forEach((el) => on(el, "click", () => opts.go(el.dataset.go)))
    if (head) head.querySelectorAll("[data-go]").forEach((el) => on(el, "click", () => { const twin = hero.querySelector(".cta [data-go='" + el.dataset.go + "']"); if (twin) twin.click() }))
    if (head) on(head.querySelector(".logo"), "click", (e) => { if (location.pathname === "/") { e.preventDefault(); window.scrollTo({ top: 0, behavior: calm.matches ? "auto" : "smooth" }) } })

    layout()
    const begin = performance.now() + 250, timers = []
    // Social proof under the buttons: how many people have joined the waitlist (with a small stack of faces,
    // for now stock portraits from Unsplash, not the people who joined)
    // and how many are on the site right now. Both numbers come from the counter in waitlist.json, so they are
    // always real. Each visitor sends a random id, nothing personal, every 25 seconds while the tab is open;
    // someone counts as "here" until they have been silent for a minute. A number below its minimum is not shown.
    const PROOF_KEY = "uipeak-waitlist"
    let proofEl = null, proofCfg = null, proofAt = 0, proofRaf = 0, pollT = 0
    const nums = { count: 0, live: 0 }
    const fmt = (n) => Math.round(n).toLocaleString("en-US")
    let vid = ""; try { vid = sessionStorage.getItem("uipeak-vid") || "" } catch (e) {}
    if (!/^[a-z0-9]{12}$/.test(vid)) { vid = Array.from(crypto.getRandomValues(new Uint8Array(12)), (x) => "abcdefghijklmnopqrstuvwxyz0123456789"[x % 36]).join(""); try { sessionStorage.setItem("uipeak-vid", vid) } catch (e) {} }
    function roll(el, from, to, dur) {
        if (calm.matches || from === to) { el.textContent = fmt(to); return }
        const t0 = performance.now()
        const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(from + (to - from) * e); if (k < 1) proofRaf = requestAnimationFrame(step) }
        proofRaf = requestAnimationFrame(step)
    }
    function showProof(count, live) {
        if (dead || !proofCfg) return
        const okCount = count >= (proofCfg.minimum || 1), okLive = live >= (proofCfg.liveMinimum || 2)
        if (!okCount && !okLive && !proofEl) return
        const cta = $(".cta"); if (!cta) return
        const first = !proofEl
        if (first) {
            proofEl = document.createElement("p"); proofEl.className = "proof uph-live"
            proofEl.innerHTML = '<span class="proof-list"><span class="proof-faces" aria-hidden="true"><i><img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=96&h=96&fit=crop&crop=faces&facepad=2&fm=jpg&q=70" alt="" loading="lazy" decoding="async"></i><i><img src="https://images.unsplash.com/photo-1770908714581-be644af7044f?w=96&h=96&fit=crop&crop=faces&facepad=2&fm=jpg&q=70" alt="" loading="lazy" decoding="async"></i><i><img src="https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?w=96&h=96&fit=crop&crop=faces&facepad=2&fm=jpg&q=70" alt="" loading="lazy" decoding="async"></i><i><img src="https://images.unsplash.com/photo-1654765437547-6b572f52ee1a?w=96&h=96&fit=crop&crop=faces&facepad=2&fm=jpg&q=70" alt="" loading="lazy" decoding="async"></i><i><img src="https://images.unsplash.com/photo-1768247695735-e10baa73e917?w=96&h=96&fit=crop&crop=faces&facepad=2&fm=jpg&q=70" alt="" loading="lazy" decoding="async"></i></span><span class="proof-text"><b>0</b> <span data-p>people</span> on the waitlist</span></span><span class="proof-live"><i aria-hidden="true"></i><span><b>0</b> here now</span></span>'
            cta.after(proofEl)
            proofEl.querySelectorAll(".proof-faces img").forEach((img) => img.addEventListener("error", () => img.remove(), { once: true }))
        }
        const list = proofEl.querySelector(".proof-list"), now = proofEl.querySelector(".proof-live")
        const wasList = !list.hidden && !first, wasLive = !now.hidden && !first
        list.hidden = !okCount; now.hidden = !okLive; proofEl.classList.toggle("both", okCount && okLive)
        proofEl.hidden = !okCount && !okLive
        cancelAnimationFrame(proofRaf)
        if (okCount) {
            proofEl.querySelector("[data-p]").textContent = count === 1 ? "person" : "people"
            roll(list.querySelector("b"), wasList ? nums.count : 0, count, wasList ? 600 : 1100)
        }
        if (okLive) { const b = now.querySelector("b"); b.textContent = fmt(live); if (wasLive && live !== nums.live && !calm.matches) { b.classList.remove("tick"); void b.offsetWidth; b.classList.add("tick") } }
        nums.count = count; nums.live = live
        proofEl.setAttribute("aria-label", [okCount ? fmt(count) + (count === 1 ? " person" : " people") + " on the waitlist" : "", okLive ? fmt(live) + " here now" : ""].filter(Boolean).join(", "))
        if (first || wasList !== okCount || wasLive !== okLive) layout()
    }
    function loadProof() {
        if (dead || !proofCfg || !proofCfg.countUrl || document.hidden) return
        proofAt = Date.now()
        const url = proofCfg.countUrl + (proofCfg.countUrl.includes("?") ? "&" : "?") + "v=" + vid
        fetch(url, { cache: "no-store" }).then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => {
            const count = Number(d && d.count), live = Number(d && d.live)
            if (!Number.isFinite(count) || count < 0) return
            try { localStorage.setItem(PROOF_KEY, String(count)) } catch (e) {}
            showProof(count, Number.isFinite(live) ? live : 0)
        }).catch(() => {})
    }
    function poll() { clearTimeout(pollT); if (dead) return; loadProof(); pollT = setTimeout(poll, 25000) }
    fetch(new URL("waitlist.json", import.meta.url), { cache: "no-cache" }).then((r) => (r.ok ? r.json() : Promise.reject())).then((cfg) => {
        if (dead || !cfg || !cfg.countUrl) return
        proofCfg = cfg
        let saved = 0; try { saved = Number(localStorage.getItem(PROOF_KEY)) || 0 } catch (e) {}
        if (saved) showProof(saved, 0)
        poll()
    }).catch(() => {})
    // Someone just joined: read the numbers again once the form has had time to deliver.
    on(document, "submit", () => { timers.push(setTimeout(loadProof, 4000), setTimeout(loadProof, 12000)) }, true)
    // A hidden tab stops reporting, so it drops out of "here now"; coming back reports at once.
    on(document, "visibilitychange", () => { if (document.hidden) clearTimeout(pollT); else poll() })

    bodies.forEach((b) => { b.born = calm.matches ? 0 : begin + b.i * 110; timers.push(setTimeout(() => b.el.classList.add("in"), calm.matches ? 0 : 250 + b.i * 110)) })
    started = true
    timers.push(setTimeout(startDemo, 1700))
    const ro = new ResizeObserver(() => { clearTimeout(ro.t); ro.t = setTimeout(layout, 120) }); ro.observe(hero.parentElement || hero)
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!dead) layout() })
    // The main button catches fire on hover: the Fire Cursor's flames, fed from the button's outline.
    // The cursor stays normal. Loaded when the browser is idle; nothing runs until the first hover.
    let ctaFire = null
    const fireBtn = $(".cta .pill.solid")
    if (fireBtn && matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const loadFire = () => { if (!dead) import(new URL("fire-button.js", import.meta.url).href).then((m) => { if (dead) return; ctaFire = m.ignite(fireBtn); if (ctaFire.running && ctaFire.onSound) soundSwitch() }).catch(() => {}) }
        if (window.requestIdleCallback) requestIdleCallback(loadFire, { timeout: 2500 }); else timers.push(setTimeout(loadFire, 1200))
    }
    // A small switch beside the buttons turns the fire's sound on and off. It shows "on" only while the
    // visitor can really hear it: browsers keep sound off until the first click, so clicking it also allows it.
    function soundSwitch() {
        const row = $(".cta"); if (!row) return
        const sw = document.createElement("button"); sw.type = "button"; sw.className = "fb-sound uph-live"; sw.dataset.fireSound = ""
        sw.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="sp" d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path class="w1" d="M15.5 9.2a4 4 0 0 1 0 5.6"/><path class="w2" d="M18.2 6.6a7.6 7.6 0 0 1 0 10.8"/><path class="x" d="M16 9.5l5 5M21 9.5l-5 5"/></svg>'
        row.append(sw)
        const place = () => {
            const pills = row.querySelectorAll(".pill"), lastPill = pills[pills.length - 1]; if (!lastPill) return
            const x = lastPill.offsetLeft + lastPill.offsetWidth + 12, y = lastPill.offsetTop + (lastPill.offsetHeight - 36) / 2
            sw.style.left = x + "px"; sw.style.top = y + "px"; sw.hidden = x + 36 > row.clientWidth
        }
        place(); const sro = new ResizeObserver(place); sro.observe(row); off.push(() => sro.disconnect())
        const stopWatch = ctaFire.onSound((onNow) => {
            sw.classList.toggle("is-on", onNow); sw.setAttribute("aria-pressed", String(onNow))
            const label = onNow ? "Turn the fire sound off" : "Turn the fire sound on"
            sw.setAttribute("aria-label", label); sw.title = label
        })
        off.push(stopWatch)
        on(sw, "click", () => ctaFire.setSound(!ctaFire.sound))
    }
    run()
    return {
        setCount(n) { layout(); const el = $("[data-count]"); if (el && n) el.textContent = n },
        destroy() { stopDemo(); dead = true; if (ctaFire) ctaFire.destroy(); cancelAnimationFrame(proofRaf); clearTimeout(pollT); run(); if (head) head.remove(); below.forEach((el) => { el.style.opacity = el.style.transform = el.style.pointerEvents = el.style.marginTop = "" }); wrap.style.height = ""; hero.querySelectorAll(".uph-live").forEach((n) => n.remove()); holdEnd(); ro.disconnect(); clearTimeout(ro.t); timers.forEach(clearTimeout); off.forEach((f) => f()) },
    }
}

