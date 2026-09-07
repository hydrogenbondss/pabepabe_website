/* PabePabe v4 — The Knob Door (gate) + The Descent (scroll journey).
   Plain JS, no dependencies. Transform/opacity only. */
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
        var sw = (7 + rnd() * 6).toFixed(0);
        htmlOut += '<span class="dstar dstar--spark" style="left:' + x + '%;top:' + y +
          '%;width:' + sw + 'px;height:' + sw + 'px;opacity:' + (0.5 + rnd() * 0.4).toFixed(2) + '">' + SPARK + '</span>';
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

  /* ============================================================
     THE GATE
     ============================================================ */
  var gate = document.getElementById('gate');

  if (gate) {
    buildStars(document.getElementById('gate-stars'), 64, 20180930, { twinkle: motionOK, sparkEvery: 14 });
    buildStars(document.getElementById('gate-doorway-stars'), 22, 62062, {});
  }

  if (gate && html.classList.contains('gate-pending')) {
    initGate(gate);
  }

  function initGate(gateEl) {
    var knob = document.getElementById('gate-knob');
    var hint = document.getElementById('gate-hint');
    var skip = document.getElementById('gate-skip');
    var cursor = document.getElementById('gate-cursor');
    var isMobile = window.matchMedia('(max-width: 900px)').matches;
    var done = false;
    var opened = false;

    // the journey always starts at the top of the sky
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);

    /* --- the turn: click, tap, or a weighted drag --- */
    var dragging = false, dragX0 = 0, dragRot = 0, moved = false;

    function setKnobRotation(deg, animate) {
      knob.style.transition = animate ? '' : 'none';
      knob.style.transform = deg ? 'rotate(' + deg + 'deg)' : '';
      if (animate) {
        knob.addEventListener('transitionend', function h() {
          knob.removeEventListener('transitionend', h);
          knob.style.transition = '';
          knob.style.transform = '';
        });
      }
    }

    knob.addEventListener('pointerdown', function (e) {
      if (done || opened) return;
      dragging = true; moved = false; dragX0 = e.clientX; dragRot = 0;
      try { knob.setPointerCapture(e.pointerId); } catch (err) {}
    });
    knob.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - dragX0;
      if (Math.abs(dx) > 4) moved = true;
      dragRot = Math.max(-8, Math.min(80, dx * 0.55));
      setKnobRotation(dragRot, false);
    });
    knob.addEventListener('pointerup', function (e) {
      if (!dragging) return;
      dragging = false;
      if (done || opened) return;
      if (moved) {
        if (dragRot > 26) { openSequence(); }
        else { setKnobRotation(0, true); }
      }
      // a clean click (no drag) falls through to the click handler
    });
    knob.addEventListener('pointercancel', function () {
      if (dragging) { dragging = false; setKnobRotation(0, true); }
    });
    knob.addEventListener('click', function (e) {
      e.preventDefault();
      if (done || opened || moved) return;
      openSequence();
    });

    /* --- timed sequence per art direction §7.3 (halved on mobile §7.7) --- */
    function openSequence() {
      if (opened || done) return;
      opened = true;
      knob.classList.add('is-turning');
      knob.style.transform = '';   // hand over to the class
      hint.style.opacity = '0';
      cursor.classList.remove('on');
      var t1 = isMobile ? 300 : 400;   // knob turn
      var t2 = isMobile ? 550 : 800;   // door swing / wipe
      var t3 = isMobile ? 300 : 600;   // threshold push
      setTimeout(function () { gateEl.classList.add('is-open'); }, t1);
      setTimeout(function () { gateEl.classList.add('is-through'); }, t1 + t2);
      setTimeout(finish, t1 + t2 + t3 + 120);
    }

    function finish() {
      if (done) return;
      done = true;
      rememberVisit();
      html.classList.remove('gate-pending');
      document.body.classList.remove('no-scroll');
      gateEl.setAttribute('aria-hidden', 'true');
      gateEl.inert = true;
    }

    /* --- the quiet ways in: skip link + ESC --- */
    skip.addEventListener('click', function (e) {
      e.preventDefault();
      if (done) return;
      opened = true;
      gateEl.classList.add('is-through');   // fast crossfade, no swing
      setTimeout(finish, 500);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !done) {
        opened = true;
        gateEl.classList.add('is-through');
        setTimeout(finish, 320);
      }
    });

    /* --- circular turn affordance around the pointer over the knob --- */
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      var cx = -100, cy = -100, ringOn = false, cursorRaf = false;
      document.addEventListener('mousemove', function (e) {
        cx = e.clientX; cy = e.clientY;
        if (!cursorRaf) {
          cursorRaf = true;
          requestAnimationFrame(function () {
            cursorRaf = false;
            cursor.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
          });
        }
      });
      knob.addEventListener('mouseenter', function () { cursor.classList.add('on'); });
      knob.addEventListener('mouseleave', function () { cursor.classList.remove('on'); });
    }
  }

  /* ============================================================
     THE DESCENT
     ============================================================ */
  var descent = document.getElementById('descent');
  if (!descent) return;

  var sky = document.getElementById('descent-sky');
  var world = document.getElementById('descent-world');
  var tint = document.getElementById('descent-tint');
  var grain = document.getElementById('descent-grain');
  var landing = document.getElementById('descent-landing');
  var starsFar = descent.querySelector('.descent__stars--far');
  var starsNear = descent.querySelector('.descent__stars--near');
  var grid = document.getElementById('landing-grid');
  var landerImgs = Array.prototype.slice.call(descent.querySelectorAll('.descent__landers img'));
  var transformer = document.getElementById('transformer');

  buildStars(starsFar, 90, 1010, { twinkle: motionOK });
  buildStars(starsNear, 52, 2020, { twinkle: motionOK, sparkEvery: 9 });

  // gentle bob offsets so no two objects share a rhythm
  descent.querySelectorAll('.floater img').forEach(function (img, i) {
    img.style.setProperty('--bobd', (4.2 + (i % 4) * 0.7).toFixed(2) + 's');
    img.style.setProperty('--bobdl', (-i * 1.3).toFixed(2) + 's');
  });

  var isFull = false;
  var layers = [];
  var landers = [];
  var cards = [];
  var Smax = 0, vh = 0, sectionTop = 0;
  var ss = 0;                       // smoothed scroll (scrub ≈1.2 feel)
  var rafId = 0, lastT = 0;
  var shootTimer = 0;

  function measure() {
    vh = window.innerHeight;
    sectionTop = descent.offsetTop;
    // let the world find its natural height, then size the section to it
    descent.style.height = '';
    var worldH = world.offsetHeight;
    descent.style.height = worldH + 'px';
    Smax = Math.max(1, worldH - vh);

    layers = Array.prototype.map.call(descent.querySelectorAll('[data-depth]'), function (el) {
      return { el: el, r: parseFloat(el.getAttribute('data-depth')) || 1 };
    });

    // docking targets: the four grid cards. Rects are transform-independent
    // here because the world's translate applies to both equally.
    cards = Array.prototype.slice.call(grid.querySelectorAll('.card'));
    var landingRect = landing.getBoundingClientRect();
    landers = landerImgs.map(function (img, i) {
      var card = cards[i];
      var media = card && card.querySelector('.card__media');
      var cw = 0, ch = 0, cx = 0, cy = 0, w = 0, h = 0;
      if (media) {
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
        dy: -(0.17 * vh) - i * 14,
        rot: [-7, 5, -4, 6][i]
      };
    });
  }

  function enableFull() {
    if (isFull) return;
    isFull = true;
    descent.classList.add('is-full');
    // wait a frame so .is-full layout (300vh sky) applies before measuring
    requestAnimationFrame(function () {
      measure();
      ss = Math.max(0, Math.min(Smax, window.scrollY - sectionTop));
      apply(ss, ss);
      startLoop();
      scheduleShootingStar();
      // the section height just changed — let header sync etc. recompute
      window.dispatchEvent(new Event('scroll'));
    });
  }

  function disableFull() {
    if (!isFull) return;
    isFull = false;
    descent.classList.remove('is-full');
    descent.style.height = '';
    world.style.transform = '';
    layers.forEach(function (l) { l.el.style.transform = ''; });
    tint.style.opacity = '';
    grain.style.opacity = '';
    starsFar.style.opacity = '';
    starsNear.style.opacity = '';
    landers.forEach(function (l) {
      l.img.style.transform = '';
      l.img.style.opacity = '';
      if (l.card) l.card.style.opacity = '';
    });
    if (transformer) {
      var p = transformer.querySelector('.transformer__product');
      var pr = transformer.querySelector('.transformer__prop');
      if (p) { p.style.opacity = ''; p.style.transform = ''; }
      if (pr) pr.style.opacity = '';
    }
    clearTimeout(shootTimer);
    stopLoop();
  }

  function evaluateMode() {
    var wantFull = motionOK && window.innerWidth > 900;
    if (wantFull && !isFull) enableFull();
    else if (!wantFull && isFull) disableFull();
  }

  /* ---------- render one frame ---------- */
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function apply(smoothed, raw) {
    world.style.transform = 'translate3d(0,' + (-smoothed).toFixed(2) + 'px,0)';
    for (var i = 0; i < layers.length; i++) {
      var l = layers[i];
      l.el.style.transform = 'translate3d(0,' + (smoothed * (1 - l.r)).toFixed(2) + 'px,0)';
    }

    var p = smoothed / Smax;
    tint.style.opacity = Math.min(0.88, p * 1.12).toFixed(3);

    // the last stars fade; the grain lifts
    var starFade = 1 - clamp01((smoothed - (Smax - 0.9 * vh)) / (0.7 * vh));
    starsFar.style.opacity = starFade.toFixed(3);
    starsNear.style.opacity = starFade.toFixed(3);
    grain.style.opacity = (0.05 * (1 - clamp01((smoothed - (Smax - 0.6 * vh)) / (0.45 * vh)))).toFixed(3);

    // the transformation: a plain knob becomes the KNOB Mini
    if (transformer) {
      var prop = transformer.querySelector('.transformer__prop');
      var product = transformer.querySelector('.transformer__product');
      var frameY = transformer.offsetTop - smoothed * (parseFloat(transformer.getAttribute('data-depth')) || 1);
      var tx = clamp01((vh * 0.66 - frameY) / (vh * 0.3));
      if (prop) prop.style.opacity = (1 - tx).toFixed(3);
      if (product) {
        product.style.opacity = tx.toFixed(3);
        product.style.transform = 'scale(' + (0.9 + 0.1 * tx).toFixed(3) + ')';
      }
    }

    // the landing: floaters dock into the grid, dream → object
    var tl = clamp01((smoothed - (Smax - 0.62 * vh)) / (0.52 * vh));
    for (var j = 0; j < landers.length; j++) {
      var L = landers[j];
      if (!L.card || !L.w) continue;
      var ti = clamp01(tl * 1.3 - j * 0.09);
      var e = easeInOutCubic(ti);
      var hx = L.cx + L.dx, hy = L.cy + L.dy;
      var x = hx + (L.cx - hx) * e;
      var y = hy + (L.cy - hy) * e;
      var scale = 1.14 + (1 - 1.14) * e;
      var rot = L.rot * (1 - e);
      L.img.style.width = L.w + 'px';
      L.img.style.transform = 'translate3d(' + (x - L.w / 2).toFixed(2) + 'px,' +
        (y - L.h / 2).toFixed(2) + 'px,0) rotate(' + rot.toFixed(2) + 'deg) scale(' + scale.toFixed(3) + ')';
      L.img.style.opacity = (1 - clamp01((ti - 0.78) / 0.22)).toFixed(3);
      L.card.style.opacity = clamp01((ti - 0.5) / 0.45).toFixed(3);
    }
  }

  /* ---------- rAF loop with scrub smoothing ---------- */
  function frame(t) {
    rafId = 0;
    var dt = Math.min(64, t - (lastT || t));
    lastT = t;
    var target = Math.max(0, Math.min(Smax, window.scrollY - sectionTop));
    ss += (target - ss) * (1 - Math.exp(-dt / 400));
    if (Math.abs(target - ss) < 0.05) ss = target;
    apply(ss, target);
    if (ss !== target) startLoop();
  }
  function startLoop() {
    if (!rafId && isFull) rafId = requestAnimationFrame(frame);
  }
  function stopLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0; lastT = 0;
  }

  /* ---------- shooting stars: one every 12–20s, never near text/product --- */
  function scheduleShootingStar() {
    clearTimeout(shootTimer);
    if (!isFull) return;
    shootTimer = setTimeout(function () {
      tryShoot();
      scheduleShootingStar();
    }, 12000 + Math.random() * 8000);
  }
  function tryShoot() {
    if (document.hidden || !isFull) return;
    var y = window.scrollY;
    if (y < sectionTop - vh || y > sectionTop + Smax) return;
    // fire only when the top band of the frame is clear of text and product
    var band = { top: y + vh * 0.06, bottom: y + vh * 0.24 };
    var busy = descent.querySelectorAll('.descent__title, .descent__line, .floater');
    for (var i = 0; i < busy.length; i++) {
      var r = busy[i].getBoundingClientRect();
      var absTop = r.top + y, absBottom = r.bottom + y;
      if (absBottom > band.top - 24 && absTop < band.bottom + 24 && r.width > 0) return;
    }
    var star = document.createElement('span');
    star.className = 'shooting-star';
    star.style.top = (ss + vh * (0.07 + Math.random() * 0.14)) + 'px';
    star.style.left = (8 + Math.random() * 40) + '%';
    sky.appendChild(star);
    var anim = star.animate([
      { transform: 'translateX(0) rotate(-16deg)', opacity: 0 },
      { opacity: 1, offset: 0.18 },
      { transform: 'translateX(26vw) rotate(-16deg)', opacity: 0 }
    ], { duration: 800, easing: 'cubic-bezier(.25,.46,.45,.94)' });
    anim.onfinish = function () { star.remove(); };
  }

  /* ---------- flow mode: subtle drift on touch/small screens ---------- */
  var flowFloaters = Array.prototype.slice.call(descent.querySelectorAll('.floater'));
  var flowRaf = 0;
  function flowDrift() {
    flowRaf = 0;
    var vhNow = window.innerHeight;
    for (var i = 0; i < flowFloaters.length; i++) {
      var el = flowFloaters[i];
      var r = el.getBoundingClientRect();
      if (r.bottom < -80 || r.top > vhNow + 80) continue;
      var delta = (r.top + r.height / 2) - vhNow / 2;
      var y = Math.max(-24, Math.min(24, -delta * 0.045));
      el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)';
    }
  }
  function onFlowScroll() {
    if (!flowRaf && !isFull && motionOK) flowRaf = requestAnimationFrame(flowDrift);
  }

  // lander aspect ratios arrive with the images — re-measure then
  landerImgs.forEach(function (img) {
    if (!img.complete) {
      img.addEventListener('load', function () { if (isFull) { measure(); apply(ss, ss); } });
    }
  });
  window.addEventListener('load', function () { if (isFull) { measure(); apply(ss, ss); } });

  /* ---------- wiring ---------- */
  window.addEventListener('scroll', function () {
    if (isFull) startLoop(); else onFlowScroll();
  }, { passive: true });

  var resizeT;
  window.addEventListener('resize', function () {
    clearTimeout(resizeT);
    resizeT = setTimeout(function () {
      evaluateMode();
      if (isFull) { measure(); apply(ss, ss); }
      else onFlowScroll();
    }, 180);
  }, { passive: true });

  if (window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener) {
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', function (e) {
      motionOK = !e.matches;
      evaluateMode();
    });
  }

  evaluateMode();
  if (!isFull) onFlowScroll();
})();
