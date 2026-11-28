import '../app/main.js';
import '../styles/editorial.css';
import { seriesWithProducts, forShopGrid, seriesShownInShop } from '../lib/catalog.js';
import { renderCard } from '../components/card.js';
import { startStars } from '../components/star.js';
import { html, raw } from '../lib/format.js';

const root = document.querySelector('[data-series-page]');
const viewAll = document.querySelector('[data-view-all]');
let showAll = new URLSearchParams(location.search).get('all') === '1';

function rowProducts(products) {
  const shown = forShopGrid(products).slice(0, 3);
  if (!showAll) return shown;
  const later = products.filter(p => !shown.includes(p));
  return [...shown, ...later];
}

function render() {
  viewAll?.setAttribute('aria-pressed', String(showAll));
  root.innerHTML = seriesWithProducts().filter(s => rowProducts(s.products).length).map(s => html`
  <section class="series-block" id="${s.id}" aria-labelledby="series-${s.id}">
    <div class="series-block__text">
      <h2 class="serif" id="series-${s.id}">${s.name}</h2>
      <p class="lede">${s.line}</p>
      <p class="muted">${s.subline}</p>
      ${raw(seriesShownInShop(s.id) ? html`<a class="link ui" href="/collection.html?series=${s.id}">Shop ${s.name}</a>` : '')}
    </div>
    <div class="grid">${raw(rowProducts(s.products).map((p, k) => renderCard(p, { index: k, sizes: '(max-width: 900px) 50vw, 22vw' })).join(''))}</div>
  </section>`).join('');
  startStars(root);
}

viewAll?.addEventListener('click', () => {
  showAll = true;
  const url = new URL(location.href);
  url.searchParams.set('all', '1');
  history.replaceState(null, '', `${url.pathname}${url.search}`);
  render();
});

render();
