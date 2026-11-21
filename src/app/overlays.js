/**
 * One overlay at a time: cart drawer, search, menu.
 * Handles scrim, scroll lock, Escape, focus trap and focus return.
 */
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

let current = null;
let returnFocus = null;
const scrim = () => document.querySelector('[data-scrim]');

function triggersFor(id) {
  return document.querySelectorAll(`[aria-controls="${id}"]`);
}

export function open(id, { focus } = {}) {
  const el = document.getElementById(id);
  if (!el) return;
  if (current && current !== el) close();
  returnFocus = document.activeElement;
  current = el;
  el.hidden = false;
  requestAnimationFrame(() => el.classList.add('is-open'));
  const s = scrim();
  if (s && el.classList.contains('drawer')) {
    s.hidden = false;
    requestAnimationFrame(() => s.classList.add('is-on'));
  }
  document.body.classList.add('is-locked');
  triggersFor(id).forEach(t => t.setAttribute('aria-expanded', 'true'));
  const target = focus ? el.querySelector(focus) : el.querySelector(FOCUSABLE);
  setTimeout(() => target?.focus({ preventScroll: true }), 60);
  el.dispatchEvent(new CustomEvent('overlay:open'));
}

export function close() {
  if (!current) return;
  const el = current;
  current = null;
  /* clear any swipe-drag inline styles so the close transition always runs */
  el.style.transition = '';
  el.style.transform = '';
  el.classList.remove('is-open');
  const s = scrim();
  s?.classList.remove('is-on');
  document.body.classList.remove('is-locked');
  triggersFor(el.id).forEach(t => t.setAttribute('aria-expanded', 'false'));
  setTimeout(() => {
    el.hidden = true;
    if (s && !current) s.hidden = true;
  }, 450);
  returnFocus?.focus?.({ preventScroll: true });
}

export function isOpen(id) {
  return current?.id === id;
}

/**
 * Swipe-to-dismiss for side drawers (touch only). The drawer follows a
 * horizontal drag; a vertical flick always scrolls instead (the drawer has
 * `touch-action: pan-y`). Releasing past the threshold closes, otherwise
 * the drawer springs back. Reduced motion keeps the logic — transitions
 * are already near-zero via the global reduce rule.
 */
function initSwipeDismiss() {
  const DECIDE_PX = 10;
  let drag = null;

  document.addEventListener('pointerdown', e => {
    if (!current || !current.classList.contains('drawer')) return;
    if (e.pointerType !== 'touch' || !e.isPrimary) return;
    drag = { x: e.clientX, y: e.clientY, dx: 0, active: false };
  }, { passive: true });

  document.addEventListener('pointermove', e => {
    if (!drag || !current) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.active) {
      if (Math.abs(dx) < DECIDE_PX && Math.abs(dy) < DECIDE_PX) return;
      if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
      drag.active = true;
      current.style.transition = 'none';
    }
    drag.dx = Math.max(0, dx);
    current.style.transform = `translateX(${drag.dx}px)`;
  }, { passive: true });

  const end = () => {
    if (!drag) return;
    const { active, dx } = drag;
    drag = null;
    if (!current || !active) return;
    const el = current;
    el.style.transition = '';
    el.style.transform = '';
    if (dx > Math.min(80, el.offsetWidth * 0.25)) close();
  };
  document.addEventListener('pointerup', end, { passive: true });
  document.addEventListener('pointercancel', end, { passive: true });
}

export function initOverlays() {
  document.addEventListener('click', e => {
    const opener = e.target.closest('[data-open]');
    if (opener) {
      e.preventDefault();
      const id = opener.dataset.open;
      if (isOpen(id)) close();
      else open(id, { focus: id === 'search' ? '[data-search-input]' : undefined });
      return;
    }
    if (e.target.closest('[data-close]') || e.target.matches('[data-scrim]')) close();
  });

  document.addEventListener('keydown', e => {
    if (!current) return;
    if (e.key === 'Escape') {
      close();
      return;
    }
    if (e.key !== 'Tab') return;
    const items = [...current.querySelectorAll(FOCUSABLE)].filter(n => n.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items.at(-1);
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  initSwipeDismiss();
}
