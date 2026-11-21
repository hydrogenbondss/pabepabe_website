import '../app/main.js';
import { queryProducts, forShopGrid, SORTS, PRICE_BANDS, seriesWithProducts, PRODUCTS } from '../lib/catalog.js';
import { SERIES_BY_ID } from '../data/series.js';
import { COLLECTION_BY_ID } from '../data/collections.js';
import { renderCard } from '../components/card.js';
import { startStars } from '../components/star.js';
import { html, raw } from '../lib/format.js';

function readState() {
  const q = new URLSearchParams(location.search);
  return {
    series: q.get('series')?.split(',').filter(id => SERIES_BY_ID[id]) ?? [],
    collection: COLLECTION_BY_ID[q.get('collection')] ? q.get('collection') : null,
    price: q.get('price')?.split(',').filter(id => PRICE_BANDS.some(b => b.id === id)) ?? [],
    available: q.get('available') === '1',
    sort: SORTS[q.get('sort')] ? q.get('sort') : 'featured',
    all: q.get('all') === '1',
  };
}

function writeState(s) {
  const q = new URLSearchParams();
  if (s.series.length) q.set('series', s.series.join(','));
  if (s.collection) q.set('collection', s.collection);
  if (s.price.length) q.set('price', s.price.join(','));
  if (s.available) q.set('available', '1');
  if (s.sort !== 'featured') q.set('sort', s.sort);
  if (s.all) q.set('all', '1');
  const qs = q.toString();
  history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
}

let state = readState();

const $ = sel => document.querySelector(sel);
const grid = $('[data-grid]');

/* Every object is on the default grid, so the View all toggle has nothing to
   expand to — retire it rather than leave a dead control. It returns on its
   own if data/grid-later.js ever holds objects back again. */
const viewAll = $('[data-view-all]');
if (viewAll && forShopGrid(PRODUCTS).length === PRODUCTS.length) viewAll.hidden = true;

function renderHead() {
  const head = $('[data-collection-head]');
  let eyebrow = ['Objects'];
  let title = 'All objects';
  let lede = 'Every object currently in production. Each one a bag, however it appears.';
  if (state.collection) {
    const c = COLLECTION_BY_ID[state.collection];
    if (c.named === false) {
      eyebrow = [c.status];
      title = c.line;
      lede = c.text[0];
    } else {
      eyebrow = [c.number, c.status];
      title = c.title;
      lede = c.line;
    }
  } else if (state.series.length === 1) {
    const s = SERIES_BY_ID[state.series[0]];
    eyebrow = ['Series', s.subline];
    title = s.name;
    lede = s.line;
  }
  head.innerHTML = html`
    <p class="page-head__eyebrow mono">${raw(eyebrow.map(e => html`<span>${e}</span>`).join(''))}</p>
    <h1 class="page-head__title serif">${title}</h1>
    <p class="page-head__lede">${lede}</p>`;
  document.title = `${title} — PabePabe`;
}

function renderControls() {
  const counts = Object.fromEntries(seriesWithProducts().map(s => [s.id, forShopGrid(s.products, { all: state.all }).length]));
  const shown = forShopGrid(PRODUCTS, { all: state.all }).length;
  const families = seriesWithProducts().filter(s => counts[s.id] > 0);
  $('[data-view-all]')?.setAttribute('aria-pressed', String(state.all));
  $('[data-series-chips]').innerHTML = [
    html`<button class="chip" type="button" data-series="" aria-pressed="${!state.series.length}">All<sup>${shown}</sup></button>`,
    ...families.map(s => html`<button class="chip" type="button" data-series="${s.id}" aria-pressed="${state.series.includes(s.id)}">${s.name}<sup>${counts[s.id]}</sup></button>`),
  ].join('');
  $('[data-price-chips]').innerHTML = PRICE_BANDS.map(b =>
    html`<button class="chip" type="button" data-price="${b.id}" aria-pressed="${state.price.includes(b.id)}">${b.label}</button>`).join('');
  $('[data-available]').setAttribute('aria-pressed', String(state.available));
  $('[data-sort]').innerHTML = Object.entries(SORTS).map(([id, s]) =>
    html`<option value="${id}" ${raw(id === state.sort ? 'selected' : '')}>${s.label}</option>`).join('');
}

function renderGrid() {
  const list = forShopGrid(queryProducts(state), { all: state.all });
  const filtered = state.series.length || state.price.length || state.available || state.collection;
  grid.innerHTML = list.map((p, i) => renderCard(p, { index: i, eager: i < 4 })).join('');
  grid.hidden = !list.length;
  $('[data-empty]').hidden = Boolean(list.length);
  $('[data-count]').textContent = `${list.length} object${list.length === 1 ? '' : 's'}`;
  grid.setAttribute('aria-label', filtered ? `Objects, filtered — ${list.length}` : 'Objects');
  startStars(grid);
}

function update() {
  writeState(state);
  renderHead();
  renderControls();
  renderGrid();
}

document.addEventListener('click', e => {
  const series = e.target.closest('[data-series]');
  if (series) {
    const id = series.dataset.series;
    state.collection = null;
    state.series = !id ? [] : state.series.includes(id) ? state.series.filter(s => s !== id) : [...state.series, id];
    update();
    return;
  }
  const price = e.target.closest('[data-price]');
  if (price) {
    const id = price.dataset.price;
    state.price = state.price.includes(id) ? state.price.filter(p => p !== id) : [...state.price, id];
    update();
    return;
  }
  if (e.target.closest('[data-available]')) { state.available = !state.available; update(); return; }
  if (e.target.closest('[data-view-all]')) { state.all = true; update(); return; }
  if (e.target.closest('[data-reset]')) { state = { series: [], collection: null, price: [], available: false, sort: 'featured', all: false }; update(); return; }
  const toggle = e.target.closest('[data-toggle-panel]');
  if (toggle) {
    const panel = $('[data-panel]');
    const open = !panel.classList.contains('is-open');
    panel.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-pressed', String(open));
  }
});

$('[data-sort]').addEventListener('change', e => { state.sort = e.target.value; update(); });
window.addEventListener('popstate', () => { state = readState(); update(); });

update();
