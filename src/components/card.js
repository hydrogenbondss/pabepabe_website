/**
 * Product card and editorial tile markup. Cards are rendered from catalog
 * data; the whole card is one link. Stars sit over the photo on hover.
 */
import { html, raw } from '../lib/format.js';
import { formatPrice } from '../lib/format.js';
import { assetImage } from '../lib/media.js';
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
 * On-model still for this product only. These six have a person wearing the
 * object. Other body files (On-Off, Rainboot EarPod) are product stills with
 * no person, so they are not a card hover. Missing files stay on the still.
 */
const MODEL_PHOTO = {
  'knob-bag-large': 'body/knob-bag-large-b',
  'knob-bag-small': 'body/knob-bag-small-b',
  'ocarina-bag': 'body/ocarina-bag-b',
  'lyre-bag': 'body/lyre-bag-b',
  'socket-boston-large': 'body/socket-boston-large-b',
  'socket-boston-small': 'body/socket-boston-small-b',
};

function modelStill(p, primary) {
  const ref = MODEL_PHOTO[p.id];
  if (!ref) return null;
  const img = assetImage(ref);
  if (!img || img.src === primary?.src) return null;
  return img;
}

/**
 * @param {object} p product
 * @param {{eager?: boolean, sizes?: string, line?: boolean}} opts
 */
export function renderCard(p, opts = {}) {
  const primary = p.images.card[0];
  const model = modelStill(p, primary);
  const soldout = p.availability.state === 'soldout';
  const views = Math.min(p.images.gallery.length, 6);
  return html`
    <article class="card${soldout ? ' card--soldout' : ''}" data-product="${p.id}">
      <a class="card__link" href="${p.href}" aria-label="${p.name}, ${p.priceLabel}${soldout ? ', sold out' : ''}"></a>
      <div class="card__media">
        <div class="card__frame">
          <div class="card__stack">
            ${raw(imgTag(primary, { cls: 'card__img', eager: opts.eager, sizes: opts.sizes, alt: `${p.name} — ${p.series.name}` }))}
            ${raw(model ? imgTag(model, { cls: 'card__img card__img--hover', sizes: opts.sizes }) : '')}
          </div>
        </div>
        ${raw(orbitMarkup(p.id))}
      </div>
      <div class="card__meta">
        <h3 class="card__name card__title">${p.name}</h3>
        <span class="card__price">${soldout ? formatPrice(p.priceCents) : p.priceLabel}</span>
      </div>
      ${raw(opts.line === false || !p.cardLine ? '' : html`<p class="body-copy card__line">${p.cardLine}</p>`)}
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
