/**
 * The homepage journey: DOOR → DREAM WORLD → CAMPAIGN FILM → SHOP.
 *
 * One scroll progress (damped, so the camera has weight) drives one
 * perspective camera. Everything on stage is a plane at a depth z; the door
 * is the plane z = 1. Screen position = centre + (world − camera) / distance.
 * No section fades: the viewer travels.
 */
import { DOOR, COMPOSITIONS, OBJECTS, FOG, DAMPING, JOURNEY_SEEN_KEY } from './config.js';
import { FilmSlot } from './film-slot.js';
import { orbitMarkup, stepOrbit } from '../components/star.js';
import { setHeaderOver } from '../app/header.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const inOut = t => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const range = (t, a, b) => clamp((t - a) / (b - a));
const bell = (v, a, b, c, d) => smooth(range(v, a, b)) * (1 - smooth(range(v, c, d)));

const STAR_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#pabe-star"/></svg>';

/* Door camera. td 0→1 maps onto depth, ending just past the door plane (z = 1).
   Immediate slope (first scroll moves), a hesitation, then a rush through. */
function doorDepth(td) {
  if (td < 0.16) {
    const u = td / 0.16;
    return 0.14 * (0.78 * u + 0.22 * u * u);
  }
  if (td < 0.34) {
    const u = (td - 0.16) / 0.18;
    return 0.14 + 0.08 * smooth(u);
  }
  const u = (td - 0.34) / 0.66;
  return 0.22 + 0.86 * (u ** 1.55);
}

/* Settle into the first world frame, then travel. f(0) = 0, f(1) = 1. */
function worldFraction(tw) {
  const settle = 0.24;
  if (tw <= settle) {
    const u = tw / settle;
    return 0.07 * (1 - (1 - u) ** 2);
  }
  const u = (tw - settle) / (1 - settle);
  return 0.07 + 0.93 * (u * u * (1.15 - 0.15 * u));
}

/* One illustrated star: a slow wobble, then a pause, then it continues. */
function starWobble(t, z) {
  const period = 9.2;
  const local = ((t * 0.85 + z) % period + period) % period;
  const moving = local < 6.1 ? local : local < 7.7 ? 6.1 : local - 1.6;
  return Math.sin(moving * 0.42) * 8.5 + Math.sin(moving * 0.16 + z) * 3.2;
}

export function initJourney({ root, film: filmConfig, product, onShop }) {
  const html = document.documentElement;
  const stage = root.querySelector('[data-stage]');
  const $ = s => root.querySelector(s);
  const el = {
    sky: $('[data-sky]'),
    skyDeep: $('[data-sky-deep]'),
    stars: $('[data-stars]'),
    objects: $('[data-objects]'),
    door: $('[data-door]'),
    closed: $('[data-door-closed]'),
    ajar: $('[data-door-ajar]'),
    light: $('[data-door-light]'),
    knob: $('[data-knob]'),
    knobHit: $('[data-enter]'),
    hint: $('[data-hint]'),
    hintTurn: $('[data-hint-turn]'),
    skip: $('[data-skip]'),
    film: $('[data-film]'),
    filmFrame: $('[data-film-frame]'),
  };
  const shopOpen = document.querySelector('[data-shop-open]');
  const dock = document.querySelector('[data-film-dock]');
  const dockImg = document.querySelector('[data-dock-img]');

  const query = new URLSearchParams(location.search);
  const entryMechanism = ['push', 'object'].includes(query.get('entry')) ? query.get('entry') : filmConfig.entry.mechanism;

  let mobile, phone, layout, comp, film, seg, vw, vh, cover, gapOff, knob, objects, stars, titles, entryObject;
  let target = 0;
  let current = 0;
  let raf = 0;
  let last = 0;
  let running = false;
  let knobHover = 0;
  let seen = false;

  /* ---------- build ---------- */

  function plateCoords(fx, fy) {
    if (!mobile) return [fx, fy];
    return [(fx - DOOR.mobileCrop.x) / DOOR.mobileCrop.w, fy];
  }

  function buildMask() {
    const pts = DOOR.gap.map(([x, y]) => plateCoords(x, y));
    const d = `M0 0H1V1H0Z M${pts.map(p => p.map(n => n.toFixed(4)).join(' ')).join(' L')}Z`;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1' preserveAspectRatio='none'><path fill-rule='evenodd' d='${d}'/></svg>`;
    const url = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    el.ajar.style.maskImage = url;
    el.ajar.style.webkitMaskImage = url;
  }

  function buildWorld() {
    el.objects.replaceChildren();
    el.stars.replaceChildren();
    objects = comp.objects.map((o, i) => {
      const def = OBJECTS[o.key];
      const fig = document.createElement('figure');
      fig.className = 'obj';
      const h = o.size * vh;
      const w = (h * def.w) / def.h;
      fig.style.width = `${w}px`;
      fig.style.height = `${h}px`;
      fig.innerHTML = `<img src="${def.src}" alt="" width="${def.w}" height="${def.h}" decoding="async" loading="lazy">`
        + (o.orbit ? orbitMarkup(`world-${o.key}`, { variant: 'world' }) : '')
        + (o.ring ? '<span class="obj__ring"></span>' : '')
        + `<figcaption class="obj__label mono">No. ${String(i + 1).padStart(2, '0')} — ${def.label}</figcaption>`;
      el.objects.append(fig);
      return { ...o, def, node: fig, orbit: fig.querySelector('[data-orbit]'), label: fig.querySelector('.obj__label'), ring: fig.querySelector('.obj__ring'), w, h, seed: i * 1.7 };
    });
    stars = comp.stars.map(([x, y, z, size]) => {
      const node = document.createElement('span');
      node.className = 'wstar';
      node.innerHTML = STAR_SVG;
      el.stars.append(node);
      return { x, y, z, size, node };
    });
    titles = comp.titles.map(t => {
      const node = document.createElement('div');
      node.className = `wtitle wtitle--${t.kind}`;
      node.innerHTML = t.kind === 'poster'
        ? '<span class="mono wtitle__meta">Collection 10</span><span class="wtitle__poster">Living<br>Room</span>'
        : '<span class="serif wtitle__editorial">Household objects,<br>rehomed as bags.</span>';
      el.stars.append(node);
      return { ...t, node };
    });

    /* object-fill entry uses its own, larger copy of the object */
    entryObject = null;
    if (entryMechanism === 'object' && film.enabled) {
      const def = OBJECTS[filmConfig.entry.object];
      const node = document.createElement('figure');
      node.className = 'obj obj--entry';
      const h = vh * 0.5;
      node.style.width = `${(h * def.w) / def.h}px`;
      node.style.height = `${h}px`;
      node.innerHTML = `<img src="${def.src}" alt="" width="${def.w}" height="${def.h}" decoding="async" loading="lazy">`;
      el.objects.append(node);
      entryObject = { node, h, w: (h * def.w) / def.h };
    }
  }

  function measure() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    /* Phones use the cropped door plate. Portrait tablets share the phone
       world (fewer, larger objects) but keep the wide door plate. */
    const nextPhone = vw <= 760;
    const nextLayout = (nextPhone || (vw < 1100 && vh > vw)) ? 'mobile' : 'desktop';
    const rebuild = nextLayout !== layout || !comp;
    const doorModeChanged = nextPhone !== phone;
    phone = nextPhone;
    layout = nextLayout;
    mobile = phone;
    comp = COMPOSITIONS[layout];
    if (!film) film = new FilmSlot(el.film, filmConfig, { mobile });

    const s = { ...comp.segments };
    if (!film.enabled) { s.entry = 0; s.film = 0; }
    const total = s.door + s.world + s.entry + s.film + s.exit;
    let acc = 0;
    seg = {};
    for (const k of ['door', 'world', 'entry', 'film', 'exit']) {
      seg[k] = [acc / total, (acc + s[k]) / total];
      acc += s[k];
    }
    root.style.height = `${(total / 100) * vh + vh}px`;
    shopOpen.style.marginTop = `${-vh}px`;

    const aspect = mobile ? (DOOR.aspect * DOOR.mobileCrop.w) : DOOR.aspect;
    const cw = Math.max(vw, vh * aspect);
    cover = { w: cw, h: cw / aspect };
    el.door.style.width = `${cover.w}px`;
    el.door.style.height = `${cover.h}px`;
    const [gx, gy] = plateCoords(...DOOR.gapCentre);
    gapOff = { x: (gx - 0.5) * cover.w, y: (gy - 0.5) * cover.h };
    const [kx, ky] = plateCoords(DOOR.knob.x, DOOR.knob.y);
    const kr = (DOOR.knob.r / (mobile ? DOOR.mobileCrop.w : 1)) * cover.w;
    knob = { x: kx * cover.w, y: ky * cover.h, r: kr };
    Object.assign(el.knob.style, {
      width: `${kr * 2}px`, height: `${kr * 2}px`,
      left: `${knob.x - kr}px`, top: `${knob.y - kr}px`,
      backgroundSize: `${cover.w}px ${cover.h}px`,
      backgroundPosition: `${-(knob.x - kr)}px ${-(knob.y - kr)}px`,
    });

    if (rebuild) {
      buildMask();
      buildWorld();
    } else if (doorModeChanged) buildMask();
    readScroll();
  }

  function setKnobImage() {
    const img = el.closed.querySelector('img');
    const apply = () => { el.knob.style.backgroundImage = `url("${img.currentSrc || img.src}")`; };
    if (img.complete) apply();
    else img.addEventListener('load', apply, { once: true });
  }

  /* ---------- scroll ---------- */

  function journeyTop() {
    return root.getBoundingClientRect().top + window.scrollY;
  }

  function readScroll() {
    const span = root.offsetHeight - vh;
    target = clamp((window.scrollY - journeyTop()) / span);
  }

  function scrollToProgress(p, behavior = 'smooth') {
    window.scrollTo({ top: journeyTop() + p * (root.offsetHeight - vh), behavior });
  }

  /* ---------- render ---------- */

  function project(wx, wy, camX, camY, dz) {
    return [vw / 2 + (wx - camX) / dz, vh / 2 + (wy - camY) / dz];
  }

  function render(p, t, dt) {
    const td = range(p, ...seg.door);
    const tw = range(p, ...seg.world);
    const te = film.enabled ? range(p, ...seg.entry) : 0;
    const tf = film.enabled ? range(p, ...seg.film) : 0;
    const tx = range(p, ...seg.exit);
    root.dataset.act = tx > 0 ? 'exit' : tf > 0 ? 'film' : te > 0 ? 'entry' : tw > 0 ? 'world' : 'door';

    /* camera — weight, hesitation, rush through the plane, then settle */
    const doorZ = doorDepth(td);
    const worldZ = comp.worldDepth * worldFraction(tw);
    const entryZ = entryMechanism === 'push' ? 3 * inOut(te) : 0;
    const camZ = doorZ + worldZ + entryZ;
    const aim = smooth(range(td, 0.08, 0.7));
    const camX = gapOff.x * aim;
    const camY = gapOff.y * aim;

    /* ACT I — door */
    const dzDoor = 1 - doorZ;
    const doorVisible = dzDoor > 0.035 && tw < 0.01;
    el.door.style.visibility = doorVisible ? 'visible' : 'hidden';
    if (doorVisible) {
      const s = 1 / dzDoor;
      const [sx, sy] = project(0, 0, camX, camY, dzDoor);
      el.door.style.transform = `translate3d(${(sx - cover.w / 2).toFixed(2)}px, ${(sy - cover.h / 2).toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
      /* swing as the rush starts, so the world is seen through the gap */
      el.closed.style.opacity = (1 - smooth(range(td, 0.36, 0.42))).toFixed(3);
      el.light.style.opacity = (1 - smooth(range(td, 0.34, 0.42))).toFixed(3);
      el.knob.style.opacity = el.closed.style.opacity;
      const turn = -16 * smooth(range(td, 0, 0.12)) + knobHover;
      el.knob.style.transform = `rotate(${turn.toFixed(2)}deg)`;
    }

    /* knob as the entry control, only while the door is shut */
    const knobActive = td < 0.04 && !html.classList.contains('journey-static');
    el.knobHit.hidden = !knobActive;
    if (knobActive) {
      const s = 1 / dzDoor;
      const [kx, ky] = project(knob.x - cover.w / 2, knob.y - cover.h / 2, camX, camY, dzDoor);
      const r = Math.max(22, knob.r * s * 1.6);
      Object.assign(el.knobHit.style, { left: `${kx - r}px`, top: `${ky - r}px`, width: `${r * 2}px`, height: `${r * 2}px` });
    }
    el.hint.style.opacity = (1 - smooth(range(td, 0.01, 0.07))).toFixed(3);
    el.hintTurn.style.transform = `rotate(${(-50 * smooth(range(td, 0, 0.06))).toFixed(1)}deg)`;
    el.hintTurn.style.transformOrigin = '14px 14px';

    /* ACT II — world */
    const worldFade = 1 - smooth(range(te, 0.55, 1));
    const skyScale = 1.06 + camZ * 0.012;
    el.sky.style.transform = `translate3d(${(-camX * 0.02).toFixed(1)}px, ${(-camY * 0.02 - camZ * 4).toFixed(1)}px, 0) scale(${skyScale.toFixed(4)})`;
    el.skyDeep.style.opacity = smooth(range(tw, 0.5, 1)).toFixed(3);
    el.sky.style.opacity = (tf > 0 || tx > 0) ? '0' : '1';

    for (const o of objects) {
      const dz = o.z - camZ;
      const alpha = worldFade * smooth(range(dz, FOG.far, FOG.farFull)) * (1 - smooth(range(dz, FOG.near, FOG.nearGone)));
      if (dz <= FOG.nearGone || alpha < 0.005) {
        o.node.style.visibility = 'hidden';
        continue;
      }
      o.node.style.visibility = 'visible';
      const [sx, sy] = project(gapOff.x + o.x * vh, gapOff.y + o.y * vh, camX, camY, dz);
      o.node.style.transform = `translate3d(${(sx - o.w / 2).toFixed(1)}px, ${(sy - o.h / 2).toFixed(1)}px, 0) scale(${(1 / dz).toFixed(4)})`;
      o.node.style.zIndex = String(Math.round(1000 - dz * 40));
      o.node.style.opacity = alpha.toFixed(3);
      o.label.style.opacity = bell(dz, 1.5, 1.1, 0.75, 0.5).toFixed(3);
      if (o.orbit) stepOrbit(o.orbit, t, dt);
      if (o.ring) o.ring.style.transform = `translate(-50%, -50%) rotate(${(-12 + Math.sin(t * 0.2 + o.seed) * 6).toFixed(2)}deg)`;
    }

    for (const s of stars) {
      const dz = s.z - camZ;
      if (dz <= 0.3 || dz > 7) { s.node.style.visibility = 'hidden'; continue; }
      s.node.style.visibility = 'visible';
      const [sx, sy] = project(gapOff.x + s.x * vw, gapOff.y + s.y * vh, camX, camY, dz);
      const size = clamp(s.size / dz, 36, 200);
      s.node.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${starWobble(t, s.z).toFixed(2)}deg)`;
      s.node.style.width = s.node.style.height = `${size.toFixed(1)}px`;
      s.node.style.opacity = (worldFade * smooth(range(dz, 7, 5)) * (1 - smooth(range(dz, 0.7, 0.3)))).toFixed(3);
    }

    for (const ti of titles) {
      const dz = ti.z - camZ;
      const a = worldFade * (ti.kind === 'poster'
        ? bell(dz, 2.3, 1.5, 0.92, 0.52)
        : bell(dz, 1.5, 1.12, 0.78, 0.48));
      if (a < 0.005) { ti.node.style.visibility = 'hidden'; continue; }
      ti.node.style.visibility = 'visible';
      const [sx, sy] = project(gapOff.x + ti.x * vh, gapOff.y + ti.y * vh, camX, camY, dz);
      const anchor = ti.anchor === 'left' ? 'translate(0, -50%)' : 'translate(-50%, -50%)';
      ti.node.style.transformOrigin = ti.anchor === 'left' ? '0 50%' : '50% 50%';
      ti.node.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) ${anchor} scale(${clamp(1 / dz, 0.7, 1.35).toFixed(3)})`;
      ti.node.style.opacity = a.toFixed(3);
    }

    /* ACT III — film. Load ahead, from any direction (reloads, fast flicks, scrolling back up). */
    if (film.enabled && (tw > 0.4 || te > 0 || tf > 0 || tx > 0)) film.preload();
    renderFilm(te, tf, tx, t);

    /* stage → shop: the navy ground ends where the shop floor has risen to */
    const shopTop = tx > 0 ? shopOpen.getBoundingClientRect().top : vh;
    stage.style.setProperty('--ground-edge', `${clamp(shopTop, 0, vh).toFixed(1)}px`);
    const done = p >= 0.999;
    stage.style.visibility = done ? 'hidden' : 'visible';
    setHeaderOver(!done && shopTop > 60);
    if (!seen && (tw > 0.15 || done)) markSeen();
    if (done) onShop?.();
  }

  function renderFilm(te, tf, tx, t) {
    const frame = el.filmFrame;
    if (!film.enabled) {
      el.film.style.visibility = 'hidden';
      return;
    }
    if (te <= 0) {
      el.film.style.visibility = 'hidden';
      if (entryObject) entryObject.node.style.visibility = 'hidden';
      film.setActive(false);
      return;
    }
    el.film.style.visibility = 'visible';

    if (tx > 0) {
      /* EXIT — final frame pulls back and docks into the first shop frame */
      film.show('last');
      film.setActive(false);
      const k = inOut(range(tx, 0, 0.85));
      const r = dock.getBoundingClientRect();
      Object.assign(frame.style, {
        left: `${lerp(0, r.left, k)}px`, top: `${lerp(0, r.top, k)}px`,
        width: `${lerp(vw, r.width, k)}px`, height: `${lerp(vh, r.height, k)}px`,
        transform: 'none', opacity: '1',
      });
      frame.style.setProperty('--feather', '100%');
      return;
    }

    Object.assign(frame.style, { left: '0px', top: '0px', width: `${vw}px`, height: `${vh}px` });

    if (tf > 0) {
      /* FILM — full frame; scrub or play */
      frame.style.transform = 'none';
      frame.style.opacity = '1';
      frame.style.setProperty('--feather', '100%');
      if (entryObject) entryObject.node.style.visibility = 'hidden';
      film.show(film.video.readyState >= 2 ? 'video' : 'first');
      if (film.mode === 'scrub') film.scrub(tf);
      else film.setActive(true);
      return;
    }

    /* ENTRY — the world becomes the film */
    film.show('first');
    film.setActive(false);
    if (entryMechanism === 'push') {
      const dz = lerp(4.2, 1, inOut(te));
      const s = 1 / dz;
      frame.style.transform = `scale(${s.toFixed(4)})`;
      frame.style.opacity = smooth(range(te, 0, 0.3)).toFixed(3);
      frame.style.setProperty('--feather', `${lerp(30, 100, smooth(range(te, 0.2, 0.95))).toFixed(1)}%`);
    } else if (entryObject) {
      const dz = lerp(3.4, 0.07, inOut(te) ** 1.2);
      const o = entryObject;
      o.node.style.visibility = 'visible';
      /* aim at the leather body (≈65% down the cutout) so leather fills the frame */
      const oy = (0.15 * o.h) / dz;
      o.node.style.transform = `translate3d(${(vw / 2 - o.w / 2).toFixed(1)}px, ${(vh / 2 - o.h / 2 - oy).toFixed(1)}px, 0) scale(${(1 / dz).toFixed(4)})`;
      o.node.style.opacity = smooth(range(te, 0, 0.25)).toFixed(3);
      frame.style.transform = 'none';
      frame.style.setProperty('--feather', '100%');
      frame.style.opacity = smooth(range(te, 0.8, 1)).toFixed(3);
    }
  }

  /* ---------- loop ---------- */

  function frame(now) {
    const t = now / 1000;
    const dt = last ? Math.min(0.1, t - last) : 0;
    last = t;
    const k = 1 - (1 - DAMPING) ** (dt * 60 || 1);
    current += (target - current) * k;
    if (Math.abs(target - current) < 0.00005) current = target;
    render(current, t, dt);
    raf = running ? requestAnimationFrame(frame) : 0;
  }

  function start() {
    if (running) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  function markSeen() {
    seen = true;
    try { localStorage.setItem(JOURNEY_SEEN_KEY, String(Date.now())); } catch { /* private mode */ }
  }

  /* ---------- static (reduced motion) ---------- */

  function renderStaticJourney() {
    html.classList.add('journey-static');
    root.style.height = '';
    shopOpen.style.marginTop = '';
    setHeaderOver(false);
    if (film.enabled) film.renderStatic();
    else el.film.hidden = true;
  }

  /* ---------- init ---------- */

  measure();
  setKnobImage();
  dockImg.src = film.lastFrameSrc;
  if (product) document.querySelector('[data-dock-product]').innerHTML = product;

  if (html.classList.contains('reduce-motion')) {
    renderStaticJourney();
    return { film };
  }

  if (html.classList.contains('journey-skip')) {
    current = target = 1;
    scrollToProgress(1, 'instant');
    if (location.hash && location.hash !== '#shop') document.querySelector(location.hash)?.scrollIntoView();
  }

  window.addEventListener('scroll', readScroll, { passive: true });
  let lastWidth = vw;
  window.addEventListener('resize', () => {
    /* phones resize height when the URL bar moves; only rebuild on width */
    if (window.innerWidth === lastWidth && Math.abs(window.innerHeight - vh) < 140) return;
    lastWidth = window.innerWidth;
    measure();
  });

  new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { rootMargin: '0px' }).observe(stage.parentElement);

  el.knobHit.addEventListener('pointerenter', () => { knobHover = -10; });
  el.knobHit.addEventListener('pointerleave', () => { knobHover = 0; });
  el.knobHit.addEventListener('click', () => scrollToProgress(seg.world[0] + (seg.world[1] - seg.world[0]) * 0.05));
  el.skip.addEventListener('click', e => {
    e.preventDefault();
    markSeen();
    current = target = 1;
    scrollToProgress(1, 'instant');
    document.getElementById('shop-open-title')?.focus?.({ preventScroll: true });
  });

  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', e => {
    if (e.matches) { stop(); renderStaticJourney(); }
  });

  readScroll();
  current = target;
  render(current, performance.now() / 1000, 0);
  start();

  /* QA: land exactly on p without waiting for the camera to glide there. */
  function jump(p) {
    scrollToProgress(p, 'instant');
    readScroll();
    current = target;
    render(current, performance.now() / 1000, 0);
  }

  return { film, scrollToProgress, jump, get progress() { return current; }, get segments() { return seg; } };
}
