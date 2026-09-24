/** Announcement rotation and the header's over-the-world state. */
export function initAnnouncements() {
  const root = document.querySelector('[data-announce]');
  const items = root ? [...root.children] : [];
  if (items.length < 2 || document.documentElement.classList.contains('reduce-motion')) return;
  let i = 0;
  setInterval(() => {
    if (document.hidden) return;
    items[i].classList.remove('is-on');
    i = (i + 1) % items.length;
    items[i].classList.add('is-on');
  }, 5000);
}

export function setHeaderOver(over) {
  document.querySelector('[data-header]')?.classList.toggle('is-over', over);
}
