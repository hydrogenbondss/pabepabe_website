/**
 * Product card and editorial tile markup. Cards are rendered from catalog
 * data; the whole card is one link, with a star orbit on notable objects.
 */
import { html, raw } from '../lib/format.js';
import { formatPrice } from '../lib/format.js';
import { orbitMarkup } from './star.js';

function imgTag(img, { cls, eager = false, sizes = '(max-width: 760px) 50vw, 25vw', alt = '' }) {
  if (!img) return '';
  return html`<img class="${cls} card__img--${img.kind}" src="${img.src}" srcset="${img.srcset}" sizes="${sizes}" width="${img.w}" height="${img.h}" alt="${alt}" ${raw(eager ? 'fetchpriority="high"' : 'loading="lazy"')} decoding="async">`;
}

export function stateLabel(p) {
  if (p.leadTime && p.availability.state !== 'soldout') return 'Made to order';
  return p.availability.label;
}

/** Card foot only. The fraction ("3 of 8 available") is catalogue detail, not card copy. */
function cardState(p) {
  const label = stateLabel(p);
  if (/^\d+ of \d+ available$/i.test(label)) return '';
  return label;
}

/**
 * @param {object} p product
 * @param {{index?: number, eager?: boolean, sizes?: string}} opts
 */
export function renderCard(p, opts = {}) {
  const [primary, hover] = p.images.card;
  const soldout = p.availability.state === 'soldout';
  const views = Math.min(p.images.gallery.length, 6);
  const index = opts.index != null ? String(opts.index + 1).padStart(2, '0') : '';
  return html`
    <article class="card${soldout ? ' card--soldout' : ''}" data-product="${p.id}">
      <a class="card__link" href="${p.href}" aria-label="${p.name}, ${p.priceLabel}${soldout ? ', sold out' : ''}"></a>
      <div class="card__media">
        ${raw(imgTag(primary, { cls: 'card__img', eager: opts.eager, sizes: opts.sizes, alt: `${p.name} — ${p.series.name}` }))}
        ${raw(hover ? imgTag(hover, { cls: 'card__img card__img--hover', sizes: opts.sizes }) : '')}
        ${raw(p.notable ? orbitMarkup(p.id) : '')}
      </div>
      <div class="card__meta">
        <span class="mono card__index">${index}</span>
        <h3 class="card__name card__title">${p.name}</h3>
        <span class="card__price">${soldout ? formatPrice(p.priceCents) : p.priceLabel}</span>
      </div>
      ${raw(p.cardLine ? html`<p class="body-copy card__line">${p.cardLine}</p>` : '')}
      <div class="card__foot">
        <span class="mono card__state">${cardState(p)}</span>
        <span class="dashes" aria-hidden="true">${raw(Array.from({ length: views }, (_, i) => `<i${i === 0 ? ' class="is-on"' : ''}></i>`).join(''))}</span>
      </div>
    </article>`;
}

/** Editorial grid tile — BODY / WORLD photography between objects. */
export function renderTile({ image, eyebrow, title, href, alt = '' }) {
  if (!image) return '';
  return html`
    <a class="tile" href="${href}">
      <img src="${image.src}" srcset="${image.srcset}" sizes="(max-width: 760px) 100vw, 50vw" width="${image.w}" height="${image.h}" alt="${alt}" loading="lazy" decoding="async">
      <span class="tile__caption">
        <span class="mono">${eyebrow}</span>
        <span class="serif">${title}</span>
      </span>
    </a>`;
}
