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

  /* ---------- live clock in the header ---------- */
  const D = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'], M = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const tick = () => { const d = new Date(); $('.clock__d').textContent = `${D[d.getDay()]} ${d.getDate()} ${M[d.getMonth()]}`; $('.clock__t').textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  tick(); setInterval(tick, 15000);

  /* ---------- smooth scroll + anchors ---------- */
  let lenis = null;
  if (!RM) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const goTo = (el) => {
    if (!el) return;
    const land = () => el.focus({ preventScroll: true });
    if (lenis) lenis.scrollTo(el, { duration: 1.6, easing: (x) => 1 - Math.pow(1 - x, 4), onComplete: land });
    else { el.scrollIntoView(); land(); }
  };
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { const id = a.getAttribute('href'); if (id.length < 2) return; e.preventDefault(); goTo($(id)); }));

  /* ---------- cursor + magnetic buttons ---------- */
  const cur = $('.cur'), curT = $('.cur__t');
  if (FINE && !RM) {
    const p = { x: innerWidth / 2, y: innerHeight / 2 }, c = { ...p };
    addEventListener('pointermove', (e) => { p.x = e.clientX; p.y = e.clientY; }, { passive: true });
    gsap.ticker.add(() => { c.x += (p.x - c.x) * 0.2; c.y += (p.y - c.y) * 0.2; cur.style.transform = `translate(${c.x}px,${c.y}px)`; });
    document.addEventListener('pointerover', (e) => {
      const l = e.target.closest('a, button, select, input, label');
      const drag = e.target.closest('.sl, .how__track');
      cur.classList.toggle('is-link', !!l && !drag);
      cur.classList.toggle('is-big', !l && !!drag);
      curT.textContent = drag ? (e.target.closest('.sl') ? 'Drag' : 'Scroll') : '';
    });
    $$('.btn--lg, .hdr .btn, .tog').forEach((b) => {
      const qx = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'power3' }), qy = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'power3' });
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * 0.22); qy((e.clientY - r.top - r.height / 2) * 0.35); });
      b.addEventListener('pointerleave', () => { qx(0); qy(0); });
    });
  }

  /* ---------- hero widgets: an example day, ticking ---------- */
  const kwEl = $('.kw'), spark = $('.spark__p'), batEl = $('.bat'), stEl = $('.wid__st'), modeEl = $('.wid__mode'), clockS = $('.clock__s');
  let storm = false, kw = 4.2, bat = 86;
  const hist = Array.from({ length: 32 }, (_, i) => 3.6 + Math.sin(i / 4) * 0.5 + Math.random() * 0.2);
  const drawSpark = () => {
    const mx = 6;
    spark.setAttribute('d', hist.map((v, i) => `${i ? 'L' : 'M'}${(i / (hist.length - 1) * 160).toFixed(1)} ${(40 - v / mx * 36).toFixed(1)}`).join(' '));
  };
  drawSpark();
  setInterval(() => {
    const target = storm ? 0.7 : 4.2;
    kw += (target - kw) * 0.35 + (Math.random() - 0.5) * (storm ? 0.15 : 0.35);
    kw = cl(kw, 0.2, 5.6);
    hist.shift(); hist.push(kw); drawSpark();
    kwEl.textContent = kw.toFixed(1);
    bat = cl(bat + (storm ? -0.4 : 0.15), 60, 100); batEl.textContent = Math.round(bat);
  }, 1400);

  /* ---------- hero weather toggle: the storm opens from the switch ---------- */
  const tog = $('.tog'), togInk = $('.tog__ink'), togB = $$('.tog__b');
  const placeInk = () => { const b = togB.find((x) => x.classList.contains('is-on')); togInk.style.width = b.offsetWidth + 'px'; togInk.style.transform = `translateX(${b.offsetLeft - 4}px)`; };
  placeInk(); addEventListener('resize', placeInk);
  togB.forEach((b) => b.addEventListener('click', () => {
    const s = b.dataset.w === 'storm'; if (s === storm) return; storm = s;
    togB.forEach((x) => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
    placeInk();
    const r = $('.hero__card').getBoundingClientRect(), t = tog.getBoundingClientRect();
    const at = `${((t.left + t.width / 2 - r.left) / r.width * 100).toFixed(1)}% ${((t.top + t.height / 2 - r.top) / r.height * 100).toFixed(1)}%`;
    gsap.killTweensOf('.hero__storm');
    if (RM) { gsap.set('.hero__storm', { opacity: s ? 1 : 0, clipPath: 'circle(150% at 50% 50%)' }); }
    else if (s) gsap.fromTo('.hero__storm', { opacity: 1, clipPath: `circle(0% at ${at})` }, { clipPath: `circle(150% at ${at})`, duration: 1.4, ease: 'expo.inOut' });
    else gsap.to('.hero__storm', { clipPath: `circle(0% at ${at})`, duration: 1.1, ease: 'expo.inOut' });
    modeEl.textContent = s ? 'Roof output · storm' : 'Roof output';
    stEl.textContent = s ? 'Grid off · battery on' : 'Grid on · charging';
    clockS.textContent = s ? 'BATTERY ON' : 'ROOF ON';
    if (!RM) gsap.fromTo('.wid', { y: 10 }, { y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.06 });
  }));

  /* ---------- header: colour over light sections, sliding pill ---------- */
  const hdr = $('.hdr'), pill = $('.pill'), ink = $('.nav__ink'), navA = $$('.nav a');
  const moveInk = (a) => { if (!a || !a.offsetWidth) return; ink.style.width = a.offsetWidth + 'px'; ink.style.transform = `translateX(${a.offsetLeft}px)`; };
  const setNav = (id) => { navA.forEach((a) => a.classList.toggle('is-on', a.getAttribute('href') === id)); moveInk(navA.find((a) => a.classList.contains('is-on'))); };
  requestAnimationFrame(() => moveInk(navA[0]));
  navA.forEach((a) => { a.addEventListener('pointerenter', () => moveInk(a)); });
  $('.nav').addEventListener('pointerleave', () => moveInk(navA.find((a) => a.classList.contains('is-on'))));

  /* ---------- the rest needs motion ---------- */
  const headerInit = () => {
    ScrollTrigger.create({ trigger: '.hero', start: 'bottom top+=72', end: 'max', onToggle: (s) => { hdr.classList.toggle('is-solid', s.isActive); pill.classList.toggle('is-on', s.isActive); } });
    [['#top', '.hero'], ['#how', '.how'], ['#outage', '.out'], ['#kits', '.kits'], ['#proof', '.proof']].forEach(([id, sel]) =>
      ScrollTrigger.create({ trigger: sel, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => s.isActive && setNav(id) }));
    ScrollTrigger.create({ trigger: '.visit', start: 'top 70%', end: 'bottom top', toggleClass: { targets: pill, className: 'is-off' } });
  };
  if (RM) { calcInit(); formInit(); headerInit(); return; }

  /* preloader → hero */
  const pre = $('.pre');
  const heroIn = () => {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.hero__card', { scale: 1.06, borderRadius: 0, duration: 1.6 })
      .from('.hero__layer img', { scale: 1.18, duration: 2.2 }, 0)
      .from('.hero__word span', { yPercent: 105, duration: 1.4, stagger: 0.05 }, 0.15)
      .from('.hero__h, .hero__links li, .hero__cta', { y: 40, opacity: 0, duration: 1.1, stagger: 0.07 }, 0.45)
      .from('.wid, .tog', { y: 40, opacity: 0, scale: 0.94, duration: 1.1, stagger: 0.1 }, 0.7)
      .from('.hdr > *', { y: -20, opacity: 0, duration: 0.9, stagger: 0.06 }, 0.5);
  };
  let seen = false; try { seen = sessionStorage.getItem('so4') === '1'; sessionStorage.setItem('so4', '1'); } catch (e) {}
  if (seen) { pre.remove(); heroIn(); }
  else {
    lenis && lenis.stop();
    const n = $('.pre__n'), o = { v: 0 };
    gsap.timeline()
      .to(o, { v: 100, duration: 1.2, ease: 'power2.inOut', onUpdate: () => { n.textContent = Math.round(o.v); } })
      .to('.pre__bar i', { scaleX: 1, duration: 1.2, ease: 'power2.inOut' }, 0)
      .to(pre, { clipPath: 'inset(0 0 100% 0 round 0 0 40px 40px)', duration: 1, ease: 'expo.inOut' }, '+=.1')
      .add(() => { heroIn(); lenis && lenis.start(); }, '-=.75')
      .add(() => pre.remove());
  }

  /* hero: pointer parallax, layers at different depths */
  const hero = $('.hero');
  const depth = [['.hero__sky', 1], ['.hero__storm', 1], ['.hero__word', 3], ['.hero__house', 1], ['.wid--kw', -1.4], ['.wid--bat', -2]].map(([s, k]) => ({ k, x: gsap.quickTo(s, 'xPercent', { duration: 1.2, ease: 'power3' }), y: gsap.quickTo(s, 'yPercent', { duration: 1.2, ease: 'power3' }) }));
  if (FINE) hero.addEventListener('pointermove', (e) => { const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5; depth.forEach((d) => { d.x(-nx * d.k); d.y(-ny * d.k * 0.6); }); });
  // hero on scroll: the card shrinks into the page, the letters drift apart and rise
  const htl = gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 } });
  htl.to('.hero__card', { scale: 0.9, borderRadius: 48, ease: 'none' }, 0)
    .to('.hero__sky img, .hero__house img, .hero__storm img', { yPercent: 12, ease: 'none' }, 0)
    .to('.hero__bl, .tog', { y: -80, opacity: 0, ease: 'power1.in' }, 0)
    .to('.wid--kw', { y: -160, ease: 'none' }, 0).to('.wid--bat', { y: -240, ease: 'none' }, 0);
  $$('.hero__word span').forEach((s, i, a) => htl.to(s, { yPercent: -60 - Math.abs(i - 3) * 18, xPercent: (i - 3) * 22, ease: 'none' }, 0));

  /* statement: words fill from grey to ink as you read */
  document.fonts.ready.then(() => {
    const st = SplitText.create('.stmt__h', { type: 'words', wordsClass: 'w' });
    gsap.to(st.words, { color: '#0F110F', stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.stmt', start: 'top 75%', end: 'bottom 55%', scrub: 0.4 } });
    // every section title: masked word rise tied to scroll
    $$('.how__h, .kits__h, .steps__h, .visit__h').forEach((el, i) => {
      SplitText.create(el, { type: 'words', mask: 'words', autoSplit: true, onSplit: (s) => gsap.from(s.words, { yPercent: 115, rotate: i % 2 ? 4 : -4, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 60%', scrub: 0.6 } }) });
    });
    ScrollTrigger.refresh();
  });
  gsap.from('.stmt__row > *', { y: 50, opacity: 0, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '.stmt__row', start: 'top 95%', end: 'top 70%', scrub: 0.6 } });

  /* running line: moves with scroll, faster with velocity */
  gsap.fromTo('.run__t', { xPercent: 5 }, { xPercent: -45, ease: 'none', scrollTrigger: { trigger: '.run', start: 'top bottom', end: 'bottom top', scrub: 0.5 } });

  /* bento: cards stand up from the floor, the widgets fill */
  gsap.from('.bc', { y: 160, rotateX: 18, opacity: 0, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '.bento', start: 'top bottom', end: 'top 45%', scrub: 0.7 } });
  gsap.to('.ring__fg', { strokeDashoffset: 327 * (1 - 0.86), ease: 'none', scrollTrigger: { trigger: '.bento', start: 'top 70%', end: 'top 25%', scrub: 0.6 } });
  gsap.fromTo('.bc--photo img', { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.bento', start: 'top bottom', end: 'bottom top', scrub: true } });
  $$('.wave path').forEach((p) => { const L = p.getTotalLength(); gsap.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.bc--sage', start: 'top 80%', end: 'top 35%', scrub: 0.6 } }); });
  $$('.bc__big b[data-n]').forEach((b) => { const o = { v: 0 }; gsap.to(o, { v: +b.dataset.n, ease: 'none', onUpdate: () => { b.textContent = Math.round(o.v); }, scrollTrigger: { trigger: '.bento', start: 'top 75%', end: 'top 30%', scrub: 0.6 } }); });
  if (FINE) $$('.bc').forEach((c) => {
    c.addEventListener('pointermove', (e) => { const b = c.getBoundingClientRect(); gsap.to(c, { rotateY: ((e.clientX - b.left) / b.width - 0.5) * 8, rotateX: -((e.clientY - b.top) / b.height - 0.5) * 6, duration: 0.6, ease: 'power3' }); });
    c.addEventListener('pointerleave', () => gsap.to(c, { rotateY: 0, rotateX: 0, duration: 0.9, ease: 'expo.out' }));
  });

  /* how it works: cards slide, the centred one grows */
  const track = $('.how__track'), hcs = $$('.hc'), hbar = $('.how__bar i'), hcur = $('.how__cur');
  const dist = () => track.scrollWidth - innerWidth;
  const hTween = gsap.to(track, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: { trigger: '.how', start: 'top top', end: () => '+=' + dist() * 1.2, pin: '.how__pin', scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: (s) => { hbar.style.transform = `scaleX(${s.progress})`; hcur.textContent = '0' + (Math.min(2, Math.round(s.progress * 2)) + 1); } }
  });
  hcs.forEach((c) => {
    const ca = { trigger: c, containerAnimation: hTween, scrub: true };
    gsap.fromTo(c, { scale: 0.84, rotate: 2.5 }, { scale: 1, rotate: 0, ease: 'power2.out', scrollTrigger: { ...ca, start: 'left right', end: 'center center' } });
    gsap.to(c, { scale: 0.84, rotate: -2.5, ease: 'power2.in', immediateRender: false, scrollTrigger: { ...ca, start: 'center center', end: 'right left' } });
    gsap.fromTo($('img', c), { xPercent: -8 }, { xPercent: 8, ease: 'none', scrollTrigger: { ...ca, start: 'left right', end: 'right left' } });
    gsap.from($$('.hc__t > *', c), { y: 70, opacity: 0, stagger: 0.08, ease: 'power3.out', scrollTrigger: { ...ca, start: 'left 85%', end: 'left 30%' } });
  });
  gsap.from('.how__hd > *', { y: 40, opacity: 0, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.how', start: 'top 85%', end: 'top 30%', scrub: 0.6 } });

  /* outage: you switch the grid off; rain, one flash, the battery answers */
  const outS = $('.out'), sw = $('.sw__b'), msEl = $('.out__ms'), msg = $('.out__msg'), stOut = $('.out__st');
  let gridOn = true, touched = false;
  const rain = rainInit($('.rain'));
  const setGrid = (on) => {
    gridOn = on; sw.setAttribute('aria-checked', on); outS.classList.toggle('is-off', !on);
    stOut.textContent = on ? 'Grid on' : 'Grid off · battery on';
    if (!on) {
      rain.start();
      gsap.timeline().to('.out__flash', { opacity: 0.55, duration: 0.06 }).to('.out__flash', { opacity: 0, duration: 0.5, ease: 'power2.out' });
      const o = { v: 0 }; gsap.to(o, { v: 20, duration: 0.7, ease: 'power2.out', onUpdate: () => { msEl.textContent = String(Math.round(o.v)).padStart(2, '0'); } });
      msg.textContent = 'Lights, router and boiler stay on.';
    } else { rain.stop(); msEl.textContent = '00'; msg.textContent = 'Grid back. The battery recharges.'; }
  };
  sw.addEventListener('click', () => { touched = true; setGrid(!gridOn); });
  ScrollTrigger.create({ trigger: '.out__card', start: 'top 35%', once: true, onEnter: () => setTimeout(() => { if (!touched && gridOn) setGrid(false); }, 500) });
  gsap.fromTo('.out__card', { clipPath: 'inset(8% 6% 8% 6% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', ease: 'none', scrollTrigger: { trigger: '.out', start: 'top bottom', end: 'top 15%', scrub: 0.6 } });
  gsap.fromTo('.out__img', { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1, ease: 'none', scrollTrigger: { trigger: '.out', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.out__ui > *, .out__panel', { y: 60, opacity: 0, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.out', start: 'top 70%', end: 'top 20%', scrub: 0.6 } });
  gsap.from('.out__mini', { yPercent: 40, rotate: 4, opacity: 0, ease: 'power3.out', scrollTrigger: { trigger: '.out', start: 'top 40%', end: 'top 0%', scrub: 0.6 } });
  new IntersectionObserver(([en]) => { if (!en.isIntersecting) rain.pause(); else if (!gridOn) rain.start(); }).observe(outS);

  /* kits */
  gsap.from('.calc', { y: 100, opacity: 0, ease: 'power3.out', scrollTrigger: { trigger: '.kits', start: 'top 85%', end: 'top 35%', scrub: 0.6 } });
  gsap.from('.row', { y: 60, opacity: 0, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.rows', start: 'top 95%', end: 'top 55%', scrub: 0.6 } });

  /* proof slider */
  sliderInit();

  /* steps */
  gsap.from('.st__i', { y: 120, opacity: 0, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.st', start: 'top bottom', end: 'top 55%', scrub: 0.6 } });
  gsap.from('.steps > .chip', { y: 30, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.steps', start: 'top 90%', end: 'top 60%', scrub: 0.6 } });

  /* form */
  gsap.from('.vform', { y: 140, rotate: 1.5, opacity: 0, ease: 'power3.out', scrollTrigger: { trigger: '.visit', start: 'top 85%', end: 'top 20%', scrub: 0.6 } });
  gsap.from('.visit__p, .visit__hd .chip', { y: 40, opacity: 0, ease: 'power3.out', scrollTrigger: { trigger: '.visit', start: 'top 80%', end: 'top 40%', scrub: 0.6 } });

  /* footer: the wordmark climbs out of the floor */
  gsap.from('.ftr__word span', { yPercent: 100, stagger: 0.06, ease: 'power3.out', scrollTrigger: { trigger: '.ftr', start: 'top 85%', end: 'bottom bottom', scrub: 0.6 } });
  gsap.from('.ftr__top > *', { y: 40, opacity: 0, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.ftr', start: 'top 90%', end: 'top 50%', scrub: 0.6 } });

  /* images lean with scroll speed */
  const lean = $$('.bc, .st__i figure, .row.is-on .row__ph').map((el) => gsap.quickTo(el, 'skewY', { duration: 0.5, ease: 'power3' }));
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => { const k = cl(s.getVelocity() / -400, -3, 3); lean.forEach((q) => q(k)); } });

  calcInit(); formInit(); headerInit();

  /* ================= functions ================= */
  function rainInit(cv) {
    const ctx = cv.getContext('2d'); let drops = [], raf = 0, on = false;
    const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5); cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); drops = Array.from({ length: MOB() ? 90 : 220 }, () => ({ x: Math.random() * r.width, y: Math.random() * r.height, l: 10 + Math.random() * 18, v: 9 + Math.random() * 9 })); };
    const frame = () => {
      const r = cv.getBoundingClientRect(); ctx.clearRect(0, 0, r.width, r.height);
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; ctx.beginPath();
      drops.forEach((d) => { ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.l * 0.18, d.y + d.l); d.y += d.v; d.x -= d.v * 0.18; if (d.y > r.height) { d.y = -20; d.x = Math.random() * (r.width + 100); } });
      ctx.stroke(); raf = requestAnimationFrame(frame);
    };
    addEventListener('resize', size); size();
    return { start() { if (on) return; on = true; cancelAnimationFrame(raf); frame(); }, stop() { on = false; setTimeout(() => { if (!on) cancelAnimationFrame(raf); }, 1000); }, pause() { on = false; cancelAnimationFrame(raf); } };
  }

  function sliderInit() {
    const sl = $('.sl'), slides = $$('.sl__s'), dots = $$('.sl__dot');
    let i = 0, prog = { v: 0 }, busy = false, inView = false, hover = false;
    const go = (n, dir = 1) => {
      if (n === i || busy) return; busy = true;
      const a = slides[i], b = slides[n];
      dots[i].classList.remove('is-on'); dots[i].querySelector('i').style.setProperty('--p', n > i ? 1 : 0);
      b.classList.add('is-on'); gsap.set(b, { zIndex: 2 }); gsap.set(a, { zIndex: 1 });
      const tl = gsap.timeline({ defaults: { ease: 'expo.inOut' }, onComplete: () => { a.classList.remove('is-on'); gsap.set([a, b], { clearProps: 'zIndex,clipPath' }); busy = false; } });
      tl.fromTo(b, { clipPath: dir > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 1.3 })
        .fromTo($('img', b), { scale: 1.25, xPercent: 8 * dir }, { scale: 1, xPercent: 0, duration: 1.6 }, 0)
        .to($('img', a), { xPercent: -12 * dir, duration: 1.3 }, 0)
        .fromTo($$('.sl__t > *', b), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.08, ease: 'expo.out' }, 0.55)
        .set($('img', a), { xPercent: 0 });
      if ($('.wid', b)) tl.fromTo($('.wid', b), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'expo.out' }, 0.7).fromTo($$('.bars i', b), { '--g': 0 }, { '--g': 1, duration: 1.2, stagger: 0.08, ease: 'expo.out' }, 0.8);
      i = n; dots[i].classList.add('is-on'); prog.v = 0;
    };
    dots.forEach((d, n) => d.addEventListener('click', () => go(n, n > i ? 1 : -1)));
    gsap.ticker.add((t, dt) => {
      if (!inView || hover || busy) return;
      prog.v += dt / 6500; dots[i].querySelector('i').style.setProperty('--p', Math.min(1, prog.v));
      if (prog.v >= 1) { const n = (i + 1) % slides.length; if (n === 0) dots.forEach((d) => d.querySelector('i').style.setProperty('--p', 0)); go(n, 1); }
    });
    new IntersectionObserver(([en]) => { inView = en.isIntersecting; }, { threshold: 0.4 }).observe(sl);
    sl.addEventListener('pointerenter', () => { hover = true; }); sl.addEventListener('pointerleave', () => { hover = false; });
    let sx = null;
    sl.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; sx = e.clientX; });
    addEventListener('pointerup', (e) => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) go((i + (dx < 0 ? 1 : slides.length - 1)) % slides.length, dx < 0 ? 1 : -1); });
    sl.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go((i + 1) % slides.length, 1); if (e.key === 'ArrowLeft') go((i + slides.length - 1) % slides.length, -1); });
    gsap.fromTo('.sl', { clipPath: 'inset(10% 8% 0% 8% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', ease: 'none', scrollTrigger: { trigger: '.proof', start: 'top bottom', end: 'top 10%', scrub: 0.6 } });
    gsap.fromTo('.sl__s.is-on img', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.proof', start: 'top bottom', end: 'top top', scrub: true } });
    ScrollTrigger.create({ trigger: '.proof', start: 'top 50%', once: true, onEnter: () => gsap.fromTo('.sl__s.is-on .bars i', { '--g': 0 }, { '--g': 1, duration: 1.4, stagger: 0.1, ease: 'expo.out' }) });
  }

  function pickKit(name, bill) {
    const k = $('.vform__kit'); k.hidden = false; $('b', k).textContent = name;
    const fb = $('#f-bill'); if (!fb.dataset.touched) fb.value = fmt(bill);
  }

  function calcInit() {
    const inp = $('#c-bill'), rng = $('#c-range'), reg = $('#c-reg'), rows = $$('.row');
    const kits = [{ n: 'Balance', kw: 5, lo: 180, hi: 230 }, { n: 'Autonomy', kw: 10, lo: 380, hi: 520 }, { n: 'Max', kw: 15, lo: 540, hi: 650 }];
    const out = RM ? { a: 8, b: 10, s: 23800 } : { a: 25, b: 25, s: 0 };
    const payEl = $('.calc__pay'), svEl = $('.calc__sv'), live = $('#calc-live');
    let armed = RM, liveT = 0, open = -1;
    const draw = () => { const a = Math.round(out.a), b = Math.round(out.b); payEl.textContent = a === b ? a : a + '–' + b; svEl.textContent = fmt(Math.round(out.s / 100) * 100); };
    const openRow = (n) => {
      if (n === open) return;
      rows.forEach((r, k) => {
        const on = k === n, bd = $('.row__bd', r);
        r.classList.toggle('is-on', on); $('.row__hd', r).setAttribute('aria-expanded', on);
        if (RM) bd.style.height = on ? 'auto' : '0px';
        else gsap.to(bd, { height: on ? 'auto' : 0, duration: 0.9, ease: 'expo.inOut', onComplete: () => ScrollTrigger.refresh() });
      });
      open = n;
    };
    const run = (bill) => {
      const ki = bill <= 2500 ? 0 : bill <= 5000 ? 1 : 2, kit = kits[ki], r = reg.value;
      const save = Math.min(bill * 12, kit.kw * (r ? (WEAK.includes(r) ? 1000 : 1150) : 1100) * 4.32);
      const y1 = Math.round(kit.lo * 1000 / save), y2 = Math.round(kit.hi * 1000 / save);
      const go = () => gsap.to(out, { a: y1, b: y2, s: save, duration: RM ? 0 : armed ? 0.7 : 2, ease: armed ? 'expo.out' : 'expo.inOut', onUpdate: draw });
      if (armed) go(); else ScrollTrigger.create({ trigger: '.calc', start: 'top 70%', once: true, onEnter: () => { go(); armed = true; } });
      openRow(ki);
      rng.style.setProperty('--p', ((cl(bill, 500, 8000) - 500) / 7500 * 100) + '%');
      rng.setAttribute('aria-valuetext', fmt(bill) + ' UAH');
      const fb = $('#f-bill'); if (!fb.dataset.touched) fb.value = fmt(bill);
      const k = $('.vform__kit'); k.hidden = false; $('b', k).textContent = kit.n;
      clearTimeout(liveT); liveT = setTimeout(() => { live.textContent = `Pays back in ${y1 === y2 ? y1 : y1 + ' to ' + y2} years with the ${kit.n} kit, up to ${fmt(Math.round(save / 100) * 100)} UAH a year off your bills.`; }, 700);
    };
    const num = () => +inp.value.replace(/\D/g, '') || 0;
    rng.addEventListener('input', () => { inp.value = fmt(rng.value); run(+rng.value); });
    inp.addEventListener('input', () => { const n = num(); inp.value = n ? fmt(n) : ''; if (n >= 100) { rng.value = cl(n, 500, 8000); run(n); } });
    inp.addEventListener('blur', () => { if (num() < 100) { inp.value = '2,400'; rng.value = 2400; run(2400); } });
    reg.addEventListener('change', () => { run(num() || 2400); const f = $('#f-reg'); if (!f.value) f.value = reg.value; });
    rows.forEach((r) => {
      $('.row__hd', r).addEventListener('click', () => { const b = +r.dataset.bill; rng.value = b; inp.value = fmt(b); run(b); });
      $('.row__btn', r).addEventListener('click', () => pickKit(r.dataset.kit, r.dataset.bill));
    });
    draw(); run(2400);
  }

  function formInit() {
    const f = $('.vform'), reg = $('#f-reg'), bill = $('#f-bill'), tel = $('#f-tel');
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
    tel.addEventListener('blur', () => { if (!digits().length) tel.value = ''; });
    const bad = (el, m) => { const v = el.closest('.vf'); v.classList.toggle('is-bad', !!m); el.setAttribute('aria-invalid', m ? 'true' : 'false'); $('.vf__err', v).textContent = m || ''; return !!m; };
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
        .to('.vform > *', { y: -20, opacity: 0, duration: 0.35, stagger: 0.05, ease: 'power2.in' })
        .add(show)
        .from('.done__h', { yPercent: 60, opacity: 0, duration: 0.9, ease: 'expo.out' })
        .from('.done__st li', { x: -40, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'expo.out' }, '-=.6')
        .from('.done__p', { opacity: 0, duration: 0.6 }, '-=.8');
    });
    $$('#f-reg, #f-bill, #f-tel').forEach((el) => el.addEventListener('change', () => { if (el.closest('.vf').classList.contains('is-bad')) bad(el, ''); }));
  }
})();
