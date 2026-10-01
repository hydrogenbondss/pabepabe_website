import '../app/main.js';
import '../styles/journey.css';
import '../styles/home.css';
import { PRODUCTS, getProduct, notableProducts, seriesWithProducts, collectionsWithProducts } from '../lib/catalog.js';
import { renderCard } from '../components/card.js';
import { startStars } from '../components/star.js';
import { assetImage } from '../lib/media.js';
import { html, raw } from '../lib/format.js';
import { FILM } from '../data/film.js';
import { initJourney } from '../experience/journey.js';

/* ---------- shop sections ---------- */

/* newest object from each series, so the row shows range rather than four of one family */
const seenSeries = new Set();
const newest = PRODUCTS.filter(p => p.availability.state !== 'soldout' && !p.notable)
  .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
  .filter(p => !seenSeries.has(p.series.id) && seenSeries.add(p.series.id))
  .slice(0, 4);
document.querySelector('[data-home-new]').innerHTML = newest.map((p, i) => renderCard(p, { index: i })).join('');

document.querySelector('[data-home-notable]').innerHTML = notableProducts()
  .map((p, i) => renderCard(p, { index: i, sizes: '(max-width: 760px) 50vw, 33vw' })).join('');

document.querySelector('[data-home-series]').innerHTML = seriesWithProducts().map((s, i) => {
  const img = assetImage(s.world) ?? s.products[0].images.card[0];
  return html`
    <li>
      <a class="series-row" href="/collection.html?series=${s.id}">
        <span class="mono series-row__n">${String(i + 1).padStart(2, '0')}</span>
        <span class="series-row__name">${s.name}</span>
        <span class="serif series-row__line">${s.line}</span>
        <span class="mono series-row__count">${s.products.length} object${s.products.length === 1 ? '' : 's'}</span>
        <span class="series-row__img" aria-hidden="true"><img src="${img.src.replace('-1200', '-600').replace('-1600', '-800')}" alt="" width="${img.w}" height="${img.h}" loading="lazy"></span>
      </a>
    </li>`;
}).join('');

document.querySelector('[data-home-stories]').innerHTML = collectionsWithProducts().slice(0, 2).map(c => {
  const img = assetImage(c.image);
  return html`
    <a class="story-card" href="/art-stories.html#${c.id}">
      ${raw(img ? html`<img src="${img.src}" srcset="${img.srcset}" sizes="(max-width: 760px) 100vw, 50vw" width="${img.w}" height="${img.h}" alt="" loading="lazy">` : '')}
      <span class="mono">${c.named === false ? c.status : `${c.number} · ${c.status}`}</span>
      ${raw(c.named === false ? '' : html`<span class="serif story-card__title">${c.title}</span>`)}
      <span class="story-card__line">${c.line}</span>
    </a>`;
}).join('');

/* Flute Boston is the hold. It is not in the catalogue, so the line is provisional.
   The shop grid below is unchanged. */
const exitProduct = FILM.exit.productId ? getProduct(FILM.exit.productId) : null;
const productMarkup = exitProduct
  ? html`
  <a class="dock-product" href="${exitProduct.href}">
    <span class="mono">The object</span>
    <span class="dock-product__name">${exitProduct.name}</span>
    <span class="mono">${exitProduct.priceLabel} · ${exitProduct.availability.label}</span>
  </a>`
  : html`
  <div class="dock-product">
    <span class="mono">The object</span>
    <span class="dock-product__name">Flute Boston</span>
    <span class="mono">Price provisional · Availability provisional</span>
  </div>`;

startStars(document);

/* ---------- journey ---------- */

const journey = initJourney({
  root: document.querySelector('[data-journey]'),
  film: FILM,
  product: productMarkup,
});

/* Test / QA handle: window.__journey.scrollToProgress(0.5) */
window.__journey = journey;
