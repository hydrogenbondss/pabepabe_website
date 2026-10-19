/**
 * Frame-sequence controller — scroll-stepped held frames, hard swaps.
 *
 * One tall track, one sticky stage. Step i owns one viewport of native
 * scroll; it is the active layer while the track's scroll offset rounds to
 * i. No fade, no blend, no transform tween: a layer is either shown or not.
 * Scrolling is never hijacked. Keyboard steps call window.scrollTo() with
 * the next step's offset; touch uses native scroll plus CSS snap points
 * (proximity, so the page can always be scrolled freely).
 *
 * Interface (see docs/THRESHOLD-RUNTIME.md):
 *   const seq = createFrameSequence({ track, stage, steps, onStep });
 *   steps   [{ id, ... }]   one entry per held frame, in order
 *   onStep  (step, index, previousIndex) => void
 *   seq.index / seq.steps / seq.offsetOf(i) / seq.goTo(i) / seq.refresh() / seq.destroy()
 */

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** Index of the held frame for a scroll offset into the track (px). */
export function stepIndexAt(offset, viewport, count) {
  if (!count) return -1;
  if (!(viewport > 0)) return 0;
  return clamp(Math.round(offset / viewport), 0, count - 1);
}

/** Track height so every step gets one viewport of scroll. */
export function trackHeight(count, viewport) {
  return Math.max(1, count) * viewport;
}

const NEXT_KEYS = new Set(['ArrowDown', 'PageDown', ' ', 'Spacebar']);
const PREV_KEYS = new Set(['ArrowUp', 'PageUp']);

/** Direction for a key event: +1, -1 or 0 (let the browser handle it). */
export function keyDirection(e) {
  if (e.altKey || e.ctrlKey || e.metaKey) return 0;
  if (e.key === ' ' || e.key === 'Spacebar') return e.shiftKey ? -1 : 1;
  if (NEXT_KEYS.has(e.key)) return 1;
  if (PREV_KEYS.has(e.key)) return -1;
  return 0;
}

function typingInto(target) {
  if (!target || target === document.body) return false;
  if (target.isContentEditable) return true;
  return /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.closest?.('dialog[open], [role="dialog"]:not([hidden])');
}

export function createFrameSequence({ track, stage, steps, onStep = () => {}, win = window }) {
  let index = -1;
  let vh = 0;
  let top = 0;
  let raf = 0;
  const layers = () => [...stage.querySelectorAll('[data-step-layer]')];

  function measure() {
    vh = win.innerHeight;
    track.style.height = `${trackHeight(steps.length, vh)}px`;
    /* the stage sticks below the header: step 0 starts when it pins */
    const stick = parseFloat(win.getComputedStyle(stage).top) || 0;
    top = track.getBoundingClientRect().top + win.scrollY - stick;
  }

  function offsetOf(i) {
    return top + clamp(i, 0, steps.length - 1) * vh;
  }

  function apply(next) {
    if (next === index) return;
    const prev = index;
    index = next;
    for (const node of layers()) {
      const on = Number(node.dataset.stepLayer) === index;
      node.dataset.active = on ? 'true' : 'false';
      node.setAttribute('aria-hidden', on ? 'false' : 'true');
    }
    stage.dataset.step = String(index);
    stage.dataset.stepId = steps[index]?.id ?? '';
    onStep(steps[index], index, prev);
  }

  function read() {
    raf = 0;
    apply(stepIndexAt(win.scrollY - top, vh, steps.length));
  }

  const onScroll = () => { if (!raf) raf = requestAnimationFrame(read); };

  /* Inside the track only. At the last step, the next key falls through to
     the browser so the visitor carries on into the shop: no trap. */
  function onKey(e) {
    if (e.defaultPrevented || typingInto(e.target)) return;
    const dir = keyDirection(e);
    if (!dir) return;
    /* Space on a focused link or button activates it; leave that alone. */
    if ((e.key === ' ' || e.key === 'Spacebar') && e.target?.closest?.('a, button, summary')) return;
    const y = win.scrollY - top;
    if (y < -vh / 2 || y > (steps.length - 1) * vh + vh / 2) return;
    const at = stepIndexAt(y, vh, steps.length);
    const next = at + dir;
    if (next < 0 || next > steps.length - 1) return;
    e.preventDefault();
    win.scrollTo({ top: offsetOf(next), behavior: 'auto' });
    apply(next);
  }

  function refresh() {
    measure();
    index = -1;
    read();
  }

  win.addEventListener('scroll', onScroll, { passive: true });
  win.addEventListener('keydown', onKey);
  refresh();

  return {
    get index() { return index; },
    get steps() { return steps; },
    /** scroll offset of step i relative to the track's own top (for snap markers) */
    localOffsetOf(i) { return offsetOf(i) - (track.getBoundingClientRect().top + win.scrollY); },
    offsetOf,
    goTo(i) { win.scrollTo({ top: offsetOf(i), behavior: 'auto' }); apply(clamp(i, 0, steps.length - 1)); },
    refresh,
    destroy() {
      cancelAnimationFrame(raf);
      win.removeEventListener('scroll', onScroll);
      win.removeEventListener('keydown', onKey);
    },
  };
}
