/**
 * Static chrome rendered from data at build time. Only imports data modules
 * that are plain JS (no JSON), so it runs in Node without a bundler.
 */
import { SERIES } from '../src/data/series.js';
import { COLLECTIONS } from '../src/data/collections.js';
import { PRODUCTS } from '../src/data/products.js';
import { GRID_LATER_IDS } from '../src/data/grid-later.js';
import { SITE } from '../src/data/site.js';
import { escapeHtml as e } from '../src/lib/escape.js';

const later = new Set(GRID_LATER_IDS);
const visibleProducts = PRODUCTS.filter(p => !later.has(p.id));
const visibleSeries = new Set(visibleProducts.map(p => p.series));
const visibleCollections = new Set(visibleProducts.map(p => p.collection));

export const renderers = {
  announcements: () =>
    SITE.announcements.map((a, i) => `<span${i === 0 ? ' class="is-on"' : ''}>${e(a)}</span>`).join(''),

  seriesNav: () =>
    SERIES.filter(s => visibleSeries.has(s.id))
      .map(s => `<li><a href="/collection.html?series=${e(s.id)}">${e(s.name)}</a></li>`).join(''),

  collectionsNav: () =>
    COLLECTIONS.filter(c => !c.confirm && c.named !== false && visibleCollections.has(c.id))
      .map(c => `<li><a href="/collection.html?collection=${e(c.id)}"><span class="mono">${e(c.number)}</span> ${e(c.title)}</a></li>`)
      .join(''),

  stockists: () => SITE.stockists.map(s => `<li>${e(s)}</li>`).join(''),

  gallery: () =>
    `<span>${e(SITE.gallery.address)}</span><span>${e(SITE.gallery.hours)}</span>`,

  social: () =>
    [
      SITE.social.instagram && `<li><a href="${e(SITE.social.instagram)}" rel="noopener">Instagram</a></li>`,
      SITE.social.facebook && `<li><a href="${e(SITE.social.facebook)}" rel="noopener">Facebook</a></li>`,
      SITE.social.xiaohongshu && `<li><a href="${e(SITE.social.xiaohongshu)}" rel="noopener">Xiaohongshu</a></li>`,
    ].filter(Boolean).join(''),

  year: () => String(new Date().getFullYear()),
};
