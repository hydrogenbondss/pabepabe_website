import '../app/main.js';
import '../styles/journey.css';
import '../styles/journey-type.css';
import '../styles/storytelling-scenes.css';
import '../styles/unified-door.css';
import '../styles/home.css';
import '../styles/knob-cut.css';
/* Query keeps this copy in the homepage bundle after journey.css and home.css.
   The shared import in main.js is deduped into the earlier chunk. */
import '../styles/commerce-brand-overrides.css?home';
import { PRODUCTS, getProduct, notableProducts, seriesWithProducts, collectionsWithProducts, forShopGrid } from '../lib/catalog.js';
import { renderCard } from '../components/card.js';
import { startStars } from '../components/star.js';
import { assetImage } from '../lib/media.js';
import { html, raw } from '../lib/format.js';
import { FILM } from '../data/film.js';
import { initJourney } from '../experience/journey.js';
import { initKnobCut } from '../experience/knob-cut.js';
import { initStorytellingScenes } from '../experience/storytelling-controller.js';

/* ---------- shop sections ---------- */

/* newest object from each series, so the row shows range rather than four of one family */
const seenSeries = new Set();
const newest = forShopGrid(PRODUCTS.filter(p => p.availability.state !== 'soldout' && !p.notable))
  .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
  .filter(p => !seenSeries.has(p.series.id) && seenSeries.add(p.series.id))
  .slice(0, 4);
document.querySelector('[data-home-new]').innerHTML = newest.map((p, i) => renderCard(p, { index: i })).join('');

document.querySelector('[data-home-notable]').innerHTML = forShopGrid(notableProducts())
  .map((p, i) => renderCard(p, { index: i, sizes: '(max-width: 760px) 50vw, 33vw' })).join('');

document.querySelector('[data-home-series]').innerHTML = seriesWithProducts()
  .map(s => ({ ...s, visible: forShopGrid(s.products) }))
  .filter(s => s.visible.length)
  .map((s) => {
  const img = assetImage(s.world) ?? s.visible[0].images.card[0];
  return html`
    <li>
      <a class="series-row" href="/collection.html?series=${s.id}">
        <span class="series-row__name">${s.name}</span>
        <span class="serif series-row__line">${s.line}</span>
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

/* The dock names a product only when the film exit has a catalogue handle. */
const exitProduct = FILM.exit.productId ? getProduct(FILM.exit.productId) : null;
const productMarkup = exitProduct
  ? html`
  <a class="dock-product" href="${exitProduct.href}">
    <span class="mono">The object</span>
    <span class="dock-product__name shop-open__product-name">${exitProduct.name}</span>
    <span class="shop-open__price">${exitProduct.priceLabel}</span>
    <span class="mono">${exitProduct.availability.label}</span>
  </a>`
  : '';

startStars(document);
initGalleryStore();

function initGalleryStore() {
  const gallery = document.querySelector('[data-gallery-store]');
  if (!gallery) return;
  const toggle = gallery.querySelector('[data-gallery-toggle]');
  const details = gallery.querySelector('[data-gallery-details]');
  const closeBtn = gallery.querySelector('[data-gallery-close]');
  if (!toggle || !details || !closeBtn) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const syncMotion = () => {
    gallery.dataset.reducedMotion = motion.matches ? 'true' : 'false';
  };
  syncMotion();
  motion.addEventListener('change', syncMotion);

  function setOpen(open) {
    gallery.dataset.galleryState = open ? 'open' : 'closed';
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    details.hidden = !open;
    const focusTarget = open ? details : toggle;
    queueMicrotask(() => focusTarget.focus());
  }

  toggle.addEventListener('click', () => setOpen(gallery.dataset.galleryState !== 'open'));
  closeBtn.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || gallery.dataset.galleryState !== 'open') return;
    setOpen(false);
  });
  document.addEventListener('pointerdown', (e) => {
    if (gallery.dataset.galleryState !== 'open') return;
    if (gallery.contains(e.target)) return;
    setOpen(false);
  });
}

/* ---------- journey ---------- */

/* Entrance decision runs first: it may hand the visitor straight to the shop. */
const knobCutQuery = new URLSearchParams(window.location.search).get('knobcut');
const knobCut = ['test', 'test-fail', 'test-net'].includes(knobCutQuery)
  ? initKnobCut()
  : { decision: 'journey' }; /* the production entrance is the spatial journey, not the test hard cut */
window.__knobCut = knobCut;

const journey = initJourney({
  root: document.querySelector('[data-journey]'),
  film: FILM,
  product: productMarkup,
});

/* Reduced-motion users bypass the entrance and land on the shop. Keep this final jump deterministic if legacy journey code has changed scroll position. */
if (knobCut.decision === 'shop' && document.documentElement.dataset.knobCutReason === 'reduced-motion') {
  document.getElementById('shop')?.scrollIntoView({ behavior: 'auto', block: 'start' });
}

/* Test / QA handle: window.__journey.scrollToProgress(0.5) */
window.__journey = journey;
window.__storytelling = initStorytellingScenes({
  root: document.querySelector('[data-journey]'),
  film: document.querySelector('[data-film]'),
  journey,
  overlayRoot: document.querySelector('[data-story-overlays]'),
});
