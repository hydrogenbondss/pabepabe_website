/**
 * The PabePabe surreal star — "dizzy birds" circling an object.
 * docs/STAR-SYSTEM.md: orbit → wobble → rotate → slight pause → continue.
 *
 * Markup: orbitMarkup(seed) inside any positioned container.
 * Motion: startStars() runs one shared rAF loop for orbits on screen only.
 */

const STAR = '<svg aria-hidden="true" focusable="false"><use href="#pabe-star"/></svg>';
const COUNT = 3;

/* Small deterministic PRNG so each object keeps its own personality. */
function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function orbitMarkup(seed, { variant = '' } = {}) {
  const stars = Array.from({ length: COUNT }, () => `<span class="orbit__star">${STAR}</span>`).join('');
  return `<span class="orbit${variant ? ` orbit--${variant}` : ''}" data-orbit="${seed}" aria-hidden="true">${stars}</span>`;
}

function createState(el) {
  const r = rng(el.dataset.orbit);
  const world = el.classList.contains('orbit--world');
  const card = Boolean(el.closest('.card'));
  return {
    el,
    stars: [...el.querySelectorAll('.orbit__star')].map((node, i) => ({
      node,
      offset: (i / COUNT) * Math.PI * 2 + (r() - 0.5) * 0.7,
      size: 0.75 + r() * 0.5,
      /* Card hover has to read as a spin, not a fade. World orbits stay slower. */
      spin: (r() < 0.5 ? -1 : 1) * (card ? 170 + r() * 90 : 40 + r() * 80), // deg / s
      rot: r() * 360,
    })),
    angle: r() * Math.PI * 2,
    omega: (card ? 1.45 : world ? 0.55 : 0.9) + r() * 0.35, // rad / s
    breathe: 0.6 + r() * 0.8,
    phase: r() * 10,
    cx: 0.5 + (r() - 0.5) * (card ? 0.02 : 0.06),
    cy: card ? 0.46 : world ? 0.22 : 0.26 + r() * 0.06,
    rx: card ? 0.30 + r() * 0.05 : world ? 0.46 : 0.36 + r() * 0.06,
    ry: card ? 0.20 + r() * 0.04 : 0.08 + r() * 0.03,
    card,
    engaged: false,
    visible: false,
    nextPause: 2 + r() * 5,
    pauseLen: 0,
    pauseAt: -1,
    r,
    w: 0,
    h: 0,
    active: false,
  };
}

/* 1 while orbiting, easing to ~0.06 during a pause, then back. */
function pauseFactor(s, t) {
  if (s.pauseAt < 0 && t > s.nextPause) {
    s.pauseAt = t;
    s.pauseLen = 0.5 + s.r() * 0.5;
  }
  if (s.pauseAt < 0) return 1;
  const k = (t - s.pauseAt) / s.pauseLen;
  if (k >= 1) {
    s.pauseAt = -1;
    s.nextPause = t + 4 + s.r() * 4;
    return 1;
  }
  return 0.06 + 0.94 * (0.5 + 0.5 * Math.cos(Math.PI * 2 * k)) ** 1.4;
}

const CARD_SPOTS = [
  { x: 0.72, y: 0.16 },
  { x: 0.84, y: 0.3 },
  { x: 0.6, y: 0.26 },
];

/** Rest pose. A hovered or focused card leaves this and orbits; the photo does not. */
function placeCard(s) {
  s.stars.forEach((star, i) => {
    const spot = CARD_SPOTS[i] ?? CARD_SPOTS[0];
    const px = spot.x * s.w;
    const py = spot.y * s.h;
    star.node.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) rotate(0deg) scale(1)`;
    star.node.style.setProperty('--d', '1');
    star.node.style.removeProperty('opacity');
  });
}

function place(s, t, dt) {
  /* Hidden card stars sit still. Hover and keyboard focus run the orbit. */
  if (s.card && !s.engaged) {
    placeCard(s);
    return;
  }
  const f = s.card ? 1 : pauseFactor(s, t);
  s.angle += dt * s.omega * f * (1 + 0.28 * Math.sin(t * s.breathe + s.phase));
  const wobble = Math.sin(t * 0.7 + s.phase) * 0.25;
  const ry = s.ry * (1 + wobble);
  const cy = s.cy + Math.sin(t * 0.45 + s.phase * 2) * 0.012;
  const tilt = Math.sin(t * 0.33 + s.phase) * 0.12;
  for (const star of s.stars) {
    const a = s.angle + star.offset;
    const x = Math.cos(a) * s.rx;
    const y = Math.sin(a) * ry;
    const px = (s.cx + x) * s.w;
    const py = (cy + y + x * tilt) * s.h;
    const depth = Math.sin(a); // < 0 → far side of the head
    const scale = star.size * (0.72 + 0.28 * (depth + 1) / 2) * (f < 0.5 ? 1.08 : 1);
    star.rot += dt * star.spin * (0.4 + 0.6 * f);
    star.node.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) rotate(${star.rot.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
    const depthOpacity = (0.45 + 0.55 * (depth + 1) / 2).toFixed(2);
    if (s.el.closest('.card')) {
      /* CSS owns visibility. An inline opacity paints the star at rest. */
      star.node.style.setProperty('--d', depthOpacity);
      star.node.style.removeProperty('opacity');
    } else {
      star.node.style.opacity = depthOpacity;
    }
  }
}

const states = new Map();
let raf = 0;
let last = 0;
let io = null;
let ro = null;
let touchGuard = false;
let ignoreFineUntil = 0;
const reduced = () => document.documentElement.classList.contains('reduce-motion');
const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

function kick() {
  if (!raf && [...states.values()].some(s => s.active)) raf = requestAnimationFrame(frame);
}

/* Card stars orbit only while the pointer is on the card or the link has
   keyboard focus. Touch and reduced motion leave them in the rest pose. */
function syncCard(s) {
  const card = s.el.closest('.card');
  const link = card?.querySelector('.card__link');
  const resting = Boolean(card?.classList.contains('is-resting'));
  const focused = Boolean(link?.matches(':focus-visible'));
  const hovered = finePointer() && Boolean(link?.matches(':hover'));
  s.engaged = !resting && !reduced() && (focused || hovered);
  s.active = Boolean(s.visible && s.engaged);
}

function refreshCard(card) {
  if (!(card instanceof Element)) return;
  const s = states.get(card.querySelector('[data-orbit]'));
  if (!s?.card) return;
  syncCard(s);
  if (s.engaged) {
    measure(s);
    place(s, performance.now() / 1000, 0.016);
    kick();
  } else {
    s.active = false;
    placeCard(s);
  }
}

/* A tap focuses the link and can leave :hover stuck, which keeps the stars
   and model frame on screen. Mark the card resting without cancelling the click.
   A later fine pointer or Tab clears it. */
function armTouchGuard() {
  if (touchGuard) return;
  touchGuard = true;
  const cardOf = target => (target instanceof Element ? target.closest('.card') : null);

  document.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch') return;
    ignoreFineUntil = performance.now() + 800;
    const card = cardOf(e.target);
    if (!card) return;
    card.classList.add('is-resting');
    refreshCard(card);
  }, true);

  document.addEventListener('pointerup', e => {
    if (e.pointerType !== 'touch') return;
    const link = e.target instanceof Element ? e.target.closest('.card__link') : null;
    if (!link) return;
    const card = link.closest('.card');
    card?.classList.add('is-resting');
    requestAnimationFrame(() => {
      link.blur();
      refreshCard(card);
    });
  });

  document.addEventListener('pointerover', e => {
    if (e.pointerType === 'touch' || performance.now() < ignoreFineUntil) return;
    const card = cardOf(e.target);
    if (!card) return;
    card.classList.remove('is-resting');
    refreshCard(card);
  });

  document.addEventListener('pointerout', e => {
    if (e.pointerType === 'touch' || performance.now() < ignoreFineUntil) return;
    const card = cardOf(e.target);
    if (!card) return;
    const next = e.relatedTarget instanceof Element ? e.relatedTarget.closest('.card') : null;
    if (next === card) return;
    refreshCard(card);
  });

  document.addEventListener('focusin', e => {
    const card = cardOf(e.target);
    if (card) refreshCard(card);
  });

  document.addEventListener('focusout', e => {
    const card = cardOf(e.target);
    if (!card) return;
    requestAnimationFrame(() => refreshCard(card));
  });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    document.querySelectorAll('.card.is-resting').forEach(card => {
      card.classList.remove('is-resting');
      refreshCard(card);
    });
  });
}

function frame(now) {
  if (reduced()) {
    for (const s of states.values()) {
      s.active = false;
      if (s.card) {
        s.engaged = false;
        placeCard(s);
      }
    }
    raf = 0;
    last = 0;
    return;
  }
  const t = now / 1000;
  const dt = Math.min(0.05, last ? t - last : 0);
  last = t;
  let any = false;
  for (const s of states.values()) {
    if (!s.active) continue;
    any = true;
    place(s, t, dt);
  }
  raf = any ? requestAnimationFrame(frame) : 0;
  if (!any) last = 0;
}

function measure(s) {
  const r = s.el.getBoundingClientRect();
  s.w = r.width;
  s.h = r.height;
}

export function startStars(root = document) {
  armTouchGuard();
  io ??= new IntersectionObserver(entries => {
    for (const e of entries) {
      const s = states.get(e.target);
      if (!s) continue;
      s.visible = e.isIntersecting;
      if (s.card) syncCard(s);
      else s.active = e.isIntersecting && !reduced();
      if (s.active) measure(s);
    }
    if (!raf && [...states.values()].some(s => s.active)) raf = requestAnimationFrame(frame);
  }, { rootMargin: '80px' });
  ro ??= new ResizeObserver(entries => {
    for (const e of entries) {
      const s = states.get(e.target);
      if (!s) continue;
      measure(s);
      if (reduced()) place(s, 0, 0);
    }
  });

  root.querySelectorAll('[data-orbit]').forEach(el => {
    if (states.has(el)) return;
    const s = createState(el);
    states.set(el, s);
    io.observe(el);
    ro.observe(el);
    measure(s);
    place(s, 0, 0); // static arrangement: also the reduced-motion state
  });
}

/** Drive a world orbit from an external clock (the journey loop). */
export function stepOrbit(el, t, dt) {
  let s = states.get(el);
  if (!s) {
    s = createState(el);
    states.set(el, s);
  }
  measure(s);
  place(s, t, reduced() ? 0 : dt);
}
