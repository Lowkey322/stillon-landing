/* StillOn v3 · Blackout Mode */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(pointer: fine)').matches;
  const MOB = () => innerWidth <= 760;
  const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  gsap.registerPlugin(ScrollTrigger, SplitText);
  document.documentElement.classList.toggle('rm', RM);

  /* ---------- regions ---------- */
  const REG = ['Cherkasy', 'Chernihiv', 'Chernivtsi', 'Dnipropetrovsk', 'Donetsk', 'Ivano-Frankivsk', 'Kharkiv', 'Kherson', 'Khmelnytskyi', 'Kirovohrad', 'Kyiv', 'Kyiv region', 'Luhansk', 'Lviv', 'Mykolaiv', 'Odesa', 'Poltava', 'Rivne', 'Sumy', 'Ternopil', 'Vinnytsia', 'Volyn', 'Zakarpattia', 'Zaporizhzhia', 'Zhytomyr'];
  const WEAK = ['Volyn', 'Rivne', 'Lviv', 'Ternopil', 'Ivano-Frankivsk', 'Zakarpattia', 'Chernivtsi', 'Zhytomyr', 'Chernihiv', 'Sumy'];
  ['#c-reg', '#f-reg'].forEach((id) => { const s = $(id); REG.forEach((r) => s.add(new Option(r, r))); });

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!RM) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const goTo = (target) => {
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    const land = () => el.focus({ preventScroll: true });
    if (lenis) lenis.scrollTo(el, { duration: 1.6, easing: (x) => 1 - Math.pow(1 - x, 4), onComplete: land });
    else { el.scrollIntoView(); land(); }
  };
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    e.preventDefault(); goTo(id);
  }));

  /* ---------- custom cursor ---------- */
  const cur = $('.cur'), curT = $('.cur__t');
  if (FINE && !RM) {
    const p = { x: innerWidth / 2, y: innerHeight / 2 }, c = { ...p };
    addEventListener('pointermove', (e) => { p.x = e.clientX; p.y = e.clientY; }, { passive: true });
    gsap.ticker.add(() => { c.x += (p.x - c.x) * 0.22; c.y += (p.y - c.y) * 0.22; cur.style.transform = `translate(${c.x}px,${c.y}px)`; });
    const big = (on, t) => { cur.classList.toggle('is-big', on); curT.textContent = t || ''; };
    $$('.hero, .ftr__stage').forEach((el) => {
      el.addEventListener('pointerenter', () => big(true, blob.on && el.classList.contains('hero') ? 'Switch off' : 'Switch on'));
      el.addEventListener('pointerleave', () => big(false));
    });
    document.addEventListener('pointerover', (e) => {
      const l = e.target.closest('a, button, select, input, label');
      cur.classList.toggle('is-link', !!l);
      if (l && cur.classList.contains('is-big')) big(false);
      else if (!l && e.target.closest('.hero, .ftr__stage')) big(true, blob.on && e.target.closest('.hero') ? 'Switch off' : 'Switch on');
    });
    /* magnetic buttons */
    $$('.btn--lg, .hdr .btn').forEach((b) => {
      const qx = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'power3' }), qy = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'power3' });
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * 0.28); qy((e.clientY - r.top - r.height / 2) * 0.4); });
      b.addEventListener('pointerleave', () => { qx(0); qy(0); });
    });
  }

  /* ---------- hero blob (WebGL2) ---------- */
  const hero = $('.hero'), canvas = $('.hero__gl');
  const blob = { x: 0.2, y: 0.5, tx: 0.2, ty: 0.5, r: 0, tr: 0, flood: 0, zoom: 1, flk: 1, wr: 0, wx: 0.5, wy: 0.5, on: false, last: 0, auto: true, t0: performance.now(), vis: true };
  const markUser = (x, y) => { blob.tx = x; blob.ty = y; blob.auto = false; blob.last = performance.now(); };
  hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); markUser((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); }, { passive: true });
  hero.addEventListener('touchmove', (e) => { const t = e.touches[0], r = hero.getBoundingClientRect(); markUser((t.clientX - r.left) / r.width, (t.clientY - r.top) / r.height); }, { passive: true });
  new IntersectionObserver(([en]) => { blob.vis = en.isIntersecting; }).observe(hero);
  const hudState = $('.hud__st'), hintT = $('.hint__t');
  const tapWord = () => (FINE ? 'Click' : 'Tap');
  hero.addEventListener('click', (e) => {
    if (e.target.closest('a, button')) return;
    const r = hero.getBoundingClientRect();
    blob.on = !blob.on;
    if (blob.on) { blob.wx = (e.clientX - r.left) / r.width; blob.wy = (e.clientY - r.top) / r.height; }
    gsap.to(blob, blob.on ? { wr: 2.4, duration: 2, ease: 'power3.out' } : { wr: 0, duration: 1.1, ease: 'power3.inOut' });
    if (blob.on) gsap.timeline().set(blob, { flk: 0.25 }).set(blob, { flk: 1 }, 0.07).set(blob, { flk: 0.45 }, 0.13).set(blob, { flk: 1 }, 0.2);   // the bulbs catch with a short flicker
    if (hudState) hudState.textContent = blob.on ? 'LIGHTS ON' : 'GRID OFF';
    hintT.textContent = blob.on ? tapWord() + ' to switch off' : tapWord() + ' to switch on';
    if (cur) curT.textContent = blob.on ? 'Switch off' : 'Switch on';
    if (document.body.classList.contains('no-gl')) gsap.to('.hero__img--lit', { '--r': blob.on ? 4000 : 0, duration: 1.4 });
  });

  const batEl = $('.hud__bat'); let bat = 100, batShown = 100;
  function batTick(vel, now) {
    bat = !blob.auto && vel > 0.002 ? Math.max(80, bat - vel * 30) : Math.min(100, bat + 0.06);
    const v = Math.round(bat); if (v !== batShown) { batShown = v; batEl.textContent = v; }
  }
  function autopilot(now) {
    // a slow lap across the windows of the lit house; starts with a left-to-right sweep
    const t = (now - blob.t0) / 1000;
    if (t < 2.4) { const k = t / 2.4, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; blob.tx = 0.12 + e * 0.5; blob.ty = 0.56 - Math.sin(k * Math.PI) * 0.1; return; }
    blob.tx = 0.56 + Math.sin(t * 0.42) * 0.17; blob.ty = 0.52 + Math.sin(t * 0.77) * 0.06;
  }

  let gl = null;
  const initGL = () => {
    if (RM) return false;
    try { gl = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: false, alpha: false }); } catch (e) { gl = null; }
    if (!gl) return false;
    const VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;
    const TRAIL = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D uPrev; uniform vec2 uM; uniform float uR, uA, uDecay;
void main(){
  float prev = texture(uPrev, v).r;
  vec2 d = v - uM; d.x *= uA;
  float c = smoothstep(uR, uR*.15, length(d));
  o = vec4(max(prev*uDecay - .003, c), 0., 0., 1.);
}`;
    const COMP = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D uDark, uLit, uTrail; uniform float uImgA, uScrA, uZoom, uFlood, uT, uWR, uFlk; uniform vec2 uZC, uM, uWC;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
void main(){
  vec2 uv = v;
  if (uScrA > uImgA) uv.y = (v.y-.5)*uImgA/uScrA+.5; else uv.x = (v.x-.5)*uScrA/uImgA+.5;
  uv = (uv-uZC)/uZoom + uZC;
  uv += (uM-.5)*vec2(-.012,.008);
  vec3 dark = texture(uDark, uv).rgb, lit = texture(uLit, uv).rgb;
  float m = texture(uTrail, v).r;
  vec2 q = v*vec2(uScrA,1.)*3.2;
  float e = m + (n2(q + uT*.18) + n2(q*2.1 - uT*.12)*.5 - .75)*.32;
  // a click flips the switch: a ring of light runs out from the click point
  vec2 dw = v - uWC; dw.x *= uScrA;
  float dl = length(dw) + (n2(q*1.4 + uT*.3) - .5)*.08;
  float w = 1. - smoothstep(uWR - .10, uWR, dl);
  float ring = smoothstep(uWR - .16, uWR - .05, dl)*(1.-smoothstep(uWR - .05, uWR, dl))*step(.001, uWR)*(1.-step(1.9, uWR));
  float k = max(max(smoothstep(.40,.56,e), uFlood), w);
  float rim = smoothstep(.26,.40,e)*(1.-smoothstep(.40,.50,e))*(1.-uFlood)*(1.-w) + ring;
  k *= uFlk;
  float lum = dot(lit, vec3(.2126,.7152,.0722));
  vec3 glow = lit * smoothstep(.45,.85,lum) * .55;          // windows and lamps bloom a little when on
  vec3 col = mix(dark, lit*1.06 + glow, k) + vec3(1.)*rim*.38*uFlk;
  o = vec4(col, 1.);
}`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s); return s; };
    const prog = (fs) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw gl.getProgramInfoLog(p); const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; };
    let pT, pC;
    try { pT = prog(TRAIL); pC = prog(COMP); } catch (err) { console.warn(err); return false; }
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const tex = (w, h, data) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (data) { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, data); } else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); return t; };
    let fbo = [], tw = 0, th = 0, W = 0, H = 0;
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, MOB() ? 1 : 1.5);
      W = Math.round(hero.clientWidth * dpr); H = Math.round(hero.clientHeight * dpr);
      canvas.width = W; canvas.height = H;
      tw = Math.max(2, W >> 2); th = Math.max(2, H >> 2);
      fbo.forEach((f) => { gl.deleteTexture(f.t); gl.deleteFramebuffer(f.f); });
      fbo = [0, 1].map(() => { const t = tex(tw, th); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f }; });
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    };
    resize(); addEventListener('resize', resize);

    const imgs = [$('.hero__img--dark'), $('.hero__img--lit')];
    let tD, tL, imgA = 16 / 9, ready = false;
    Promise.all(imgs.map((im) => (im.decode ? im.decode() : Promise.resolve()).catch(() => {}))).then(() => {
      tD = tex(0, 0, imgs[0]); tL = tex(0, 0, imgs[1]); imgA = imgs[0].naturalWidth / imgs[0].naturalHeight; ready = true;
      document.body.classList.add('has-gl');
    });

    let ping = 0;
    gsap.ticker.add(() => {
      if (!ready || !blob.vis) return;
      const now = performance.now();
      if (blob.auto || now - blob.last > 3200) { if (!blob.auto) { blob.auto = true; blob.t0 = now - 2400; } autopilot(now); }
      const px = blob.x, py = blob.y;
      blob.x += (blob.tx - blob.x) * 0.12; blob.y += (blob.ty - blob.y) * 0.12;
      const vel = Math.hypot(blob.x - px, blob.y - py);
      const base = MOB() ? 0.2 : 0.17;
      blob.tr = cl(base + vel * 2.2, 0, 0.32);
      blob.r += (blob.tr - blob.r) * 0.08;
      batTick(vel, now);
      const A = W / H;
      // trail
      const s = fbo[ping], d = fbo[1 - ping];
      gl.bindFramebuffer(gl.FRAMEBUFFER, d.f); gl.viewport(0, 0, tw, th);
      gl.useProgram(pT.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.t);
      gl.uniform1i(pT.u.uPrev, 0); gl.uniform2f(pT.u.uM, blob.x, 1 - blob.y); gl.uniform1f(pT.u.uR, blob.r); gl.uniform1f(pT.u.uA, A); gl.uniform1f(pT.u.uDecay, 0.962);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      ping = 1 - ping;
      // composite
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
      gl.useProgram(pC.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tD); gl.uniform1i(pC.u.uDark, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tL); gl.uniform1i(pC.u.uLit, 1);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, d.t); gl.uniform1i(pC.u.uTrail, 2);
      gl.uniform1f(pC.u.uImgA, imgA); gl.uniform1f(pC.u.uScrA, A); gl.uniform1f(pC.u.uZoom, blob.zoom); gl.uniform1f(pC.u.uFlood, blob.flood); gl.uniform1f(pC.u.uWR, blob.wr); gl.uniform1f(pC.u.uFlk, blob.flk); gl.uniform2f(pC.u.uWC, blob.wx, 1 - blob.wy);
      gl.uniform1f(pC.u.uT, now / 1000); gl.uniform2f(pC.u.uZC, 0.565, 0.55); gl.uniform2f(pC.u.uM, blob.x, 1 - blob.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
    return true;
  };
  if (!initGL()) {
    document.body.classList.add('no-gl');
    const lit = $('.hero__img--lit'); let r = 0;
    if (!RM) gsap.ticker.add(() => {
      const now = performance.now();
      if (blob.auto || now - blob.last > 3200) { blob.auto = true; autopilot(now); }
      blob.x += (blob.tx - blob.x) * 0.12; blob.y += (blob.ty - blob.y) * 0.12;
      r += ((MOB() ? 150 : 230) * (1 + blob.flood * 8) - r) * 0.08;
      lit.style.setProperty('--mx', blob.x * 100 + '%'); lit.style.setProperty('--my', blob.y * 100 + '%'); lit.style.setProperty('--r', r);
    });
  }

  /* ---------- preloader + hero intro ---------- */
  const pre = $('.pre');
  const heroIn = () => {
    document.body.classList.remove('is-loading');
    if (lenis) lenis.start();
    if (RM) return;
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.hero__h .ln > *', { yPercent: 110, duration: 1.3, stagger: 0.12 })
      .from('.hero__p, .hero__cta', { y: 30, opacity: 0, duration: 1, stagger: 0.08 }, '-=1')
      .from('.hud, .hint, .hdr', { opacity: 0, duration: 0.8, stagger: 0.06 }, '-=.9');
  };
  // wrap hero lines for a masked rise
  $$('.hero__h .ln').forEach((l) => { l.innerHTML = `<span style="display:block">${l.innerHTML}</span>`; });
  let seen = false; try { seen = sessionStorage.getItem('so3') === '1'; sessionStorage.setItem('so3', '1'); } catch (e) {}
  if (RM || seen) { pre.remove(); heroIn(); }
  else {
    if (lenis) lenis.stop();
    const n = $('.pre__n'), o = { v: 0 };
    gsap.timeline()
      .to(o, { v: 100, duration: 1.35, ease: 'power2.in', onUpdate: () => { n.textContent = String(Math.round(o.v)).padStart(2, '0'); } })
      .to('.pre__bar i', { scaleX: 1, duration: 1.35, ease: 'power2.in' }, 0)
      .add(() => pre.classList.add('is-trip'))                                   // breaker trips: one black frame
      .to(pre, { clipPath: 'inset(49.6% 0% 49.6% 0%)', backgroundColor: '#FFFFFF', duration: 0.55, ease: 'expo.inOut' }, '+=.12')
      .add(heroIn, '-=.15')
      .to(pre, { clipPath: 'inset(49.6% 50% 49.6% 50%)', duration: 0.4, ease: 'power3.in' })
      .add(() => pre.remove());
  }

  /* things every visitor gets, motion or not */
  $('.band__track').innerHTML = '<span>Grid off · Lights on · </span>'.repeat(2);
  $$('.kit').forEach((k) => {
    $('.kit__btn', k).addEventListener('click', (e) => { e.stopPropagation(); pickKit(k.dataset.kit, k.dataset.bill); });
    k.addEventListener('click', () => { const b = +k.dataset.bill, rng = $('#c-range'); rng.value = b; rng.dispatchEvent(new Event('input')); });
  });
  /* the kit your bill picks is lit; the others stay dim */
  let pickIdx = 0, kitsSeen = RM;
  const kr = $$('.kit').map((k) => ({ k, r: +k.dataset.r, o: { v: 0 } }));
  function lightKits() {
    $('.kits__list').classList.toggle('has-pick', kitsSeen);
    kr.forEach(({ k, r, o }, i) => {
      const on = i === pickIdx; k.classList.toggle('is-pick', on && kitsSeen);
      const v = !kitsSeen ? 0 : on ? r + 18 : r * 0.45;
      const set = () => $('.kit__lit', k).style.setProperty('--kr', o.v);
      if (RM) { o.v = v; set(); } else gsap.to(o, { v, duration: 1.4, ease: 'expo.out', onUpdate: set, overwrite: true });
    });
  }
  $('.hint__t').textContent = (FINE ? 'Click' : 'Tap') + ' to switch on';

  if (RM) { headerInit(); calcInit(); formInit(); footerInit(); return; }
  document.documentElement.classList.add('motion');

  /* ---------- hero: zoom through the lit window while How slides over it ---------- */
  gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: '+=100%', scrub: 0.6, pin: true, pinSpacing: false } })
    .to(blob, { flood: 1, duration: 0.45, ease: 'power2.in' }, 0)
    .to(blob, { zoom: 2.6, duration: 1, ease: 'power2.in' }, 0.1)
    .to('.hero__stage', { scale: document.body.classList.contains('no-gl') ? 2.4 : 1, duration: 1, ease: 'power2.in' }, 0.1)
    .to('.hero__copy', { yPercent: -60, opacity: 0, duration: 0.45, ease: 'power2.in' }, 0)
    .to('.hud, .hint', { opacity: 0, duration: 0.2 }, 0);
  // the How sheet rises over the street with a curved edge, the first photo opens with it
  gsap.fromTo('.how', { clipPath: 'inset(12% 4% 0% 4% round 48px 48px 0 0)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0 0)', ease: 'none', scrollTrigger: { trigger: '.how', start: 'top bottom', end: 'top top', scrub: true } });
  gsap.fromTo('.how__s[data-i="0"] .how__ph', { clipPath: 'inset(45% 30% 45% 30%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out', scrollTrigger: { trigger: '.how', start: 'top 80%', end: 'top top', scrub: true } });
  gsap.from('.how__s[data-i="0"] .how__p', { y: 60, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.how', start: 'top 40%', end: 'top top', scrub: true } });
  gsap.from('.how__s[data-i="0"] .how__w', { yPercent: 70, ease: 'none', scrollTrigger: { trigger: '.how', start: 'top 70%', end: 'top top', scrub: true } });

  /* ---------- one long shot: three slides sideways → the third photo opens → the outage ---------- */
  const track = $('.how__track'), panels = $$('.how__s'), bar = $('.how__bar i'), curN = $('.how__cur');
  const out = $('.out'), ph3 = $('.how__s[data-i="2"] .how__ph');
  const dist = () => track.scrollWidth - innerWidth;
  const VH = () => innerHeight;
  const oc = $('.out__hh'), os = $('.out__state'), om = $('.out__msn');
  const D = dist() / innerHeight * 1.1, O = D + 0.55, H = O + 1.45;   // label times, in screen heights
  const win = { p: 0 };
  const pinEl = $('.how__pin');
  const clipOut = () => {
    const pin = pinEl.getBoundingClientRect(), r = ph3.getBoundingClientRect();
    const t = r.top - pin.top, l = r.left - pin.left, b = pin.height - t - r.height, rt = pin.width - l - r.width;
    const k = 1 - win.p;
    out.style.visibility = l < pin.width ? 'visible' : 'hidden';
    out.style.clipPath = `inset(${(t * k).toFixed(1)}px ${(Math.max(0, rt) * k).toFixed(1)}px ${(b * k).toFixed(1)}px ${(Math.max(0, l) * k).toFixed(1)}px round ${(4 * k).toFixed(1)}px)`;
  };
  const scene = gsap.timeline({
    defaults: { ease: 'none' },
    onUpdate: () => {
      clipOut();
        const t = scene.time(), sl = scene.labels;
        bar.style.transform = `scaleX(${cl(t / sl.held)})`;
        curN.textContent = '0' + (Math.min(2, Math.round(cl(t / sl.slid) * 2)) + 1);
        const o = cl((t - sl.open) / (sl.held - sl.open));               // 0..1 inside the outage
        oc.textContent = o < 0.18 ? '17:59' : '18:00';
        os.textContent = o < 0.18 ? 'GRID ON' : o < 0.62 ? 'GRID OFF' : 'BATTERY ON';
        om.textContent = String(Math.round(cl((o - 0.34) / 0.24) * 20)).padStart(2, '0');
    },
    scrollTrigger: { trigger: '.how', start: 'top top', end: () => '+=' + (dist() * 1.1 + VH() * (H + 1 - D)), pin: '.how__pin', scrub: 0.7, invalidateOnRefresh: true, anticipatePin: 1 }
  });
  scene.to(track, { x: () => -dist(), duration: D }, 0).addLabel('slid', D)
    .fromTo(win, { p: 0 }, { p: 1, duration: 0.55, ease: 'power2.inOut' }, D)
    .to('.how__s[data-i="2"] .how__w, .how__s[data-i="2"] .how__p', { opacity: 0, yPercent: -30, duration: 0.3, ease: 'power2.in' }, D)
    .fromTo('.out__clock, .out__ms', { opacity: 0 }, { opacity: 1, duration: 0.25 }, D + 0.3)
    .fromTo('.out__img--lit', { scale: 1.18 }, { scale: 1, duration: H + 1 - D }, D)
    .addLabel('open', O)
    .to('.out__cut', { opacity: 1, duration: 0.02 }, O + 0.2)
    .set('.out__img--dark', { opacity: 1 }, O + 0.22)
    .to('.out__cut', { opacity: 0, duration: 0.08 }, O + 0.23)
    .fromTo('.out__h1', { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.16, ease: 'power3.out' }, O + 0.24)
    .to('.out__h1', { yPercent: -70, opacity: 0, duration: 0.1 }, O + 0.88)
    .to('.out__img--dark', { opacity: 0, duration: 0.1, ease: 'power1.in' }, O + 0.88)
    .fromTo('.out__h2', { yPercent: 70, opacity: 0, scale: 0.92 }, { yPercent: 0, opacity: 1, scale: 1, duration: 0.18, ease: 'power3.out' }, O + 0.98)
    .fromTo('.out__p', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.12 }, O + 1.04)
    .addLabel('held', H)
    .to({}, { duration: 1 }, H);                                       // the light sheet of Kits rises over this frame
  panels.forEach((p, i) => {
    const img = $('img', p), ph = $('.how__ph', p), w = $('.how__w', p), txt = $('.how__p', p);
    const ca = (o) => ({ trigger: p, containerAnimation: scene, scrub: true, ...o });
    if (img) gsap.fromTo(img, { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: ca({ start: 'left right', end: 'right left' }) });
    gsap.fromTo(w, { xPercent: 35 }, { xPercent: -25, ease: 'none', scrollTrigger: ca({ start: 'left right', end: 'right left' }) });
    if (i > 0) {
      if (img) gsap.fromTo(ph, { clipPath: 'inset(8% 0% 8% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out', scrollTrigger: ca({ start: 'left right', end: 'left 45%' }) });
      gsap.from(txt, { y: 60, opacity: 0, ease: 'power2.out', scrollTrigger: ca({ start: 'left 85%', end: 'left 40%' }) });
      gsap.from(w, { skewX: -14, ease: 'power2.out', scrollTrigger: ca({ start: 'left right', end: 'left 20%' }) });
    }
  });

  /* ---------- kits: a light sheet floods up over the lit room ---------- */
  gsap.fromTo('.kits', { clipPath: 'ellipse(30% 0% at 50% 100%)' }, { clipPath: 'ellipse(160% 150% at 50% 100%)', ease: 'none', scrollTrigger: { trigger: '.kits', start: 'top bottom', end: 'top top', scrub: true } });
  gsap.from('.kits__hd p', { x: 80, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.kits', start: 'top 60%', end: 'top top', scrub: true } });
  gsap.from('.kit', { y: 180, rotateX: -24, opacity: 0, stagger: 0.15, ease: 'power3.out', scrollTrigger: { trigger: '.kits__list', start: 'top bottom', end: 'top 50%', scrub: 0.8 } });
  $$('.kit').forEach((k) => {
    if (FINE) k.addEventListener('pointermove', (e) => { const b = k.getBoundingClientRect(); gsap.to(k, { rotateY: ((e.clientX - b.left) / b.width - 0.5) * 8, rotateX: -((e.clientY - b.top) / b.height - 0.5) * 6, duration: 0.6, ease: 'power3' }); });
    k.addEventListener('pointerleave', () => gsap.to(k, { rotateY: 0, rotateX: 0, duration: 0.8, ease: 'expo.out' }));
  });
  ScrollTrigger.create({ trigger: '.kits__list', start: 'top 75%', once: true, onEnter: () => { kitsSeen = true; lightKits(); } });

  /* ---------- calculator inside kits: the sentence builds itself, the number grows ---------- */
  gsap.from('.calc__sent > *', { y: 90, opacity: 0, skewY: 6, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '.calc', start: 'top 95%', end: 'top 50%', scrub: 0.6 } });
  gsap.from('.calc__range, .calc__hint', { scaleX: 0, transformOrigin: 'left', opacity: 0, ease: 'power2.out', scrollTrigger: { trigger: '.calc', start: 'top 80%', end: 'top 40%', scrub: 0.6 } });
  gsap.fromTo('.calc__pay', { scale: 0.6, transformOrigin: '0 100%' }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.calc', start: 'top 90%', end: 'top 30%', scrub: true } });
  /* ---------- light → dark: the night floods back for trust ---------- */
  gsap.fromTo('.dark', { clipPath: 'ellipse(30% 0% at 50% 0%)' }, { clipPath: 'ellipse(170% 150% at 50% 0%)', ease: 'none', scrollTrigger: { trigger: '.dark', start: 'top bottom', end: 'top 5%', scrub: true } });

  /* ---------- headings: masked rise, each with its own ease ---------- */
  document.fonts.ready.then(() => {
    const eases = ['expo.out', 'back.out(1.6)', 'power4.out', 'circ.out'];
    $$('.kits__hd h2, .visit__hd h2, .tcard h3').forEach((el, i) => {
      SplitText.create(el, {
        type: 'words', mask: 'words', autoSplit: true,
        onSplit: (s) => gsap.from(s.words, { yPercent: 115, rotate: i % 2 ? 6 : -6, stagger: 0.08, ease: eases[i % 4], scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 60%', scrub: 0.6 } })
      });
    });
    ScrollTrigger.refresh();
  });

  /* ---------- band: velocity marquee ---------- */
  const loop = gsap.to('.band__track', { xPercent: -50, duration: 22, ease: 'none', repeat: -1 });
  ScrollTrigger.create({
    trigger: '.band', start: 'top bottom', end: 'bottom top',
    onUpdate: (s) => { const v = s.getVelocity(); gsap.to(loop, { timeScale: (v < 0 ? -1 : 1) * (1 + Math.min(6, Math.abs(v) / 400)), duration: 0.3, overwrite: true }); gsap.to(loop, { timeScale: v < 0 ? -1 : 1, duration: 1.2, delay: 0.3 }); }
  });
  gsap.fromTo('.band', { rotate: -8 }, { rotate: -2, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ---------- trust ---------- */
  gsap.fromTo('.trust__h', { scale: MOB() ? 1.35 : 2.3, opacity: 0.25 }, { scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.trust', start: 'top bottom', end: 'top 15%', scrub: true } });
  gsap.from('.trust__p', { y: 60, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.trust', start: 'top 60%', end: 'top 20%', scrub: true } });
  $$('.facts b[data-n]').forEach((b) => {
    const o = { v: 0 }; b.textContent = '0';
    gsap.to(o, { v: +b.dataset.n, duration: 1.6, ease: 'power3.out', onUpdate: () => { b.textContent = Math.round(o.v); }, scrollTrigger: { trigger: '.facts', start: 'top 80%' } });
  });
  gsap.from('.facts li', { y: 70, opacity: 0, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '.facts', start: 'top bottom', end: 'top 60%', scrub: 0.6 } });
  $$('.tcard').forEach((c, i, all) => {
    gsap.fromTo($('img', c), { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from($('figcaption', c), { y: 120, opacity: 0, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 80%', end: 'top 30%', scrub: 0.6 } });
    if (all[i + 1] && !MOB()) gsap.fromTo(c, { scale: 1, filter: 'brightness(1)' }, { scale: 0.9, filter: 'brightness(0.45)', ease: 'none', scrollTrigger: { trigger: all[i + 1], start: 'top bottom', end: 'top top+=96', scrub: true } });
  });
  gsap.from('.tcard--svc', { clipPath: 'inset(20% 10% 0% 10% round 24px)', ease: 'none', scrollTrigger: { trigger: '.tcard--svc', start: 'top bottom', end: 'top 30%', scrub: true } });
  // images lean with scroll speed
  const skewers = $$('.tcard img, .kit__pic').map((el) => gsap.quickTo(el, 'skewY', { duration: 0.5, ease: 'power3' }));
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => { const k = cl(s.getVelocity() / -320, -5, 5); skewers.forEach((q) => q(k)); } });

  /* ---------- form: shutter slices ---------- */
  gsap.to('.shutter i', { scaleY: 0, ease: 'power2.inOut', stagger: 0.1, scrollTrigger: { trigger: '.visit', start: 'top 90%', end: 'top 15%', scrub: true } });
  gsap.from('.vform', { y: 160, rotate: 2, opacity: 0, ease: 'power3.out', scrollTrigger: { trigger: '.visit', start: 'top 70%', end: 'top 10%', scrub: 0.6 } });
  gsap.from('.visit__hd p', { y: 60, opacity: 0, ease: 'power3.out', scrollTrigger: { trigger: '.visit', start: 'top 60%', end: 'top 15%', scrub: 0.6 } });

  /* ---------- footer: the street lights up for good ---------- */
  gsap.fromTo('.ftr', { clipPath: 'ellipse(30% 0% at 50% 0%)' }, { clipPath: 'ellipse(170% 150% at 50% 0%)', ease: 'none', scrollTrigger: { trigger: '.ftr', start: 'top bottom', end: 'top 20%', scrub: true } });
  gsap.from('.ftr__word', { yPercent: 50, ease: 'none', scrollTrigger: { trigger: '.ftr', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  headerInit(); calcInit(); formInit(); footerInit();

  /* ================= functions ================= */
  /* ---------- header states ---------- */
  function headerInit() {
  const hdr = $('.hdr'), pill = $('.pill');
  ScrollTrigger.create({ start: () => innerHeight * 0.6, end: 'max', onToggle: (s) => { hdr.classList.toggle('is-solid', s.isActive); pill.classList.toggle('is-on', s.isActive); } });
  ['.kits', '.visit'].forEach((sel) => ScrollTrigger.create({ trigger: sel, start: 'top top+=40', end: 'bottom top+=40', toggleClass: { targets: hdr, className: 'is-light' } }));
  ScrollTrigger.create({ trigger: '.visit', start: 'top 70%', end: 'bottom top', toggleClass: { targets: pill, className: 'is-off' } });

  }

  function outageStatic() {
    $('.out__img--dark').style.opacity = 0; $('.out__h1').style.display = 'none';
    $('.out__hh').textContent = '18:00'; $('.out__state').textContent = 'BATTERY ON'; $('.out__msn').textContent = '20';
  }

  function pickKit(name, bill) {
    const k = $('.vform__kit'); k.hidden = false; $('b', k).textContent = name;
    const fb = $('#f-bill'); if (!fb.value) fb.value = fmt(bill);
  }

  function calcInit() {
    const inp = $('#c-bill'), rng = $('#c-range'), reg = $('#c-reg');
    const kits = [
      { n: 'Balance', kw: 5, lo: 180, hi: 230 },
      { n: 'Autonomy', kw: 10, lo: 380, hi: 520 },
      { n: 'Max', kw: 15, lo: 540, hi: 650 }
    ];
    const out = RM ? { a: 8, b: 10, s: 23800, x1: 320, x2: 400 } : { a: 25, b: 25, s: 0, x1: 1000, x2: 1000 };
    const live = $('#calc-live'); let liveT = 0, armed = RM;
    const payEl = $('.calc__pay'), svEl = $('.calc__sv'), seg = $('.r-seg'), kn = $('.calc__kn'), ks = $('.calc__ks');
    const draw = () => {
      const a = Math.round(out.a), b = Math.round(out.b);
      payEl.textContent = a === b ? a : a + '–' + b;
      svEl.textContent = fmt(Math.round(out.s / 100) * 100);
      seg.setAttribute('x1', out.x1); seg.setAttribute('x2', Math.max(out.x1 + 1, out.x2));
    };
    let lastKit = -1;
    pickIdx = 0;
    const run = (bill) => {
      const ki = bill <= 2500 ? 0 : bill <= 5000 ? 1 : 2, kit = kits[ki], r = reg.value;
      if (pickIdx !== ki && MOB()) { const c = $$('.kit')[ki]; c.parentElement.scrollTo({ left: c.offsetLeft - 20, behavior: 'smooth' }); }
      pickIdx = ki; lightKits();
      const save = Math.min(bill * 12, kit.kw * (r ? (WEAK.includes(r) ? 1000 : 1150) : 1100) * 4.32);
      const y1 = Math.round(kit.lo * 1000 / save), y2 = Math.round(kit.hi * 1000 / save);
      const go = () => gsap.to(out, { a: y1, b: y2, s: save, x1: Math.min(25, y1) / 25 * 1000, x2: Math.min(25, y2) / 25 * 1000, duration: RM ? 0 : armed ? 0.7 : 2.2, ease: armed ? 'expo.out' : 'expo.inOut', onUpdate: draw });
      if (armed) go(); else ScrollTrigger.create({ trigger: '.calc', start: 'top 70%', once: true, onEnter: () => { go(); armed = true; } });
      clearTimeout(liveT); liveT = setTimeout(() => { live.textContent = `Pays back in ${y1 === y2 ? y1 : y1 + ' to ' + y2} years with the ${kit.n} kit, up to ${fmt(Math.round(save / 100) * 100)} UAH a year off your bills.`; }, 700);
      if (ki !== lastKit) {
        lastKit = ki;
        const swap = () => { kn.textContent = kit.n; ks.textContent = kit.kw + ' kW'; };
        if (RM) swap(); else gsap.timeline().to('.calc__kit', { y: -10, opacity: 0, duration: 0.15 }).add(swap).to('.calc__kit', { y: 0, opacity: 1, duration: 0.35, ease: 'expo.out' });
      }
      rng.style.setProperty('--p', ((cl(bill, 500, 8000) - 500) / 7500 * 100) + '%');
      rng.setAttribute('aria-valuetext', fmt(bill) + ' UAH');
      const fb = $('#f-bill'); if (!fb.dataset.touched) fb.value = fmt(bill);
    };
    const num = () => +inp.value.replace(/\D/g, '') || 0;
    rng.addEventListener('input', () => { inp.value = fmt(rng.value); run(+rng.value); });
    inp.addEventListener('input', () => { const n = num(); inp.value = n ? fmt(n) : ''; inp.style.width = Math.max(3.3, inp.value.length + 0.6) + 'ch'; if (n >= 100) { rng.value = cl(n, 500, 8000); run(n); } });
    inp.addEventListener('blur', () => { if (num() < 100) { inp.value = '2,400'; rng.value = 2400; run(2400); } });
    reg.addEventListener('change', () => { run(num() || 2400); const f = $('#f-reg'); if (!f.value) f.value = reg.value; });
    draw(); run(2400);
  }

  function formInit() {
    const f = $('.vform'), reg = $('#f-reg'), bill = $('#f-bill'), tel = $('#f-tel');
    bill.addEventListener('input', () => { bill.dataset.touched = '1'; const n = bill.value.replace(/\D/g, ''); bill.value = n ? fmt(+n) : ''; });
    const digits = () => { let d = tel.value.replace(/\D/g, ''); if (d.startsWith('380')) d = d.slice(3); else if (d.startsWith('0')) d = d.slice(1); return d.slice(0, 9); };
    const mask = (d) => { const p = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean); return '+380' + (p.length ? ' ' + p.join(' ') : ' '); };
    tel.addEventListener('focus', () => { if (!tel.value) tel.value = '+380 '; });
    tel.addEventListener('input', () => {
      const pos = tel.selectionStart, before = tel.value.slice(0, pos).replace(/\D/g, '').replace(/^380/, '').length;
      const atEnd = pos === tel.value.length;
      tel.value = mask(digits());
      if (atEnd) return;
      let n = 0, i = 5; for (; i < tel.value.length && n < before; i++) if (/\d/.test(tel.value[i])) n++;
      tel.setSelectionRange(i, i);
    });
    tel.addEventListener('blur', () => { if (!digits().length) tel.value = ''; });
    const bad = (el, msg) => { const v = el.closest('.vf'); v.classList.toggle('is-bad', !!msg); el.setAttribute('aria-invalid', msg ? 'true' : 'false'); $('.vf__err', v).textContent = msg || ''; return !!msg; };
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const b1 = bad(reg, reg.value ? '' : 'Choose your region.');
      const n = +bill.value.replace(/\D/g, '');
      const b2 = bad(bill, n >= 100 ? '' : 'Enter your monthly bill, for example 2,400.');
      const b3 = bad(tel, digits().length === 9 ? '' : 'Enter 9 digits after +380.');
      const first = [b1 && reg, b2 && bill, b3 && tel].find(Boolean);
      if (first) { first.focus(); return; }
      const done = $('.done'); $('.done__tel').textContent = mask(digits());
      const show = () => { f.hidden = true; done.hidden = false; done.focus({ preventScroll: true }); };
      if (RM) return show();
      gsap.timeline()
        .to('.vform .vf, .vform__kit', { y: -20, opacity: 0, duration: 0.35, stagger: 0.05, ease: 'power2.in' })
        .to('.vform__go', { scaleX: 1.04, duration: 0.25, ease: 'power2.out' }, '-=.1')
        .to('.vform', { opacity: 0, duration: 0.25 })
        .add(show)
        .from('.done h3', { yPercent: 60, opacity: 0, duration: 0.9, ease: 'expo.out' })
        .from('.steps', { scaleX: 0, transformOrigin: 'left', duration: 0.8, ease: 'expo.inOut' }, '-=.7')
        .from('.steps li', { x: -40, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'expo.out' }, '-=.4')
        .from('.done__p', { opacity: 0, duration: 0.6 }, '-=.8');
    });
    $$('#f-reg, #f-bill, #f-tel').forEach((el) => el.addEventListener('change', () => { if (el.closest('.vf').classList.contains('is-bad')) bad(el, ''); }));
  }

  function footerInit() {
    const st = $('.ftr__stage');
    if (RM) { st.style.setProperty('--fr', 4000); return; }
    const m = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, r: 0, tr: 200, last: 0, vis: false, end: 0 };
    ScrollTrigger.create({ trigger: '.ftr', start: 'top 40%', end: 'bottom bottom', scrub: true, onUpdate: (s) => { m.end = s.progress; } });
    st.addEventListener('pointermove', (e) => { const b = st.getBoundingClientRect(); m.tx = (e.clientX - b.left) / b.width; m.ty = (e.clientY - b.top) / b.height; m.last = performance.now(); m.tr = MOB() ? 160 : 280; });
    new IntersectionObserver(([en]) => { m.vis = en.isIntersecting; }).observe(st);
    gsap.ticker.add(() => {
      if (!m.vis) return;
      const now = performance.now();
      if (now - m.last > 2500) { const t = now / 1000; m.tx = 0.5 + Math.sin(t * 0.5) * 0.36; m.ty = 0.26 + Math.sin(t * 0.9) * 0.1; m.tr = MOB() ? 120 : 210; }
      m.x += (m.tx - m.x) * 0.1; m.y += (m.ty - m.y) * 0.1; m.r += (m.tr - m.r) * 0.06;
      st.style.setProperty('--fx', m.x * 100 + '%'); st.style.setProperty('--fy', m.y * 100 + '%'); st.style.setProperty('--fr', (m.r + Math.pow(m.end, 2.2) * 2600).toFixed(1));
    });
  }
})();
