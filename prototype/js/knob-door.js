/* PabePabe v5 — The Journey: the door → the sky → the shop floor.
   One continuous, reversible, scroll-scrubbed scene sequence on the
   homepage. Scroll progress drives every layer through a rAF loop with
   lerp smoothing (scrub ≈1.2 feel); scrolling up reverses exactly.
   Plain JS, no dependencies. Transforms and opacity only. */
(function () {
  'use strict';

  var html = document.documentElement;
  var motionOK = html.classList.contains('motion-ok');
  var GATE_KEY = 'pabe_gate_seen';

  /* ---------- seeded PRNG (consistent skies between visits) ---------- */
  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- star field builder ----------
     Three pin sizes at 40/70/100% opacity; ≤20% twinkle; a few
     four-point Mucha sparkles. */
  var SPARK = '<svg viewBox="0 0 24 24" fill="none"><path d="M12 2c.7 5.3 4 8.6 10 10-6 1.4-9.3 4.7-10 10-.7-5.3-4-8.6-10-10 6-1.4 9.3-4.7 10-10z" fill="currentColor"/></svg>';

  function buildStars(container, count, seed, opts) {
    if (!container) return;
    opts = opts || {};
    var rnd = mulberry32(seed);
    var sparkEvery = opts.sparkEvery || 0;
    var htmlOut = '';
    for (var i = 0; i < count; i++) {
      var x = (rnd() * 100).toFixed(2);
      var y = (rnd() * 100).toFixed(2);
      if (sparkEvery && i % sparkEvery === sparkEvery - 1) {
        var sw = (5 + rnd() * 4).toFixed(0);
        htmlOut += '<span class="dstar dstar--spark" style="left:' + x + '%;top:' + y +
          '%;width:' + sw + 'px;height:' + sw + 'px;opacity:' + (0.28 + rnd() * 0.28).toFixed(2) + '">' + SPARK + '</span>';
        continue;
      }
      var tier = rnd();
      var size = tier < 0.45 ? 1 : tier < 0.85 ? 2 : 3;
      var op = tier < 0.45 ? 0.4 : tier < 0.85 ? 0.7 : 1;
      var cls = 'dstar';
      var style = 'left:' + x + '%;top:' + y + '%;width:' + size + 'px;height:' + size + 'px;';
      if (opts.twinkle && rnd() < 0.18) {
        cls += ' tw';
        style += '--o0:' + (op * 0.55).toFixed(2) + ';--o1:' + op.toFixed(2) +
          ';--d:' + (2.2 + rnd() * 2).toFixed(2) + 's;--dl:' + (rnd() * 4).toFixed(2) + 's;';
      } else {
        style += 'opacity:' + op + ';';
      }
      htmlOut += '<span class="' + cls + '" style="' + style + '"></span>';
    }
    container.innerHTML = htmlOut;
  }

  function rememberVisit() {
    try { localStorage.setItem(GATE_KEY, String(Date.now())); } catch (e) {}
  }

  var journey = document.getElementById('journey');
  var header = document.getElementById('site-header');
  if (!journey) return;

  /* ---------- no journey on this visit: straight to the shop ---------- */
  function skipJourney() {
    html.classList.remove('journey-want');
    html.classList.add('journey-skip');
    journey.classList.remove('is-on');
    journey.style.height = '';
    if (header) header.classList.add('is-solid');
  }

  if (!html.classList.contains('journey-want') || !motionOK) {
    skipJourney();
    return;
  }

  /* ============================================================
     ACTIVATION — first-time, full-motion, bare-homepage arrival
     ============================================================ */
  journey.classList.add('is-on');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  var sticky = document.getElementById('j-sticky');
  var sky = document.getElementById('j-sky');
  var skyA = document.getElementById('j-sky-a');
  var skyB = document.getElementById('j-sky-b');
  var starsFar = document.getElementById('j-stars-far');
  var starsNear = document.getElementById('j-stars-near');
  var veil = document.getElementById('j-veil');
  var grain = document.getElementById('j-grain');
  var door = document.getElementById('j-door');
  var doorFrame = document.getElementById('j-door-frame');
  var doorAjar = document.getElementById('j-door-ajar');
  var glow = document.getElementById('j-glow');
  var knob = document.getElementById('j-knob');
  var hint = document.getElementById('j-hint');
  var landing = document.getElementById('j-landing');
  var grid = document.getElementById('landing-grid');
  var landerImgs = Array.prototype.slice.call(journey.querySelectorAll('.journey__landers img'));
  var transformer = document.getElementById('transformer');
  var transProp = transformer && transformer.querySelector('.transformer__prop');
  var transProduct = transformer && transformer.querySelector('.transformer__product');

  buildStars(starsFar, 70, 1010, { twinkle: true });
  buildStars(starsNear, 40, 2020, { twinkle: true, sparkEvery: 14 });

  /* the descent cast, read from data attributes */
  var floaters = Array.prototype.map.call(journey.querySelectorAll('.floater'), function (el) {
    return {
      el: el,
      x: parseFloat(el.getAttribute('data-x')) || 0,
      xm: el.getAttribute('data-xm') !== null ? parseFloat(el.getAttribute('data-xm')) : null,
      y0: parseFloat(el.getAttribute('data-y0')) || 0,
      v: parseFloat(el.getAttribute('data-v')) || -1,
      p0: parseFloat(el.getAttribute('data-p0')) || 0,
      p1: parseFloat(el.getAttribute('data-p1')) || 1
    };
  });
  var texts = Array.prototype.map.call(journey.querySelectorAll('.journey__title, .journey__line, .journey__ring'), function (el) {
    return {
      el: el,
      v: parseFloat(el.getAttribute('data-v')) || 0,
      p0: parseFloat(el.getAttribute('data-p0')) || 0,
      p1: parseFloat(el.getAttribute('data-p1')) || 1
    };
  });

  // gentle bob offsets so no two objects share a rhythm
  journey.querySelectorAll('.floater img').forEach(function (img, i) {
    img.style.setProperty('--bobd', (4.2 + (i % 4) * 0.7).toFixed(2) + 's');
    img.style.setProperty('--bobdl', (-i * 1.3).toFixed(2) + 's');
  });

  var VH = 0, regionH = 0, journeyTop = 0;
  var doorRect = null;
  var isMobile = false;
  var lastW = 0;
  var ss = 0;                       // smoothed scroll (scrub ≈1.2 feel)
  var rafId = 0, lastT = 0;
  var remembered = false, hintGone = false;
  var landers = [], cards = [];

  /* the knob's anchor point inside each door frame (image-space fractions),
     measured from the artwork; the cutout drifts between them as the
     ajar frame crossfades in. Anchors are nudged off the painted knob so
     the cutout fully covers the painted bag (no doubling at the edges). */
  var KNOB_CLOSED = [0.515, 0.50];
  var KNOB_AJAR = [0.475, 0.52];
  var DOOR_NATURAL = [1536, 1024];

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(p, a, b) { return clamp01((p - a) / (b - a)); }
  function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInQuad(t) { return t * t; }

  /* object-fit: cover geometry for the door artwork inside the stage */
  function coverRect(nw, nh, bw, bh) {
    var s = Math.max(bw / nw, bh / nh);
    var w = nw * s, h = nh * s;
    return { left: (bw - w) / 2, top: (bh - h) / 2, w: w, h: h };
  }

  function layoutDoor() {
    var bw = sticky.clientWidth, bh = sticky.clientHeight;
    var r = coverRect(DOOR_NATURAL[0], DOOR_NATURAL[1], bw, bh);
    doorRect = r;
    var kx = r.left + KNOB_CLOSED[0] * r.w;
    var ky = r.top + KNOB_CLOSED[1] * r.h;
    // the cutout's own knob pivot sits at 52%/51% of the cutout
    var ow = Math.min(0.22 * r.w, 0.68 * bw);
    var oh = ow * 1427 / 760;
    knob.style.width = ow + 'px';
    knob.style.left = (kx - 0.52 * ow) + 'px';
    knob.style.top = (ky - 0.51 * oh) + 'px';
    knob.style.opacity = '1';
    // the approach scales about the knob — you move towards the knob itself
    doorFrame.style.transformOrigin = kx.toFixed(1) + 'px ' + ky.toFixed(1) + 'px';
    // the warm spill sits on the door's opening edge
    glow.style.left = (r.left + 0.585 * r.w) + 'px';
    glow.style.top = (r.top + 0.50 * r.h) + 'px';
  }

  function measureLanders() {
    cards = Array.prototype.slice.call(grid.querySelectorAll('.card'));
    var landingRect = landing.getBoundingClientRect();
    landers = landerImgs.map(function (img, i) {
      var card = cards[i];
      var media = card && card.querySelector('.card__media');
      var cw = 0, ch = 0, cx = 0, cy = 0, w = 0, h = 0;
      if (media) {
        // both rects carry the landing transform equally — it cancels
        var r = media.getBoundingClientRect();
        cw = r.width; ch = r.height;
        cx = r.left - landingRect.left + cw / 2;
        cy = r.top - landingRect.top + ch / 2;
        var aspect = (img.naturalWidth && img.naturalHeight)
          ? img.naturalWidth / img.naturalHeight : 1;
        w = Math.min(cw * 1.05, ch * 0.92 * aspect);
        h = w / aspect;
      }
      return {
        img: img, card: card, cx: cx, cy: cy, w: w, h: h,
        dx: [-0.055, 0.05, -0.045, 0.06][i] * window.innerWidth,
        dy: -(0.17 * VH) - i * 14,
        rot: [-7, 5, -4, 6][i]
      };
    });
  }

  function measure() {
    var w = window.innerWidth;
    var h = window.innerHeight;
    // mobile URL-bar show/hide wobbles innerHeight; only re-measure the
    // world when the width changes or the height moves decisively
    if (w === lastW && Math.abs(h - VH) < 120 && regionH) {
      VH = h;
      return;
    }
    lastW = w;
    VH = h;
    isMobile = w <= 900;
    regionH = Math.round(VH * 5);
    journey.style.height = regionH + 'px';
    journeyTop = journey.offsetTop;
    floaters.forEach(function (f) {
      f.el.style.left = (isMobile && f.xm !== null ? f.xm : f.x) + '%';
    });
    layoutDoor();
    measureLanders();
  }

  /* ---------- render one frame ---------- */
  function apply() {
    var Smax = Math.max(1, regionH - VH);
    var p = clamp01(ss / Smax);

    /* --- S0 → S1: approach the door, it swings ajar, you pass through --- */
    var approach = easeInOutCubic(seg(p, 0, 0.16));
    var through = easeInQuad(seg(p, 0.16, 0.27));
    var doorScale = 1 + 0.35 * approach + 0.85 * through;
    var ajarT = seg(p, 0.10, 0.20);
    var doorOp = 1 - seg(p, 0.17, 0.26);
    doorFrame.style.transform = 'scale(' + doorScale.toFixed(4) + ')';
    doorAjar.style.opacity = ajarT.toFixed(3);
    door.style.opacity = doorOp.toFixed(3);
    door.style.visibility = doorOp <= 0 ? 'hidden' : '';
    // cream spill as the door opens — quieter than before (no muddy wash)
    glow.style.opacity = (0.55 * seg(p, 0.10, 0.19) * (1 - seg(p, 0.22, 0.30))).toFixed(3);
    glow.style.transform = 'translate(-50%,-50%) scale(' + (0.5 + 1.15 * seg(p, 0.10, 0.27)).toFixed(3) + ')';
    if (doorRect) {
      var ax = KNOB_CLOSED[0] + (KNOB_AJAR[0] - KNOB_CLOSED[0]) * ajarT;
      var ay = KNOB_CLOSED[1] + (KNOB_AJAR[1] - KNOB_CLOSED[1]) * ajarT;
      knob.style.transform = 'translate3d(' + ((ax - KNOB_CLOSED[0]) * doorRect.w).toFixed(1) + 'px,' +
        ((ay - KNOB_CLOSED[1]) * doorRect.h).toFixed(1) + 'px,0)';
    }
    knob.style.pointerEvents = p < 0.02 ? '' : 'none';

    /* --- S1: the sky opens --- */
    var skyT = seg(p, 0.14, 0.28);
    sky.style.opacity = skyT.toFixed(3);
    sky.style.visibility = skyT <= 0 ? 'hidden' : '';
    // slow rise through the sky + the mid-journey crossfade (never repeats)
    var skyY = (-7 * seg(p, 0.26, 0.82) * VH / 100).toFixed(1);
    skyA.style.transform = 'translate3d(0,' + skyY + 'px,0) scale(1.08)';
    skyB.style.transform = 'translate3d(0,' + skyY + 'px,0) scale(1.08)';
    skyB.style.opacity = seg(p, 0.48, 0.60).toFixed(3);

    // the last stars fade; the grain lifts; the sky lightens to white (smudge, not wipe)
    var starFade = 1 - seg(p, 0.74, 0.88);
    starsFar.style.opacity = starFade.toFixed(3);
    starsNear.style.opacity = starFade.toFixed(3);
    grain.style.opacity = (0.045 * (1 - seg(p, 0.76, 0.92))).toFixed(3);
    veil.style.opacity = (0.85 * seg(p, 0.76, 0.94)).toFixed(3);

    /* --- S2–S3: the descent cast drifts past at its own speeds --- */
    var castFade = 1 - seg(p, 0.78, 0.85);
    for (var i = 0; i < floaters.length; i++) {
      var f = floaters[i];
      var op = seg(p, f.p0, f.p0 + 0.05) * (1 - seg(p, f.p1 - 0.06, f.p1)) * castFade;
      var y = (f.y0 + (p - f.p0) * f.v * 100) / 100 * VH;
      f.el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)';
      f.el.style.opacity = op.toFixed(3);
      f.el.style.visibility = op <= 0 ? 'hidden' : '';
    }
    for (var t = 0; t < texts.length; t++) {
      var tx = texts[t];
      /* faster fade-in so captions read as cream, not washed mid-ramp */
      var top = seg(p, tx.p0, tx.p0 + 0.025) * (1 - seg(p, tx.p1 - 0.04, tx.p1));
      tx.el.style.transform = 'translate3d(0,' + ((p - tx.p0) * tx.v * VH).toFixed(1) + 'px,0)';
      tx.el.style.opacity = top.toFixed(3);
      tx.el.style.visibility = top <= 0 ? 'hidden' : '';
    }

    /* --- the transformation: a plain knob becomes the KNOB Mini --- */
    if (transformer) {
      var xf = seg(p, 0.62, 0.70);
      if (transProp) transProp.style.opacity = (1 - xf).toFixed(3);
      if (transProduct) {
        transProduct.style.opacity = xf.toFixed(3);
        transProduct.style.transform = 'scale(' + (0.9 + 0.1 * xf).toFixed(3) + ')';
      }
    }

    /* --- S4: the landing — the white floor rises, the objects dock --- */
    var rise = easeOutCubic(seg(p, 0.80, 0.96));
    landing.style.transform = 'translate3d(0,' + ((1 - rise) * 102).toFixed(2) + '%,0)';

    var tl = seg(p, 0.84, 0.97);
    for (var j = 0; j < landers.length; j++) {
      var L = landers[j];
      if (!L.card || !L.w) continue;
      var ti = clamp01(tl * 1.3 - j * 0.09);
      var e = easeInOutCubic(ti);
      var hx = L.cx + L.dx, hy = L.cy + L.dy;
      var x = hx + (L.cx - hx) * e;
      var y2 = hy + (L.cy - hy) * e;
      var sc = 1.14 + (1 - 1.14) * e;
      var rot = L.rot * (1 - e);
      L.img.style.width = L.w + 'px';
      L.img.style.transform = 'translate3d(' + (x - L.w / 2).toFixed(2) + 'px,' +
        (y2 - L.h / 2).toFixed(2) + 'px,0) rotate(' + rot.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
      L.img.style.opacity = (1 - clamp01((ti - 0.78) / 0.22)).toFixed(3);
      L.card.style.opacity = clamp01((ti - 0.5) / 0.45).toFixed(3);
    }

    /* --- header: cream over the night, solid once the floor is up --- */
    if (header) header.classList.toggle('is-solid', p > 0.86);

    /* --- the visit is remembered and the hint never returns --- */
    if (!remembered && p > 0.01) {
      remembered = true;
      rememberVisit();
    }
    if (!hintGone && ss > 4) {
      hintGone = true;
      hint.classList.add('is-gone');
    }
  }

  /* ---------- rAF loop with scrub smoothing ---------- */
  function frame(t) {
    rafId = 0;
    var dt = Math.min(64, t - (lastT || t));
    lastT = t;
    var Smax = Math.max(1, regionH - window.innerHeight);
    var target = Math.max(0, Math.min(Smax, window.scrollY - journeyTop));
    ss += (target - ss) * (1 - Math.exp(-dt / 400));
    if (Math.abs(target - ss) < 0.05) ss = target;
    apply();
    if (ss !== target) startLoop();
  }
  function startLoop() {
    if (!rafId) rafId = requestAnimationFrame(frame);
  }
  function stopLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0; lastT = 0;
  }

  /* ---------- the knob: one gesture into the journey ---------- */
  knob.addEventListener('click', function () {
    var Smax = Math.max(1, regionH - window.innerHeight);
    window.scrollTo({ top: journeyTop + Smax * 0.32, behavior: 'smooth' });
  });

  /* ---------- wiring ---------- */
  window.addEventListener('scroll', startLoop, { passive: true });

  var resizeT;
  window.addEventListener('resize', function () {
    clearTimeout(resizeT);
    resizeT = setTimeout(function () {
      measure();
      apply();
    }, 180);
  }, { passive: true });

  // lander aspect ratios arrive with the images — re-measure then
  landerImgs.forEach(function (img) {
    if (!img.complete) {
      img.addEventListener('load', function () { measureLanders(); apply(); });
    }
  });
  window.addEventListener('load', function () { measure(); apply(); });

  if (window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener) {
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', function (e) {
      if (e.matches) {
        stopLoop();
        skipJourney();
      }
    });
  }

  measure();
  apply();
})();
