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
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const goTo = (target) => {
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { duration: 1.6, easing: (x) => 1 - Math.pow(1 - x, 4) });
    else el.scrollIntoView();
  };
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    e.preventDefault(); goTo(id);
    if (id === '#visit') setTimeout(() => $('#f-reg').focus({ preventScroll: true }), 1700);
  }));

  /* ---------- custom cursor ---------- */
  const cur = $('.cur'), curT = $('.cur__t');
  if (FINE && !RM) {
    const p = { x: innerWidth / 2, y: innerHeight / 2 }, c = { ...p };
    addEventListener('pointermove', (e) => { p.x = e.clientX; p.y = e.clientY; }, { passive: true });
    gsap.ticker.add(() => { c.x += (p.x - c.x) * 0.22; c.y += (p.y - c.y) * 0.22; cur.style.transform = `translate(${c.x}px,${c.y}px)`; });
    const big = (on, t) => { cur.classList.toggle('is-big', on); curT.textContent = t || ''; };
    $$('.hero, .ftr__stage').forEach((el) => {
      el.addEventListener('pointerenter', () => big(true, 'Switch on'));
      el.addEventListener('pointerleave', () => big(false));
    });
    document.addEventListener('pointerover', (e) => {
      const l = e.target.closest('a, button, select, input, label');
      cur.classList.toggle('is-link', !!l);
      if (l && cur.classList.contains('is-big')) big(false);
      else if (!l && e.target.closest('.hero, .ftr__stage')) big(true, 'Switch on');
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
  const blob = { x: 0.2, y: 0.5, tx: 0.2, ty: 0.5, r: 0, tr: 0, flood: 0, zoom: 1, last: 0, auto: true, t0: performance.now(), vis: true };
  const markUser = (x, y) => { blob.tx = x; blob.ty = y; blob.auto = false; blob.last = performance.now(); };
  hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); markUser((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); }, { passive: true });
  hero.addEventListener('touchmove', (e) => { const t = e.touches[0], r = hero.getBoundingClientRect(); markUser((t.clientX - r.left) / r.width, (t.clientY - r.top) / r.height); }, { passive: true });
  new IntersectionObserver(([en]) => { blob.vis = en.isIntersecting; }).observe(hero);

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
uniform sampler2D uDark, uLit, uTrail; uniform float uImgA, uScrA, uZoom, uFlood, uT; uniform vec2 uZC, uM;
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
  float k = max(smoothstep(.40,.56,e), uFlood);
  float rim = smoothstep(.26,.40,e)*(1.-smoothstep(.40,.50,e))*(1.-uFlood);
  vec3 col = mix(dark, lit*1.06, k) + vec3(1.)*rim*.38;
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
      gl.uniform1f(pC.u.uImgA, imgA); gl.uniform1f(pC.u.uScrA, A); gl.uniform1f(pC.u.uZoom, blob.zoom); gl.uniform1f(pC.u.uFlood, blob.flood);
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

  if (RM) { headerInit(); calcInit(); formInit(); footerInit(); outageStatic(); return; }

  /* ---------- hero → how: zoom through the lit window ---------- */
  gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: '+=95%', scrub: 0.6, pin: true, anticipatePin: 1 } })
    .to(blob, { flood: 1, duration: 0.5, ease: 'power2.in' }, 0)
    .to(blob, { zoom: 2.8, duration: 1, ease: 'power3.in' }, 0.15)
    .to('.hero__stage', { scale: document.body.classList.contains('no-gl') ? 2.6 : 1, duration: 1, ease: 'power3.in' }, 0.15)
    .to('.hero__copy', { yPercent: -40, opacity: 0, duration: 0.4, ease: 'power2.in' }, 0)
    .to('.hud, .hint', { opacity: 0, duration: 0.2 }, 0)
    .to('.hero__stage', { opacity: 0, duration: 0.25 }, 0.8);

  /* ---------- how it works: horizontal slides ---------- */
  const track = $('.how__track'), panels = $$('.how__s'), bar = $('.how__bar i'), curN = $('.how__cur');
  const hTween = gsap.to(track, {
    x: () => -(track.scrollWidth - innerWidth), ease: 'none',
    scrollTrigger: {
      trigger: '.how', start: 'top top', end: () => '+=' + (track.scrollWidth - innerWidth) * 1.15, pin: '.how__pin', scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: (s) => { bar.style.transform = `scaleX(${s.progress})`; curN.textContent = '0' + (Math.min(2, Math.round(s.progress * 2)) + 1); }
    }
  });
  panels.forEach((p, i) => {
    const img = $('img', p), ph = $('.how__ph', p), w = $('.how__w', p), txt = $('.how__p', p);
    gsap.fromTo(img, { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: hTween, start: 'left right', end: 'right left', scrub: true } });
    gsap.fromTo(w, { xPercent: 35 }, { xPercent: -25, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: hTween, start: 'left right', end: 'right left', scrub: true } });
    if (i > 0) {
      gsap.fromTo(ph, { clipPath: 'inset(8% 0% 8% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out', scrollTrigger: { trigger: p, containerAnimation: hTween, start: 'left 95%', end: 'left 25%', scrub: true } });
      gsap.from(txt, { y: 60, opacity: 0, ease: 'power2.out', scrollTrigger: { trigger: p, containerAnimation: hTween, start: 'left 70%', end: 'left 30%', scrub: true } });
    } else {
      gsap.from(ph, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.how', start: 'top 60%' } });
      gsap.from(txt, { y: 40, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.how', start: 'top 50%' } });
    }
  });

  /* ---------- outage: one cut to black, the battery answers ---------- */
  const oc = $('.out__hh'), os = $('.out__state'), om = $('.out__msn');
  gsap.set('.out__h1, .out__h2, .out__p', { yPercent: 0, opacity: 0 });
  gsap.timeline({
    scrollTrigger: {
      trigger: '.out', start: 'top top', end: '+=190%', pin: '.out__pin', scrub: 0.5, anticipatePin: 1,
      onUpdate: (s) => {
        const p = s.progress;
        oc.textContent = p < 0.2 ? '17:59' : '18:00';
        os.textContent = p < 0.2 ? 'GRID ON' : p < 0.62 ? 'GRID OFF' : 'BATTERY ON';
        om.textContent = String(Math.round(cl((p - 0.36) / 0.24) * 20)).padStart(2, '0');
      }
    }
  })
    .fromTo('.out__img--lit', { scale: 1.12 }, { scale: 1, duration: 1, ease: 'none' }, 0)
    .to('.out__cut', { opacity: 1, duration: 0.012, ease: 'none' }, 0.2)
    .set('.out__img--dark', { opacity: 1 }, 0.212)
    .to('.out__cut', { opacity: 0, duration: 0.05, ease: 'none' }, 0.225)
    .fromTo('.out__h1', { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.1, ease: 'power3.out' }, 0.25)
    .fromTo('.out__ms', { opacity: 0.25 }, { opacity: 1, duration: 0.05 }, 0.34)
    .to('.out__img--dark', { opacity: 0, duration: 0.06, ease: 'power1.in' }, 0.62)
    .to('.out__h1', { yPercent: -60, opacity: 0, duration: 0.06 }, 0.6)
    .fromTo('.out__h2', { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.1, ease: 'power3.out' }, 0.64)
    .fromTo('.out__p', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.1 }, 0.72)
    .to({}, { duration: 0.18 });

  /* ---------- kits: Filament flood ---------- */
  if (!MOB()) gsap.fromTo('.kits', { clipPath: 'ellipse(30% 0% at 50% 100%)' }, { clipPath: 'ellipse(160% 150% at 50% 100%)', ease: 'none', scrollTrigger: { trigger: '.kits', start: 'top bottom', end: 'top 10%', scrub: true } });
  gsap.from('.kit', { y: 140, rotateX: -28, opacity: 0, duration: 1.3, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: '.kits__list', start: 'top 85%' } });
  $$('.kit').forEach((k, i) => {
    const r = +k.dataset.r, pic = $('.kit__lit', k);
    const o = { v: 0 };
    const set = () => pic.style.setProperty('--kr', o.v);
    gsap.to(o, { v: r, duration: 1.8, delay: 0.3 + i * 0.15, ease: 'expo.out', onUpdate: set, scrollTrigger: { trigger: '.kits__list', start: 'top 75%' } });
    k.addEventListener('pointerenter', () => gsap.to(o, { v: r + 14, duration: 0.8, ease: 'expo.out', onUpdate: set }));
    k.addEventListener('pointerleave', () => { gsap.to(o, { v: r, duration: 0.8, ease: 'expo.out', onUpdate: set }); gsap.to(k, { rotateY: 0, rotateX: 0, duration: 0.8, ease: 'expo.out' }); });
    if (FINE) k.addEventListener('pointermove', (e) => { const b = k.getBoundingClientRect(); gsap.to(k, { rotateY: ((e.clientX - b.left) / b.width - 0.5) * 8, rotateX: -((e.clientY - b.top) / b.height - 0.5) * 6, duration: 0.6, ease: 'power3' }); });
    $('.kit__btn', k).addEventListener('click', () => pickKit(k.dataset.kit, k.dataset.bill));
  });

  /* ---------- headings: masked word rise ---------- */
  document.fonts.ready.then(() => {
    $$('.kits__hd h2, .trust__h, .visit__hd h2, .tcard h3').forEach((el) => {
      SplitText.create(el, {
        type: 'words', mask: 'words', autoSplit: true,
        onSplit: (s) => gsap.from(s.words, { yPercent: 110, duration: 1.1, stagger: 0.05, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 82%' } })
      });
    });
    ScrollTrigger.refresh();
  });

  /* ---------- band: velocity marquee ---------- */
  const bt = $('.band__track');
  const phrase = '85% or we pay · 3 years of free service · repairs within 10 hours · ';
  bt.innerHTML = `<span>${phrase}</span><span>${phrase}</span>`;
  const loop = gsap.to(bt, { xPercent: -50, duration: 26, ease: 'none', repeat: -1 });
  ScrollTrigger.create({
    trigger: '.band', start: 'top bottom', end: 'bottom top',
    onUpdate: (s) => { const v = s.getVelocity(); gsap.to(loop, { timeScale: (v < 0 ? -1 : 1) * (1 + Math.min(6, Math.abs(v) / 400)), duration: 0.3, overwrite: true }); gsap.to(loop, { timeScale: v < 0 ? -1 : 1, duration: 1.2, delay: 0.3 }); }
  });
  gsap.fromTo('.band', { rotate: -8 }, { rotate: -2, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ---------- trust ---------- */
  $$('.facts b[data-n]').forEach((b) => {
    const o = { v: 0 };
    gsap.to(o, { v: +b.dataset.n, duration: 1.6, ease: 'power3.out', onUpdate: () => { b.textContent = Math.round(o.v); }, scrollTrigger: { trigger: '.facts', start: 'top 80%' } });
  });
  gsap.from('.facts li', { y: 50, opacity: 0, duration: 1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: '.facts', start: 'top 85%' } });
  $$('.tcard').forEach((c, i, all) => {
    gsap.fromTo($('img', c), { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from($('figcaption', c), { y: 80, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 60%' } });
    if (all[i + 1] && !MOB()) gsap.to(c, { scale: 0.9, filter: 'brightness(.45)', ease: 'none', scrollTrigger: { trigger: all[i + 1], start: 'top bottom', end: 'top top+=96', scrub: true } });
  });
  gsap.from('.tcard--svc', { clipPath: 'inset(20% 10% 0% 10% round 24px)', ease: 'none', scrollTrigger: { trigger: '.tcard--svc', start: 'top bottom', end: 'top 30%', scrub: true } });

  /* ---------- form: shutter slices ---------- */
  gsap.to('.shutter i', { scaleY: 0, ease: 'power2.inOut', stagger: 0.1, scrollTrigger: { trigger: '.visit', start: 'top 90%', end: 'top 15%', scrub: true } });
  gsap.from('.vform', { y: 120, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.vform', start: 'top 85%' } });

  /* ---------- footer reveal ---------- */
  gsap.from('.ftr__word', { yPercent: 40, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.ftr', start: 'top 75%' } });

  headerInit(); calcInit(); formInit(); footerInit();

  /* ================= functions ================= */
  /* ---------- header states ---------- */
  function headerInit() {
  const hdr = $('.hdr'), pill = $('.pill');
  ScrollTrigger.create({ start: () => innerHeight * 0.6, end: 'max', onToggle: (s) => { hdr.classList.toggle('is-solid', s.isActive); pill.classList.toggle('is-on', s.isActive); } });
  ['.kits', '.visit'].forEach((sel) => ScrollTrigger.create({ trigger: sel, start: 'top top+=40', end: 'bottom top+=40', toggleClass: { targets: hdr, className: 'is-light' } }));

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
    const out = { a: 8, b: 10, s: 23800, x1: 320, x2: 400 };
    const payEl = $('.calc__pay'), svEl = $('.calc__sv'), seg = $('.r-seg'), kn = $('.calc__kn'), ks = $('.calc__ks');
    const draw = () => {
      const a = Math.round(out.a), b = Math.round(out.b);
      payEl.textContent = a === b ? a : a + '–' + b;
      svEl.textContent = fmt(Math.round(out.s / 100) * 100);
      seg.setAttribute('x1', out.x1); seg.setAttribute('x2', Math.max(out.x1 + 1, out.x2));
    };
    let lastKit = -1;
    const run = (bill) => {
      const ki = bill <= 2500 ? 0 : bill <= 5000 ? 1 : 2, kit = kits[ki], r = reg.value;
      const save = Math.min(bill * 12, kit.kw * (r ? (WEAK.includes(r) ? 1000 : 1150) : 1100) * 4.32);
      const y1 = Math.round(kit.lo * 1000 / save), y2 = Math.round(kit.hi * 1000 / save);
      gsap.to(out, { a: y1, b: y2, s: save, x1: Math.min(25, y1) / 25 * 1000, x2: Math.min(25, y2) / 25 * 1000, duration: RM ? 0 : 0.7, ease: 'expo.out', onUpdate: draw });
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
    run(2400);
  }

  function formInit() {
    const f = $('.vform'), reg = $('#f-reg'), bill = $('#f-bill'), tel = $('#f-tel');
    bill.addEventListener('input', () => { bill.dataset.touched = '1'; const n = bill.value.replace(/\D/g, ''); bill.value = n ? fmt(+n) : ''; });
    const digits = () => { let d = tel.value.replace(/\D/g, ''); if (d.startsWith('380')) d = d.slice(3); else if (d.startsWith('0')) d = d.slice(1); return d.slice(0, 9); };
    const mask = (d) => { const p = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean); return '+380' + (p.length ? ' ' + p.join(' ') : ' '); };
    tel.addEventListener('focus', () => { if (!tel.value) tel.value = '+380 '; });
    tel.addEventListener('input', () => { tel.value = mask(digits()); });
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
    const m = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, r: 0, tr: 200, last: 0, vis: false };
    st.addEventListener('pointermove', (e) => { const b = st.getBoundingClientRect(); m.tx = (e.clientX - b.left) / b.width; m.ty = (e.clientY - b.top) / b.height; m.last = performance.now(); m.tr = MOB() ? 160 : 280; });
    new IntersectionObserver(([en]) => { m.vis = en.isIntersecting; }).observe(st);
    gsap.ticker.add(() => {
      if (!m.vis) return;
      const now = performance.now();
      if (now - m.last > 2500) { const t = now / 1000; m.tx = 0.5 + Math.sin(t * 0.5) * 0.36; m.ty = 0.26 + Math.sin(t * 0.9) * 0.1; m.tr = MOB() ? 120 : 210; }
      m.x += (m.tx - m.x) * 0.1; m.y += (m.ty - m.y) * 0.1; m.r += (m.tr - m.r) * 0.06;
      st.style.setProperty('--fx', m.x * 100 + '%'); st.style.setProperty('--fy', m.y * 100 + '%'); st.style.setProperty('--fr', m.r.toFixed(1));
    });
  }
})();
