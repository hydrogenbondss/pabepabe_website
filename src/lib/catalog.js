/**
 * The product model. Merges Shopify commerce facts (catalog.snapshot.json)
 * with the editorial layer (data/products.js) into one immutable catalog.
 */
import SNAPSHOT from '../data/catalog.snapshot.json';
import { PRODUCTS as OVERLAY } from '../data/products.js';
import { SERIES, SERIES_BY_ID } from '../data/series.js';
import { COLLECTIONS, COLLECTION_BY_ID } from '../data/collections.js';
import { NOTABLE_IDS, MAX_NOTABLE } from '../data/merchandising.js';
import { GRID_LATER_IDS } from '../data/grid-later.js';
import { productImage, assetImage } from './media.js';
import { formatPrice } from './format.js';

const NEW_WINDOW_DAYS = 200;

/* ---------- variant normalisation ---------- */

const PREORDER_RE = /pre-?order|delivery after/i;
const OPTION_NAMES = { color: 'Colour', colour: 'Colour', '顏色': 'Colour', hardware: 'Hardware' };
const MONTHS = {
  jan: 0, january: 0, feb: 1, february: 1, mar: 2, march: 2, apr: 3, april: 3,
  may: 4, jun: 5, june: 5, jul: 6, july: 6, aug: 7, august: 7,
  sep: 8, sept: 8, september: 8, oct: 9, october: 9, nov: 10, november: 10,
  dec: 11, december: 11,
};

/**
 * Keep a ship window only when its date is still today or later.
 * A past date is dropped. An unreadable date is dropped. No replacement date is invented.
 */
export function futureShipWindow(shipWindow, now = new Date()) {
  if (!shipWindow) return null;
  const match = shipWindow.match(/(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+)(?:\s+(\d{4}))?/i);
  if (!match) return null;
  const day = Number(match[1]);
  const month = MONTHS[match[2].toLowerCase()];
  if (month == null || day < 1 || day > 31) return null;
  const year = match[3] ? Number(match[3]) : now.getFullYear();
  const end = new Date(year, month, day);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return end >= today ? shipWindow : null;
}

function titleCase(s) {
  return s.replace(/[A-Za-z][A-Za-z']*/g, w => w[0].toUpperCase() + w.slice(1).toLowerCase());
}

/**
 * 'BLACK ( PREORDER- Delivery after 28 Sept, 2026)' → { name: 'Black', preorder: true, shipWindow: 'after 28 Sept 2026' }
 * 'Smog blue - PREORDER - delivery after 7th Aug 2026' → { name: 'Smog Blue', ... }
 */
export function parseVariantTitle(title) {
  const preorder = PREORDER_RE.test(title);
  const when = title.match(/delivery\s+after\s+([^)]+?)\s*(?:\)|$)/i)?.[1];
  const name = titleCase(
    title
      .replace(/\(.*?\)/g, '')
      .replace(/-\s*pre-?order.*$/i, '')
      .replace(/\s+/g, ' ')
      .trim(),
  );
  return {
    name,
    preorder,
    shipWindow: when ? `after ${when.replace(/,/g, '').trim()}` : null,
  };
}

export function normaliseVariants(raw) {
  const variants = raw.map(v => {
    const parsed = parseVariantTitle(v.title);
    const options = v.options.length > 1 ? v.options.map(o => titleCase(o)) : [parsed.name];
    return {
      id: v.id,
      name: v.options.length > 1 ? options.join(' / ') : parsed.name,
      options,
      priceCents: v.priceCents,
      available: v.available,
      preorder: parsed.preorder && v.available,
      shipWindow: futureShipWindow(parsed.shipWindow),
      image: v.image,
      hidden: false,
    };
  });
  /* A preorder variant replaces its sold-out twin ('Black' sold out +
     'Black — preorder'): show one entry, not two. */
  for (const v of variants) {
    if (v.available) continue;
    if (variants.some(o => o !== v && o.preorder && o.name === v.name)) v.hidden = true;
  }
  return variants;
}

/* ---------- product assembly ---------- */

function resolveImage(handle, snapImages, ref) {
  if (ref.includes('/')) return assetImage(ref);
  const img = snapImages.find(i => i.file === ref);
  return img ? productImage(handle, img) : null;
}

function nameTokens(name) {
  return name.toLowerCase().split(/[^a-z0-9]+/).filter(t => t.length >= 3);
}

/**
 * A filename colours a frame only when it names exactly one variant,
 * keeping the most specific name ('black-canvas' → Black + Canvas, not Black).
 * Two equally specific names, or none, means the file does not say.
 */
export function coloursFromFilename(ref, variantNames) {
  const fileTokens = new Set(nameTokens(ref));
  if (!fileTokens.size) return [];
  const matches = [];
  for (const name of variantNames) {
    const tokens = nameTokens(name);
    if (tokens.length && tokens.every(t => fileTokens.has(t))) matches.push({ name, tokens });
  }
  const specific = matches.filter(m => !matches.some(o =>
    o.tokens.length > m.tokens.length && m.tokens.every(t => o.tokens.includes(t)),
  ));
  return specific.length === 1 ? [specific[0].name] : [];
}

/**
 * On-model photographs. The colour is the variant the picture shows.
 * Other body files stay untagged and stay out of multi-colour galleries.
 */
const MODEL_FRAME_COLOUR = {
  'body/knob-bag-small-b': 'Suede Brown',
  'body/ocarina-bag-b': 'White',
  'body/lyre-bag-b': 'White',
  'body/socket-boston-large-b': 'Gray',
  'body/socket-boston-small-b': 'Gray',
};

/** Colour from Shopify variant image lists, then from the filename. Nothing else. */
function imageColour(ref, snapImg, variants) {
  const model = MODEL_FRAME_COLOUR[ref];
  if (model && variants.some(v => v.name === model)) return { colors: [model], neutral: false };
  const linked = new Set();
  const nameById = new Map(variants.map(v => [v.id, v.name]));
  for (const id of snapImg?.variantIds ?? []) {
    const name = nameById.get(id);
    if (name) linked.add(name);
  }
  for (const v of variants) {
    if (v.image === ref) linked.add(v.name);
  }
  if (linked.size) return { colors: [...linked], neutral: false };
  const named = coloursFromFilename(ref, [...new Set(variants.map(v => v.name))]);
  if (named.length) return { colors: named, neutral: false };
  return { colors: [], neutral: false };
}

function availabilityOf(visible) {
  const buyable = visible.filter(v => v.available);
  const inStock = buyable.filter(v => !v.preorder);
  if (!buyable.length) return { state: 'soldout', label: 'Sold out' };
  if (!inStock.length) return { state: 'preorder', label: 'Preorder' };
  if (inStock.length === visible.length) return { state: 'available', label: 'Available' };
  return {
    state: 'partial',
    label: `${inStock.length} of ${visible.length} available`,
  };
}

function buildProduct(overlay, snap, syncedAt) {
  const variants = normaliseVariants(snap.variants);
  const visible = variants.filter(v => !v.hidden);
  const prices = visible.map(v => v.priceCents);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const snapByFile = new Map(snap.images.map(img => [img.file, img]));
  const decorate = ref => {
    const img = resolveImage(snap.handle, snap.images, ref);
    if (!img) return null;
    const snapImg = ref.includes('/') ? null : snapByFile.get(ref);
    return { ...img, ref, ...imageColour(ref, snapImg, variants) };
  };
  const images = {
    card: overlay.images.card.map(decorate).filter(Boolean),
    gallery: overlay.images.gallery.map(decorate).filter(Boolean),
  };
  const ageDays = (Date.parse(syncedAt) - Date.parse(snap.createdAt)) / 864e5;
  const optionNames = snap.options.map(o => OPTION_NAMES[o.toLowerCase()] ?? titleCase(o));

  return Object.freeze({
    id: overlay.id,
    handle: snap.handle,
    shopifyId: snap.shopifyId,
    name: overlay.name,
    series: SERIES_BY_ID[overlay.series],
    collection: COLLECTION_BY_ID[overlay.collection],
    line: overlay.line,
    cardLine: overlay.cardLine ?? null,
    description: overlay.description,
    details: overlay.details ?? {},
    leadTime: overlay.leadTime ?? null,
    optionNames,
    variants: visible.map(v => ({
      ...v,
      image: v.image ? decorate(v.image) : null,
    })),
    priceCents: minPrice,
    priceLabel: minPrice === maxPrice ? formatPrice(minPrice) : `From ${formatPrice(minPrice)}`,
    availability: availabilityOf(visible),
    images,
    relatedIds: overlay.related ?? [],
    notable: NOTABLE_IDS.has(overlay.id),
    isNew: ageDays <= NEW_WINDOW_DAYS,
    createdAt: snap.createdAt,
    href: productHref(overlay.id),
  });
}

export function productHref(id) {
  return `/product.html?id=${encodeURIComponent(id)}`;
}

/* ---------- catalog ---------- */

const snapByHandle = new Map(SNAPSHOT.products.map(p => [p.handle, p]));

export const PRODUCTS = Object.freeze(
  OVERLAY.filter(o => snapByHandle.has(o.id)).map(o => buildProduct(o, snapByHandle.get(o.id), SNAPSHOT.syncedAt)),
);

const byId = new Map(PRODUCTS.map(p => [p.id, p]));

export const catalogMeta = { source: SNAPSHOT.source, syncedAt: SNAPSHOT.syncedAt, currency: SNAPSHOT.currency };

export function getProduct(id) {
  return byId.get(id) ?? null;
}

export function getVariant(productId, variantId) {
  return getProduct(productId)?.variants.find(v => String(v.id) === String(variantId)) ?? null;
}

function frameMatches(img, variant, colourCount) {
  if (img.neutral) return true;
  if (!img.colors?.length) return colourCount < 2;
  return img.colors.includes(variant.name);
}

/** Gallery for one selected variant. Frames with no colour in the catalog stay out. */
export function galleryForVariant(product, variant) {
  const colourCount = new Set(product.variants.map(v => v.name)).size;
  const list = product.images.gallery.filter(img => frameMatches(img, variant, colourCount));
  const hero = variant.image;
  if (hero && !list.some(img => img.src === hero.src)) return [hero, ...list];
  return list;
}

export function related(product, limit = 3) {
  const picked = product.relatedIds.map(getProduct).filter(Boolean);
  for (const p of PRODUCTS) {
    if (picked.length >= limit) break;
    if (p !== product && p.series === product.series && !picked.includes(p)) picked.push(p);
  }
  return picked.slice(0, limit);
}

export function seriesWithProducts() {
  return SERIES.map(s => ({ ...s, products: PRODUCTS.filter(p => p.series.id === s.id) }))
    .filter(s => s.products.length);
}

export function collectionsWithProducts() {
  return COLLECTIONS.map(c => ({ ...c, products: PRODUCTS.filter(p => p.collection.id === c.id) }))
    .filter(c => c.products.length);
}

export function notableProducts() {
  return PRODUCTS.filter(p => p.notable);
}

/* ---------- query: filter, sort, search ---------- */

export const SORTS = {
  featured: { label: 'Featured', fn: (a, b) => Number(b.notable) - Number(a.notable) || orderOf(a) - orderOf(b) },
  newest: { label: 'Newest', fn: (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt) },
  'price-asc': { label: 'Price: low to high', fn: (a, b) => a.priceCents - b.priceCents },
  'price-desc': { label: 'Price: high to low', fn: (a, b) => b.priceCents - a.priceCents },
  az: { label: 'A–Z', fn: (a, b) => a.name.localeCompare(b.name) },
};

function orderOf(p) {
  return PRODUCTS.indexOf(p);
}

export const PRICE_BANDS = [
  { id: 'under-1000', label: 'Under HK$1,000', test: c => c < 100000 },
  { id: '1000-2500', label: 'HK$1,000–2,500', test: c => c >= 100000 && c <= 250000 },
  { id: 'over-2500', label: 'Over HK$2,500', test: c => c > 250000 },
];

/** Held-back objects (data/grid-later.js). Currently empty: the shop showcases
    every object, sold-out ones included. Direct product URLs always work. */
export const GRID_LATER = new Set(GRID_LATER_IDS);

export function forShopGrid(list, { all = false } = {}) {
  if (all) return list;
  return list.filter(p => !GRID_LATER.has(p.id));
}

/** True when the series has at least one object on the default shop grid. */
export function seriesShownInShop(seriesId) {
  return PRODUCTS.some(p => p.series.id === seriesId && !GRID_LATER.has(p.id));
}

/** True when the exhibition has at least one object on the default shop grid. */
export function collectionShownInShop(collectionId) {
  return PRODUCTS.some(p => p.collection.id === collectionId && !GRID_LATER.has(p.id));
}

/**
 * @param {{series?: string[], collection?: string, price?: string[], available?: boolean, sort?: string}} q
 */
export function queryProducts(q = {}) {
  let list = PRODUCTS.slice();
  if (q.series?.length) list = list.filter(p => q.series.includes(p.series.id));
  if (q.collection) list = list.filter(p => p.collection.id === q.collection);
  if (q.price?.length) {
    const bands = PRICE_BANDS.filter(b => q.price.includes(b.id));
    list = list.filter(p => bands.some(b => b.test(p.priceCents)));
  }
  if (q.available) list = list.filter(p => p.availability.state !== 'soldout');
  const sort = SORTS[q.sort] ?? SORTS.featured;
  return list.sort(sort.fn);
}

function normalise(s) {
  return s.toLowerCase().normalize('NFKD').replace(/[^\w\s]/g, ' ');
}

const SYNONYMS = { boot: 'rainboot', door: 'knob', plug: 'socket', switch: 'on-off', music: 'sound', instrument: 'sound' };
const SEARCH_LINE_SKIP = new Set(['a large bag for unfinished things']);

export function searchProducts(query) {
  const terms = normalise(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const scored = forShopGrid(PRODUCTS).map(p => {
    const collectionName = p.collection.named === false ? '' : p.collection.title;
    const lineKey = normalise(p.line).replace(/\s+/g, ' ').trim();
    const line = SEARCH_LINE_SKIP.has(lineKey) ? '' : p.line;
    const hay = normalise([p.name, p.series.name, collectionName, line, p.variants.map(v => v.name).join(' ')].join(' '));
    let score = 0;
    for (const t of terms) {
      const alt = SYNONYMS[t];
      if (normalise(p.name).includes(t)) score += 3;
      else if (hay.includes(t) || (alt && hay.includes(alt))) score += 1;
      else return { p, score: 0 };
    }
    return { p, score };
  });
  return scored.filter(s => s.score > 0).sort((a, b) => b.score - a.score).map(s => s.p);
}

/* ---------- validation (run by tests and at build) ---------- */

export function validateCatalog() {
  const errors = [];
  const overlayIds = new Set(OVERLAY.map(o => o.id));
  for (const handle of snapByHandle.keys()) {
    if (!overlayIds.has(handle)) errors.push(`Shopify product "${handle}" has no editorial entry in data/products.js`);
  }
  for (const o of OVERLAY) {
    const snap = snapByHandle.get(o.id);
    if (!snap) { errors.push(`"${o.id}" is not in the Shopify snapshot`); continue; }
    for (const field of ['name', 'series', 'collection', 'line', 'description']) {
      if (!o[field]) errors.push(`"${o.id}" is missing ${field}`);
    }
    if (!SERIES_BY_ID[o.series]) errors.push(`"${o.id}" has unknown series "${o.series}"`);
    if (!COLLECTION_BY_ID[o.collection]) errors.push(`"${o.id}" has unknown collection "${o.collection}"`);
    for (const ref of [...o.images.card, ...o.images.gallery]) {
      if (!resolveImage(o.id, snap.images, ref)) errors.push(`"${o.id}" references missing image "${ref}"`);
    }
    if (o.images.card.length < 1) errors.push(`"${o.id}" has no card image`);
    for (const r of o.related ?? []) {
      if (r === o.id) errors.push(`"${o.id}" lists itself as related`);
      else if (!overlayIds.has(r)) errors.push(`"${o.id}" lists unknown related product "${r}"`);
    }
  }
  if (NOTABLE_IDS.size > MAX_NOTABLE) errors.push(`${NOTABLE_IDS.size} notable products — the star only means something if it is scarce (max ${MAX_NOTABLE})`);
  for (const id of NOTABLE_IDS) if (!byId.has(id)) errors.push(`Notable product "${id}" does not exist`);
  return errors;
}
