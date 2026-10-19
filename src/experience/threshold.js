/**
 * Homepage entrance → four scenes → shop.
 *
 * Builds the held-frame steps from src/data/threshold.js for the current
 * breakpoint, renders one layer per step into the sticky stage, and hands
 * scrolling to frame-sequence.js. Nothing here animates: frames swap.
 *
 * GATE (thresholdGate): visitors get none of this and land on the shop
 * unless THRESHOLD_PUBLIC is true AND every door slot is master. ?qa=1
 * always opens it. Once open for visitors, they only ever see `master`
 * slots as campaign art; anything else is an honest fallback. QA mode
 * shows every slot, labelled.
 */
import { THRESHOLD_PUBLIC, ENTRANCE, SCENES, BREAKPOINTS, SAFE_AREA, HARDWARE, KNOB_OVERLAY, DOOR_MODES } from '../data/threshold.js';
import { getProduct } from '../lib/catalog.js';
import { html, raw, formatPrice } from '../lib/format.js';
import { createFrameSequence } from './frame-sequence.js';

export const SEEN_KEY = 'pabe:threshold:seen';
export const PHONE_QUERY = '(max-width: 760px), (max-width: 1099px) and (orientation: portrait)';

/* ---------- pure: is the threshold shown at all ---------- */

export const RETURN_WINDOW_MS = 30 * 24 * 3600 * 1000;

/** Every door slot of `mode`, at both breakpoints, is master with a file. */
export function doorReady(entrance = ENTRANCE, mode = entrance.mode) {
  return Object.keys(BREAKPOINTS).every(bp => {
    if (mode === 'leaf') {
      const set = entrance.leaf?.[bp];
      return Boolean(set) && layerReady(set.background) && layerReady(set.leaf);
    }
    const frames = entrance.frames?.[bp] || [];
    return frames.length > 0 && frames.every(f => visibleToVisitor(f, bp));
  });
}

/**
 * @returns {{ open: boolean, reason: 'qa'|'not-public'|'door-not-master'|'deep-link'|'returning'|'public' }}
 */
export function thresholdGate({ qa = false, publicFlag = THRESHOLD_PUBLIC, entrance = ENTRANCE, mode = entrance.mode, hash = '', seenAt = 0, now = Date.now() } = {}) {
  if (qa) return { open: true, reason: 'qa' };
  if (publicFlag !== true) return { open: false, reason: 'not-public' };
  if (!doorReady(entrance, mode)) return { open: false, reason: 'door-not-master' };
  if (hash) return { open: false, reason: 'deep-link' };
  if (seenAt && now - seenAt < RETURN_WINDOW_MS) return { open: false, reason: 'returning' };
  return { open: true, reason: 'public' };
}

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
    /* Stock is NOT shown in scenes. The repo has no runtime live stock
       source (the shop builds from catalog.snapshot.json); a dated snapshot
       must never claim "in stock" or "sold out". Price only. */
    available: null,
    stockSource: 'none',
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

/**
 * Where the leaf's bottom free corner lands on screen at `angle`, as box
 * fractions (x of width, y of height). Mirrors the CSS: the leaf hangs
 * `recess` box-widths behind the wall face, turns by rotateY about the hinge
 * edge, perspective = `perspective` × box width, origin at `vanish` (box
 * fractions; default box centre).
 */
export function leafFootprint(rect, angle, { perspective = 1.6, aspect = [16, 9], hinge = 'left', vanish = null, recess = 0 } = {}) {
  const H = aspect[1] / aspect[0];
  const P = perspective;
  const cx = vanish ? vanish.x : 0.5;
  const cy = vanish ? vanish.y * H : H / 2;
  const hx = hinge === 'right' ? rect.x + rect.w : rect.x;
  const lx = (hinge === 'right' ? -1 : 1) * rect.w;
  const a = (angle * Math.PI) / 180;
  const x = lx * Math.cos(a);
  const z = -recess - lx * Math.sin(a);
  const sc = P / (P - z);
  const s0 = P / (P + recess);
  const yb = (rect.y + rect.h) * H;
  return {
    hinge: { x: cx + (hx - cx) * s0, y: (cy + (yb - cy) * s0) / H },
    free: { x: cx + (hx + x - cx) * sc, y: (cy + (yb - cy) * sc) / H },
    scale: sc,
  };
}

/** recess of the leaf behind the wall face, in box widths */
const leafRecess = set => (set.reveal?.depth ?? 0) * set.rect.w;

/** Floor contact shadow polygon (box %) for one step. */
export function contactShadowPolygon(set, st, aspect) {
  const fp = leafFootprint(set.rect, st.angle, { perspective: set.perspective, aspect, hinge: set.hinge, vanish: set.vanish, recess: leafRecess(set) });
  const band = set.shadow.band * set.rect.h * (st.shadow?.spread ?? 1);
  const pts = [
    [fp.hinge.x, fp.hinge.y - band * 0.25],
    [fp.free.x, fp.free.y - band * 0.25 * fp.scale],
    [fp.free.x, fp.free.y + band * fp.scale],
    [fp.hinge.x, fp.hinge.y + band],
  ];
  return pts.map(([x, y]) => `${(x * 100).toFixed(3)}% ${(y * 100).toFixed(3)}%`).join(', ');
}

/** Leaf mode: fixed background + one flat leaf turned about its hinge. */
export function leafMarkup(step, bp, qa, set = ENTRANCE.leaf[bp], overlay = KNOB_OVERLAY) {
  const st = step.leafStep;
  const r = set.rect;
  const aspect = BREAKPOINTS[bp].aspect;
  const [aw, ah] = aspect;
  const pct = v => `${(v * 100).toFixed(3)}%`;
  const n = (v, d = 3) => Number(v || 0).toFixed(d);
  const right = set.hinge === 'right';
  const bg = set.background.src
    ? html`<img class="tf-img" src="${set.background.src}" alt="" decoding="async">`
    : html`<div class="tf-leaf-bg-ph" aria-hidden="true"><span class="tf-leaf-doorway" style="left:${pct(r.x)};top:${pct(r.y)};width:${pct(r.w)};height:${pct(r.h)}"><i class="mono">doorway — street seen through here</i></span><p class="mono tf-ph-label">PLACEHOLDER BACKGROUND — neutral, not art</p></div>`;
  const face = set.leaf.src
    ? html`<img class="tf-leaf__img" src="${set.leaf.src}" alt="" decoding="async" draggable="false" ${raw(set.edge.sampleEdge && !set.edge.src ? 'data-sample-edge' : '')}>`
    : html`<span class="tf-leaf__ph mono">PLACEHOLDER LEAF<br>neutral, not art</span>`;

  /* lighting: flat darken + extra at the hinge side */
  const fd = st.face?.darken ?? 0;
  const fg = st.face?.gradient ?? 0;
  const faceLight = `linear-gradient(to ${right ? 'left' : 'right'}, rgba(0,0,0,${n(fd + fg)}) 0%, rgba(0,0,0,${n(fd)}) 100%)`;

  /* latch-edge thickness face, turned 90° off the free edge */
  const e = set.edge;
  const edgeBg = e.src ? `url("${e.src}") center / 100% 100%` : `var(--edge-color, ${e.color})`;
  const edgeStyle = `${right ? 'right' : 'left'}:100%;width:${pct(e.thickness)};transform-origin:${right ? '100%' : '0%'} 50%;transform:rotateY(${right ? -90 : 90}deg);background:${edgeBg}`;

  /* knob: child of the leaf, standing proud by translateZ, with drop-shadow */
  const k = set.knob;
  const kw = k ? k.size * (r.h / r.w) * (ah / aw) : 0;
  const depth = `calc(var(--box-w) * ${n(r.w * (k?.depth ?? 0), 5)})`;
  const ks = k?.shadow;
  const knobImg = k && overlay?.src
    ? html`<img class="tf-knob tf-knob--leaf" data-knob-overlay data-knob-provisional="${k.provisional ? 'true' : 'false'}" src="${overlay.src}" alt="" aria-hidden="true" draggable="false" style="left:${pct(k.x)};top:${pct(k.y)};width:${pct(kw)};transform:translate(-50%, -50%) translateZ(${depth});filter:${ks ? `drop-shadow(${ks.x}px ${ks.y}px ${ks.blur}px rgba(0,0,0,${n(ks.opacity)}))` : 'none'}">`
    : '';

  /* sharp contact line: floor-plane strip on the leaf's bottom edge, a child
     of the leaf so it rotates with it. Spans the leaf plus the edge face. */
  const c = set.contact;
  const ca = st.contact?.opacity ?? c?.opacity ?? 0;
  const contact = c && ca > 0
    ? html`<span class="tf-leaf__contact" data-leaf-contact aria-hidden="true" style="${right ? 'right' : 'left'}:0;width:${pct(1 + e.thickness)};top:calc(100% - var(--box-w) * ${n(r.w * c.depth / 2, 5)});height:calc(var(--box-w) * ${n(r.w * c.depth, 5)});background:linear-gradient(to bottom, rgba(${c.color},0) 0%, rgba(${c.color},${n(ca)}) 46%, rgba(${c.color},${n(ca)}) 54%, rgba(${c.color},0) 100%);filter:blur(${n(c.blur, 2)}px)"></span>`
    : '';

  const sh = set.shadow;
  const shadow = html`<div class="tf-leaf-shadow" data-leaf-shadow aria-hidden="true" style="filter:blur(calc(var(--box-w) * ${n(r.w * sh.blur, 5)}));opacity:${n(st.shadow?.opacity ?? 0.3)}"><span style="clip-path:polygon(${contactShadowPolygon(set, st, aspect)});background:rgb(${sh.color})"></span></div>`;

  /* doorway reveal: jamb, head and sill faces from the wall face (z 0) back
     to the leaf plane (z -depth), in the same 3D space as the leaf */
  const rv = set.reveal;
  const D = leafRecess(set);
  const dz = `calc(var(--box-w) * ${n(D, 5)})`;
  const shade = v => (v >= 0 ? `rgba(0,0,0,${n(v)})` : `rgba(255,255,255,${n(-v)})`);
  const face3 = (cls, box, tf, sh) => html`<span class="tf-reveal ${cls}" data-leaf-reveal="${cls.replace('tf-reveal--', '')}" aria-hidden="true" style="${box};background:linear-gradient(${shade(sh)}, ${shade(sh)}), ${rv?.color};transform:${tf}"></span>`;
  const reveal = rv && D > 0 ? [
    face3('tf-reveal--jamb-l', `left:${pct(r.x)};top:${pct(r.y)};width:${dz};height:${pct(r.h)};transform-origin:0 50%`, 'rotateY(90deg)', rv.shade.jamb),
    face3('tf-reveal--jamb-r', `left:${pct(r.x + r.w)};top:${pct(r.y)};width:${dz};height:${pct(r.h)};transform-origin:0 50%`, 'rotateY(90deg)', rv.shade.jamb),
    face3('tf-reveal--head', `left:${pct(r.x)};top:${pct(r.y)};width:${pct(r.w)};height:${dz};transform-origin:50% 0`, 'rotateX(-90deg)', rv.shade.head),
    face3('tf-reveal--sill', `left:${pct(r.x)};top:${pct(r.y + r.h)};width:${pct(r.w)};height:${dz};transform-origin:50% 0`, 'rotateX(-90deg)', rv.shade.sill),
  ].join('') : '';
  const vx = set.vanish ? set.vanish.x : 0.5;
  const vy = set.vanish ? set.vanish.y : 0.5;
  /* clip to the doorway opening so nothing of the leaf shows over the wall */
  const clip = `inset(${pct(r.y)} ${pct(1 - r.x - r.w)} ${pct(1 - r.y - r.h)} ${pct(r.x)})`;

  const src = layer => (layer.src ? (layer.status || 'local') : 'pending');
  const badge = qa ? html`<p class="tf-badge mono" data-slot-status="${set.leaf.status || 'pending'}">LEAF MODE · ${st.id} · ${st.angle}° · bg ${src(set.background)} / leaf ${src(set.leaf)} / edge ${e.src ? src(e) : 'colour'} · ${bp}</p>` : '';
  return html`
    <div class="tf-box tf-box--leaf${set.background.src ? '' : ' tf-box--pending'}" data-door-mode="leaf" data-leaf-step="${st.id}" data-slot-status="${set.leaf.status || 'pending'}" style="--persp:${set.perspective}">
      ${raw(bg)}
      <div class="tf-leafstage" data-leaf-stage style="perspective-origin:${pct(vx)} ${pct(vy)};clip-path:${clip}">
        ${raw(shadow)}
        <div class="tf-leafworld">
        ${raw(reveal)}
        <div class="tf-leaf" data-leaf data-hinge="${set.hinge}" style="left:${pct(r.x)};top:${pct(r.y)};width:${pct(r.w)};height:${pct(r.h)};transform-origin:${right ? '100%' : '0%'} 50%;transform:translateZ(calc(var(--box-w) * ${n(-D, 5)})) rotateY(${n(st.angle, 2)}deg)">
          ${raw(face)}
          <span class="tf-leaf__light" data-leaf-light style="background:${faceLight}" aria-hidden="true"></span>
          <span class="tf-leaf__edge" data-leaf-edge style="${edgeStyle}" aria-hidden="true">
            <span class="tf-leaf__edge-dark" style="opacity:${n(st.edge?.darken)}"></span>
            <span class="tf-leaf__edge-light" style="opacity:${n(st.edge?.lighten)}"></span>
          </span>
          ${raw(contact)}
          ${raw(knobImg)}
        </div>
        </div>
      </div>
      ${raw(badge)}
    </div>`;
}

/* ---------- local / QA overrides for leaf mode ----------
   1) src/data/threshold.local.js (gitignored, dev server only), default
      export deep-merged over ENTRANCE.leaf, e.g.
        export default { desktop: { leaf: { src: '/_local/leaf.png' } } }
   2) QA URL params (only with ?qa=1): leafSrc, bgSrc, edgeSrc (same-origin
      paths starting with "/"), applied to the current breakpoint.
   Overridden layers are status 'local': QA only, never visitors. */
const LOCAL_LEAF = import.meta.env?.DEV ? import.meta.glob('../data/threshold.local.js') : {};

function merge(base, extra) {
  if (!extra || typeof extra !== 'object') return base;
  const out = Array.isArray(base) ? [...base] : { ...base };
  for (const [k, v] of Object.entries(extra)) {
    out[k] = v && typeof v === 'object' && !Array.isArray(v) && base?.[k] && typeof base[k] === 'object' ? merge(base[k], v) : v;
  }
  return out;
}

export const safeLocalPath = v => (typeof v === 'string' && /^\/(?!\/)[\w\-./%]+$/.test(v) && !v.includes('..') ? v : null);

export function applyLeafOverrides(leaf, { params, local } = {}) {
  let out = { desktop: leaf.desktop, mobile: leaf.mobile };
  if (local) out = { desktop: merge(out.desktop, local.desktop), mobile: merge(out.mobile, local.mobile) };
  const mark = set => {
    for (const key of ['background', 'leaf', 'edge']) {
      if (set[key]?.src && set[key].status == null) set[key] = { ...set[key], status: 'local' };
    }
    return set;
  };
  if (params) {
    const map = { leafSrc: 'leaf', bgSrc: 'background', edgeSrc: 'edge' };
    for (const bp of ['desktop', 'mobile']) {
      let set = out[bp];
      for (const [q, key] of Object.entries(map)) {
        const v = safeLocalPath(params.get(q));
        if (v) set = { ...set, [key]: { ...set[key], src: v, status: 'local' } };
      }
      out[bp] = set;
    }
  }
  return { desktop: mark({ ...out.desktop }), mobile: mark({ ...out.mobile }) };
}

/** Average colour of the leaf image's free-edge column, darkened. */
function sampleEdgeColour(img, hinge, darken) {
  try {
    const w = 8, h = 64;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    const sw = Math.max(1, Math.round(img.naturalWidth * 0.02));
    const sx = hinge === 'right' ? 0 : img.naturalWidth - sw;
    ctx.drawImage(img, sx, 0, sw, img.naturalHeight, 0, 0, w, h);
    const d = ctx.getImageData(0, 0, w, h).data;
    let r = 0, g = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
    if (!n) return null;
    const f = darken ?? 0.78;
    return `rgb(${Math.round((r / n) * f)}, ${Math.round((g / n) * f)}, ${Math.round((b / n) * f)})`;
  } catch { return null; }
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
        <span class="mono tf-prod__meta">${compact ? '' : `${p.role} · `}${p.priceLabel}</span>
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

export function layerMarkup(step, bp, qa, leafConfig = ENTRANCE.leaf) {
  const scene = SCENES.find(s => s.id === step.scene);
  let body;
  if (step.kind === 'fallback') body = step.scene === 'entrance' ? entranceFallback() : sceneFallback(scene);
  else if (step.kind === 'leaf') body = leafMarkup(step, bp, qa, leafConfig?.[bp]);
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
  return q === '1';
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
  const params = new URLSearchParams(win.location.search);
  const forced = params.get('door');
  const doorMode = qa && DOOR_MODES.includes(forced) ? forced : ENTRANCE.mode;
  let seenAt = 0;
  try { seenAt = +win.localStorage.getItem(SEEN_KEY) || 0; } catch { /* private mode */ }
  const gate = thresholdGate({ qa, mode: doorMode, hash: win.location.hash, seenAt });
  root.dataset.gate = gate.reason;
  if (!gate.open) {
    /* Section stays [hidden] (set in the HTML), so the page is the shop from
       the first paint: no stage, no snap, no scroll offset. */
    root.hidden = true;
    root.replaceChildren();
    return { open: false, reason: gate.reason, qa, steps: [], index: -1, goTo() {}, offsetOf() { return undefined; }, hardware: HARDWARE };
  }
  root.hidden = false;
  doc.querySelectorAll('[data-threshold-only]').forEach(n => { n.hidden = false; });
  /* QA can preview exactly what visitors would get once public: ?qa=1&as=visitor */
  const showSlots = qa && params.get('as') !== 'visitor';
  let leafConfig = applyLeafOverrides(ENTRANCE.leaf, { params: qa ? params : null });
  const loader = Object.values(LOCAL_LEAF)[0];
  if (loader) {
    loader().then(mod => {
      leafConfig = applyLeafOverrides(ENTRANCE.leaf, { params: qa ? params : null, local: mod.default });
      render();
    }).catch(() => {});
  }
  htmlEl.classList.toggle('qa-slots', showSlots);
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
    steps = buildSteps({ breakpoint: bp, qa: showSlots, still, doorMode, entrance: { ...ENTRANCE, leaf: leafConfig } });
    root.dataset.breakpoint = bp;
    root.dataset.doorMode = doorMode;
    root.style.setProperty('--frame-aw', BREAKPOINTS[bp].aspect[0]);
    root.style.setProperty('--frame-ah', BREAKPOINTS[bp].aspect[1]);
    root.dataset.mode = still ? 'still' : 'sequence';
    htmlEl.classList.toggle('threshold-sequence', !still);
    stage.innerHTML = steps.map(s => layerMarkup(s, bp, showSlots, leafConfig)).join('');
    for (const img of stage.querySelectorAll('img[data-sample-edge]')) {
      const set = leafConfig[bp];
      const apply = () => {
        const colour = sampleEdgeColour(img, set.hinge, set.edge.sampleDarken);
        if (colour) for (const leaf of stage.querySelectorAll('[data-leaf]')) leaf.style.setProperty('--edge-color', colour);
      };
      if (img.complete && img.naturalWidth) apply(); else img.addEventListener('load', apply, { once: true });
    }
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

  if (win.location.hash) {
    let target = null;
    try { target = doc.querySelector(win.location.hash); } catch { /* not a selector */ }
    target?.scrollIntoView({ block: 'start' });
  }

  const api = {
    open: true,
    reason: gate.reason,
    get steps() { return steps; },
    get breakpoint() { return bp; },
    get mode() { return still ? 'still' : 'sequence'; },
    get qa() { return qa; },
    get doorMode() { return doorMode; },
    get leafConfig() { return leafConfig; },
    get index() { return sequence ? sequence.index : -1; },
    goTo: i => sequence?.goTo(i),
    offsetOf: i => sequence?.offsetOf(i),
    hardware: HARDWARE,
  };
  return api;
}
