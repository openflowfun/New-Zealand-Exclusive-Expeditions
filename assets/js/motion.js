/* =====================================================================
   NZEE — motion layer
   Page transitions, aperture image reveals, kinetic ribbons, filmstrips,
   velocity skew, 3D card tilt with gloss, magnetic buttons, text
   scramble, italic underline draws, CTA window expansion.
   Everything is skipped under prefers-reduced-motion.
   ===================================================================== */
(function () {
  'use strict';
  var doc = document, html = doc.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var g = window.gsap, ST = window.ScrollTrigger;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };

  /* ------------------------------------------------------------------
     1. Page transitions (curtain + emblem)
     ------------------------------------------------------------------ */
  var pt = $('[data-pt]');
  // one name per destination, taken from the main menu, used on the way out and on arrival
  var ptNames = {};
  $$('.menu a[href]').forEach(function (m) { try { var p = new URL(m.href, location.href).pathname.replace(/index\.html$/, ''); if (!ptNames[p]) ptNames[p] = (m.textContent || '').replace(/\s+/g, ' ').trim(); } catch (e) {} });
  function ptName(path, a) {
    var p = path.replace(/index\.html$/, '');
    var home = (new URL($('.menu a[href]') ? $('.menu a[href]').href : '/', location.href)).pathname.replace(/index\.html$/, '');
    if (p === home) return 'Home';
    if (ptNames[p]) return ptNames[p] === 'All services' ? 'Services' : ptNames[p];
    return ((a && a.textContent) || '').replace(/\s+/g, ' ').trim().slice(0, 48) || 'NZEE';
  }
  if (pt) {
    // entrance is CSS-driven (html.js .pt animates away on load)
    html.classList.add('pt-ready');
    window.addEventListener('pageshow', function (e) { if (e.persisted) html.classList.remove('pt-leave'); });
    if (!reduced) doc.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest('a[href]'); if (!a) return;
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) === '#' || a.target === '_blank' || a.hasAttribute('download') || /^(mailto|tel|sms|javascript):/i.test(href)) return;
      var url; try { url = new URL(a.href, location.href); } catch (err) { return; }
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.hash) return;
      e.preventDefault();
      var lab = $('[data-pt-label]', pt);
      var nm = ptName(url.pathname, a);
      if (lab) lab.textContent = nm;
      try { sessionStorage.setItem('nzee-pt', nm); } catch (err) {}
      html.classList.add('pt-leave');
      setTimeout(function () { location.href = a.href; }, 720);
    });
  }

  if (reduced || !g || !ST) return;
  g.registerPlugin(ST);
  var lenis = function () { return window.__lenis; };

  /* ------------------------------------------------------------------
     2. Inner page hero intro: aperture opens, image settles, frame draws
     ------------------------------------------------------------------ */
  var ph = $('.phero');
  if (ph) {
    var media = $('.phero__media', ph);
    var tl = g.timeline({ delay: .55, defaults: { ease: 'expo.out' } });
    tl.fromTo(media, { clipPath: 'inset(14% 10% 14% 10%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 2.1, ease: 'expo.inOut' }, 0)
      .fromTo($$('img, video', media), { scale: 1.35 }, { scale: 1.06, duration: 2.8, ease: 'power3.out' }, 0)
      .fromTo($$('.phero__frame i', ph), { opacity: 0, scale: .4 }, { opacity: 1, scale: 1, duration: 1.2, stagger: .08 }, 1.2)
      .fromTo($$('.phero__film', ph), { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 1.2 }, 1.6);
    // pointer depth on hero image
    if (fine) {
      var pimg = $$('img, video', media);
      var px = g.quickTo(pimg, 'xPercent', { duration: 1.4, ease: 'power3' }), py = g.quickTo(pimg, 'yPercent', { duration: 1.4, ease: 'power3' });
      ph.addEventListener('mousemove', function (e) { var r = ph.getBoundingClientRect(); px(((e.clientX - r.left) / r.width - .5) * -2.2); py(((e.clientY - r.top) / r.height - .5) * -2.2); });
    }
  }

  /* ------------------------------------------------------------------
     3. Aperture reveals on content imagery
     ------------------------------------------------------------------ */
  var SKIP = '.hero, .phero, .menu, .gate, .polaroid, .dossier, .svc, .compare2, .region, .cta, .split, .strip, .credits, .footer, .pt, .header, .aperture, .dock, .pcard, .chapter, .regions';
  $$('main img').forEach(function (im) {
    if (im.closest(SKIP)) return;
    var box = im.parentElement; if (!box || box.offsetWidth < 180) return;
    g.fromTo(im, { clipPath: 'inset(16% 12% 16% 12%)', scale: 1.22 }, {
      clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.7, ease: 'expo.inOut', clearProps: 'clipPath,transform',
      scrollTrigger: { trigger: box, start: 'top 88%' }
    });
  });
  // split images: settle the zoom as the clip opens
  $$('.split__img img').forEach(function (im) {
    g.fromTo(im, { scale: 1.3 }, { scale: 1.02, duration: 2.2, ease: 'expo.out', scrollTrigger: { trigger: im.closest('.split'), start: 'top 80%' } });
  });

  /* ------------------------------------------------------------------
     4. CTA band: image grows from a framed window to full bleed
     ------------------------------------------------------------------ */
  $$('.cta').forEach(function (c) {
    var m = $('.cta__media', c);
    g.fromTo(m, { clipPath: 'inset(12% 9% 12% 9% round 2px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
      scrollTrigger: { trigger: c, start: 'top 95%', end: 'top 15%', scrub: true } });
    g.fromTo($$('img', m), { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ------------------------------------------------------------------
     5. Kinetic ribbon (drifts; scroll speed + direction steer it)
     ------------------------------------------------------------------ */
  $$('[data-ribbon]').forEach(function (rb) {
    var track = $('.ribbon__track', rb), set = $('.ribbon__set', rb); if (!track || !set) return;
    var x = 0, dir = -1, w = set.offsetWidth;
    window.addEventListener('resize', function () { w = set.offsetWidth; });
    var vis = false; if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { vis = en[0].isIntersecting; }).observe(rb);
    g.ticker.add(function () {
      if (!vis) return;
      var l = lenis(), v = l ? l.velocity : 0;
      if (v > .2) dir = -1; else if (v < -.2) dir = 1;
      x += dir * (0.6 + Math.min(Math.abs(v) * .35, 9));
      if (x <= -w) x += w; if (x > 0) x -= w;
      track.style.transform = 'translate3d(' + x + 'px,0,0)';
    });
    g.fromTo(rb, { rotate: -2.2, yPercent: 30 }, { rotate: 0, yPercent: -30, ease: 'none', scrollTrigger: { trigger: rb, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ------------------------------------------------------------------
     6. Filmstrips: track glides sideways as you scroll; plates develop
     ------------------------------------------------------------------ */
  $$('[data-strip]').forEach(function (st) {
    var track = $('[data-strip-track]', st);
    var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth) + window.innerWidth * .08; };
    g.fromTo(track, { x: function () { return window.innerWidth * .08; } }, { x: function () { return -dist(); }, ease: 'none',
      scrollTrigger: { trigger: st, start: 'top bottom', end: 'bottom top', scrub: .6, invalidateOnRefresh: true } });
    $$('.strip__item', st).forEach(function (it, i) {
      var im = $('img', it);
      g.fromTo(it, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', delay: i * .06,
        scrollTrigger: { trigger: st, start: 'top 80%' } });
      g.fromTo(im, { opacity: .35, scale: 1.25 }, { opacity: 1, scale: 1, clearProps: 'transform', duration: 2.2, ease: 'power3.out', delay: .3 + i * .06,
        scrollTrigger: { trigger: st, start: 'top 80%' } });
    });
  });

  /* ------------------------------------------------------------------
     8. 3D tilt + specular gloss on cards
     ------------------------------------------------------------------ */
  if (fine) {
    $$('.scard, .dcard, .pcard, .ccard, .xgrid > *, .vgrid > *, .igrid__item, .strip__item').forEach(function (c) {
      var gl = doc.createElement('span'); gl.className = 'gloss'; gl.setAttribute('aria-hidden', 'true'); c.appendChild(gl);
      c.classList.add('tilt'); g.set(c, { transformPerspective: 1100 });
      var rx = g.quickTo(c, 'rotationX', { duration: .8, ease: 'power3' }), ry = g.quickTo(c, 'rotationY', { duration: .8, ease: 'power3' });
      var amp = c.classList.contains('igrid__item') ? 4 : 7;
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
        ry((nx - .5) * amp); rx((.5 - ny) * amp);
        c.style.setProperty('--gx', (nx * 100).toFixed(1) + '%'); c.style.setProperty('--gy', (ny * 100).toFixed(1) + '%');
      });
      c.addEventListener('mouseleave', function () { rx(0); ry(0); });
    });

    /* 9. Magnetic buttons */
    $$('.btn, .dock__cta, .footer__seal, .reel__seg, .header__menu, [data-burger]').forEach(function (b) {
      var mx = g.quickTo(b, 'x', { duration: .6, ease: 'power3' }), my = g.quickTo(b, 'y', { duration: .6, ease: 'power3' });
      var inner = b.querySelector('span');
      var ix = inner && g.quickTo(inner, 'x', { duration: .6, ease: 'power3' }), iy = inner && g.quickTo(inner, 'y', { duration: .6, ease: 'power3' });
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        mx(dx * .28); my(dy * .38); if (ix) { ix(dx * .12); iy(dy * .16); }
      });
      b.addEventListener('mouseleave', function () { mx(0); my(0); if (ix) { ix(0); iy(0); } });
    });
  }

  /* ------------------------------------------------------------------
     10. Eyebrow scramble + rule draw
     ------------------------------------------------------------------ */
  var GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ·—0123456789';
  function scramble(el) {
    var final = el.textContent, len = final.length, frame = 0, total = 26;
    var run = function () {
      var out = '';
      for (var i = 0; i < len; i++) {
        var ch = final.charAt(i);
        if (ch === ' ' || i < (frame / total) * len) out += ch;
        else out += GLYPHS.charAt((Math.random() * GLYPHS.length) | 0);
      }
      el.textContent = out;
      if (++frame <= total) requestAnimationFrame(run); else el.textContent = final;
    };
    run();
  }
  $$('.eyebrow').forEach(function (el) {
    if (el.children.length || el.closest('.hero, .gate, .menu, .footer') || el.textContent.length > 60) return;
    el.classList.add('eyebrow--rule');
    ST.create({ trigger: el, start: 'top 90%', once: true, onEnter: function () { el.classList.add('is-in'); scramble(el); } });
  });

  /* ------------------------------------------------------------------
     11. Italic accents: gold underline draws beneath <em> in headings
     ------------------------------------------------------------------ */
  $$('.display, .h2, .statement__text, .strip__title').forEach(function (h) {
    if (!h.querySelector('em') || h.closest('.hero')) return;
    ST.create({ trigger: h, start: 'top 78%', once: true, onEnter: function () { setTimeout(function () { h.classList.add('em-drawn'); }, 650); } });
  });

  /* ------------------------------------------------------------------
     12. Section numbers count up; shead rules draw
     ------------------------------------------------------------------ */
  $$('.shead__num, .scard__num').forEach(function (n) {
    var t = n.textContent.trim(); if (!/^\d{2}$/.test(t)) return;
    var o = { v: 0 }, to = parseInt(t, 10);
    ST.create({ trigger: n, start: 'top 90%', once: true, onEnter: function () {
      g.to(o, { v: to, duration: 1.4, ease: 'power3.out', onUpdate: function () { var v = Math.round(o.v); n.textContent = (v < 10 ? '0' : '') + v; } });
    } });
  });

  /* ------------------------------------------------------------------
     13. Statements: soft horizontal drift with scroll
     ------------------------------------------------------------------ */
  $$('.statement').forEach(function (s) {
    g.fromTo(s, { x: -30 }, { x: 30, ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ------------------------------------------------------------------
     14. Process / step lists: connecting gold line fills as you read
     ------------------------------------------------------------------ */
  $$('.process:not(.process--stack)').forEach(function (p) {
    p.classList.add('has-rail');
    var rail = doc.createElement('span'); rail.className = 'rail'; rail.setAttribute('aria-hidden', 'true'); p.appendChild(rail);
    g.fromTo(rail, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 85%', end: 'top 35%', scrub: true } });
    $$('li', p).forEach(function (li, i) { var dot = doc.createElement('span'); dot.className = 'rail__dot'; dot.setAttribute('aria-hidden', 'true'); li.appendChild(dot); });
  });

  window.addEventListener('load', function () { ST.refresh(); });
})();

/* ------------------------------------------------------------------
   Scroll rail: slim vertical progress on the right (desktop + mobile).
   Fades in while scrolling, rests faintly when idle.
   ------------------------------------------------------------------ */
(function () {
  var rail = document.querySelector('[data-rail]'); if (!rail) return;
  var thumb = rail.querySelector('[data-rail-thumb]'), pct = rail.querySelector('[data-rail-pct]');
  var track = rail.querySelector('.rail__track'), idleT = 0, last = -1, ticking = false;
  function update() {
    ticking = false;
    var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    var y = window.__lenis ? window.__lenis.scroll : window.scrollY;
    var p = Math.min(1, Math.max(0, y / max));
    if (Math.abs(p - last) < 0.0005) return;
    last = p;
    var th = track.clientHeight, tb = thumb.offsetHeight;
    thumb.style.transform = 'translate3d(0,' + ((th - tb) * p).toFixed(1) + 'px,0)';
    if (pct) pct.textContent = Math.round(p * 100);
    rail.classList.add('is-active');
    clearTimeout(idleT); idleT = setTimeout(function () { rail.classList.remove('is-active'); }, 1200);
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', function () { last = -1; req(); });
  var hook = setInterval(function () { if (window.__lenis) { window.__lenis.on('scroll', req); clearInterval(hook); } }, 200);
  setTimeout(function () { clearInterval(hook); }, 5000);
  req();
})();
