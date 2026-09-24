import '../app/main.js';
import '../styles/editorial.css';
import { seriesWithProducts } from '../lib/catalog.js';
import { renderCard } from '../components/card.js';
import { startStars } from '../components/star.js';
import { html, raw } from '../lib/format.js';

const root = document.querySelector('[data-series-page]');
root.innerHTML = seriesWithProducts().map((s, i) => html`
  <section class="series-block" id="${s.id}" aria-labelledby="series-${s.id}">
    <div class="series-block__text">
      <p class="series-block__meta mono"><span>${String(i + 1).padStart(2, '0')}</span><span>${s.products.length} object${s.products.length === 1 ? '' : 's'}</span></p>
      <h2 class="serif" id="series-${s.id}">${s.name}</h2>
      <p class="lede">${s.line}</p>
      <p class="muted">${s.subline}</p>
      <a class="link ui" href="/collection.html?series=${s.id}">Shop ${s.name}</a>
    </div>
    <div class="grid">${raw(s.products.slice(0, 3).map((p, k) => renderCard(p, { index: k, sizes: '(max-width: 900px) 50vw, 22vw' })).join(''))}</div>
  </section>`).join('');
startStars(root);
