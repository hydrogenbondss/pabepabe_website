/**
 * Homepage entrance → four scenes → shop.
 *
 * Builds the held-frame steps from src/data/threshold.js for the current
 * breakpoint, renders one layer per step into the sticky stage, and hands
 * scrolling to frame-sequence.js. Nothing here animates: frames swap.
 *
 * Visitors only ever see `master` slots as campaign art. Anything else is
 * an honest fallback (contents page for the door, product photographs for a
 * scene). QA mode (?qa=1, or the dev server) shows every slot, labelled.
 */
import { ENTRANCE, SCENES, BREAKPOINTS, SAFE_AREA, HARDWARE, KNOB_OVERLAY, DOOR_MODES } from '../data/threshold.js';
import { getProduct } from '../lib/catalog.js';
import { html, raw, formatPrice } from '../lib/format.js';
import { createFrameSequence } from './frame-sequence.js';

export const SEEN_KEY = 'pabe:journey:seen';
export const PHONE_QUERY = '(max-width: 760px), (max-width: 1099px) and (orientation: portrait)';

/* ---------- pure: which steps exist ---------- */

const hasFile = (s, bp) => Boolean(s.src?.[bp]);
const visibleToVisitor = (s, bp) => s.status === 'master' && hasFile(s, bp);

/**
 * @param {{ breakpoint: 'desktop'|'mobile', qa?: boolean, still?: boolean }} o
 *   still: reduced-motion / no-animation list (frame 01 + frame 02, one per scene)
 * @returns {Array<{ id, scene, kind: 'frame'|'fallback', slot, index }>}
 */
const layerReady = l => Boolean(l?.src) && l.status === 'master';

/** Door steps in leaf mode: one per stepped angle, if the layers may be shown. */
export function leafSteps(set, { qa, still }) {
  if (!set) return [];
  if (!qa && !(layerReady(set.background) && layerReady(set.leaf))) return [];
  return set.steps.filter(st => !still || st.still)
    .map(st => ({ id: `door-leaf-${st.id}`, scene: 'entrance', kind: 'leaf', slot: null, leafStep: st }));
}

export function buildSteps({ breakpoint, qa = false, still = false, entrance = ENTRANCE, scenes = SCENES, doorMode = entrance.mode || 'frames' }) {
  const steps = [];
  const pick = frames => frames.filter(f => (!still || f.still) && (qa || visibleToVisitor(f, breakpoint)));

  const door = doorMode === 'leaf'
    ? leafSteps(entrance.leaf?.[breakpoint], { qa, still })
    : pick(entrance.frames[breakpoint] || []).map(f => ({ id: f.id, scene: 'entrance', kind: 'frame', slot: f }));
  if (door.length) steps.push(...door);
  else steps.push({ id: 'entrance-fallback', scene: 'entrance', kind: 'fallback', slot: null });

  for (const scene of scenes) {
    const frames = pick(scene.frames);
    for (const f of frames) steps.push({ id: f.id, scene: scene.id, kind: 'frame', slot: f });
    /* QA also sees each scene's visitor fallback (after its frames, so the
       door → Fruit Weather A hand-off stays adjacent). */
    if (!frames.length || (qa && !still)) steps.push({ id: `${scene.id}-fallback`, scene: scene.id, kind: 'fallback', slot: null });
  }
  return steps.map((s, index) => ({ ...s, index }));
}

/** Real product photo + commerce facts for a scene product entry. */
export function resolveProduct(entry) {
  if (!entry.handle) return { ...entry, product: null, image: null, href: null };
  const product = getProduct(entry.handle);
  if (!product) return { ...entry, product: null, image: null, href: null };
  const variant = product.variants.find(v => v.name === entry.variant) ?? null;
  return {
    ...entry,
    name: product.name,
    product,
    variantName: variant?.name ?? null,
    available: variant ? variant.available : product.availability.state !== 'soldout',
    priceLabel: variant?.priceCents != null ? formatPrice(variant.priceCents) : product.priceLabel,
    image: variant?.image ?? product.images.card[0] ?? null,
    href: product.href,
  };
}

/* ---------- markup ---------- */

function statusLabel(slot) {
  return slot.status ? slot.status.toUpperCase() : 'ASSET PENDING';
}

function doorGuides(bp, k) {
  /* QA-only composition guides for Visuals and Motion. Not art.
     Door zone = the configured leaf rect (shared by both door modes). */
  const r = ENTRANCE.leaf[bp].rect;
  const doorH = r.h;
  const doorW = r.w;
  const top = r.y;
  const left = r.x;
  const sa = SAFE_AREA[bp];
  const pct = v => `${(v * 100).toFixed(2)}%`;
  return html`
    <div class="tf-guides" aria-hidden="true">
      <span class="tf-guide tf-guide--safe" style="left:${pct(sa.x[0])};right:${pct(1 - sa.x[1])};top:${pct(sa.y[0])};bottom:${pct(1 - sa.y[1])}"><i>safe area</i></span>
      <span class="tf-guide tf-guide--door" style="left:${pct(left)};width:${pct(doorW)};top:${pct(top)};height:${pct(doorH)}"><i>door zone (provisional) · ${Math.round(doorH * 100)}% of frame height · target 55–65% wide hero</i></span>
      ${raw(k ? html`<span class="tf-guide tf-guide--knob" style="left:${pct(k.x)};top:${pct(k.y)}"><i>KNOB overlay · right latch edge · handle height</i></span>` : '')}
      <svg class="tf-guide tf-guide--road" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M${(left * 100 + 2).toFixed(1)} ${((top + doorH) * 100).toFixed(1)} L18 100 M${((left + doorW) * 100 - 2).toFixed(1)} ${((top + doorH) * 100).toFixed(1)} L82 100 M50 ${((top + doorH) * 100).toFixed(1)} L50 100"/></svg>
      <span class="tf-guide-note">guides: road + lane markings run into the door and through it</span>
    </div>`;
}

/** Centre on (x, y), then turn with the door: rotateY with perspective, then narrow. */
export function knobTransform(k) {
  const parts = ['translate(-50%, -50%)'];
  if (k.rotateY) parts.push(`perspective(600px) rotateY(${Number(k.rotateY).toFixed(2)}deg)`);
  if (k.scaleX != null && k.scaleX !== 1) parts.push(`scaleX(${Number(k.scaleX).toFixed(4)})`);
  return parts.join(' ');
}

/** Separate, replaceable hardware layer over a door frame (never baked in). */
export function knobMarkup(k, bp, qa, overlay = KNOB_OVERLAY) {
  if (!k || !overlay?.src) return '';
  const pct = v => `${(v * 100).toFixed(3)}%`;
  /* size is a fraction of frame HEIGHT; the box is aspect-locked, so convert to width */
  const [aw, ah] = BREAKPOINTS[bp].aspect;
  const w = k.size * (ah / aw);
  return html`<img class="tf-knob" data-knob-overlay data-knob-status="${overlay.status}" src="${overlay.src}" alt="" aria-hidden="true" decoding="async" draggable="false"
    data-knob-provisional="${k.provisional ? 'true' : 'false'}"
    style="left:${pct(k.x)};top:${pct(k.y)};width:${pct(w)};transform:${knobTransform(k)}" ${raw(qa ? `title="KNOB overlay · ${overlay.status}${k.provisional ? ' · provisional position' : ''} · original KNOB-family hardware"` : '')}>`;
}

/** Leaf mode: fixed background + one flat leaf turned about its hinge. */
export function leafMarkup(step, bp, qa, set = ENTRANCE.leaf[bp], overlay = KNOB_OVERLAY) {
  const st = step.leafStep;
  const r = set.rect;
  const pct = v => `${(v * 100).toFixed(3)}%`;
  const bg = set.background.src
    ? html`<img class="tf-img" src="${set.background.src}" alt="" decoding="async">`
    : html`<div class="tf-leaf-bg-ph" aria-hidden="true"><span class="tf-leaf-doorway" style="left:${pct(r.x)};top:${pct(r.y)};width:${pct(r.w)};height:${pct(r.h)}"><i class="mono">doorway — street seen through here</i></span><p class="mono tf-ph-label">PLACEHOLDER BACKGROUND — neutral, not art</p></div>`;
  const leaf = set.leaf.src
    ? html`<img class="tf-leaf__img" src="${set.leaf.src}" alt="" decoding="async" draggable="false">`
    : html`<span class="tf-leaf__ph mono">PLACEHOLDER LEAF<br>neutral, not art</span>`;
  const k = set.knob;
  const [aw, ah] = BREAKPOINTS[bp].aspect;
  /* knob width as % of leaf width, from size as a fraction of leaf height */
  const kw = k ? k.size * (r.h / r.w) * (ah / aw) : 0;
  const knobImg = k && overlay?.src
    ? html`<img class="tf-knob tf-knob--leaf" data-knob-overlay data-knob-provisional="${k.provisional ? 'true' : 'false'}" src="${overlay.src}" alt="" aria-hidden="true" draggable="false" style="left:${pct(k.x)};top:${pct(k.y)};width:${pct(kw)}">`
    : '';
  const badge = qa ? html`<p class="tf-badge mono" data-slot-status="${set.leaf.status || 'pending'}">LEAF MODE · ${st.id} · ${st.angle}° · ${set.background.status || 'pending'} bg / ${set.leaf.status || 'pending'} leaf · ${bp}</p>` : '';
  return html`
    <div class="tf-box tf-box--leaf${set.background.src ? '' : ' tf-box--pending'}" data-door-mode="leaf" data-leaf-step="${st.id}" data-slot-status="${set.leaf.status || 'pending'}" style="--persp:${set.perspective}">
      ${raw(bg)}
      <div class="tf-leafstage">
        <div class="tf-leaf" data-leaf data-hinge="${set.hinge}" style="left:${pct(r.x)};top:${pct(r.y)};width:${pct(r.w)};height:${pct(r.h)};transform-origin:${set.hinge === 'right' ? '100%' : '0%'} 50%;transform:rotateY(${Number(st.angle).toFixed(2)}deg)">
          ${raw(leaf)}
          ${raw(knobImg)}
          <span class="tf-leaf__shade" style="opacity:${Number(st.shade).toFixed(3)}" aria-hidden="true"></span>
        </div>
      </div>
      ${raw(badge)}
    </div>`;
}

function slotMarkup(step, bp, qa) {
  const s = step.slot;
  const file = s.src[bp];
  const isDoor = step.scene === 'entrance';
  const badge = qa ? html`<p class="tf-badge mono" data-slot-status="${s.status || 'pending'}">${statusLabel(s)} · ${s.id} · ${bp}</p>` : '';
  if (file && (qa || s.status === 'master')) {
    return html`
      <div class="tf-box" data-slot="${s.id}" data-slot-status="${s.status}">
        <img class="tf-img" src="${file}" alt="${s.alt}" decoding="async" ${raw(step.index === 0 ? 'fetchpriority="high"' : 'loading="lazy"')}>
        ${raw(isDoor ? knobMarkup(s.knob, bp, qa) : '')}
        ${raw(badge)}
      </div>`;
  }
  /* QA placeholder — never rendered for visitors (buildSteps drops it). */
  return html`
    <div class="tf-box tf-box--pending" data-slot="${s.id}" data-slot-status="pending">
      ${raw(isDoor ? doorGuides(bp, s.knob) : '')}
      ${raw(isDoor ? knobMarkup(s.knob, bp, qa) : '')}
      <div class="tf-pending">
        <p class="mono tf-pending__flag">Asset pending — QA view, not shown to visitors</p>
        <p class="tf-pending__label">${s.label}</p>
        <p class="tf-pending__needs">${s.needs}</p>
        <p class="mono tf-pending__spec">${s.id} · ${BREAKPOINTS[bp].deliver} · owner: ${s.owner}</p>
      </div>
      ${raw(badge)}
    </div>`;
}

function productTile(p, { compact = false } = {}) {
  if (!p.product) {
    return html`
      <li class="tf-prod tf-prod--unreleased">
        <span class="tf-prod__img tf-prod__img--none"><span class="mono">Not on sale yet.<br>Seen in the campaign photograph.</span></span>
        <span class="tf-prod__name">${p.name}</span>
        <span class="mono tf-prod__meta">${p.role} · not on sale yet</span>
      </li>`;
  }
  const img = p.image;
  return html`
    <li class="tf-prod">
      <a class="tf-prod__link" href="${p.href}">
        ${raw(img ? html`<img class="tf-prod__img" src="${img.src.replace('-1200', '-600')}" width="${img.w}" height="${img.h}" alt="${p.name}${p.variantName ? `, ${p.variantName}` : ''} — product photograph" loading="lazy" decoding="async">` : '')}
        <span class="tf-prod__name">${p.name}${raw(p.variantName ? html`<span class="tf-prod__variant">, ${p.variantName}</span>` : '')}</span>
        <span class="mono tf-prod__meta">${compact ? '' : `${p.role} · `}${p.priceLabel}${p.available ? '' : ' · sold out'}</span>
      </a>
    </li>`;
}

function sceneFallback(scene) {
  const products = scene.products.map(resolveProduct);
  return html`
    <div class="tf-scene" data-scene-fallback="${scene.id}">
      <div class="tf-scene__text">
        <p class="mono tf-scene__num">${scene.number} / 04</p>
        <h2 class="serif tf-scene__title">${scene.title}</h2>
        <p class="tf-scene__line">${scene.line}</p>
        <p class="mono tf-scene__honest">Campaign photograph in production. Shown here: product photographs.</p>
      </div>
      <ul class="tf-scene__products" data-count="${products.length}">
        ${raw(products.map(p => productTile(p)).join(''))}
      </ul>
    </div>`;
}

function entranceFallback() {
  return html`
    <div class="tf-contents" data-entrance-fallback>
      <p class="mono tf-contents__eyebrow">PabePabe — campaign</p>
      <ol class="tf-contents__list">
        ${raw(SCENES.map(s => html`<li><span class="mono">${s.number}</span><span class="serif">${s.title}</span></li>`).join(''))}
      </ol>
      <p class="mono tf-contents__cue" aria-hidden="true">Scroll</p>
    </div>`;
}

function caption(step) {
  const scene = SCENES.find(s => s.id === step.scene);
  if (!scene || step.kind === 'fallback') return '';
  const main = resolveProduct(scene.products.find(p => p.handle) || scene.products[0]);
  return html`
    <p class="tf-caption">
      <span class="mono">${scene.number} ${scene.title}</span>
      ${raw(main.href ? html`<a class="ui" href="${main.href}">${main.name} — ${main.priceLabel}</a>` : '')}
    </p>`;
}

export function layerMarkup(step, bp, qa) {
  const scene = SCENES.find(s => s.id === step.scene);
  let body;
  if (step.kind === 'fallback') body = step.scene === 'entrance' ? entranceFallback() : sceneFallback(scene);
  else if (step.kind === 'leaf') body = leafMarkup(step, bp, qa);
  else body = slotMarkup(step, bp, qa) + caption(step);
  const label = step.scene === 'entrance' ? 'Entrance' : `${scene.number} ${scene.title}`;
  return html`
    <section class="tf-layer tf-layer--${step.kind}" data-step-layer="${step.index}" data-step-id="${step.id}" data-scene="${step.scene}" aria-label="${label}" data-active="false">
      ${raw(body)}
    </section>`;
}

/* ---------- runtime ---------- */

function qaMode(win) {
  const q = new URLSearchParams(win.location.search).get('qa');
  try {
    if (q === '1') win.sessionStorage.setItem('pabe:qa', '1');
    if (q === '0') win.sessionStorage.removeItem('pabe:qa');
    if (win.sessionStorage.getItem('pabe:qa') === '1') return true;
  } catch { /* private mode */ }
  return q === '1' || Boolean(import.meta.env?.DEV && q !== '0');
}

export function initThreshold({ root = document.querySelector('[data-threshold]'), win = window } = {}) {
  if (!root) return null;
  const doc = win.document;
  const htmlEl = doc.documentElement;
  const track = root.querySelector('[data-threshold-track]');
  const stage = root.querySelector('[data-threshold-stage]');
  const snaps = root.querySelector('[data-threshold-snaps]');
  const live = root.querySelector('[data-threshold-live]');
  const hud = root.querySelector('[data-threshold-hud]');
  const qa = qaMode(win);
  const forced = new URLSearchParams(win.location.search).get('door');
  const doorMode = qa && DOOR_MODES.includes(forced) ? forced : ENTRANCE.mode;
  htmlEl.classList.toggle('qa-slots', qa);
  const phoneMq = win.matchMedia(PHONE_QUERY);
  const motionMq = win.matchMedia('(prefers-reduced-motion: reduce)');
  let sequence = null;
  let steps = [];
  let bp = null;
  let still = false;
  let lastScene = null;

  function markSeen() {
    try { win.localStorage.setItem(SEEN_KEY, String(Date.now())); } catch { /* private mode */ }
  }

  function onStep(step, i) {
    if (hud) hud.textContent = `${i + 1}/${steps.length} · ${step.id} · ${step.kind === 'leaf' ? 'leaf mode' : step.slot ? (step.slot.status || 'pending') : 'fallback'}`;
    if (step.scene !== lastScene) {
      lastScene = step.scene;
      const scene = SCENES.find(s => s.id === step.scene);
      if (live) live.textContent = scene ? `${scene.number} of 04, ${scene.title}` : '';
    }
    if (i >= 1) markSeen();
    const next = stage.querySelector(`[data-step-layer="${i + 1}"] img[loading="lazy"]`);
    if (next) next.loading = 'eager';
  }

  function render() {
    sequence?.destroy();
    sequence = null;
    bp = phoneMq.matches ? 'mobile' : 'desktop';
    still = htmlEl.classList.contains('reduce-motion') || motionMq.matches;
    steps = buildSteps({ breakpoint: bp, qa, still, doorMode });
    root.dataset.breakpoint = bp;
    root.dataset.doorMode = doorMode;
    root.style.setProperty('--frame-aw', BREAKPOINTS[bp].aspect[0]);
    root.style.setProperty('--frame-ah', BREAKPOINTS[bp].aspect[1]);
    root.dataset.mode = still ? 'still' : 'sequence';
    htmlEl.classList.toggle('threshold-sequence', !still);
    stage.innerHTML = steps.map(s => layerMarkup(s, bp, qa)).join('');
    lastScene = null;
    if (still) {
      track.style.height = '';
      snaps.replaceChildren();
      for (const node of stage.querySelectorAll('[data-step-layer]')) {
        node.dataset.active = 'true';
        node.removeAttribute('aria-hidden');
      }
      return;
    }
    snaps.innerHTML = steps.map(() => '<span></span>').join('');
    sequence = createFrameSequence({ track, stage, steps, onStep, win });
    placeSnaps();
  }

  function placeSnaps() {
    if (!sequence) return;
    [...snaps.children].forEach((n, i) => { n.style.top = `${sequence.localOffsetOf(i)}px`; });
  }

  render();
  phoneMq.addEventListener?.('change', render);
  motionMq.addEventListener?.('change', render);
  let lastW = win.innerWidth;
  win.addEventListener('resize', () => {
    /* phone URL bars change height; re-measure but do not rebuild */
    if (win.innerWidth !== lastW) { lastW = win.innerWidth; }
    sequence?.refresh();
    placeSnaps();
  });

  root.querySelector('[data-skip]')?.addEventListener('click', () => {
    markSeen();
    /* default anchor behaviour scrolls to #shop; move focus there too */
    queueMicrotask(() => doc.getElementById('shop')?.focus({ preventScroll: true }));
  });

  if (htmlEl.classList.contains('journey-skip')) {
    const target = win.location.hash ? doc.querySelector(win.location.hash) : doc.getElementById('shop');
    (target || doc.getElementById('shop'))?.scrollIntoView({ block: 'start' });
  }

  const api = {
    get steps() { return steps; },
    get breakpoint() { return bp; },
    get mode() { return still ? 'still' : 'sequence'; },
    get qa() { return qa; },
    get doorMode() { return doorMode; },
    get index() { return sequence ? sequence.index : -1; },
    goTo: i => sequence?.goTo(i),
    offsetOf: i => sequence?.offsetOf(i),
    hardware: HARDWARE,
  };
  return api;
}
