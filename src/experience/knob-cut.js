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
 * ?knobcut=test-fail simulates an image failure. ?knobcut=test-net loads the
 * slates from /__knobcut-test/*.svg, which only exist when a browser test
 * serves them, so tests can delay or fail real network loads.
 *
 * Lifecycle: while the two photos preload and decode, the entrance stays
 * hidden and the shop stays fully usable. The entrance is revealed (and the
 * content behind it locked) only once both are ready. If either fails, the
 * deadline passes, or the visitor has already interacted, scrolled or left,
 * the cut is cancelled for good and never appears late.
 */
import { KNOB_CUT } from './knob-cut-config.js';

const SEEN_KEY = 'pabe:journey:seen';
const SLOT_KEYS = ['door', 'bag'];
const TEST_MODES = ['test', 'test-fail', 'test-net'];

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
  if (TEST_MODES.includes(mode)) return 'preload';
  return slotsComplete(cfg) ? 'preload' : 'shop';
}

export function pickFraming(cfg, width) {
  return width <= cfg.phoneMaxWidth ? 'phone' : 'desktop';
}

/** Resolves 'ready' | 'failed' | 'timeout'. Settles once; later loads are ignored. */
export function preloadStatus(urls, timeoutMs, load = loadImage) {
  if (!urls.length || urls.some(u => !u)) return Promise.resolve('failed');
  return new Promise(resolve => {
    let done = false;
    const finish = r => { if (!done) { done = true; clearTimeout(timer); resolve(r); } };
    const timer = setTimeout(() => finish('timeout'), timeoutMs);
    Promise.all(urls.map(u => load(u))).then(() => finish('ready'), () => finish('failed'));
  });
}

/** Resolves true only if every url loads within timeoutMs. */
export function preloadAll(urls, timeoutMs, load = loadImage) {
  return preloadStatus(urls, timeoutMs, load).then(r => r === 'ready');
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
  if (mode === 'test-net') {
    const net = (k, f) => ({ src: `/__knobcut-test/${k}-${f}.svg`, width: f === 'phone' ? 1080 : 1920, height: f === 'phone' ? 1920 : 1080 });
    slots.door = { phone: net('door', 'phone'), desktop: net('door', 'desktop'), alt: '' };
    slots.bag = { phone: net('bag', 'phone'), desktop: net('bag', 'desktop'), alt: '' };
  }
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
  const mode = TEST_MODES.includes(rawMode) ? rawMode : null;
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

  /* Preload with the page usable. Any sign the visitor has started browsing
     (pointer, touch, wheel, key, hash change, leaving the tab) cancels the cut
     permanently, so it can never appear late.
     Scrolling counts too, because a native scrollbar drag fires no pointer
     event in some browsers. The page scrolls itself while it initialises (the
     journey jumps to the shop), so scroll watching only arms after two frames,
     and it measures how far the shop moved on screen rather than scrollY:
     browser scroll anchoring keeps the shop still when content above it
     changes size, so only a real scroll moves it. */
  let cancelled = false, armed = false, shopTop = 0, armFrame = 0;
  const shopEl = document.getElementById('shop');
  const shopY = () => (shopEl ? shopEl.getBoundingClientRect().top : -window.scrollY);
  const stopWatching = () => {
    INTERACTIONS.forEach(ev => window.removeEventListener(ev, onInteract, true));
    window.removeEventListener('hashchange', onInteract);
    document.removeEventListener('visibilitychange', onHidden);
    window.removeEventListener('pagehide', onInteract);
    window.removeEventListener('scroll', onScroll, true);
    cancelAnimationFrame(armFrame);
  };
  const cancel = reason => {
    if (cancelled) return;
    cancelled = true; stopWatching();
    finish(el, html, reason, onDone, false);
  };
  function onInteract() { cancel('interacted'); }
  function onHidden() { if (document.visibilityState === 'hidden') cancel('interacted'); }
  function onScroll() { if (armed && Math.abs(shopY() - shopTop) > SCROLL_CANCEL_PX) cancel('scrolled'); }
  INTERACTIONS.forEach(ev => window.addEventListener(ev, onInteract, { capture: true, passive: true }));
  window.addEventListener('hashchange', onInteract);
  document.addEventListener('visibilitychange', onHidden);
  window.addEventListener('pagehide', onInteract);
  window.addEventListener('scroll', onScroll, { capture: true, passive: true });
  armFrame = requestAnimationFrame(() => {
    armFrame = requestAnimationFrame(() => { if (!cancelled) { shopTop = shopY(); armed = true; } });
  });

  const t = cfg.timing;
  preloadStatus([door?.src, bag?.src], t.preloadTimeoutMs).then(status => {
    if (cancelled) return; /* visitor already browsing: never reveal late */
    if (status !== 'ready') { cancel(status === 'timeout' ? 'load-timeout' : 'load-failed'); return; }
    cancelled = true; stopWatching();
    el.hidden = false;
    lockBehind(el, true);
    run(el, html, { door, bag, slots }, t, onDone);
  });
  return { decision };
}

const INTERACTIONS = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
const SCROLL_CANCEL_PX = 24;

function run(el, html, { door, bag, slots }, t, onDone) {
  const doorImg = el.querySelector('[data-cut-slot="door"] img');
  const bagImg = el.querySelector('[data-cut-slot="bag"] img');
  setImg(doorImg, door, slots.door.alt);
  setImg(bagImg, bag, slots.bag.alt);
  const advance = el.querySelector('[data-cut-advance]');
  const skip = el.querySelector('[data-cut-skip]');
  let frame = 'door', ended = false, doorTimer = 0, bagTimer = 0, ceilingTimer = 0;
  const startedAt = performance.now();

  const show = f => { frame = f; el.dataset.frame = f; html.dataset.knobCut = f; };
  const end = reason => {
    if (ended) return; ended = true;
    clearTimeout(doorTimer); clearTimeout(bagTimer); clearTimeout(ceilingTimer);
    window.removeEventListener('keydown', onKey, true);
    el.dataset.elapsedMs = String(Math.round(performance.now() - startedAt));
    finish(el, html, reason, onDone, true);
  };
  /* Door -> bag happens once, by timer or by the visitor; whichever comes first
     cancels the other, so the bag always gets its full hold unless the visitor
     advances again. */
  const toBag = () => {
    if (ended || frame !== 'door') return;
    clearTimeout(doorTimer);
    show('bag');
    bagTimer = setTimeout(() => end('complete'), t.bagHoldMs);
  };
  const next = () => (frame === 'door' ? toBag() : end('advanced'));
  const onKey = e => {
    if (e.key !== 'Enter' && e.key !== ' ' && e.code !== 'Space') return;
    if (e.repeat) { e.preventDefault(); return; }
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
  doorTimer = setTimeout(toBag, t.doorHoldMs);
  ceilingTimer = setTimeout(() => end('ceiling'), t.maxTotalMs);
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
