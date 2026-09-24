import { searchProducts, notableProducts, PRODUCTS } from '../lib/catalog.js';
import { renderCard } from '../components/card.js';
import { startStars } from '../components/star.js';

const SIZES = '(max-width: 860px) 50vw, 16vw';

export function initSearch() {
  const root = document.getElementById('search');
  if (!root) return;
  const input = root.querySelector('[data-search-input]');
  const meta = root.querySelector('[data-search-meta]');
  const results = root.querySelector('[data-search-results]');

  function render() {
    const q = input.value.trim();
    let list;
    if (!q) {
      list = [...notableProducts(), ...PRODUCTS.filter(p => p.isNew && !p.notable)].slice(0, 6);
      meta.textContent = 'Currently notable';
    } else {
      list = searchProducts(q);
      meta.textContent = list.length
        ? `${list.length} object${list.length === 1 ? '' : 's'}`
        : 'Nothing found. That object may not exist yet — try “knob”, “boot” or “socket”.';
    }
    results.innerHTML = list.map(p => renderCard(p, { sizes: SIZES })).join('');
    startStars(results);
  }

  let timer;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(render, 90);
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const first = results.querySelector('.card__link');
      if (first) location.href = first.href;
    }
  });
  root.addEventListener('overlay:open', render);
}
