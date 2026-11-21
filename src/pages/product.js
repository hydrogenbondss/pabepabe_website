import '../app/main.js';
import { getProduct, related, catalogMeta, galleryForVariant, seriesShownInShop, collectionShownInShop } from '../lib/catalog.js';
import { renderCard, stateLabel } from '../components/card.js';
import { startStars } from '../components/star.js';
import { addAndOpen } from '../app/cart-drawer.js';
import { initNewsletter } from '../app/newsletter.js';
import { formatPrice, html, raw } from '../lib/format.js';
import { SITE } from '../data/site.js';

const params = new URLSearchParams(location.search);
const product = getProduct(params.get('id') ?? '');
const main = document.querySelector('[data-pdp]');

function variantStatus(p, v) {
  if (!v.available) return 'Sold out';
  if (v.preorder) return `Preorder${v.shipWindow ? ` · ships ${v.shipWindow}` : ''}`;
  if (p.leadTime) return p.leadTime;
  return 'Available · ships from China';
}

function buyLabel(v) {
  if (!v.available) return 'Sold out';
  if (v.preorder) return 'Preorder';
  return 'Add to cart';
}

function buyNote(available) {
  return available
    ? 'Checkout on pabepabeofficial.com. Duties may apply outside Hong Kong.'
    : 'This object has left the room. The list hears first when it returns.';
}

function defaultVariant(p) {
  const fromUrl = p.variants.find(v => String(v.id) === params.get('variant'));
  return fromUrl ?? p.variants.find(v => v.available && !v.preorder) ?? p.variants.find(v => v.available) ?? p.variants[0];
}

function framesFor(p, variant) {
  const shots = galleryForVariant(p, variant);
  /* A variant whose colour no frame can confirm would paint an empty gallery.
     Fall back to the full set: every photo is at least this object. */
  const list = shots.length ? shots : p.images.gallery;
  return list.length > 7 ? list.slice(0, 7) : list;
}

function frame(img, i, p, count) {
  return html`
    <figure class="pdp__frame pdp__frame--${img.kind}" data-frame-index="${i}" data-frame-count="${count}" ${raw(i === 0 ? 'data-lead' : '')}>
      <img src="${img.src}" srcset="${img.srcset}" sizes="${i === 0 ? '(max-width: 900px) 88vw, 58vw' : '(max-width: 900px) 88vw, 29vw'}" width="${img.w}" height="${img.h}"
        alt="${i === 0 ? `${p.name}` : `${p.name}, view ${i + 1}`}" ${raw(i === 0 ? 'fetchpriority="high"' : 'loading="lazy"')} decoding="async">
    </figure>`;
}

function specRows(p) {
  const d = p.details;
  const rows = [
    ['Exhibition', p.collection.named === false ? '' : `${p.collection.number} — ${p.collection.title}`],
    ['Series', p.series.name],
    ['Dimensions', d.dimensions],
    ['Expands', d.expands],
    ['Materials', d.materials],
    ['Closure', d.closure],
    ['Strap', d.strap],
    ['Handle', d.handle],
    ['Fits', d.fits],
    ['Weight', d.weight],
    ['Note', d.note],
  ].filter(([, v]) => v);
  return rows.map(([k, v]) => html`<dt>${k}</dt><dd>${v}</dd>`).join('');
}

function galleryMarkup(shots, p) {
  return shots.map((img, i) => frame(img, i, p, shots.length)).join('');
}

function dashMarkup(shots) {
  return shots.map((_, i) => `<i${i === 0 ? ' class="is-on"' : ''}></i>`).join('');
}

function render(p) {
  const v = defaultVariant(p);
  const shots = framesFor(p, v);
  const legend = p.optionNames.join(' / ');
  const countLabel = /^\d+ of \d+ available$/i.test(stateLabel(p)) ? '' : stateLabel(p);
  const seriesCrumb = seriesShownInShop(p.series.id)
    ? html`<a href="/collection.html?series=${p.series.id}">${p.series.name}</a>`
    : html`<span>${p.series.name}</span>`;
  const collectionCrumb = p.collection.named === false
    ? ''
    : collectionShownInShop(p.collection.id)
      ? html`<span aria-hidden="true">/</span><a href="/collection.html?collection=${p.collection.id}">${p.collection.number}</a>`
      : html`<span aria-hidden="true">/</span><span>${p.collection.number}</span>`;
  main.innerHTML = html`
    <article class="pdp">
      <div class="pdp__gallery" data-gallery data-frame-count="${shots.length}">${raw(galleryMarkup(shots, p))}</div>
      <div class="pdp__info">
        <nav class="pdp__crumbs ui" aria-label="Breadcrumb">
          <a href="/collection.html">Objects</a><span aria-hidden="true">/</span>
          ${raw(seriesCrumb)}${raw(collectionCrumb)}
        </nav>
        <div class="pdp__identity">
          <h1 class="pdp__title">${p.name}</h1>
        </div>
        <div class="pdp__priceRow">
          <span class="pdp__price" data-price>${formatPrice(v.priceCents)}</span>
          <span class="mono pdp__stock" data-stock>${variantStatus(p, v)}</span>
        </div>
        <fieldset class="options" data-options>
          <legend class="mono"><span>${legend}</span>${raw(countLabel ? html`<span class="muted">${countLabel}</span>` : '')}</legend>
          <div class="options__list">
            ${raw(p.variants.map(opt => html`
              <label class="option${opt.available ? '' : ' option--out'}${opt.preorder ? ' option--pre' : ''}">
                <input type="radio" name="variant" value="${opt.id}" ${raw(opt.id === v.id ? 'checked' : '')}
                  aria-label="${opt.name}${opt.available ? (opt.preorder ? ', preorder' : '') : ', sold out'}">
                <span>${opt.name}</span>
              </label>`).join(''))}
          </div>
        </fieldset>
        <div class="pdp__buy" data-buy>
          <button class="btn btn--full" type="button" data-add ${raw(v.available ? '' : 'disabled')}>${buyLabel(v)}</button>
        </div>
        <div class="pdp__restock" data-restock ${raw(v.available ? 'hidden' : '')}>
          <p class="mono">Sold out — leave an email and the list will reach you when this object returns.</p>
          <form class="restock" data-newsletter data-tags="newsletter, restock-${p.handle}" novalidate>
            <label class="visually-hidden" for="restock-email">Email address for the restock notice</label>
            <input id="restock-email" type="email" name="email" placeholder="Email address" autocomplete="email" required>
            <button class="ui" type="submit">Notify me</button>
          </form>
          <p class="mono restock__msg" data-newsletter-msg role="status"></p>
        </div>
        <p class="pdp__desc pdp__description body-copy">${p.description}</p>
        <div>
          <details class="acc" open>
            <summary class="ui">The object</summary>
            <div class="acc__body"><dl class="spec">${raw(specRows(p))}</dl></div>
          </details>
          <details class="acc">
            <summary class="ui">Materials &amp; care</summary>
            <div class="acc__body">
              <p>Leather is a natural material. Grain and tone vary from piece to piece, and the surface develops a patina with use — this is the point, not a flaw.</p>
              <p>Keep it dry. If it gets wet, pat with a soft cloth and air-dry away from direct heat. Store stuffed, in its dust bag, away from direct sunlight.</p>
              <p>Treat it as leather, not as the object it resembles.</p>
            </div>
          </details>
          <details class="acc">
            <summary class="ui">Shipping &amp; returns</summary>
            <div class="acc__body">
              <p>Dispatched from China and tracked worldwide. Orders delivered outside Hong Kong may be subject to import duties and taxes, payable by the recipient.</p>
              <p><a class="link" href="/about.html#shipping">Full shipping and returns policy</a></p>
            </div>
          </details>
        </div>
      </div>
    </article>
    <div class="pdp__dashes dashes" aria-hidden="true" data-dashes>${raw(dashMarkup(shots))}</div>
    <div class="buybar" data-buybar>
      <div><div class="buybar__name">${p.name}</div><div class="mono" data-buybar-meta>${v.name} · ${formatPrice(v.priceCents)}</div></div>
      <button class="btn" type="button" data-add ${raw(v.available ? '' : 'disabled')}>${buyLabel(v)}</button>
    </div>`;

  const note = document.createElement('p');
  note.className = 'pdp__note';
  note.setAttribute('data-buy-note', '');
  note.textContent = buyNote(v.available);
  document.querySelector('[data-related]').after(note);

  let selected = v;
  const gallery = main.querySelector('[data-gallery]');

  function paintGallery(variant) {
    const next = framesFor(p, variant);
    gallery.dataset.frameCount = String(next.length);
    gallery.innerHTML = galleryMarkup(next, p);
    main.querySelector('[data-dashes]').innerHTML = dashMarkup(next);
    gallery.scrollLeft = 0;
  }

  function select(variant) {
    selected = variant;
    main.querySelector('[data-price]').textContent = formatPrice(variant.priceCents);
    main.querySelector('[data-stock]').textContent = variantStatus(p, variant);
    main.querySelectorAll('[data-add]').forEach(b => {
      b.disabled = !variant.available;
      b.textContent = buyLabel(variant);
    });
    document.querySelector('[data-buy-note]').textContent = buyNote(variant.available);
    main.querySelector('[data-restock]').hidden = variant.available;
    main.querySelector('[data-buybar-meta]').textContent = `${variant.name} · ${formatPrice(variant.priceCents)}`;
    paintGallery(variant);
    const q = new URLSearchParams(location.search);
    q.set('variant', variant.id);
    history.replaceState(null, '', `?${q}`);
  }

  main.querySelector('[data-options]').addEventListener('change', e => {
    const next = p.variants.find(o => String(o.id) === e.target.value);
    if (next) select(next);
  });

  main.addEventListener('click', e => {
    if (!e.target.closest('[data-add]') || !selected.available) return;
    addAndOpen(p.id, selected.id);
  });

  /* phone gallery: dashes follow the swipe */
  gallery.addEventListener('scroll', () => {
    const child = gallery.firstElementChild;
    if (!child) return;
    const i = Math.round(gallery.scrollLeft / (child.offsetWidth + 1));
    main.querySelectorAll('[data-dashes] i').forEach((d, k) => d.classList.toggle('is-on', k === i));
  }, { passive: true });

  /* buy bar appears once the main button leaves the viewport */
  const buybar = main.querySelector('[data-buybar]');
  new IntersectionObserver(([entry]) => buybar.classList.toggle('is-on', !entry.isIntersecting && entry.boundingClientRect.top < 0))
    .observe(main.querySelector('[data-buy]'));
}

function renderRelated(p) {
  const list = related(p);
  const section = document.querySelector('[data-related]');
  section.querySelector('[data-related-grid]').innerHTML = list.map((r, i) => renderCard(r, { index: i, sizes: '(max-width: 760px) 50vw, 33vw' })).join('');
  section.querySelector('[data-related-link]').href = seriesShownInShop(p.series.id)
    ? `/collection.html?series=${p.series.id}`
    : '/collection.html?all=1';
  section.hidden = false;
  startStars(section);
}

function renderMeta(p) {
  document.title = `${p.name} — ${p.series.name} — PabePabe`;
  document.querySelector('meta[name=description]').content = `${p.line} ${p.details.dimensions ?? ''}`.trim();
  document.querySelector('[data-canonical]').href = `${SITE.url}${p.href}`;
  const ld = document.createElement('script');
  ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    brand: { '@type': 'Brand', name: 'PabePabe' },
    description: p.description,
    image: galleryForVariant(p, defaultVariant(p)).slice(0, 4).map(i => new URL(i.src, location.origin).href),
    offers: p.variants.map(v => ({
      '@type': 'Offer',
      name: v.name,
      price: (v.priceCents / 100).toFixed(2),
      priceCurrency: catalogMeta.currency,
      availability: `https://schema.org/${!v.available ? 'SoldOut' : v.preorder ? 'PreOrder' : 'InStock'}`,
    })),
  });
  document.head.append(ld);
}

function renderMissing() {
  document.title = 'Object not found — PabePabe';
  main.innerHTML = html`
    <div class="page-head">
      <p class="page-head__eyebrow mono"><span>404</span><span>Object</span></p>
      <h1 class="page-head__title serif">This object does not exist. Yet.</h1>
      <p class="page-head__lede">It may have been renamed, or it may still be a drawing. The rest of the room is open.</p>
      <p><a class="btn" href="/collection.html">See every object</a></p>
    </div>`;
}

if (product) {
  render(product);
  renderRelated(product);
  renderMeta(product);
  initNewsletter(); // the PDP form renders after the first pass in main.js
} else {
  renderMissing();
}
