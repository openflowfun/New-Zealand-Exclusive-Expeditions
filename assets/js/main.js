/* =====================================================================
   NZEE — site interactions
   Smooth scroll (Lenis) + GSAP ScrollTrigger animations, generated
   landscape art, South Island map, forms, consent, menus.
   ===================================================================== */
(function () {
  'use strict';
  var doc = document, html = doc.documentElement, body = doc.body;
  var CFG = window.NZEE || {};
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  var hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  if (reduced || !hasGSAP) html.classList.add('reduced');
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} },
    sget: function (k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } },
    sset: function (k, v) { try { window.sessionStorage.setItem(k, v); } catch (e) {} }
  };

  /* ------------------------------------------------------------------
     Seeded random + generated landscape art
     ------------------------------------------------------------------ */
  function rng(seed) { var s = seed % 2147483647; if (s <= 0) s += 2147483646; return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; }; }
  var PAL = {
    dusk:      { sky: ['#120f16', '#3a2a2a', '#b47c4a'], layers: ['#4a3a3a', '#33282b', '#221c20', '#151215'], sun: '#e8b878', snow: .35, steep: 1.1 },
    glacier:   { sky: ['#0c141c', '#2b4659', '#9cb7c4'], layers: ['#c9d6dc', '#5e7686', '#344957', '#1b2731'], water: '#3b5a6c', snow: .9, steep: 1.2 },
    night:     { sky: ['#030409', '#0b1222', '#1c2944'], layers: ['#dfe6ee', '#3a4a63', '#1d2638', '#0d121c'], stars: 1, moon: '#f1e6c8', snow: 1, steep: 1.5 },
    turquoise: { sky: ['#0a141b', '#28505c', '#a4c9cb'], layers: ['#d6e2e4', '#4e6f78', '#2b434b', '#152229'], water: '#2f9ea4', snow: .9, steep: 1.1, stars: .4 },
    fiord:     { sky: ['#06090b', '#1d2e31', '#5b7a78'], layers: ['#40595a', '#24393a', '#152425', '#0a1415'], water: '#0f2224', steep: 2.1 },
    forest:    { sky: ['#070a09', '#1b2a22', '#4f6b55'], layers: ['#3b5244', '#253a2e', '#16251c', '#0b140f'], steep: 1.3 },
    garden:    { sky: ['#0c0d0b', '#2c3326', '#a2a074'], layers: ['#5e6249', '#3f4433', '#272b20', '#151812'], sun: '#e3cf97', steep: .45 },
    tussock:   { sky: ['#100e0b', '#3c3322', '#c6a46a'], layers: ['#7d6a4a', '#5a4a33', '#3a3022', '#1c1812'], sun: '#efd49a', snow: .2, steep: .8 },
    vine:      { sky: ['#110c10', '#3a2633', '#c28d6a'], layers: ['#6d4e52', '#4a3439', '#2c2024', '#171114'], sun: '#f0bf86', steep: .7, rows: 1 },
    vineyard:  { sky: ['#0b0d0a', '#2b3424', '#c2b27a'], layers: ['#5f6a47', '#414a32', '#283020', '#141810'], sun: '#ecd8a0', steep: .5, rows: 1 },
    ocean:     { sky: ['#05080d', '#172a3d', '#6c8ea6'], layers: ['#e2e8ee', '#46607a', '#273a4f'], water: '#10263a', snow: 1, steep: 1.6, sea: 1 },
    rain:      { sky: ['#060908', '#1c2826', '#6a7f7a'], layers: ['#e0e6e4', '#46605a', '#2a3d38', '#132019'], mist: 1, snow: .9, steep: 1.7 },
    alps:      { sky: ['#06080d', '#1a2b45', '#8aa7c4'], layers: ['#f2f4f6', '#9fb2c4', '#41556b', '#1b2534'], snow: 1, steep: 1.9 },
    gold:      { sky: ['#0b0b0c', '#141315', '#231d16'], layers: ['#2a241b', '#1d1a15', '#141210', '#0b0b0c'], contours: 1, steep: 1.2 }
  };
  // Fractal ridge line (midpoint displacement + a dominant summit envelope)
  function ridge(r, w, base, amp, steep, n) {
    var N = 128, hs = new Array(N + 1), i, st, d = 1, rough = Math.min(.7, Math.max(.38, .42 + .12 * steep));
    hs[0] = r(); hs[N] = r();
    for (st = N; st > 1; st /= 2) { for (i = st / 2; i < N; i += st) hs[i] = (hs[i - st / 2] + hs[i + st / 2]) / 2 + (r() - .5) * d; d *= rough; }
    var c = .18 + r() * .64, wd = (.16 + r() * .22) / Math.max(.6, steep * .8), c2 = r(), wd2 = .1 + r() * .2, v = [], mn = 1e9, mx = -1e9;
    for (i = 0; i <= N; i++) {
      var x = i / N, env = Math.exp(-Math.pow((x - c) / wd, 2)) + .55 * Math.exp(-Math.pow((x - c2) / wd2, 2));
      var val = hs[i] * (.55 + .25 / steep) + env * Math.min(1.3, steep * .75);
      v.push(val); mn = Math.min(mn, val); mx = Math.max(mx, val);
    }
    var pts = [];
    for (i = 0; i <= N; i++) pts.push([i / N * w, base - (v[i] - mn) / (mx - mn || 1) * amp * 1.35]);
    return pts;
  }
  function pathOf(pts, w, h) { return 'M0 ' + h + ' L' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L') + ' L' + w + ' ' + h + ' Z'; }
  function lineOf(pts) { return 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L'); }
  var artId = 0;
  function makeArt(el) {
    var spec = (el.getAttribute('data-art') || '1|gold').split('|');
    var seed = parseInt(spec[0], 10) || 1, P = PAL[spec[1]] || PAL.gold, r = rng(seed * 9301 + 49297);
    var W = 800, H = 1000, id = 'a' + (++artId), s = [], defs = [], body = [], i;
    var glow = P.sun || P.moon || '#e6ce97';
    defs.push('<linearGradient id="' + id + 's" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + P.sky[0] + '"/><stop offset=".55" stop-color="' + P.sky[1] + '"/><stop offset="1" stop-color="' + P.sky[2] + '"/></linearGradient>');
    defs.push('<radialGradient id="' + id + 'g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="' + glow + '" stop-opacity=".5"/><stop offset="1" stop-color="' + glow + '" stop-opacity="0"/></radialGradient>');
    defs.push('<linearGradient id="' + id + 'w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + (P.water || '#111') + '"/><stop offset="1" stop-color="#050506"/></linearGradient>');
    defs.push('<linearGradient id="' + id + 'h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + P.sky[2] + '" stop-opacity="0"/><stop offset=".55" stop-color="' + P.sky[2] + '" stop-opacity=".13"/><stop offset="1" stop-color="' + P.sky[2] + '" stop-opacity="0"/></linearGradient>');
    body.push('<rect width="' + W + '" height="' + H + '" fill="url(#' + id + 's)"/>');
    if (P.stars) for (i = 0; i < 170 * P.stars; i++) body.push('<circle cx="' + (r() * W).toFixed(1) + '" cy="' + (r() * 560).toFixed(1) + '" r="' + (r() * 1.2 + .2).toFixed(2) + '" fill="#fff" opacity="' + (r() * .7 + .15).toFixed(2) + '"/>');
    if (P.sun || P.moon) { var cx = 160 + r() * 480, cy = 250 + r() * 170; body.push('<circle cx="' + cx.toFixed(0) + '" cy="' + cy.toFixed(0) + '" r="280" fill="url(#' + id + 'g)"/><circle cx="' + cx.toFixed(0) + '" cy="' + cy.toFixed(0) + '" r="' + (P.moon ? 24 : 36) + '" fill="' + glow + '" opacity=".85"/>'); }
    var nL = P.layers.length, horizon = P.water ? 640 : 760, topRidge = null, firstBase = 0;
    for (i = 0; i < nL; i++) {
      if (P.water && i === nL - 1) break;
      var t = i / Math.max(nL - 1, 1);
      var base = horizon - 200 + t * 260 + (P.water ? -20 : 0);
      var amp = (300 - t * 170) * (0.55 + P.steep * 0.3);
      var pts = ridge(r, W, base, amp, P.steep * (1 - t * .4), 128);
      var minY = Math.min.apply(null, pts.map(function (p) { return p[1]; }));
      var snowy = P.snow && i < 2 ? P.snow * (i === 0 ? 1 : .35) : 0;
      if (snowy) {
        var y2 = minY + amp * 1.35;
        defs.push('<linearGradient id="' + id + 'l' + i + '" gradientUnits="userSpaceOnUse" x1="0" y1="' + minY.toFixed(0) + '" x2="0" y2="' + y2.toFixed(0) + '"><stop offset="0" stop-color="#f6f7f8"/><stop offset="' + (.08 + .1 * snowy).toFixed(2) + '" stop-color="#dfe5ea"/><stop offset="' + (.34 + .2 * snowy).toFixed(2) + '" stop-color="' + P.layers[i] + '"/><stop offset="1" stop-color="' + P.layers[Math.min(i + 1, nL - 1)] + '"/></linearGradient>');
      } else {
        defs.push('<linearGradient id="' + id + 'l' + i + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + P.layers[i] + '"/><stop offset="1" stop-color="' + P.layers[Math.min(i + 1, nL - 1)] + '"/></linearGradient>');
      }
      if (i === 0) { topRidge = pts; firstBase = base; }
      body.push('<path d="' + pathOf(pts, W, H) + '" fill="url(#' + id + 'l' + i + ')"/>');
      if (i < nL - 2 || P.mist) body.push('<rect x="0" y="' + (base - 60).toFixed(0) + '" width="' + W + '" height="' + (P.mist ? 220 : 140) + '" fill="url(#' + id + 'h)"/>');
    }
    if (P.water) {
      body.push('<rect x="0" y="' + (horizon + 40) + '" width="' + W + '" height="' + (H - horizon - 40) + '" fill="url(#' + id + 'w)"/>');
      for (i = 0; i < 26; i++) { var ly = horizon + 52 + i * i * 0.55, lx = r() * W * .7; body.push('<rect x="' + lx.toFixed(0) + '" y="' + ly.toFixed(0) + '" width="' + (60 + r() * 220).toFixed(0) + '" height="1.4" fill="#e6ce97" opacity="' + (.05 + r() * .18).toFixed(2) + '"/>'); }
    }
    if (P.rows) for (i = 0; i < 22; i++) { var ry = 820 + i * 9; body.push('<path d="M-20 ' + ry + ' Q 400 ' + (ry - 60 - i * 2) + ' 820 ' + ry + '" stroke="#c8a96a" stroke-opacity="' + (.05 + i * .006).toFixed(3) + '" fill="none" stroke-width="1.2"/>'); }
    if (P.contours) for (i = 0; i < 20; i++) { var cp = ridge(rng(seed + i * 7), W, 300 + i * 38, 70 + i * 3, 1, 128); body.push('<path d="' + lineOf(cp) + '" stroke="#c8a96a" stroke-opacity="' + (i % 4 === 0 ? .2 : .07) + '" fill="none" stroke-width="1"/>'); }
    if (topRidge) body.push('<path d="' + lineOf(topRidge) + '" stroke="#e6ce97" stroke-opacity=".35" fill="none" stroke-width="1"/>');
    s.push('<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>' + defs.join('') + '</defs>' + body.join('') + '</svg>');
    el.innerHTML = s.join('');
  }
  $$('[data-art]').forEach(makeArt);

  /* ------------------------------------------------------------------
     Text splitting
     ------------------------------------------------------------------ */
  function splitWords(el, inner) {
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/([ \t\n\r]+)/), frag = doc.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^[ \t\n\r]+$/.test(p)) { frag.appendChild(doc.createTextNode(' ')); return; }
            var w = doc.createElement('span'); w.className = 'w';
            if (inner) { var i = doc.createElement('span'); i.textContent = p; w.appendChild(i); } else w.textContent = p;
            frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
  }
  $$('[data-split]').forEach(function (el) { splitWords(el, true); });
  $$('[data-scrub-words]').forEach(function (el) { splitWords(el, false); });

  /* ------------------------------------------------------------------
     Smooth scrolling
     ------------------------------------------------------------------ */
  var lenis = null;
  if (!reduced && hasGSAP && typeof window.Lenis !== 'undefined') {
    lenis = new window.Lenis({ lerp: .085, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.2, syncTouch: false });
    window.gsap.ticker.lagSmoothing(0);
    lenis.on('scroll', window.ScrollTrigger.update); window.__lenis = lenis;
    window.gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    window.gsap.ticker.lagSmoothing(0);
  }
  function scrollToEl(target) {
    if (lenis) lenis.scrollTo(target, { offset: -90 }); else if (target.scrollIntoView) target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  }
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]');
    if (!a) return;
    var url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash || url.hash === '#') return;
    var t = doc.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!t) return;
    e.preventDefault(); closeMenu(); scrollToEl(t); history.replaceState(null, '', url.hash);
  });

  /* ------------------------------------------------------------------
     Header, menu, language, mega
     ------------------------------------------------------------------ */
  var header = $('[data-header]'), lastY = 0;
  function onScroll(y) {
    if (!header) return;
    header.classList.toggle('is-solid', y > 40);
    var menuOpen = html.classList.contains('menu-open');
    if (!menuOpen && Math.abs(y - lastY) > 6) { header.classList.toggle('is-hidden', y > 420 && y > lastY); lastY = y; }
    if (y < 420) header.classList.remove('is-hidden');
  }
  if (lenis) lenis.on('scroll', function (e) { onScroll(e.scroll); }); else window.addEventListener('scroll', function () { onScroll(window.scrollY); }, { passive: true });
  onScroll(window.scrollY);

  var burger = $('[data-burger]'), menu = $('[data-menu]');
  $$('.menu__list > li').forEach(function (li, i) { li.style.setProperty('--i', i); });
  $$('[data-sub-toggle]').forEach(function (t) {
    t.addEventListener('click', function () { var li = t.parentElement, o = !li.classList.contains('is-open'); li.classList.toggle('is-open', o); t.setAttribute('aria-expanded', o); });
  });
  function closeMenu() {
    if (!html.classList.contains('menu-open')) return;
    html.classList.remove('menu-open'); burger && burger.setAttribute('aria-expanded', 'false'); menu && menu.setAttribute('aria-hidden', 'true'); lenis && lenis.start();
  }
  if (burger) burger.addEventListener('click', function () {
    var open = !html.classList.contains('menu-open');
    html.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', !open);
    if (open) { lenis && lenis.stop(); header.classList.remove('is-hidden'); } else lenis && lenis.start();
  });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); $$('.lang.is-open').forEach(function (l) { l.classList.remove('is-open'); }); closeModal(); } });

  $$('[data-lang]').forEach(function (l) {
    var b = $('[data-lang-btn]', l);
    b.addEventListener('click', function (e) { e.stopPropagation(); var o = l.classList.toggle('is-open'); b.setAttribute('aria-expanded', o); });
  });
  doc.addEventListener('click', function (e) { if (!e.target.closest('[data-lang]')) $$('.lang.is-open').forEach(function (l) { l.classList.remove('is-open'); }); });

  var megaT = $('[data-mega-toggle]');
  if (megaT) {
    var li = megaT.parentNode;
    li.addEventListener('mouseenter', function () { megaT.setAttribute('aria-expanded', 'true'); });
    li.addEventListener('mouseleave', function () { megaT.setAttribute('aria-expanded', 'false'); });
  }

  /* ------------------------------------------------------------------
     Custom cursor (desktop only)
     ------------------------------------------------------------------ */
  var cur = $('.cursor');
  if (cur && !isTouch && !reduced) {
    var mx = -100, my = -100, cx = -100, cy = -100;
    window.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; cur.classList.add('is-on'); }, { passive: true });
    doc.addEventListener('mouseleave', function () { cur.classList.remove('is-on'); });
    doc.addEventListener('mouseover', function (e) { cur.classList.toggle('is-hover', !!e.target.closest('a,button,label,summary,.dcard,select')); });
    var curRaf = 0; var loop = function () { cx += (mx - cx) * .22; cy += (my - cy) * .22; cur.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)'; if (Math.abs(mx - cx) + Math.abs(my - cy) > .3) curRaf = requestAnimationFrame(loop); else curRaf = 0; };
    doc.addEventListener('mousemove', function () { if (!curRaf) curRaf = requestAnimationFrame(loop); }, { passive: true });
  }

  /* ------------------------------------------------------------------
     Films: pick a resolution tier (720p → 4K) for this screen
     ------------------------------------------------------------------ */
  var conn = navigator.connection || {};
  var slowNet = !!conn.saveData || /(^|-)2g|3g/.test(conn.effectiveType || '');
  function pickTier(tiers) {
    var px = Math.max(window.innerWidth, window.innerHeight) * Math.min(window.devicePixelRatio || 1, 2);
    var want = slowNet ? 720 : px >= 3400 ? 2160 : px >= 1800 ? 1440 : px >= 1100 ? 1080 : 720;
    if (want > 1440 && /60fps|50fps/.test(tiers[2160] || '')) want = 1440;
    if (isTouch && want > 1080) want = 1080;           // phones/tablets: 1080p is visually lossless & saves data
    var keys = Object.keys(tiers).map(Number).sort(function (x, y) { return x - y; });
    var best = keys[0]; keys.forEach(function (k) { if (k <= want) best = k; });
    return { url: tiers[best], tier: best };
  }
  window.NZEEpickTier = pickTier;
  function tierLabel(t) { return t >= 2160 ? '4K · UHD' : t >= 1440 ? 'QHD · 1440p' : t + 'p'; }

  // Inline films (inner page heroes etc.): load when near, play while visible
  var films = $$('video[data-film]');
  if (films.length && !reduced && 'IntersectionObserver' in window) {
    var fio = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        var v = x.target;
        if (x.isIntersecting) {
          if (!v.src) {
            var tiers; try { tiers = JSON.parse(v.getAttribute('data-film')); } catch (e) { return; }
            v.src = pickTier(tiers).url; v.preload = 'auto';
            var st = parseFloat(v.getAttribute('data-start')) || 0;
            if (st) v.addEventListener('loadedmetadata', function () { try { v.currentTime = st; } catch (e) {} }, { once: true });
            v.addEventListener('playing', function () { v.classList.add('is-playing'); }, { once: true });
            v.addEventListener('error', function () { v.remove(); }, { once: true });
          }
          var p = v.play(); p && p.catch && p.catch(function () {});
        } else v.pause();
      });
    }, { rootMargin: '200px 0px' });
    films.forEach(function (v) { fio.observe(v); });
  }

  /* ------------------------------------------------------------------
     Home hero: 4K film reel (cross-dissolve + gold wipe between scenes)
     ------------------------------------------------------------------ */
  var reelEl = $('[data-reel]');
  if (reelEl) (function () {
    var data; try { data = JSON.parse($('[data-reel-data]', reelEl).textContent); } catch (e) { data = []; }
    var vids = $$('.hero__v', reelEl), fb = $('.hero__fallback', reelEl), wipe = $('.hero__wipe', reelEl);
    var segs = $$('[data-reel-go]'), elN = $('[data-reel-n]'), elT = $('[data-reel-t]'), elR = $('[data-reel-r]'), elQ = $('[data-reel-q]');
    var held = false, SCENE = 8.5, cur = -1, active = 0, t0 = 0, playing = true, failed = 0, visible = true, raf;
    if (!data.length || reduced) { if (fb && !reduced) { fb.preload = 'auto'; fb.play().catch(function () {}); } return; }
    function src(i) { return pickTier(data[i].tiers); }
    function prime(v, i) {
      var s = src(i);
      if (v.getAttribute('data-i') !== String(i)) {
        v.setAttribute('data-i', i); v.src = s.url;
        v.addEventListener('loadedmetadata', function () { try { v.currentTime = data[i].start || 0; } catch (e) {} }, { once: true });
      }
      return s;
    }
    function useFallback() {
      vids.forEach(function (v) { v.remove(); }); vids = [];
      if (fb) { fb.preload = 'auto'; fb.classList.add('is-on'); fb.play().catch(function () {}); }
      var ui = $('[data-reel-ui]'); if (ui) ui.classList.add('is-off');
    }
    vids.forEach(function (v) { v.addEventListener('error', function () { if (++failed >= 4) useFallback(); }); });
    function caption(i, s) {
      var d = data[i];
      var swap = function () { elN.textContent = (i < 9 ? '0' : '') + (i + 1); elT.textContent = d.title; elR.textContent = d.region; if (elQ) elQ.textContent = tierLabel(s.tier); };
      if (hasGSAP) {
        window.gsap.timeline().to([elN, elT, elR], { yPercent: -110, opacity: 0, duration: .45, ease: 'power3.in', stagger: .04 })
          .add(swap).fromTo([elN, elT, elR], { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .9, ease: 'expo.out', stagger: .06 });
      } else swap();
      segs.forEach(function (b, k) { b.classList.toggle('is-done', k < i); b.classList.toggle('is-on', k === i); b.setAttribute('aria-selected', k === i); });
    }
    var pending = -1;
    function go(i) {
      if (!vids.length) return;
      i = (i + data.length) % data.length;
      if (i === cur || i === pending) return;
      pending = i;
      setTimeout(function () { if (pending === i) { pending = -1; } }, 7000); // stalled? let the next tick retry
      var first = cur < 0, nextV = first ? vids[0] : vids[1 - active], prevV = first ? null : vids[active];
      nextV.muted = true; nextV.setAttribute('muted', ''); nextV.playsInline = true;
      var s = prime(nextV, i), done = false;
      var start = function () {
        if (done || pending !== i) return; done = true; pending = -1;
        nextV.classList.add('is-on'); if (prevV) prevV.classList.remove('is-on');
        if (!first && wipe && hasGSAP) window.gsap.fromTo(wipe, { xPercent: -100, opacity: 1 }, { xPercent: 100, duration: 1.5, ease: 'expo.inOut', onComplete: function () { window.gsap.set(wipe, { opacity: 0 }); } });
        if (hasGSAP) window.gsap.fromTo(nextV, { scale: 1.12 }, { scale: 1.02, duration: SCENE + 1.5, ease: 'none' });
        if (prevV) setTimeout(function () { prevV.pause(); }, 1400);
        active = vids.indexOf(nextV); cur = i; t0 = performance.now();
        if (first) { window.__reelStart = t0; doc.dispatchEvent(new Event('reel:start')); }
        caption(i, s);
        // warm up the following scene: iOS only buffers a video once it has played
        var nx = (i + 1) % data.length, idle = vids[1 - active];
        if (idle) {
          idle.muted = true; idle.preload = 'auto'; prime(idle, nx);
          var warm = function () { var pp = idle.play(); if (pp && pp.then) pp.then(function () { if (idle !== vids[active]) idle.pause(); }).catch(function () {}); };
          if (idle.readyState >= 1) warm(); else idle.addEventListener('loadedmetadata', warm, { once: true });
        }
        reelEl.classList.add('is-live');
      };
      nextV.addEventListener('playing', start, { once: true });
      nextV.addEventListener('timeupdate', function tu() { if (nextV.currentTime > 0) { nextV.removeEventListener('timeupdate', tu); start(); } });
      var p = nextV.play(); if (p && p.catch) p.catch(function () { /* retry once data arrives */ nextV.addEventListener('canplay', function () { nextV.play().catch(function () {}); }, { once: true }); });
      if (!nextV.paused && nextV.readyState >= 3) start();
    }
    function tick(now) {
      raf = requestAnimationFrame(tick);
      var gateUp = html.classList.contains('gate-on') || html.classList.contains('gate-boot');
      if (gateUp) { held = true; t0 = now; return; }
      if (held) { held = false; t0 = now; if (cur > 0) { segs.forEach(function (x) { x.style.setProperty('--p', 0); }); go(0); } else if (cur === 0 && vids[active]) { try { vids[active].currentTime = data[0].start || 0; } catch (e) {} vids[active].play().catch(function () {}); } }
      if (cur < 0 || !playing || !visible) { t0 += 16; return; }
      var pr = Math.min(1, (now - t0) / (SCENE * 1000));
      var seg = segs[cur]; if (seg) seg.style.setProperty('--p', pr);
      if (pr >= 1) go(cur + 1);
    }
    segs.forEach(function (b) { b.addEventListener('click', function () { var i = +b.getAttribute('data-reel-go'); segs.forEach(function (x) { x.style.setProperty('--p', 0); }); go(i); }); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
      if (vids[active]) { if (visible) vids[active].play().catch(function () {}); else vids[active].pause(); }
    }).observe(reelEl);
    doc.addEventListener('visibilitychange', function () { playing = !doc.hidden; if (!doc.hidden && vids[active]) vids[active].play().catch(function () {}); });
    go(0); raf = requestAnimationFrame(tick);
    // if the CDN is unreachable, fall back to the bundled clip after 9s
    // slow networks: keep the poster up and keep trying (no permanent fallback)
    setTimeout(function () { if (cur < 0 && vids[0]) { vids[0].load(); vids[0].play().catch(function () {}); } }, 6000);
  })();

  /* ------------------------------------------------------------------
     Animations
     ------------------------------------------------------------------ */
  function heroIntro() {
    if (!hasGSAP || reduced) return;
    var g = window.gsap, tl = g.timeline({ defaults: { ease: 'expo.out' } });
    tl.to('.hero__title .line > span', { y: 0, duration: 1.6, stagger: .14 }, .1)
      .to('[data-hero-in]', { opacity: 1, y: 0, duration: 1.3, stagger: .12 }, .5)
      .fromTo('.hero__frame i', { opacity: 0 }, { opacity: 1, duration: 1.2, stagger: .08 }, .9);
  }

  /* ------------------------------------------------------------------
     Live Christchurch clock + live weather (Open-Meteo, no key)
     ------------------------------------------------------------------ */
  var WICO = {
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
    cloud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M7 18.5h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.6 1.3A3.4 3.4 0 0 0 7 18.5z"/></svg>',
    rain: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M7 15.5h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.6 1.3A3.4 3.4 0 0 0 7 15.5z"/><path d="M9 18l-1 2.5M13 18l-1 2.5M17 18l-1 2.5"/></svg>',
    snow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M7 14.5h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.6 1.3A3.4 3.4 0 0 0 7 14.5z"/><path d="M9 18.5h.01M12 20.5h.01M15 18.5h.01" stroke-width="2.4" stroke-linecap="round"/></svg>',
    fog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M4 9h16M3 13h18M5 17h14"/></svg>',
    storm: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M7 14.5h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.6 1.3A3.4 3.4 0 0 0 7 14.5z"/><path d="M12.5 15l-2 3.5h3l-2 3.5"/></svg>'
  };
  function wx(code, day) {
    if (code === 0 || code === 1) return [day ? 'sun' : 'moon', code === 0 ? 'Clear' : 'Mostly clear'];
    if (code === 2) return ['cloud', 'Partly cloudy'];
    if (code === 3) return ['cloud', 'Overcast'];
    if (code === 45 || code === 48) return ['fog', 'Fog'];
    if (code >= 51 && code <= 67) return ['rain', code < 60 ? 'Drizzle' : 'Rain'];
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return ['snow', 'Snow'];
    if (code >= 80 && code <= 82) return ['rain', 'Showers'];
    if (code >= 95) return ['storm', 'Thunderstorms'];
    return ['cloud', 'Changeable'];
  }
  var tzFmt = function (opts) { try { return new Intl.DateTimeFormat('en-NZ', Object.assign({ timeZone: 'Pacific/Auckland' }, opts)); } catch (e) { return null; } };
  var fTime = tzFmt({ hour: 'numeric', minute: '2-digit', hour12: true }), fDate = tzFmt({ weekday: 'short', day: 'numeric', month: 'short' });
  function tick() {
    var now = new Date();
    $$('[data-live-time]').forEach(function (el) { el.textContent = fTime ? fTime.format(now).replace(' ', ' ').toUpperCase() : ''; });
    $$('[data-live-date]').forEach(function (el) { if (!el.closest('.is-live')) el.textContent = fDate ? fDate.format(now) : ''; });
    $$('[data-clock]').forEach(function (el) { el.textContent = 'Christchurch ' + (fTime ? fTime.format(now).toUpperCase() : ''); });
  }
  tick(); setInterval(tick, 20000);
  // Live conditions: one batched Open-Meteo request, retried, with a wttr.in
  // fallback and a 30-minute cache so the cards are never left empty.
  var liveCards = $$('[data-live]');
  function paintLive(card, temp, code, day) {
    var w = wx(code, day), ico = $('[data-live-ico]', card);
    if (ico) ico.innerHTML = WICO[w[0]];
    var t = $('[data-live-temp]', card), d = $('[data-live-desc]', card), dd = $('[data-live-date]', card);
    if (temp === null || temp === undefined || isNaN(temp)) return;
    if (t) t.textContent = Math.round(temp) + '°C';
    if (d) d.textContent = w[1];
    if (dd) dd.textContent = Math.round(temp) + '°C · ' + w[1];
    card.classList.add('is-live');
  }
  function wttrCode(c) { c = +c; if (c === 113) return 0; if (c === 116) return 2; if (c === 119 || c === 122) return 3; if (c === 143 || c === 248 || c === 260) return 45; if (c >= 386) return 95; if ([179, 227, 230, 323, 326, 329, 332, 335, 338, 368, 371].indexOf(c) >= 0) return 73; if (c >= 176) return 61; return 2; }
  function withTimeout(p, ms) { return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, ms); })]); }
  function getJSON(u) { return withTimeout(fetch(u, { cache: 'no-store' }), 8000).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function loadLive(attempt) {
    if (!liveCards.length || !window.fetch) return;
    var lats = liveCards.map(function (c) { return c.getAttribute('data-lat'); }).join(','), lons = liveCards.map(function (c) { return c.getAttribute('data-lon'); }).join(',');
    getJSON('https://api.open-meteo.com/v1/forecast?latitude=' + lats + '&longitude=' + lons + '&current=temperature_2m,weather_code,is_day&timezone=Pacific%2FAuckland')
      .then(function (j) {
        var arr = Array.isArray(j) ? j : [j], cache = [];
        liveCards.forEach(function (card, i) { var c = (arr[i] || {}).current || {}; paintLive(card, c.temperature_2m, c.weather_code, c.is_day === 1); cache.push([c.temperature_2m, c.weather_code, c.is_day === 1]); });
        store.set('nzee-live', JSON.stringify({ t: Date.now(), d: cache }));
      })
      .catch(function () {
        // fallback provider, card by card
        return Promise.all(liveCards.map(function (card) {
          return getJSON('https://wttr.in/' + card.getAttribute('data-lat') + ',' + card.getAttribute('data-lon') + '?format=j1').then(function (j) {
            var c = (j.current_condition || [])[0] || {}, hr = new Date().getHours();
            paintLive(card, parseFloat(c.temp_C), wttrCode(c.weatherCode), hr > 6 && hr < 21);
          });
        })).catch(function () { if ((attempt || 0) < 3) setTimeout(function () { loadLive((attempt || 0) + 1); }, 4000 * ((attempt || 0) + 1)); });
      });
  }
  liveCards.forEach(function (card) { var ico = $('[data-live-ico]', card); if (ico) ico.innerHTML = WICO.cloud; });
  try { var lc = JSON.parse(store.get('nzee-live') || 'null'); if (lc && Date.now() - lc.t < 1800000) liveCards.forEach(function (card, i) { var d = lc.d[i]; if (d) paintLive(card, d[0], d[1], d[2]); }); } catch (e) {}
  loadLive(0);
  setInterval(function () { loadLive(0); }, 900000);
  window.addEventListener('online', function () { loadLive(0); });

  /* ------------------------------------------------------------------
     Entry gate: "Alpine flight" — a living gold-line terrain of the
     Southern Alps, flown at dawn (canvas, hidden-line rendered)
     ------------------------------------------------------------------ */
  function gateScene(cv) {
    var ctx = cv.getContext('2d'); if (!ctx) return null;
    var W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 1.25);
    // value noise
    var P = new Uint8Array(512), r = rng(42);
    for (var i = 0; i < 256; i++) P[i] = i;
    for (i = 255; i > 0; i--) { var j = (r() * (i + 1)) | 0, t = P[i]; P[i] = P[j]; P[j] = t; }
    for (i = 0; i < 256; i++) P[i + 256] = P[i];
    var G = new Float32Array(256); for (i = 0; i < 256; i++) G[i] = r() * 2 - 1;
    function fade(t) { return t * t * (3 - 2 * t); }
    function n2(x, y) {
      var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; xi &= 255; yi &= 255;
      var a = G[P[xi + P[yi]]], b = G[P[xi + 1 + P[yi]]], c = G[P[xi + P[yi + 1]]], d = G[P[xi + 1 + P[yi + 1]]];
      var u = fade(xf), v = fade(yf);
      return (a + (b - a) * u) + ((c + (d - c) * u) - (a + (b - a) * u)) * v;
    }
    function ridged(x, y) {
      var s = 0, amp = .55, f = 1, w = 1;
      for (var o = 0; o < 5; o++) { var n = 1 - Math.abs(n2(x * f, y * f)); n *= n; n *= w; w = Math.min(1, n * 1.6); s += n * amp; f *= 2.03; amp *= .5; }
      return s;
    }
    function height(x, z) {
      var valley = Math.min(1, Math.pow(Math.abs(x) / 2.2, 1.35));           // a glacial valley runs down the middle
      var h = ridged(x * .32 + 11.3, z * .32) * (0.25 + valley * 1.35);
      var aoraki = Math.exp(-Math.pow((x - .6) / 1.6, 2)) * Math.exp(-Math.pow(((z % 60) - 46) / 7, 2)) * 1.4; // a sovereign peak drifts past
      return h * 2.1 + aoraki;
    }
    var dot = doc.createElement('canvas'); dot.width = dot.height = 32;
    (function () { var dc = dot.getContext('2d'), dg = dc.createRadialGradient(16, 16, 0, 16, 16, 16); dg.addColorStop(0, 'rgba(240,214,160,1)'); dg.addColorStop(1, 'rgba(240,214,160,0)'); dc.fillStyle = dg; dc.fillRect(0, 0, 32, 32); })();
    var stars = []; for (i = 0; i < 160; i++) stars.push([r(), r() * .62, r() * 1.1 + .25, r() * 6.28]);
    var motes = []; for (i = 0; i < 46; i++) motes.push([r(), r(), r() * .6 + .2, r() * 6.28]);
    var cam = 0, speed = .55, boost = 0, mx = 0, my = 0, tmx = 0, tmy = 0, born = performance.now(), raf = 0, running = true, last = born;
    function size() {
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    size(); window.addEventListener('resize', size);
    window.addEventListener('pointermove', function (e) { tmx = e.clientX / W - .5; tmy = e.clientY / H - .5; });
    var ROWS = 64, DZ = .55, COLS = 190, XR = 9;
    function frame(now) {
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      var age = (now - born) / 1000, intro = Math.min(1, age / 2.6), ei = 1 - Math.pow(1 - intro, 3);
      speed += ((.55 + boost * 9) - speed) * .06;
      cam += speed * dt;
      mx += (tmx - mx) * .04; my += (tmy - my) * .04;
      var hz = H * (.6 + my * .03), f = Math.min(W, H * 1.6) * .62, camY = 2.35 - (1 - ei) * .9 + my * .25, camX = mx * 1.1;
      // sky
      var sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#060607'); sky.addColorStop(.5, '#0b0b0d'); sky.addColorStop(.62, '#17130d'); sky.addColorStop(1, '#0a0a0b');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      // dawn glow behind the range
      var pulse = .85 + Math.sin(age * .35) * .15;
      var glow = ctx.createRadialGradient(W * (.5 + mx * .08), hz, 0, W * .5, hz, Math.max(W, H) * .65);
      glow.addColorStop(0, 'rgba(214,168,96,' + (.30 * ei * pulse) + ')'); glow.addColorStop(.25, 'rgba(160,112,58,' + (.12 * ei) + ')'); glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
      // stars
      for (var s = 0; s < stars.length; s++) {
        var st = stars[s], tw = .35 + .65 * Math.abs(Math.sin(age * .8 + st[3]));
        ctx.fillStyle = 'rgba(245,236,214,' + (tw * .55 * ei * (1 - st[1] / .62 * .6)) + ')';
        ctx.fillRect(((st[0] - mx * .02) % 1) * W, st[1] * hz, st[2], st[2]);
      }
      // aurora australis: faint curtains over the range
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      for (var ab = 0; ab < 2; ab++) {
        var base = hz * (.34 + ab * .14), tall = hz * (.22 - ab * .06);
        ctx.beginPath();
        for (var ax = 0; ax <= 60; ax++) {
          var xx = ax / 60, yy = base + n2(xx * 2.2 + ab * 7, age * .06 + ab) * hz * .1 + Math.sin(xx * 5 + age * .2 + ab) * hz * .025;
          if (ax === 0) ctx.moveTo(xx * W, yy - tall); else ctx.lineTo(xx * W, yy - tall);
        }
        ctx.lineTo(W, base + hz * .2); ctx.lineTo(0, base + hz * .2);
        for (ax = 0; ax <= 0; ax++) {}
        ctx.closePath();
        var ag = ctx.createLinearGradient(0, base - tall - hz * .05, 0, base + hz * .1);
        var aa = (.05 + .03 * Math.sin(age * .4 + ab * 2)) * ei;
        ag.addColorStop(0, 'rgba(90,170,150,0)'); ag.addColorStop(.4, 'rgba(110,190,160,' + aa + ')'); ag.addColorStop(.62, 'rgba(214,180,110,' + aa * .8 + ')'); ag.addColorStop(.78, 'rgba(214,180,110,0)');
        ctx.fillStyle = ag; ctx.fill();
      }
      ctx.restore();
      // sunlight sweeps slowly along the ridgelines
      var sweep = W * (.5 + Math.sin(age * .22) * .55);
      // terrain: far → near, each ridge filled to hide what lies behind it
      var k0 = Math.floor(cam / DZ), frac = cam / DZ - k0;
      for (var k = ROWS; k >= 1; k--) {
        var zr = (k - frac) * DZ; if (zr < .25) continue;
        var zw = (k0 + k) * DZ, depth = zr / (ROWS * DZ);
        var a = Math.pow(1 - depth, 1.15) * ei * Math.min(1, (zr - .25) * 1.4);
        ctx.beginPath();
        var x0 = -XR + camX, step = (XR * 2) / COLS, firstY = 0;
        for (var c = 0; c <= COLS; c++) {
          var wx = x0 + c * step, h = height(wx, zw);
          var sx = W / 2 + (wx - camX) * f / zr, sy = hz + (camY - h) * f / zr * .55;
          if (c === 0) { ctx.moveTo(sx, sy); firstY = sy; } else ctx.lineTo(sx, sy);
        }
        ctx.lineTo(W + 50, H + 50); ctx.lineTo(-50, H + 50); ctx.closePath();
        ctx.fillStyle = 'rgba(10,10,11,' + Math.min(1, .82 + a) + ')'; ctx.fill();
        var hi = k % 6 === 0;
        var lg = ctx.createLinearGradient(sweep - W * .35, 0, sweep + W * .35, 0), base2 = hi ? a * .8 : a * .5;
        lg.addColorStop(0, 'rgba(200,169,106,' + base2 + ')'); lg.addColorStop(.5, 'rgba(255,236,196,' + Math.min(1, base2 * 1.9 + .05 * a) + ')'); lg.addColorStop(1, 'rgba(200,169,106,' + base2 + ')');
        ctx.strokeStyle = lg;
        ctx.lineWidth = hi ? 1.15 : .75;
        ctx.stroke();
      }
      // horizon haze
      var haze = ctx.createLinearGradient(0, hz - H * .12, 0, hz + H * .06);
      haze.addColorStop(0, 'rgba(11,11,12,0)'); haze.addColorStop(.6, 'rgba(26,21,14,' + (.25 * ei) + ')'); haze.addColorStop(1, 'rgba(11,11,12,0)');
      ctx.fillStyle = haze; ctx.fillRect(0, hz - H * .12, W, H * .18);
      // gold dust drifting up through the light
      for (var m = 0; m < motes.length; m++) {
        var mo = motes[m]; mo[1] -= dt * .012 * (1 + boost * 8); if (mo[1] < -.05) { mo[1] = 1.05; mo[0] = Math.random(); }
        var mxp = (mo[0] + Math.sin(age * .3 + mo[3]) * .01 - mx * .03 * mo[2]) * W, myp = mo[1] * H;
        ctx.globalAlpha = .5 * ei * (.4 + .6 * Math.abs(Math.sin(age + mo[3]))); var ms = 6 + mo[2] * 8;
        ctx.drawImage(dot, mxp - ms / 2, myp - ms / 2, ms, ms); ctx.globalAlpha = 1;
      }
      if (running && !reduced) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return {
      boost: function () { boost = 1; },
      stop: function () { running = false; cancelAnimationFrame(raf); window.removeEventListener('resize', size); }
    };
  }

  var gate = $('[data-gate]');
  function runGate(done) {
    if (!gate) { done(); return; }
    if (!html.classList.contains('gate-boot')) { gate.classList.add('is-gone'); done(); return; }
    html.classList.add('gate-on'); lenis && lenis.stop();
    var dock = $('[data-dock]'); if (dock) dock.classList.add('is-away');
    var cv = $('[data-gate-canvas]', gate), scene = cv ? gateScene(cv) : null;
    if (hasGSAP && !reduced) window.gsap.fromTo($$('.gate__inner > *', gate), { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1.6, stagger: .12, ease: 'expo.out', delay: .35 });
    else $$('.gate__inner > *', gate).forEach(function (el) { el.style.opacity = 1; });
    var entered = false;
    var enter = function () {
      if (entered) return; entered = true;
      store.sset('nzee-entered', '1');
      gate.classList.add('is-leaving'); if (scene) scene.boost();
      if (reduced || !hasGSAP) {
        setTimeout(function () { gate.classList.add('is-open'); html.classList.add('pt-skip-in'); html.classList.remove('gate-on', 'gate-boot'); gate.classList.add('is-fading'); }, reduced ? 0 : 650);
        setTimeout(function () { done(); if (dock) dock.classList.remove('is-away'); if (!html.classList.contains('hero-quiet')) lenis && lenis.start(); }, reduced ? 50 : 1200);
        setTimeout(function () { gate.classList.add('is-gone'); if (scene) scene.stop(); }, reduced ? 400 : 2300);
        return;
      }
      // Iris: a soft-edged gold aperture opens from the button and the film blooms through it
      var g = window.gsap, btn = $('[data-enter]', gate), br = btn ? btn.getBoundingClientRect() : null;
      var cx = br ? br.left + br.width / 2 : innerWidth / 2, cy = br ? br.top + br.height / 2 : innerHeight / 2;
      var far = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) + 260;
      var ring = doc.createElement('div'); ring.className = 'iris-ring'; ring.style.left = cx + 'px'; ring.style.top = cy + 'px'; doc.body.appendChild(ring);
      var flare = doc.createElement('div'); flare.className = 'iris-flare'; flare.style.left = cx + 'px'; flare.style.top = cy + 'px'; doc.body.appendChild(flare);
      var st = { r: 0 }, feather = Math.max(120, Math.min(innerWidth, innerHeight) * .28);
      var paint = function () {
        var m = 'radial-gradient(circle at ' + cx + 'px ' + cy + 'px, transparent ' + st.r + 'px, rgba(0,0,0,.55) ' + (st.r + feather * .45) + 'px, #000 ' + (st.r + feather) + 'px)';
        gate.style.webkitMaskImage = m; gate.style.maskImage = m;
        ring.style.width = ring.style.height = (st.r * 2 + feather * .5) + 'px';
      };
      var media = $('.hero__media');
      var tl = g.timeline({ delay: .32 });
      tl.call(function () { html.classList.add('pt-skip-in'); html.classList.remove('gate-on', 'gate-boot'); gate.classList.add('is-fading'); })
        .fromTo(flare, { opacity: 0, scale: .2 }, { opacity: 1, scale: 1, duration: .45, ease: 'power2.out' }, 0)
        .to(flare, { opacity: 0, scale: 2.4, duration: .9, ease: 'power2.in' }, .35)
        .to(st, { r: far, duration: 2.3, ease: 'power2.inOut', onUpdate: paint }, .15)
        .fromTo(ring, { opacity: 0 }, { opacity: 1, duration: .35 }, .15)
        .to(ring, { opacity: 0, duration: .8, ease: 'power1.in' }, 1.6)
        .call(function () { done(); if (dock) dock.classList.remove('is-away'); if (!html.classList.contains('hero-quiet')) lenis && lenis.start(); }, null, .75)
        .call(function () { gate.classList.add('is-gone'); if (scene) scene.stop(); ring.remove(); flare.remove(); gate.style.webkitMaskImage = gate.style.maskImage = ''; }, null, 2.5);
      if (media) tl.fromTo(media, { scale: 1.16, filter: 'brightness(.55) saturate(.7)' }, { scale: 1, filter: 'brightness(1) saturate(1)', duration: 2.6, ease: 'expo.out', clearProps: 'transform,filter' }, .15);
    };
    $$('[data-enter]', gate).forEach(function (b) { b.addEventListener('click', enter); });
    gate.addEventListener('keydown', function (e) { if (e.key === 'Enter') enter(); });
    var first = $('[data-enter]', gate); if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 300);
  }

  function initScroll() {
    if (!hasGSAP || reduced) {
      $$('[data-count]').forEach(function (el) { el.textContent = el.getAttribute('data-count') + (el.getAttribute('data-suffix') || ''); });
      return;
    }
    var g = window.gsap, ST = window.ScrollTrigger;
    g.registerPlugin(ST);

    // progress bar
    g.to('.progress i', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: body, start: 'top top', end: 'bottom bottom', scrub: .3 } });

    // split headings
    $$('[data-split]').forEach(function (el) {
      if (el.closest('.hero')) return;
      g.to($$('.w > span', el), { y: 0, duration: 1.25, ease: 'expo.out', stagger: .045, scrollTrigger: { trigger: el, start: 'top 88%' } });
    });
    // simple reveals
    $$('[data-reveal]').forEach(function (el) {
      var d = parseFloat(el.getAttribute('data-delay')) || 0;
      if (el.getAttribute('data-reveal') === 'clip') {
        g.to(el, { clipPath: 'inset(0% 0 0 0)', duration: 1.6, ease: 'expo.inOut', delay: d, scrollTrigger: { trigger: el, start: 'top 85%' } });
      } else {
        g.to(el, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', delay: d, scrollTrigger: { trigger: el, start: 'top 90%' } });
      }
    });
    $$('[data-stagger]').forEach(function (el) {
      g.to(el.children, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: .07, scrollTrigger: { trigger: el, start: 'top 88%' } });
    });
    // parallax
    $$('[data-parallax]').forEach(function (el) {
      var f = parseFloat(el.getAttribute('data-parallax')) || .15;
      var trg = el.closest('section') || el.parentNode;
      g.fromTo(el, { yPercent: -f * 50 }, { yPercent: f * 50, ease: 'none', scrollTrigger: { trigger: trg, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    // word scrub statements
    $$('[data-scrub-words]').forEach(function (el) {
      g.to($$('.w', el), { opacity: 1, ease: 'none', stagger: .08, scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: .6 } });
    });
    // hero scroll-out
    if ($('.hero')) {
      g.to('.hero__inner', { yPercent: -18, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      g.to('.hero__media', { yPercent: 22, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    }
    // page hero fade
    if ($('.phero')) g.to('.phero__inner', { yPercent: -14, opacity: .15, ease: 'none', scrollTrigger: { trigger: '.phero', start: 'top top', end: 'bottom top', scrub: true } });
    // counters
    $$('[data-count]').forEach(function (el) {
      var to = parseFloat(el.getAttribute('data-count')), suf = el.getAttribute('data-suffix') || '', o = { v: 0 };
      el.textContent = '0' + suf;
      g.to(o, { v: to, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: function () { el.textContent = Math.round(o.v) + suf; } });
    });
    // line drawing
    $$('[data-draw]').forEach(function (p) {
      var len = p.getTotalLength ? p.getTotalLength() : 2000;
      p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
      g.to(p, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: p, start: 'top 85%', end: 'bottom 40%', scrub: 1 } });
    });
    // stacked chapters
    var chapters = $$('[data-chapter]');
    chapters.forEach(function (c, i) {
      var img = $('img', c);
      g.fromTo(img, { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'top top', scrub: true } });
      g.from($$('.chapter__body > *', c), { opacity: 0, y: 40, duration: 1, ease: 'expo.out', stagger: .06, scrollTrigger: { trigger: c, start: 'top 70%' } });
      var next = chapters[i + 1];
      if (next && window.innerWidth > 1080) {
        var dm = doc.createElement('i'); dm.className = 'dimmer'; c.appendChild(dm);
        g.to(dm, { opacity: .6, ease: 'none', scrollTrigger: { trigger: next, start: 'top 85%', end: 'top top', scrub: true } });
        g.to(c, { scale: .93, ease: 'none', scrollTrigger: { trigger: next, start: 'top 85%', end: 'top top', scrub: true } });
      }
    });
    // horizontal destinations
    var hs = $('[data-hscroll]');
    if (hs) {
      var mm = g.matchMedia();
      mm.add('all', function () {
        var track = $('[data-hscroll-track]', hs), pin = $('.hscroll__pin', hs);
        var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
        g.to(track, { x: function () { return -dist(); }, ease: 'none', scrollTrigger: { trigger: pin, start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
      });
    }
    // footer giant
    if ($('.footer__giant')) g.fromTo('.footer__giant', { yPercent: 30 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    // process / grid tilt-in
    window.addEventListener('load', function () { ST.refresh(); });
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { ST.refresh(); });
  }

  /* Home: open on pure film. The introduction appears on the visitor's
     first scroll, never sooner than 2s after the opening scene starts. */
  function heroAwait() {
    var hero = $('.hero');
    if (!hero || reduced || !hasGSAP || location.hash || window.scrollY > 40) { heroIntro(); return; }
    html.classList.add('hero-quiet');
    lenis && lenis.stop();
    var asked = false, done = false, readyAt = Infinity;
    var arm = function () { if (readyAt === Infinity) readyAt = performance.now() + 1200; };
    if (window.__reelStart) readyAt = window.__reelStart + 1200; else doc.addEventListener('reel:start', function () { readyAt = window.__reelStart + 1200; }, { once: true });
    setTimeout(arm, 3000); // if the film is slow to arrive, don't hold the page hostage
    var reveal = function () {
      if (done) return; done = true;
      html.classList.remove('hero-quiet'); html.classList.add('hero-told');
      ['wheel', 'touchmove', 'keydown'].forEach(function (t) { window.removeEventListener(t, intent, { passive: false }); });
      heroIntro();
      setTimeout(function () { lenis && lenis.start(); }, 1300);
    };
    var wait = function () {
      if (done) return;
      var left = readyAt - performance.now();
      if (left <= 0) reveal(); else setTimeout(wait, Math.min(left, 250) + 10);
    };
    function intent(e) {
      if (e.type === 'keydown' && ['ArrowDown', 'PageDown', ' ', 'Spacebar', 'End'].indexOf(e.key) < 0) return;
      if (e.type === 'wheel' && e.deltaY <= 0) { e.preventDefault(); return; }
      e.preventDefault();
      if (!asked) { asked = true; hero.classList.add('is-asked'); wait(); }
    }
    ['wheel', 'touchmove', 'keydown'].forEach(function (t) { window.addEventListener(t, intent, { passive: false }); });
    var cue = $('[data-hero-cue]');
    if (cue) cue.addEventListener('click', function () { asked = true; wait(); });
    var auto = function () { setTimeout(function () { if (!done) reveal(); }, 1200); };
    if (window.__reelStart && !html.classList.contains('gate-on')) auto();
    else { var fired = false, go1 = function () { if (fired) return; fired = true; auto(); }; doc.addEventListener('reel:start', go1, { once: true }); setTimeout(go1, 3500); }
  }
  runGate(heroAwait);
  initScroll();

  /* ------------------------------------------------------------------
     v2 components
     ------------------------------------------------------------------ */
  // menu photo preview
  $$('.menu__list > li[data-mi]').forEach(function (li) {
    li.addEventListener('mouseenter', function () {
      var i = li.getAttribute('data-mi');
      $$('[data-menu-img]').forEach(function (im) { im.classList.toggle('is-on', im.getAttribute('data-menu-img') === i); });
    });
  });

  // dock: hide over footer
  var dock = $('[data-dock]'), foot = $('.footer');
  if (dock && foot && 'IntersectionObserver' in window) new IntersectionObserver(function (en) { en.forEach(function (x) { if (!html.classList.contains('gate-on')) dock.classList.toggle('is-away', x.isIntersecting); }); }, { rootMargin: '0px 0px -30% 0px' }).observe(foot);

  // cursor labels
  if (cur && !isTouch && !reduced) {
    var lab = $('[data-cursor-label]', cur);
    doc.addEventListener('mouseover', function (e) {
      var t = e.target.closest && e.target.closest('[data-compare],.region,.polaroid,.svc__media');
      var txt = !t ? '' : t.matches('[data-compare]') ? 'Drag' : t.matches('.region') ? 'Explore' : t.matches('.svc__media') ? 'Next' : 'View';
      cur.classList.toggle('is-label', !!txt); if (lab) lab.textContent = txt;
    });
  }

  // services carousel
  $$('[data-carousel]').forEach(function (car) {
    var slides = $$('[data-slide]', car), now = 0, busy = false;
    var nowEl = $('[data-car-now]', car), tot = $('[data-car-total]', car), bar = $('[data-car-bar]', car), tabs = $$('[data-car-go]', car);
    if (tot) tot.textContent = ('0' + slides.length).slice(-2);
    function go(i, force) {
      i = (i + slides.length) % slides.length; if (i === now || (busy && !force)) return;
      busy = true; var prev = slides[now];
      if (force) slides.forEach(function (s) { if (s !== prev) s.classList.remove('is-leaving'); });
      prev.classList.remove('is-active'); prev.classList.add('is-leaving');
      slides[i].classList.add('is-active');
      setTimeout(function () { prev.classList.remove('is-leaving'); busy = false; }, 1300);
      now = i;
      if (nowEl) nowEl.textContent = ('0' + (i + 1)).slice(-2);
      if (bar) bar.style.transform = 'scaleX(' + ((i + 1) / slides.length) + ')';
      tabs.forEach(function (t, j) { t.setAttribute('aria-selected', j === i); });
    }
    car.__go = function (i) { go(i, true); }; car.__now = function () { return now; }; car.__n = slides.length;
    var nx = $('[data-car-next]', car), pv = $('[data-car-prev]', car);
    nx && nx.addEventListener('click', function () { go(now + 1); });
    pv && pv.addEventListener('click', function () { go(now - 1); });
    tabs.forEach(function (t) { t.addEventListener('click', function () { go(parseInt(t.getAttribute('data-car-go'), 10)); }); });
    $$('.svc__media', car).forEach(function (m) { m.addEventListener('click', function () { go(now + 1); }); });
    car.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') go(now + 1); if (e.key === 'ArrowLeft') go(now - 1); });
    var sx = null;
    car.addEventListener('pointerdown', function (e) { sx = e.clientX; });
    car.addEventListener('pointerup', function (e) { if (sx !== null && Math.abs(e.clientX - sx) > 60) go(now + (e.clientX < sx ? 1 : -1)); sx = null; });
  });

  // drag-to-compare
  $$('[data-compare]').forEach(function (c) {
    var r = $('[data-compare-range]', c);
    var set = function (v) { c.style.setProperty('--x', v + '%'); };
    r.addEventListener('input', function () { set(r.value); });
    set(r.value);
    if (hasGSAP && !reduced) {
      var o = { v: 88 };
      window.gsap.to(o, { v: 50, duration: 2, ease: 'expo.inOut', scrollTrigger: { trigger: c, start: 'top 70%' }, onUpdate: function () { r.value = o.v; set(o.v); } });
    }
  });

  function initV2Scroll() {
    if (!hasGSAP || reduced) {
      $$('[data-aperture]').forEach(function (a) { a.style.height = 'auto'; var st = $('.aperture__stage', a); st.style.position = 'relative'; a.style.setProperty('--ap', '150vmax'); a.style.setProperty('--apt', 1); a.style.setProperty('--apz', 1); a.style.setProperty('--apr', 0); });
      return;
    }
    var g = window.gsap, ST = window.ScrollTrigger;
    ST.config({ ignoreMobileResize: true });
    // aperture
    $$('[data-aperture]').forEach(function (a) {
      var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
      ST.create({ trigger: a, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: function (self) {
        var p = self.progress, vmin = Math.min(innerWidth, innerHeight), maxR = Math.hypot(innerWidth, innerHeight) / 2 + 20;
        var small = innerWidth <= 720, r0 = vmin * (small ? .34 : .17), e = ease(Math.min(1, p / (small ? .62 : .7))), rr = r0 + (maxR - r0) * e;
        a.style.setProperty('--ap', rr.toFixed(1) + 'px');
        a.style.setProperty('--apz', (1.25 - .25 * e).toFixed(3));
        a.style.setProperty('--apr', Math.max(0, 1 - e * 1.6).toFixed(3));
        a.style.setProperty('--apo', e.toFixed(3));
        a.style.setProperty('--apt', Math.max(0, Math.min(1, (p - (small ? .55 : .62)) / .2)).toFixed(3));
      } });
    });
    // big word + polaroids
    $$('[data-bigword]').forEach(function (w) {
      g.fromTo(w, { '--bwy': '0%' }, { '--bwy': '100%', ease: 'none', scrollTrigger: { trigger: w.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
      g.from(w, { letterSpacing: '0.12em', opacity: 0, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: w, start: 'top 85%' } });
    });
    if (innerWidth > 720) $$('.polaroid[data-speed]').forEach(function (pc) {
      var sp = parseFloat(pc.getAttribute('data-speed'));
      g.fromTo(pc, { y: 260 * sp, opacity: 0 }, { y: -260 * sp, opacity: 1, ease: 'none', scrollTrigger: { trigger: pc.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    // regions (sticky stack)
    var regs = $$('[data-region]');
    regs.forEach(function (r, i) {
      var im = $('.region__img img', r);
      g.fromTo(im, { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: r, start: 'top bottom', end: 'top top', scrub: true } });
      g.from($$('.region__foot > *, .region__band > *', r), { opacity: 0, y: 40, duration: 1.1, stagger: .07, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 45%' } });
      if (innerWidth <= 720) {
        // mobile: a deck of cards — each one rises over the last, which settles back
        r.style.setProperty('--i', i);
        if (regs[i + 1]) {
          var dm = doc.createElement('i'); dm.className = 'dimmer'; r.appendChild(dm);
          g.to(r, { scale: .9, ease: 'none', scrollTrigger: { trigger: regs[i + 1], start: 'top bottom', end: 'top 20%', scrub: true } });
          g.to(dm, { opacity: .7, ease: 'none', scrollTrigger: { trigger: regs[i + 1], start: 'top bottom', end: 'top 20%', scrub: true } });
        }
        g.fromTo(r, { rotateX: 14, y: 60, opacity: .4 }, { rotateX: 0, y: 0, opacity: 1, ease: 'power2.out', scrollTrigger: { trigger: r, start: 'top bottom', end: 'top 35%', scrub: true } });
      }
      if (regs[i + 1] && innerWidth > 1080) { var dm2 = doc.createElement('i'); dm2.className = 'dimmer'; r.appendChild(dm2); }
      if (regs[i + 1] && innerWidth > 1080) g.to(r.querySelector('.dimmer'), { opacity: .65, ease: 'none', scrollTrigger: { trigger: regs[i + 1], start: 'top bottom', end: 'top top', scrub: true } });
    });
    // services: pin the carousel and let scrolling swipe through the six disciplines
    var car = $('[data-carousel]');
    if (car && car.__go) {
      var trk = $('[data-car-track]', car), sl = $$('[data-slide]', car);
      var hdr = $('.header'), dock = $('[data-dock]');
      var hh = function () { return hdr ? hdr.offsetHeight : 72; };
      var dockSp = function () { return Math.max(dock ? dock.offsetHeight : 0, 46) + 22; };
      // size the section to exactly one screen: header above, dock below, slide centred, all text visible
      var fitTrack = function () {
        var top = hh() + 14, bot = dockSp(), mob = innerWidth <= 720;
        car.style.paddingTop = top + 'px'; car.style.paddingBottom = bot + 'px';
        trk.style.minHeight = ''; trk.style.height = '';
        var others = 0;
        Array.prototype.forEach.call(car.children, function (k) { if (k === trk || getComputedStyle(k).display === 'none') return; var cs = getComputedStyle(k); others += k.offsetHeight + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom); });
        var T = Math.max(300, innerHeight - top - bot - others);
        trk.style.height = T + 'px';
        if (mob) {
          var bm = 0;
          sl.forEach(function (s) { var d = s.style.display, v = s.style.visibility; s.style.display = 'grid'; s.style.visibility = 'hidden'; var bd = $('.svc__body', s); bm = Math.max(bm, bd.offsetHeight); s.style.display = d; s.style.visibility = v; });
          trk.style.setProperty('--svc-media', Math.max(130, T - bm) + 'px');
        } else trk.style.removeProperty('--svc-media');
      };
      fitTrack(); ST.addEventListener('refreshInit', fitTrack);
      ST.create({ trigger: car, pin: true, anticipatePin: 1, invalidateOnRefresh: true,
        start: 'top top',
        end: function () { return '+=' + Math.round(innerHeight * .75 * (car.__n - 1)); },
        onUpdate: function (self) { var i = Math.min(car.__n - 1, Math.floor(self.progress * car.__n * .999)); if (i !== car.__now()) car.__go(i); } });
      ST.sort(); ST.refresh();
    }
    // pillars: one screen tall, centred, every card's text fully visible
    var hsx = $('[data-hscroll]');
    if (hsx) {
      var hdr2 = $('.header'), dock2 = $('[data-dock]'), pinx = $('.hscroll__pin', hsx), trx = $('[data-hscroll-track]', hsx), headx = $('.hscroll__head', hsx);
      var fitPil = function () {
        var top = (hdr2 ? hdr2.offsetHeight : 72) + 14, bot = Math.max(dock2 ? dock2.offsetHeight : 0, 46) + 22;
        pinx.style.paddingTop = top + 'px'; pinx.style.paddingBottom = bot + 'px'; pinx.style.height = innerHeight + 'px'; pinx.style.minHeight = '0';
        var gap = parseFloat(getComputedStyle(pinx).rowGap) || 24, bm = 0;
        $$('.pcard__body', trx).forEach(function (b) { bm = Math.max(bm, b.offsetHeight); });
        var im = innerHeight - top - bot - headx.offsetHeight - gap - bm - 4;
        trx.style.setProperty('--pc-img', Math.round(Math.max(120, Math.min(420, im))) + 'px');
      };
      fitPil(); ST.addEventListener('refreshInit', fitPil); ST.refresh();
    }
    // Confidence, by design: an escorted route — a guarded vehicle travels the alpine road, securing each checkpoint
    $$('[data-route]').forEach(function (rt) {
      var done = $('.route__done', rt), car = $('.route__car', rt), cps = $$('.route__cp', rt);
      var len = done.getTotalLength(), items = $$('.commit__grid > li', rt.closest('section'));
      done.style.strokeDasharray = len; done.style.strokeDashoffset = len;
      var at = function (x) { var lo = 0, hi = len; for (var k = 0; k < 24; k++) { var mid = (lo + hi) / 2; if (done.getPointAtLength(mid).x < x) lo = mid; else hi = mid; } return lo; };
      var marks = cps.map(function (c) { var l = at(parseFloat(c.getAttribute('data-cp')) * 1200), pt = done.getPointAtLength(l); c.setAttribute('transform', 'translate(' + pt.x + ' ' + pt.y + ')'); return l; });
      var place = function (p) {
        var l = len * p, pt = done.getPointAtLength(l);
        done.style.strokeDashoffset = len - l;
        car.setAttribute('transform', 'translate(' + pt.x + ' ' + pt.y + ')');
        marks.forEach(function (m, i) { var on = l >= m - 1; cps[i].classList.toggle('is-on', on); if (items[i]) items[i].classList.toggle('is-secured', on); });
      };
      place(0);
      ST.create({ trigger: rt, start: 'top 85%', end: 'bottom 30%', scrub: .6, onUpdate: function (self) { place(Math.min(1, self.progress * 1.04)); } });
    });
    // pillar counter
    var hs = $('[data-hscroll]'), cnt = $('[data-hs-now]');
    if (hs && cnt) ST.create({ trigger: $('.hscroll__pin', hs), start: 'top top', end: function () { return '+=' + Math.max(1, $('[data-hscroll-track]', hs).scrollWidth - innerWidth); }, onUpdate: function (self) { cnt.textContent = ('0' + Math.min(8, Math.floor(self.progress * 8) + 1)).slice(-2); } });
  }
  initV2Scroll();

  /* ------------------------------------------------------------------
     South Island map (experiences page)
     ------------------------------------------------------------------ */
  var mapEl = $('[data-map]');
  if (mapEl) {
    var coast = [[172.68,-40.50],[173.02,-40.52],[172.82,-40.62],[172.70,-40.68],[172.82,-40.78],[173.00,-40.80],[173.05,-41.00],[173.28,-41.27],[173.62,-41.05],[173.85,-40.92],[173.95,-40.78],[174.10,-40.95],[174.30,-40.99],[174.10,-41.25],[174.12,-41.45],[174.27,-41.73],[174.02,-41.98],[173.72,-42.38],[173.66,-42.45],[173.40,-42.75],[173.07,-43.06],[172.78,-43.25],[172.72,-43.48],[172.78,-43.58],[172.95,-43.60],[173.10,-43.70],[173.05,-43.86],[172.82,-43.85],[172.55,-43.80],[172.25,-43.88],[172.00,-44.00],[171.70,-44.15],[171.26,-44.40],[171.15,-44.75],[170.98,-45.10],[170.83,-45.36],[170.78,-45.62],[170.75,-45.82],[170.50,-45.92],[170.20,-46.05],[169.82,-46.45],[169.40,-46.60],[168.85,-46.66],[168.33,-46.62],[168.20,-46.45],[167.98,-46.36],[167.60,-46.25],[167.20,-46.25],[166.62,-46.16],[166.48,-45.95],[166.50,-45.75],[166.70,-45.55],[166.85,-45.30],[167.10,-45.05],[167.45,-44.80],[167.78,-44.62],[168.10,-44.30],[168.40,-44.10],[168.65,-43.98],[169.04,-43.86],[169.35,-43.72],[169.65,-43.58],[170.17,-43.22],[170.55,-42.95],[170.96,-42.72],[171.20,-42.45],[171.33,-42.10],[171.45,-41.80],[171.60,-41.74],[171.90,-41.50],[172.10,-41.25],[172.10,-40.95],[172.22,-40.75],[172.50,-40.55],[172.68,-40.50]];
    var stewart = [[167.55,-46.85],[168.20,-46.75],[168.20,-47.10],[167.70,-47.25],[167.45,-47.05],[167.55,-46.85]];
    var lat0 = Math.cos(43.6 * Math.PI / 180), K = 210, LON0 = 166.2, LAT0 = 40.2;
    var px = function (p) { return [((p[0] - LON0) * lat0 * K), ((-p[1] - LAT0) * K)]; };
    var d2 = function (arr) { return 'M' + arr.map(function (p) { var q = px(p); return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' L') + ' Z'; };
    var Wm = (174.6 - LON0) * lat0 * K, Hm = (47.4 - LAT0) * K;
    var dests = JSON.parse($('#dest-data').textContent);
    var svg = ['<svg class="map__svg" viewBox="-20 -20 ' + (Wm + 40).toFixed(0) + ' ' + (Hm + 40).toFixed(0) + '" role="img" aria-label="Map of New Zealand\'s South Island showing featured destinations"><defs><linearGradient id="landGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d1b18"/><stop offset="1" stop-color="#121214"/></linearGradient></defs><g class="map__grid">'];
    for (var gx = 167; gx <= 174; gx++) { var a = px([gx, -40]), b = px([gx, -47.5]); svg.push('<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>'); }
    for (var gy = 41; gy <= 47; gy++) { var c1 = px([166, -gy]), c2 = px([175, -gy]); svg.push('<line x1="' + c1[0] + '" y1="' + c1[1] + '" x2="' + c2[0] + '" y2="' + c2[1] + '"/>'); }
    svg.push('</g><path class="map__land" d="' + d2(coast) + '"/><path class="map__land" d="' + d2(stewart) + '"/>');
    dests.forEach(function (d, i) {
      var q = px([d.x, d.y]);
      var anchorLeft = ['Queenstown', 'Milford Sound', 'Fiordland National Park', 'The West Coast', 'Christchurch', 'Kaikōura', 'Marlborough'].indexOf(d.name) > -1;
      var tx = anchorLeft ? q[0] - 14 : q[0] + 14, ta = anchorLeft ? 'end' : 'start';
      svg.push('<g class="map__pin" tabindex="0" role="button" data-i="' + i + '" aria-label="' + d.name + '"><circle class="halo" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="6"/><circle class="dot" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="5"/><text x="' + tx.toFixed(1) + '" y="' + (q[1] + 5).toFixed(1) + '" text-anchor="' + ta + '">' + d.name.toUpperCase() + '</text></g>');
    });
    svg.push('</svg>');
    $('[data-map-svg]', mapEl).innerHTML = svg.join('');
    var panel = { n: $('[data-map-name]'), c: $('[data-map-coord]'), d: $('[data-map-desc]'), r: $('[data-map-region]') };
    var pins = $$('.map__pin', mapEl), btns = $$('[data-map-btn]', mapEl);
    var show = function (i) {
      var d = dests[i]; panel.n.textContent = d.name; panel.c.textContent = d.coord; panel.d.textContent = d.d; panel.r.textContent = d.region;
      pins.forEach(function (p, j) { p.classList.toggle('is-active', j === i); });
      btns.forEach(function (b, j) { b.classList.toggle('is-active', j === i); });
      if (hasGSAP && !reduced) window.gsap.fromTo([panel.n, panel.c, panel.d], { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .7, stagger: .06, ease: 'expo.out' });
    };
    pins.forEach(function (p, i) { p.addEventListener('click', function () { show(i); }); p.addEventListener('mouseenter', function () { show(i); }); p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(i); } }); });
    btns.forEach(function (b, i) { b.addEventListener('click', function () { show(i); }); });
    show(6);
  }

  /* ------------------------------------------------------------------
     FAQ accordion (smooth height)
     ------------------------------------------------------------------ */
  $$('.acc details').forEach(function (d) {
    var s = $('summary', d), b = $('.acc__body', d);
    s.addEventListener('click', function (e) {
      if (reduced || !hasGSAP) return;
      e.preventDefault();
      if (d.open) { window.gsap.to(b, { height: 0, duration: .5, ease: 'expo.inOut', onComplete: function () { d.open = false; b.style.height = ''; } }); }
      else { d.open = true; window.gsap.fromTo(b, { height: 0 }, { height: b.scrollHeight, duration: .6, ease: 'expo.out', onComplete: function () { b.style.height = ''; window.ScrollTrigger.refresh(); } }); }
    });
  });

  /* ------------------------------------------------------------------
     Forms
     ------------------------------------------------------------------ */
  var isLocal = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])$/.test(location.hostname) || /\.local$/.test(location.hostname) || /\.github\.io$/.test(location.hostname);
  var MSG = { required: 'Please complete this field.', email: 'Please enter a valid email address.', consent: 'Please confirm you agree to the Privacy Policy.' };
  function validate(scope) {
    var ok = true, first = null;
    $$('input, select, textarea', scope).forEach(function (f) {
      if (f.type === 'hidden' || f.closest('.hp') || f.type === 'checkbox') return;
      var wrap = f.closest('.field'); if (!wrap) return;
      var err = $('.field__err', wrap), m = '';
      if (f.required && !String(f.value || '').trim()) m = MSG.required;
      else if (f.type === 'email' && f.value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.value)) m = MSG.email;
      wrap.classList.toggle('is-invalid', !!m); if (err) err.textContent = m;
      if (m) { ok = false; first = first || f; }
    });
    var c = $('input[name="privacyConsent"]', scope);
    if (c && !c.checked && c.required) { ok = false; var st = $('.form__status', c.form); if (st) { st.textContent = MSG.consent; st.classList.add('is-error'); } first = first || c; }
    if (first) first.focus({ preventScroll: false });
    return ok;
  }
  function serialize(form) {
    var data = {};
    new FormData(form).forEach(function (v, k) {
      if (data[k] !== undefined) { if (!Array.isArray(data[k])) data[k] = [data[k]]; data[k].push(v); } else data[k] = v;
    });
    data.page = location.pathname; return data;
  }
  function done(form, preview) {
    var name = (form.querySelector('[name="fullName"]') || form.querySelector('[name="contactName"]') || {}).value || '';
    if (form.getAttribute('data-form') === 'dispatch') { form.innerHTML = '<div class="form-done"><span class="form-done__icon" style="color:#8a7442;border-color:#8a7442"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><h3>Sealed and sent.</h3><p>Thank you. Our next letter from the South Island will find its way to you.</p>' + (preview ? '<small>Preview mode: nothing was sent.</small>' : '') + '</div>'; return; }
    var first = name.split(' ')[0];
    form.innerHTML = '<div class="form-done"><span class="form-done__icon"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><h3>Thank you' + (first ? ', ' + first.replace(/[<>&"]/g, '') : '') + '.</h3><p>Your enquiry has been received in confidence. A member of our team will respond personally, typically within one business day.</p>' + (preview ? '<small>Preview mode: this is a preview, so no email was sent.</small>' : '') + '</div>';
    if (hasGSAP && !reduced) window.gsap.from(form.firstChild.children, { opacity: 0, y: 20, stagger: .08, duration: .9, ease: 'expo.out' });
  }
  $$('form[data-form]').forEach(function (form) {
    // floating labels for selects that start empty
    $$('select', form).forEach(function (s) { s.addEventListener('change', function () { s.closest('.field').classList.toggle('has-value', !!s.value); }); });
    $$('input, select, textarea', form).forEach(function (f) { f.addEventListener('input', function () { var w = f.closest('.field'); if (w && w.classList.contains('is-invalid')) { w.classList.remove('is-invalid'); var e = $('.field__err', w); if (e) e.textContent = ''; } }); });
    var consentBox = $('input[name="privacyConsent"]', form);
    if (consentBox) consentBox.addEventListener('change', function () { var st = $('.form__status', form); if (st) { st.textContent = ''; st.classList.remove('is-error'); } });

    // multi-step
    var steps = $$('.step', form), tabs = $$('[data-step-tab]', form), cur = 0;
    function go(i) {
      cur = i; steps.forEach(function (s, j) { s.classList.toggle('is-active', j === i); });
      tabs.forEach(function (t, j) { t.classList.toggle('is-active', j === i); t.classList.toggle('is-done', j < i); });
      var top = form.getBoundingClientRect().top + window.scrollY - 120;
      if (lenis) lenis.scrollTo(top); else window.scrollTo({ top: top, behavior: reduced ? 'auto' : 'smooth' });
      if (hasGSAP) window.ScrollTrigger.refresh();
    }
    $$('[data-next]', form).forEach(function (b) { b.addEventListener('click', function () { if (validate(steps[cur])) go(cur + 1); }); });
    $$('[data-prev]', form).forEach(function (b) { b.addEventListener('click', function () { go(cur - 1); }); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = $('.form__status', form);
      if (status) { status.textContent = ''; status.classList.remove('is-error'); }
      if (!validate(form)) {
        if (steps.length) { var bad = steps.findIndex(function (s) { return $('.is-invalid', s); }); if (bad > -1 && bad !== cur) go(bad); }
        return;
      }
      var btn = $('button[type="submit"]', form), label = btn ? $('span', btn).textContent : '';
      if (btn) { btn.disabled = true; $('span', btn).textContent = 'Sending…'; }
      fetch(CFG.endpoint || '/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(serialize(form)) })
        .then(function (r) {
          if (r.ok) return done(form, false);
          if (isLocal && (r.status === 404 || r.status === 405 || r.status === 501)) return done(form, true);
          return r.json().catch(function () { return {}; }).then(function (j) { throw new Error(j.error || 'Server error'); });
        })
        .catch(function (err) {
          if (isLocal && /fetch|network|load/i.test(String(err && err.message))) return done(form, true);
          if (btn) { btn.disabled = false; $('span', btn).textContent = label; }
          if (status) { status.classList.add('is-error'); status.innerHTML = 'We could not send your enquiry just now. Please try again, or email us directly at <a href="mailto:' + (CFG.email || '') + '">' + (CFG.email || 'our concierge team') + '</a>.'; }
        });
    });
  });
  // Cloudflare Turnstile (spam protection) when a site key is configured
  if (CFG.turnstile && $('[data-turnstile]')) {
    window.nzeeTurnstile = function () { $$('[data-turnstile]').forEach(function (el) { window.turnstile.render(el, { sitekey: CFG.turnstile, theme: 'dark' }); }); };
    var ts = doc.createElement('script'); ts.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=nzeeTurnstile&render=explicit'; ts.async = true; doc.head.appendChild(ts);
  }

  /* ------------------------------------------------------------------
     Cookie consent + analytics (GA4 loads only after consent)
     ------------------------------------------------------------------ */
  var consent = $('[data-consent]');
  function loadGA() {
    if (!CFG.ga || window.__ga) return; window.__ga = 1;
    var s = doc.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + CFG.ga; doc.head.appendChild(s);
    window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date()); window.gtag('config', CFG.ga, { anonymize_ip: true });
  }
  if (consent) {
    var choice = store.get('nzee-consent');
    if (choice === 'all') loadGA(); else if (!choice) setTimeout(function () { consent.hidden = false; }, 2600);
    $('[data-consent-accept]', consent).addEventListener('click', function () { store.set('nzee-consent', 'all'); consent.hidden = true; loadGA(); });
    $('[data-consent-decline]', consent).addEventListener('click', function () { store.set('nzee-consent', 'essential'); consent.hidden = true; });
    $$('[data-consent-open]').forEach(function (b) { b.addEventListener('click', function () { consent.hidden = false; }); });
  }

  /* ------------------------------------------------------------------
     WeChat modal
     ------------------------------------------------------------------ */
  var modal = $('[data-wechat-modal]');
  function closeModal() { if (modal && !modal.hidden) { modal.hidden = true; lenis && lenis.start(); } }
  $$('[data-wechat]').forEach(function (b) { b.addEventListener('click', function () { modal.hidden = false; lenis && lenis.stop(); $('[data-modal-close]', modal).focus(); }); });
  if (modal) { modal.addEventListener('click', function (e) { if (e.target === modal || e.target.closest('[data-modal-close]')) closeModal(); }); }
})();
