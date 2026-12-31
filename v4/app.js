/* StillOn v4 · daylight */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(pointer: fine)').matches;
  const MOB = () => innerWidth <= 640;
  const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  gsap.registerPlugin(ScrollTrigger, SplitText);

  /* ---------- regions ---------- */
  const REG = ['Cherkasy', 'Chernihiv', 'Chernivtsi', 'Dnipropetrovsk', 'Donetsk', 'Ivano-Frankivsk', 'Kharkiv', 'Kherson', 'Khmelnytskyi', 'Kirovohrad', 'Kyiv', 'Kyiv region', 'Luhansk', 'Lviv', 'Mykolaiv', 'Odesa', 'Poltava', 'Rivne', 'Sumy', 'Ternopil', 'Vinnytsia', 'Volyn', 'Zakarpattia', 'Zaporizhzhia', 'Zhytomyr'];
  const WEAK = ['Volyn', 'Rivne', 'Lviv', 'Ternopil', 'Ivano-Frankivsk', 'Zakarpattia', 'Chernivtsi', 'Zhytomyr', 'Chernihiv', 'Sumy'];
  ['#c-reg', '#f-reg'].forEach((id) => { const s = $(id); REG.forEach((r) => s.add(new Option(r, r))); });

  /* ---------- date and time in the header ---------- */
  const D = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'], M = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const tick = () => { const d = new Date(); $('.clock__d').textContent = `${D[d.getDay()]} ${d.getDate()} ${M[d.getMonth()]}`; $('.clock__t').textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  tick(); setInterval(tick, 15000);

  /* ---------- smooth scroll + anchors ---------- */
  let lenis = null;
  if (!RM) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 0.95 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const goTo = (el) => {
    if (!el) return;
    const land = () => el.focus({ preventScroll: true });
    const off = el.tagName === 'SECTION' ? 0 : -($('.hdr').offsetHeight + 24);
    if (lenis) lenis.scrollTo(el, { offset: off, duration: 1.6, easing: (x) => 1 - Math.pow(1 - x, 4), onComplete: land });
    else { el.scrollIntoView(); land(); }
  };
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { const id = a.getAttribute('href'); if (id.length < 2) return; e.preventDefault(); goTo($(id)); }));

  /* ---------- cursor: a small dot; a label disc beside the pointer over the slider ---------- */
  const cur = $('.cur'), curT = $('.cur__t');
  if (FINE && !RM) {
    const p = { x: innerWidth / 2, y: innerHeight / 2 }, c = { ...p };
    addEventListener('pointermove', (e) => { p.x = e.clientX; p.y = e.clientY; }, { passive: true });
    gsap.ticker.add(() => { c.x += (p.x - c.x) * 0.25; c.y += (p.y - c.y) * 0.25; cur.style.transform = `translate(${c.x}px,${c.y}px)`; });
    document.addEventListener('pointerover', (e) => {
      const l = e.target.closest('a, button, select, input, label');
      const drag = e.target.closest('.sl');
      cur.classList.toggle('is-link', !!l);
      cur.classList.toggle('is-big', !l && !!drag);
      curT.textContent = drag ? 'Drag' : '';
    });
    $$('.btn--lg, .hdr .btn').forEach((b) => {
      const qx = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'power3' }), qy = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'power3' });
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * 0.2); qy((e.clientY - r.top - r.height / 2) * 0.3); });
      b.addEventListener('pointerleave', () => { qx(0); qy(0); });
    });
  }

  /* ---------- rain (hero storm and outage) ---------- */
  function rainInit(cv) {
    const ctx = cv.getContext('2d'); let drops = [], raf = 0, on = false, W = 0, H = 0;
    const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); drops = Array.from({ length: MOB() ? 90 : 220 }, () => ({ x: Math.random() * W, y: Math.random() * H, l: 10 + Math.random() * 18, v: 9 + Math.random() * 9 })); };
    const frame = () => {
      ctx.clearRect(0, 0, W, H); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; ctx.beginPath();
      drops.forEach((d) => { ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.l * 0.18, d.y + d.l); d.y += d.v; d.x -= d.v * 0.18; if (d.y > H) { d.y = -20; d.x = Math.random() * (W + 100); } });
      ctx.stroke(); raf = requestAnimationFrame(frame);
    };
    addEventListener('resize', size); size();
    return { start() { if (on || RM) return; on = true; size(); cancelAnimationFrame(raf); frame(); }, stop() { on = false; setTimeout(() => { if (!on) cancelAnimationFrame(raf); }, 1000); }, pause() { on = false; cancelAnimationFrame(raf); } };
  }

  /* ---------- hero: an example day played in a loop (illustration, not live data) ---------- */
  const hero = $('.hero'), kwEl = $('.kw'), spark = $('.spark__p'), sparkG = $('.spark__g'), demoSr = $('.demo__sr'), batEl = $('.bat'), stEl = $('.wid__st'), modeEl = $('.wid__mode'), hourEl = $('.demo__h');
  const heroRain = rainInit($('.rain--hero'));
  let storm = false, day = 12;
  const sun = (h) => Math.max(0, Math.sin(((h - 6) / 13) * Math.PI)) * 7.6;
  const curve = (h) => sun(h) * (storm ? 0.22 : 1);
  const batAt = (h) => cl(Math.round(h <= 17 ? 45 + (h - 6) * 5 : 100 - (h - 17) * 10), 20, 100);
  const pt = (i) => `${(i / 32 * 160).toFixed(1)} ${(40 - curve(6 + i / 2) / 8 * 36).toFixed(1)}`;
  const drawSpark = () => {
    let d = '', g = ''; for (let i = 0; i <= 32; i++) { g += `${i ? 'L' : 'M'}${pt(i)} `; if (6 + i / 2 <= day) d += `${i ? 'L' : 'M'}${pt(i)} `; }
    spark.setAttribute('d', d); sparkG.setAttribute('d', g);
  };
  const playDay = () => {
    const kw = curve(day), b = storm ? cl(Math.round(80 - (day - 6) * 3), 20, 100) : batAt(day);
    kwEl.textContent = kw.toFixed(1); batEl.textContent = b;
    hourEl.textContent = String(Math.floor(day)).padStart(2, '0') + (day % 1 ? ':30' : ':00');
    stEl.textContent = storm ? 'Grid off · on battery' : kw > 0.3 ? 'Grid on · battery charging' : (day < 12 ? 'Night' : 'Evening') + ' · on battery';
    drawSpark();
  };
  playDay();
  if (!RM) setInterval(() => { if (document.hidden) return; day += 0.5; if (day > 22) day = 6; playDay(); }, 2000);

  /* Sunny / Storm: the same street darkens, rain falls, one flash */
  const togInk = $('.tog__ink'), togB = $$('.tog__b');
  const placeInk = () => { const b = togB.find((x) => x.classList.contains('is-on')); togInk.style.width = b.offsetWidth + 'px'; togInk.style.transform = `translateX(${b.offsetLeft - 3}px)`; };
  requestAnimationFrame(placeInk); addEventListener('resize', placeInk); document.fonts.ready.then(placeInk);
  togB.forEach((b) => b.addEventListener('click', () => {
    const s = b.dataset.w === 'storm'; if (s === storm) return; storm = s;
    togB.forEach((x) => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
    placeInk(); hero.classList.toggle('is-storm', s);
    if (s) { heroRain.start(); if (!RM) gsap.timeline().to('.hero__flash', { opacity: 0.4, duration: 0.05, delay: 0.5 }).to('.hero__flash', { opacity: 0, duration: 0.6, ease: 'power2.out' }); }
    else heroRain.stop();
    modeEl.textContent = s ? 'Roof output · storm' : 'Roof output';
    playDay();
    demoSr.textContent = s ? `Storm: roof output ${kwEl.textContent} kW, the house runs on the battery.` : `Sunny: roof output ${kwEl.textContent} kW.`;
    if (!RM) gsap.fromTo('.demo__big', { y: 8, opacity: 0.4 }, { y: 0, opacity: 1, duration: 0.7, ease: 'expo.out', stagger: 0.06 });
  }));
  new IntersectionObserver(([en]) => { if (!en.isIntersecting) heroRain.pause(); else if (storm) heroRain.start(); }).observe(hero);

  /* ---------- header: nav ink, colour over light/dark sections ---------- */
  const hdr = $('.hdr'), pill = $('.pill'), ink = $('.nav__ink'), navA = $$('.nav a');
  const moveInk = (a) => { if (!a || !a.offsetWidth) { ink.style.width = '0px'; return; } ink.style.width = a.offsetWidth + 'px'; ink.style.transform = `translateX(${a.offsetLeft}px)`; };
  const setNav = (id) => { navA.forEach((a) => a.classList.toggle('is-on', a.getAttribute('href') === id)); moveInk(navA.find((a) => a.classList.contains('is-on'))); };
  requestAnimationFrame(() => moveInk(navA[0])); document.fonts.ready.then(() => moveInk(navA.find((a) => a.classList.contains('is-on'))));
  navA.forEach((a) => { a.addEventListener('pointerenter', () => moveInk(a)); a.addEventListener('focus', () => moveInk(a)); a.addEventListener('blur', () => moveInk(navA.find((x) => x.classList.contains('is-on')))); });
  $('.nav').addEventListener('pointerleave', () => moveInk(navA.find((a) => a.classList.contains('is-on'))));
  const headerInit = () => {
    const solid = (on) => { hdr.classList.toggle('is-solid', on); pill.classList.toggle('is-on', on); };
    ScrollTrigger.create({ trigger: '.hero', start: 'bottom top+=72', onEnter: () => solid(true), onLeaveBack: () => solid(false) });
    [['#top', '.hero'], ['#how', '.how'], ['#outage', '.out'], ['#kits', '.kits'], ['#proof', '.proof'], ['#proof', '.steps'], [null, '.visit']].forEach(([id, sel]) =>
      ScrollTrigger.create({ trigger: sel, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => s.isActive && setNav(id) }));
    ['.out__card', '.sl', '.ftr'].forEach((sel) => ScrollTrigger.create({ trigger: sel, start: 'top top+=72', end: 'bottom top+=40', toggleClass: { targets: hdr, className: 'is-ondark' } }));
    ScrollTrigger.create({ trigger: '.visit', start: 'top 70%', onEnter: () => pill.classList.add('is-off'), onLeaveBack: () => pill.classList.remove('is-off') });
  };

  /* ---------- outage switch (works with or without motion) ---------- */
  const outS = $('.out'), sw = $('.sw__b'), swS = $('.sw__s'), msEl = $('.out__ms'), msg = $('.out__msg'), stOut = $('.out__st');
  let gridOn = true;
  const outRain = rainInit($('.out .rain'));
  if (!RM) sw.classList.add('is-hint');
  const setGrid = (on) => {
    gridOn = on; sw.classList.remove('is-hint'); sw.setAttribute('aria-checked', on); outS.classList.toggle('is-off', !on);
    swS.textContent = on ? 'on' : 'off'; stOut.textContent = on ? 'Grid on' : 'Grid off · on battery';
    if (!on) {
      outRain.start();
      if (!RM) {
        gsap.timeline().to('.out__flash', { opacity: 0.5, duration: 0.05 }).to('.out__flash', { opacity: 0, duration: 0.5, ease: 'power2.out' });
        gsap.fromTo('.out__panel', { scale: 0.96 }, { scale: 1, duration: 0.6, ease: 'expo.out' });
        const o = { v: 0 }; gsap.to(o, { v: 20, duration: 0.45, ease: 'steps(20)', onUpdate: () => { msEl.textContent = String(Math.round(o.v)).padStart(2, '0'); } });
      } else msEl.textContent = '20';
      msg.textContent = 'Fridge, boiler and router stay on.';
    } else { outRain.stop(); msEl.textContent = '–'; msg.textContent = 'Grid back. The battery recharges.'; }
  };
  sw.addEventListener('click', () => setGrid(!gridOn));
  new IntersectionObserver(([en]) => { if (!en.isIntersecting) outRain.pause(); else if (!gridOn) outRain.start(); }).observe(outS);
  $$('.row__bd').forEach((b) => { b.inert = true; });

  if (RM) { gsap.set('.bc', { transformPerspective: 1100, rotateY: MOB() ? -10 : -20 }); sliderInit(); calcInit(); formInit(); headerInit(); return; }

  /* ---------- preloader → hero intro → hero scroll ---------- */
  const pre = $('.pre');
  const heroScroll = () => {
    const htl = gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 } });
    htl.to('.hero__card', { scale: 0.9, ease: 'none' }, 0)
      .to('.hero__sky img, .hero__house img', { yPercent: 10, ease: 'none' }, 0);
    $$('.hero__word span').forEach((s, i) => htl.to(s, { yPercent: -60 - Math.abs(i - 3) * 18, xPercent: (i - 3) * 22, ease: 'none' }, 0));
    gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: '40% top', scrub: 0.4 } })
      .to('.hero__bl', { y: -90, opacity: 0, ease: 'power2.in' }, 0)
      .to('.demo', { y: -130, opacity: 0, ease: 'power2.in' }, 0);
  };
  const heroIn = () => {
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .from('.hero__layer img', { scale: 1.18, duration: 2.2 }, 0)
      .from('.hero__word span', { y: (i, el) => el.offsetHeight * 1.05, duration: 1.4, stagger: 0.05 }, 0.15)
      .from('.hero__eye, .hero__h, .hero__cta', { y: 40, opacity: 0, duration: 1.1, stagger: 0.08 }, 0.45)
      .from('.demo > *', { y: 30, opacity: 0, duration: 1.1, stagger: 0.06 }, 0.75)
      .from('.hdr > :not(.hdr__cta)', { y: -20, opacity: 0, duration: 0.9, stagger: 0.06, clearProps: 'transform,opacity' }, 0.5);
  };
  let seen = false; try { seen = sessionStorage.getItem('so4') === '1'; sessionStorage.setItem('so4', '1'); } catch (e) {}
  heroScroll();
  if (seen) { pre.remove(); heroIn(); }
  else {
    lenis && lenis.stop();
    const n = $('.pre__n'), o = { v: 0 };
    const img = $('.hero__sky img'), ready = (img.decode ? img.decode() : Promise.resolve()).catch(() => {});
    gsap.timeline()
      .to(o, { v: 100, duration: 1.2, ease: 'power2.inOut', onUpdate: () => { n.textContent = Math.round(o.v); } })
      .to('.pre__bar i', { scaleX: 1, duration: 1.2, ease: 'power2.inOut' }, 0)
      .add(() => ready.then(() => gsap.timeline()
        .to(pre, { clipPath: 'inset(0 0 100% 0 round 0 0 40px 40px)', duration: 1, ease: 'expo.inOut' })
        .add(() => { heroIn(); lenis && lenis.start(); }, '-=.75')
        .add(() => pre.remove())));
  }

  /* hero: layers at different depths follow the pointer (sky and house move together) */
  const depth = [['.hero__sky', 1], ['.hero__word', 3], ['.hero__house', 1], ['.demo', -0.6]].map(([s, k]) => ({ k, x: gsap.quickTo(s, 'xPercent', { duration: 1.2, ease: 'power3' }), y: gsap.quickTo(s, 'yPercent', { duration: 1.2, ease: 'power3' }) }));
  if (FINE) hero.addEventListener('pointermove', (e) => { const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5; depth.forEach((d) => { d.x(-nx * d.k); d.y(-ny * d.k * 0.6); }); });

  /* statement + headings */
  document.fonts.ready.then(() => {
    const st = SplitText.create('.stmt__h', { type: 'words', wordsClass: 'w' });
    gsap.to(st.words, { color: '#0F110F', stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.stmt', start: 'top 75%', end: 'bottom 55%', scrub: true } });
    $$('.how__h, .kits__h, .steps__h, .visit__h').forEach((el, i) => {
      SplitText.create(el, { type: 'words', mask: 'words', wordsClass: 'tw', autoSplit: true, onSplit: (s) => { s.masks.forEach((m) => m.classList.add('tw-mask')); return gsap.from(s.words, { yPercent: 115, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 55%', scrub: true } }); } });
    });
    ScrollTrigger.refresh();
  });
  /* a calm rise: position eases, opacity is linear and finishes early, so nothing pops */
  const rise = (t, trigger, start, end, y, opEnd, extra = {}) => {
    gsap.from(t, { y, ease: 'power2.out', stagger: extra.stagger || 0, ...extra.from, scrollTrigger: { trigger, start, end, scrub: true } });
    gsap.from(t, { opacity: 0, ease: 'none', stagger: extra.stagger || 0, scrollTrigger: { trigger, start, end: opEnd, scrub: true } });
  };
  rise('.stmt__row > *', '.stmt__row', 'top 95%', 'top 70%', 50, 'top 82%');

  /* running line: drifts on its own, speeds up with scroll velocity */
  const runT = gsap.to('.run__t', { xPercent: -50, duration: 30, ease: 'none', repeat: -1 });
  ScrollTrigger.create({ trigger: '.run', start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? runT.play() : runT.pause()), onUpdate: (s) => { runT.timeScale(1 + Math.min(Math.abs(s.getVelocity()) / 250, 5)); gsap.to(runT, { timeScale: 1, duration: 0.8, overwrite: true }); } });

  /* bento: three cards stand sideways, looking right to left. Each has its own perspective,
     so all three turn by the same angle; they swing in from a steeper angle and settle. */
  const SIDE = () => (MOB() ? -10 : -20);
  gsap.set('.bc', { transformPerspective: 1100, rotateY: SIDE(), transformOrigin: '50% 50%' });
  const swing = (cards, trigger, start, end) => {
    gsap.from(cards, { rotateY: MOB() ? -40 : -62, x: MOB() ? 30 : 56, y: 60, stagger: 0.12, ease: 'power2.out', scrollTrigger: { trigger, start, end, scrub: 0.6 } });
  };
  if (MOB()) $$('.bc').forEach((c) => swing(c, c.parentNode, 'top 95%', 'top 70%'));
  else swing('.bc', '.bento', 'top 92%', 'top 40%');
  gsap.from('.bcw', { opacity: 0, ease: 'none', stagger: 0.12, scrollTrigger: { trigger: '.bento', start: 'top 95%', end: 'top 80%', scrub: true } });
  gsap.to('.ring__fg', { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.bc--pine', start: 'top 80%', end: 'top 35%', scrub: true } });
  gsap.fromTo('.bc--photo img', { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.bento', start: 'top bottom', end: 'bottom top', scrub: true } });
  $$('.wave path').forEach((p) => { const L = p.getTotalLength(); gsap.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.bc--sage', start: 'top 80%', end: 'top 35%', scrub: true } }); });
  $$('.bc__big b[data-n]').forEach((b) => { const o = { v: 0 }, n = +b.dataset.n; b.textContent = '0'; gsap.to(o, { v: n, duration: 1.4, ease: 'power2.out', onUpdate: () => { b.textContent = fmt(o.v); }, scrollTrigger: { trigger: b.closest('.bcw'), start: 'top 80%', once: true } }); });
  if (FINE) $$('.bc').forEach((c) => {
    c.addEventListener('pointerenter', () => gsap.to(c, { rotateY: -10, z: 24, duration: 0.9, ease: 'expo.out', overwrite: false }));
    c.addEventListener('pointerleave', () => gsap.to(c, { rotateY: SIDE(), z: 0, duration: 0.9, ease: 'expo.out', overwrite: false }));
  });

  /* how it works: cards slide, the centred one grows, the last one rests before the pin lets go */
  const track = $('.how__track'), hcs = $$('.hc'), hbar = $('.how__bar i'), hcur = $('.how__cur');
  const dist = () => track.scrollWidth - innerWidth;
  const hTween = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '.how', start: 'top top', end: () => '+=' + (dist() * (MOB() ? 1.5 : 1.2) + innerHeight * 0.35), pin: '.how__pin', scrub: true, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: (s) => { const p = Math.min(1, s.progress / 0.8); hbar.style.transform = `scaleX(${p})`; hcur.textContent = '0' + (Math.min(2, Math.round(p * 2)) + 1); } }
  }).to(track, { x: () => -dist(), duration: 1 }).to({}, { duration: 0.25 });
  hcs.forEach((c) => {
    const ca = { trigger: c, containerAnimation: hTween, scrub: true };
    gsap.fromTo(c, { scale: 0.84, rotate: 2.5 }, { scale: 1, rotate: 0, ease: 'power2.out', scrollTrigger: { ...ca, start: 'left right', end: 'center center' } });
    gsap.to(c, { scale: 0.84, rotate: -2.5, ease: 'power2.in', immediateRender: false, scrollTrigger: { ...ca, start: 'center center', end: 'right left' } });
    gsap.fromTo($('img', c), { xPercent: -8 }, { xPercent: 8, ease: 'none', scrollTrigger: { ...ca, start: 'left right', end: 'right left' } });
    gsap.from($$('.hc__t > *', c), { y: 70, opacity: 0, stagger: 0.08, ease: 'power2.out', scrollTrigger: { ...ca, start: 'left 85%', end: 'left 30%' } });
  });
  rise('.how__hd > *', '.how', 'top 85%', 'top 30%', 40, 'top 65%', { stagger: 0.08 });

  /* outage: the card opens; the switch waits for you */
  gsap.fromTo('.out__card', { clipPath: 'inset(10% 1.5% 0% 1.5% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', ease: 'none', scrollTrigger: { trigger: '.out', start: 'top bottom', end: 'top 15%', scrub: true } });
  gsap.fromTo('.out__img', { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1, ease: 'none', scrollTrigger: { trigger: '.out', start: 'top bottom', end: 'bottom top', scrub: true } });
  rise('.out__ui > *, .out__panel', '.out', 'top 70%', 'top 20%', 60, 'top 50%', { stagger: 0.1 });
  rise('.out__mini', '.out', 'top 40%', 'top 0%', 80, 'top 25%', { from: { rotate: 4 } });

  /* kits, steps, form, footer */
  rise('.calc', '.kits', 'top 85%', 'top 35%', 100, 'top 65%');
  rise('.row', '.rows', 'top 95%', 'top 55%', 60, 'top 80%', { stagger: 0.1 });
  rise('.st__i', '.st', 'top bottom', 'top 55%', 120, 'top 78%', { stagger: 0.08 });
  rise('.vform', '.visit', 'top 85%', 'top 20%', 140, 'top 60%', { from: { rotate: 1.5 } });
  $$('.ftr__word span').forEach((s, i) => gsap.from(s, { yPercent: 100 + Math.abs(i - 3) * 18, xPercent: (i - 3) * 22, ease: 'power2.out', scrollTrigger: { trigger: '.ftr__word', start: 'top bottom', endTrigger: '.ftr', end: 'bottom bottom', scrub: true } }));
  const lean = $$('.st__i figure').map((el) => gsap.quickTo(el, 'skewY', { duration: 0.5, ease: 'power3' }));
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => { const k = cl(s.getVelocity() / -400, -3, 3); lean.forEach((q) => q(k)); } });

  sliderInit(); calcInit(); formInit(); headerInit();

  /* ================= functions ================= */
  function sliderInit() {
    const sl = $('.sl'), slides = $$('.sl__s'), dots = $$('.sl__dot');
    let i = 0, prog = 0, run = null, inView = false, hold = false, auto = true;
    const bar = (k, v) => dots[k].querySelector('i').style.setProperty('--p', v);
    const go = (n, dir = 1, user = false) => {
      if (user) auto = false;
      if (n === i) return;
      if (run) run.progress(1);
      const a = slides[i], b = slides[n];
      dots.forEach((d, k) => { d.classList.toggle('is-on', k === n); if (k === n) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); bar(k, k < n ? 1 : 0); });
      b.classList.add('is-on'); a.classList.remove('is-on');
      i = n; prog = 0;
      if (RM) return;
      a.classList.add('is-on'); gsap.set(b, { zIndex: 2 }); gsap.set(a, { zIndex: 1 });
      run = gsap.timeline({ defaults: { ease: 'power3.inOut' }, onComplete: () => { a.classList.remove('is-on'); gsap.set([a, b], { clearProps: 'zIndex,clipPath' }); gsap.set($('img', a), { xPercent: 0 }); run = null; } });
      run.fromTo(b, { clipPath: dir > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 1.3 })
        .fromTo($('img', b), { scale: 1.25, xPercent: 8 * dir }, { scale: 1, xPercent: 0, duration: 1.6, ease: 'power3.out' }, 0)
        .to($('img', a), { xPercent: -12 * dir, duration: 1.3 }, 0)
        .fromTo($$('.sl__t > *', b), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.08, ease: 'expo.out' }, 0.5);
      if ($('.wid', b)) run.fromTo($('.wid', b), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'expo.out' }, 0.6).fromTo($$('.bars i', b), { '--g': 0 }, { '--g': 1, duration: 1.2, stagger: 0.08, ease: 'expo.out' }, 0.7);
    };
    dots.forEach((d, n) => d.addEventListener('click', () => go(n, n > i ? 1 : -1, true)));
    if (!RM) gsap.ticker.add((t, dt) => {
      if (!auto || !inView || hold || run) return;
      prog += dt / 12000; bar(i, Math.min(1, prog));
      if (prog >= 1) go((i + 1) % slides.length, 1);
    });
    new IntersectionObserver(([en]) => { inView = en.isIntersecting; }, { threshold: 0.4 }).observe(sl);
    sl.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hold = true; }); sl.addEventListener('pointerleave', () => { hold = false; });
    sl.addEventListener('focusin', () => { hold = true; }); sl.addEventListener('focusout', () => { hold = false; });
    sl.addEventListener('dragstart', (e) => e.preventDefault());
    let sx = null;
    sl.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; sx = e.clientX; if (e.pointerType !== 'mouse') auto = false; });
    sl.addEventListener('pointermove', (e) => { if (sx === null || run || RM) return; gsap.to($('img', slides[i]), { xPercent: cl((e.clientX - sx) / innerWidth * 12, -6, 6), duration: 0.4, ease: 'power3', overwrite: true }); });
    addEventListener('pointerup', (e) => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) go((i + (dx < 0 ? 1 : slides.length - 1)) % slides.length, dx < 0 ? 1 : -1, true); else if (!RM) gsap.to($('img', slides[i]), { xPercent: 0, duration: 0.6, ease: 'expo.out' }); });
    sl.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go((i + 1) % slides.length, 1, true); if (e.key === 'ArrowLeft') go((i + slides.length - 1) % slides.length, -1, true); });
    if (RM) return;
    gsap.fromTo('.sl', { clipPath: 'inset(7% 1.5% 0% 1.5% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', ease: 'none', scrollTrigger: { trigger: '.proof', start: 'top bottom', end: 'top 10%', scrub: true } });
    ScrollTrigger.create({ trigger: '.proof', start: 'top 50%', once: true, onEnter: () => gsap.fromTo('.sl__s.is-on .bars i', { '--g': 0 }, { '--g': 1, duration: 1.4, stagger: 0.1, ease: 'expo.out' }) });
  }

  function pickKit(name) { const k = $('.vform__kit'); k.hidden = false; $('b', k).textContent = name; }

  function calcInit() {
    const inp = $('#c-bill'), rng = $('#c-range'), reg = $('#c-reg'), rows = $$('.row');
    const kits = [{ n: 'Balance', kw: 5, lo: 180, hi: 230 }, { n: 'Autonomy', kw: 10, lo: 380, hi: 520 }, { n: 'Max', kw: 15, lo: 540, hi: 650 }];
    const out = RM ? { a: 8, b: 10, s: 23800 } : { a: 25, b: 25, s: 0 };
    const payEl = $('.calc__pay'), svEl = $('.calc__sv'), live = $('#calc-live'), kn = $('.calc__kn'), ks = $('.calc__ks'), gk = $('.calc__gk'), res = $('.calc__res');
    let armed = RM, liveT = 0, open = -1, cur = kits[0];
    const yrs = (a, b) => (a > 25 ? '25+' : a === b ? a : a + '–' + b);
    const draw = () => { const a = Math.round(out.a), b = Math.round(out.b); payEl.textContent = yrs(a, b); svEl.textContent = fmt(Math.round(out.s / 100) * 100); };
    const calcKit = (kit, bill) => { const r = reg.value, save = Math.min(bill * 12, kit.kw * (r ? (WEAK.includes(r) ? 1000 : 1150) : 1100) * 4.32); return { save, y1: Math.round(kit.lo * 1000 / save), y2: Math.round(kit.hi * 1000 / save) }; };
    const openRow = (n) => {
      if (n === open) return;
      rows.forEach((r, k) => {
        const on = k === n, bd = $('.row__bd', r);
        r.classList.toggle('is-on', on); $('.row__hd', r).setAttribute('aria-expanded', on); bd.inert = !on;
        if (RM) bd.style.height = on ? 'auto' : '0px';
        else gsap.to(bd, { height: on ? 'auto' : 0, duration: 0.9, ease: 'expo.inOut', overwrite: true, onComplete: on ? () => ScrollTrigger.refresh() : null });
      });
      open = n;
    };
    const run = (bill) => {
      const ki = bill <= 2500 ? 0 : bill <= 5000 ? 1 : 2, kit = kits[ki]; cur = kit;
      const { save, y1, y2 } = calcKit(kit, bill);
      rows.forEach((row, k) => { const c = calcKit(kits[k], bill); $('.row__pay', row).textContent = c.y1 > 25 ? `More than 25 years to pay back on your ${fmt(bill)} UAH bill` : `About ${yrs(c.y1, c.y2)} years to pay back on your ${fmt(bill)} UAH bill`; });
      const go = () => gsap.to(out, { a: y1, b: y2, s: save, duration: RM ? 0 : armed ? 0.7 : 2, ease: armed ? 'expo.out' : 'expo.inOut', overwrite: true, onUpdate: draw });
      if (armed) go(); else ScrollTrigger.create({ trigger: '.calc', start: 'top 70%', once: true, onEnter: () => { go(); armed = true; } });
      kn.textContent = kit.n; gk.textContent = kit.n; ks.textContent = `${kit.kw} kW · ${kit.lo}–${kit.hi}k UAH`;
      res.classList.remove('is-stale');
      openRow(ki);
      rng.style.setProperty('--p', ((cl(bill, 500, 8000) - 500) / 7500 * 100) + '%');
      rng.setAttribute('aria-valuetext', fmt(bill) + ' UAH');
      clearTimeout(liveT); liveT = setTimeout(() => { live.textContent = `Up to ${fmt(Math.round(save / 100) * 100)} UAH a year off your bills. With the ${kit.n} kit it pays back in ${y1 > 25 ? 'more than 25' : y1 === y2 ? y1 : y1 + ' to ' + y2} years.`; }, 700);
    };
    const num = () => +inp.value.replace(/\D/g, '') || 0;
    const syncBill = () => { const fb = $('#f-bill'); if (!fb.dataset.touched) fb.value = fmt(num() || 2400); };
    rng.addEventListener('input', () => { inp.value = fmt(rng.value); run(+rng.value); });
    rng.addEventListener('change', syncBill);
    inp.addEventListener('input', () => {
      const pos = inp.selectionStart, before = inp.value.slice(0, pos).replace(/\D/g, '').length, n = num();
      inp.value = n ? fmt(n) : '';
      let k = 0, j = 0; for (; j < inp.value.length && k < before; j++) if (/\d/.test(inp.value[j])) k++;
      inp.setSelectionRange(j, j);
      if (n >= 100) { rng.value = cl(n, 500, 8000); run(n); } else res.classList.add('is-stale');
    });
    inp.addEventListener('blur', () => { if (num() < 100) { inp.value = '2,400'; rng.value = 2400; run(2400); } syncBill(); });
    const fReg = $('#f-reg'); fReg.addEventListener('change', () => { fReg.dataset.touched = '1'; });
    reg.addEventListener('change', () => { run(num() || 2400); if (!fReg.dataset.touched) fReg.value = reg.value; });
    $('.calc__go').addEventListener('click', () => { pickKit(cur.n); syncBill(); });
    rows.forEach((r, k) => {
      $('.row__hd', r).addEventListener('click', () => openRow(open === k ? -1 : k));
      $('.row__btn', r).addEventListener('click', () => { pickKit(r.dataset.kit); syncBill(); });
    });
    draw(); run(2400);
  }

  function formInit() {
    const f = $('.vform'), bill = $('#f-bill'), tel = $('#f-tel');
    let tried = false;
    bill.addEventListener('input', () => { bill.dataset.touched = '1'; const n = bill.value.replace(/\D/g, ''); bill.value = n ? fmt(+n) : ''; });
    const digits = () => { let d = tel.value.replace(/\D/g, ''); if (d.startsWith('380')) d = d.slice(3); else if (d.startsWith('0')) d = d.slice(1); return d.slice(0, 9); };
    const mask = (d) => { const p = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean); return '+380' + (p.length ? ' ' + p.join(' ') : ' '); };
    tel.addEventListener('focus', () => { if (!tel.value) tel.value = '+380 '; });
    tel.addEventListener('input', () => {
      const pos = tel.selectionStart, before = tel.value.slice(0, pos).replace(/\D/g, '').replace(/^380/, '').length, atEnd = pos === tel.value.length;
      tel.value = mask(digits()); if (atEnd) return;
      let n = 0, i = 5; for (; i < tel.value.length && n < before; i++) if (/\d/.test(tel.value[i])) n++;
      tel.setSelectionRange(i, i);
    });
    tel.addEventListener('input', () => { if (tried) checkTel(); });
    const bad = (el, m) => { const v = el.closest('.vf'); v.classList.toggle('is-bad', !!m); el.setAttribute('aria-invalid', m ? 'true' : 'false'); $('.vf__err', v).textContent = m || ''; return !!m; };
    const checkTel = () => bad(tel, digits().length === 9 ? '' : 'Enter 9 digits after +380.');
    tel.addEventListener('blur', () => { if (!digits().length) tel.value = ''; if (tried) checkTel(); });
    f.addEventListener('submit', (e) => {
      e.preventDefault(); tried = true;
      if (checkTel()) { tel.focus(); return; }
      const done = $('.done'); $('.done__tel').textContent = mask(digits());
      const show = () => { f.hidden = true; done.hidden = false; $('#h-done').focus({ preventScroll: true }); };
      if (RM) return show();
      gsap.timeline()
        .to('.vform > *', { y: -20, opacity: 0, duration: 0.35, stagger: 0.05, ease: 'power2.in' })
        .add(show)
        .from('.done__h', { yPercent: 60, opacity: 0, duration: 0.9, ease: 'expo.out' })
        .from('.done__st li', { x: -40, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'expo.out' }, '-=.6')
        .from('.done__p', { opacity: 0, duration: 0.6 }, '-=.8');
    });
  }
})();
