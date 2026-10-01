/**
 * PabePabe storytelling scene controller.
 *
 * This is an orchestration layer, not a second scroll engine. journey.js keeps
 * ownership of progress, camera movement, film playback, and commerce handoff.
 * This module only maps the state already rendered by journey.js to the
 * storytelling overlays and section-level data attributes.
 *
 * Integration:
 *   import { initStorytellingScenes } from '../experience/storytelling-controller.js';
 *   const storytelling = initStorytellingScenes({
 *     root: document.querySelector('[data-journey]'),
 *     journey,
 *   });
 */

const JOURNEY_BEATS = new Set([
  'door', 'object', 'line', 'scale', 'rupture', 'coexist', 'hold', 'exit',
]);

const PHASE_ORDER = [
  'entrance',
  'object',
  'lift',
  'hall',
  'aperture',
  'film',
  'return',
  'commerce',
];

const DEFAULTS = {
  objectReveal: 0.16,
  liftReveal: 0.12,
  hallReveal: 0.10,
  apertureHoldMs: 650,
};

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

function isElement(value) {
  return value && value.nodeType === Node.ELEMENT_NODE;
}

function visibleFilmLayer(film) {
  if (!film || film.hidden) return null;
  const style = getComputedStyle(film);
  if (style.visibility === 'hidden' || style.display === 'none') return null;
  return film.dataset.layer || null;
}

function beatOf(root) {
  const beat = root?.dataset.beat || root?.dataset.act || 'door';
  return JOURNEY_BEATS.has(beat) ? beat : 'door';
}

function progressOf(journey) {
  const p = Number(journey?.progress);
  return Number.isFinite(p) ? clamp(p) : null;
}

function getPhase({ root, film, journey }) {
  const progress = progressOf(journey);
  if (progress !== null && progress >= 0.999) return 'commerce';

  const filmLayer = visibleFilmLayer(film);
  if (filmLayer === 'video' || filmLayer === 'last') {
    return filmLayer === 'last' ? 'return' : 'film';
  }
  if (filmLayer === 'first') return 'aperture';

  const beat = beatOf(root);
  switch (beat) {
    case 'object': return 'object';
    case 'line': return 'lift';
    case 'scale':
    case 'rupture':
    case 'coexist': return 'hall';
    case 'hold':
    case 'exit': return 'return';
    case 'door':
    default: return 'entrance';
  }
}

function setOverlayState(overlays, phase) {
  overlays.forEach((node) => {
    const active = node.dataset.storyOverlay === phase;
    node.hidden = !active;
    node.dataset.storyVisible = active ? 'true' : 'false';
    node.setAttribute('aria-hidden', active ? 'false' : 'true');
  });
}

function setSectionState(sections, phase) {
  sections.forEach((section) => {
    const name = section.dataset.storySection;
    const active = name === phase || (phase === 'commerce' && name === 'commerce');
    section.dataset.storyActive = active ? 'true' : 'false';
  });
}

function announcePhase(liveRegion, phase, copy) {
  if (!liveRegion) return;
  const announce = phase === 'object' || phase === 'lift' || phase === 'hall' || phase === 'commerce';
  liveRegion.textContent = announce ? (copy || '') : '';
}

export function initStorytellingScenes({
  root = document.querySelector('[data-journey]'),
  journey = window.__journey,
  film = document.querySelector('[data-film]'),
  overlayRoot = document.querySelector('[data-story-overlays]'),
  reducedMotion = matchMedia('(prefers-reduced-motion: reduce)'),
  defaults = {},
} = {}) {
  if (!root || !overlayRoot) {
    return { sync() {}, destroy() {}, get phase() { return 'entrance'; } };
  }

  const options = { ...DEFAULTS, ...defaults };
  const overlays = [...overlayRoot.querySelectorAll('[data-story-overlay]')];
  const sections = [...document.querySelectorAll('[data-story-section]')];
  const liveRegion = overlayRoot.querySelector('[data-story-live]');
  let activePhase = null;
  let raf = 0;
  let apertureTimer = 0;

  function copyFor(phase) {
    return overlays.find((node) => node.dataset.storyOverlay === phase)
      ?.querySelector('.story-overlay__title')?.textContent?.trim() || '';
  }

  function sync() {
    raf = 0;
    const nextPhase = getPhase({ root, film, journey });
    if (nextPhase === activePhase) return;

    const previous = activePhase;
    activePhase = nextPhase;
    root.dataset.storyPhase = nextPhase;
    document.documentElement.dataset.storyPhase = nextPhase;
    overlayRoot.dataset.storyPhase = nextPhase;
    overlayRoot.dataset.storyIndex = String(PHASE_ORDER.indexOf(nextPhase) + 1);

    setOverlayState(overlays, nextPhase);
    setSectionState(sections, nextPhase);
    announcePhase(liveRegion, nextPhase, copyFor(nextPhase));

    if (previous === 'aperture' && nextPhase !== 'aperture') {
      clearTimeout(apertureTimer);
    }
    if (nextPhase === 'aperture' && !reducedMotion.matches) {
      clearTimeout(apertureTimer);
      apertureTimer = setTimeout(() => {
        if (activePhase === 'aperture') sync();
      }, options.apertureHoldMs);
    }
  }

  function scheduleSync() {
    if (raf) return;
    raf = requestAnimationFrame(sync);
  }

  const rootObserver = new MutationObserver(scheduleSync);
  rootObserver.observe(root, { attributes: true, attributeFilter: ['data-beat', 'data-act'] });

  const filmObserver = film ? new MutationObserver(scheduleSync) : null;
  filmObserver?.observe(film, {
    attributes: true,
    attributeFilter: ['data-layer', 'style', 'hidden'],
  });

  const sectionObserver = sections.length ? new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
        document.documentElement.dataset.storySection = entry.target.dataset.storySection;
      }
    });
  }, { threshold: [0.45, 0.7] }) : null;
  sections.forEach((section) => sectionObserver?.observe(section));

  const onMotionChange = () => scheduleSync();
  reducedMotion.addEventListener?.('change', onMotionChange);
  window.addEventListener('pageshow', scheduleSync, { passive: true });
  window.addEventListener('resize', scheduleSync, { passive: true });

  const api = {
    sync,
    get phase() { return activePhase || getPhase({ root, film, journey }); },
    get phases() { return [...PHASE_ORDER]; },
    inspect() {
      return {
        phase: api.phase,
        beat: beatOf(root),
        progress: progressOf(journey),
        filmLayer: visibleFilmLayer(film),
        overlayCount: overlays.length,
        activeOverlay: overlays.find((node) => !node.hidden)?.dataset.storyOverlay || null,
      };
    },
    destroy() {
      cancelAnimationFrame(raf);
      clearTimeout(apertureTimer);
      rootObserver.disconnect();
      filmObserver?.disconnect();
      sectionObserver?.disconnect();
      reducedMotion.removeEventListener?.('change', onMotionChange);
      window.removeEventListener('pageshow', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
      overlays.forEach((node) => {
        node.hidden = true;
        node.dataset.storyVisible = 'false';
      });
    },
  };

  sync();
  return api;
}

if (typeof window !== 'undefined') {
  window.initStorytellingScenes = initStorytellingScenes;
}
