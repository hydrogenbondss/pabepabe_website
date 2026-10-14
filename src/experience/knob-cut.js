/**
 * "The Same Knob, Two Jobs" — a hard cut between a real door knob and the same
 * KNOB hardware on the bag, then the shop. No fade, morph, zoom or flash.
 *
 * Production: runs only when all four photo slots are filled AND both photos
 * for the current viewport have loaded. Otherwise the visitor lands in the
 * shop. Reduced motion always lands in the shop.
 *
 * Test mode (?knobcut=test) swaps in labelled placeholder slates — not
 * photography — so the sequence can be exercised before the pair exists.
 * ?knobcut=test-fail simulates an image failure.
 */
import { KNOB_CUT } from './knob-cut-config.js';

const SEEN_KEY = 'pabe:journey:seen';
const SLOT_KEYS = ['door', 'bag'];

export function slotsComplete(cfg = KNOB_CUT) {
  return SLOT_KEYS.every(k => {
    const s = cfg.slots?.[k];
    return ['phone', 'desktop'].every(f => s?.[f] && typeof s[f].src === 'string' && s[f].src.length > 0);
  });
}

/** 'legacy' | 'shop' | 'preload' */
export function decideEntrance({ cfg = KNOB_CUT, mode = null, reducedMotion = false, skipped = false, legacy = false } = {}) {
  if (legacy) return 'legacy';
  if (reducedMotion || skipped) return 'shop';
  if (mode === 'test' || mode === 'test-fail') return 'preload';
  return slotsComplete(cfg) ? 'preload' : 'shop';
}

export function pickFraming(cfg, width) {
  return width <= cfg.phoneMaxWidth ? 'phone' : 'desktop';
}

/** Resolves true only if every url loads within timeoutMs. */
export function preloadAll(urls, timeoutMs, load = loadImage) {
  if (!urls.length || urls.some(u => !u)) return Promise.resolve(false);
  return new Promise(resolve => {
    let done = false;
    const finish = ok => { if (!done) { done = true; clearTimeout(timer); resolve(ok); } };
    const timer = setTimeout(() => finish(false), timeoutMs);
    Promise.all(urls.map(u => load(u))).then(() => finish(true), () => finish(false));
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => resolve(img));
    img.onerror = () => reject(new Error(`knob-cut: failed ${src}`));
    img.src = src;
  });
}

/* Labelled test slates. Plain shapes and text, deliberately not photographic. */
function slate(label, framing) {
  const [w, h] = framing === 'phone' ? [1080, 1920] : [1920, 1080];
  const cx = w / 2, cy = h / 2, r = Math.round(Math.min(w, h) * 0.09);
  const bg = label === 'DOOR' ? '#2b2b2b' : '#1c1c1c';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`
    + `<rect width="100%" height="100%" fill="${bg}"/>`
    + `<path d="M0 ${cy}H${w}M${cx} 0V${h}" stroke="#F5EFDD" stroke-opacity=".18" stroke-width="2"/>`
    + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#F5EFDD" stroke-width="4"/>`
    + `<rect x="${cx - 6}" y="${cy - r * 0.45}" width="12" height="${r * 0.9}" fill="#F5EFDD"/>`
    + `<text x="${cx}" y="${cy + r + 90}" fill="#F5EFDD" font-family="monospace" font-size="44" text-anchor="middle">TEST SLATE · ${label} KNOB SLOT</text>`
    + `<text x="${cx}" y="${cy + r + 150}" fill="#F5EFDD" fill-opacity=".6" font-family="monospace" font-size="30" text-anchor="middle">placeholder · not photography</text>`
    + `</svg>`;
  return { src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, width: w, height: h };
}

export function testSlots(mode) {
  const s = f => ({ door: slate('DOOR', f), bag: slate('BAG', f) });
  const phone = s('phone'), desktop = s('desktop');
  const slots = {
    door: { phone: phone.door, desktop: desktop.door, alt: '' },
    bag: { phone: phone.bag, desktop: desktop.bag, alt: '' },
  };
  if (mode === 'test-fail') {
    const broken = { src: '/assets/knob-cut/__missing-test-image__.webp', width: 1, height: 1 };
    slots.bag = { phone: broken, desktop: broken, alt: '' };
  }
  return slots;
}

/**
 * Called before initJourney. Returns the decision synchronously and starts
 * the cut (if any) in the background. `onDone(reason)` fires once.
 */
export function initKnobCut({ root = document, cfg = KNOB_CUT, location = window.location, onDone = () => {} } = {}) {
  const html = document.documentElement;
  const q = new URLSearchParams(location.search);
  const rawMode = q.get('knobcut');
  const mode = rawMode === 'test' || rawMode === 'test-fail' ? rawMode : null;
  const reducedMotion = html.classList.contains('reduce-motion')
    || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const legacy = q.get('journey') === '1';
  const skipped = !mode && (html.classList.contains('journey-skip') || !!location.hash);
  const decision = decideEntrance({ cfg, mode, reducedMotion, skipped, legacy });

  const el = root.querySelector('[data-match-cut]');
  html.dataset.knobCut = decision === 'preload' ? 'loading' : decision === 'legacy' ? 'legacy' : 'bypassed';
  if (decision === 'legacy') return { decision };
  html.classList.add('journey-skip'); /* the shop sits underneath, ready */
  if (decision === 'shop' || !el) { finish(el, html, reducedMotion ? 'reduced-motion' : 'bypass', onDone, false); return { decision }; }

  const slots = mode ? testSlots(mode) : cfg.slots;
  const framing = pickFraming(cfg, window.innerWidth);
  const door = slots.door[framing], bag = slots.bag[framing];
  if (mode) el.dataset.cutMode = 'test';
  el.hidden = false;
  lockBehind(el, true);

  const t = cfg.timing;
  preloadAll([door?.src, bag?.src], t.preloadTimeoutMs).then(ok => {
    if (!ok) { finish(el, html, 'load-failed', onDone, false); return; }
    run(el, html, { door, bag, slots }, t, onDone);
  });
  return { decision };
}

function run(el, html, { door, bag, slots }, t, onDone) {
  const doorImg = el.querySelector('[data-cut-slot="door"] img');
  const bagImg = el.querySelector('[data-cut-slot="bag"] img');
  setImg(doorImg, door, slots.door.alt);
  setImg(bagImg, bag, slots.bag.alt);
  const advance = el.querySelector('[data-cut-advance]');
  const skip = el.querySelector('[data-cut-skip]');
  let frame = 'door', ended = false;
  const timers = [];
  const startedAt = performance.now();

  const show = f => { frame = f; el.dataset.frame = f; html.dataset.knobCut = f; };
  const end = reason => {
    if (ended) return; ended = true;
    timers.forEach(clearTimeout);
    window.removeEventListener('keydown', onKey, true);
    el.dataset.elapsedMs = String(Math.round(performance.now() - startedAt));
    finish(el, html, reason, onDone, true);
  };
  const next = () => (frame === 'door' ? (show('bag'), timers.push(setTimeout(() => end('complete'), t.bagHoldMs))) : end('advanced'));
  const onKey = e => {
    if (e.key !== 'Enter' && e.key !== ' ' && e.code !== 'Space') return;
    const a = document.activeElement;
    if (a && a !== document.body && a !== advance && !el.contains(a)) return; /* leave header controls alone */
    if (a === skip) return; /* native link activation */
    e.preventDefault();
    next();
  };

  show('door');
  advance.addEventListener('click', next);
  skip.addEventListener('click', e => { e.preventDefault(); end('skip'); });
  window.addEventListener('keydown', onKey, true);
  timers.push(setTimeout(next, t.doorHoldMs));
  timers.push(setTimeout(() => end('ceiling'), t.maxTotalMs));
}

function setImg(img, asset, alt) {
  img.src = asset.src;
  img.width = asset.width;
  img.height = asset.height;
  img.alt = alt || '';
}

/* While the cut covers the page, everything behind it in <main> (the journey
   and the shop) is unreachable by keyboard and assistive tech. The header stays
   reachable. `inert` where supported, aria-hidden as the fallback. */
function lockBehind(el, on) {
  const main = el?.parentElement;
  if (!main) return;
  for (const node of main.children) {
    if (node === el) continue;
    if (on) {
      if (node.hasAttribute('inert') || node.dataset.knobCutLocked) continue;
      node.dataset.knobCutLocked = '1';
      node.inert = true;
      node.setAttribute('inert', '');
      node.setAttribute('aria-hidden', 'true');
    } else if (node.dataset.knobCutLocked) {
      delete node.dataset.knobCutLocked;
      node.inert = false;
      node.removeAttribute('inert');
      node.removeAttribute('aria-hidden');
    }
  }
}

function finish(el, html, reason, onDone, wasShown) {
  const focusWasInCut = !!(el && el.contains(document.activeElement));
  if (el) { lockBehind(el, false); el.hidden = true; el.dataset.frame = 'done'; }
  html.dataset.knobCut = reason === 'complete' || reason === 'advanced' || reason === 'skip' || reason === 'ceiling' ? 'done' : 'bypassed';
  html.dataset.knobCutReason = reason;
  if (!wasShown && focusWasInCut) document.getElementById('shop')?.focus?.({ preventScroll: true });
  if (wasShown) {
    try { localStorage.setItem(SEEN_KEY, String(Date.now())); } catch (e) { /* private mode */ }
    const shop = document.getElementById('shop');
    shop?.focus?.({ preventScroll: true });
    shop?.scrollIntoView({ behavior: 'auto', block: 'start' });
  }
  onDone(reason);
}
