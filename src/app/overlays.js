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
}
