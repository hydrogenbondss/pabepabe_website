import '../app/main.js';
import '../styles/editorial.css';
import { collectionsWithProducts, forShopGrid } from '../lib/catalog.js';
import { assetImage } from '../lib/media.js';
import { html, raw } from '../lib/format.js';

document.querySelector('[data-archive]').innerHTML = collectionsWithProducts()
  .filter(c => !c.confirm)
  .map(c => {
    const img = assetImage(c.image) ?? c.products[0].images.gallery.find(i => i.kind !== 'object') ?? c.products[0].images.card[0];
    const heading = c.named === false ? c.line : c.title;
    return html`
      <section class="archive-entry" id="${c.id}" aria-labelledby="entry-${c.id}">
        ${raw(c.named === false ? '' : html`<span class="mono archive-entry__n">${c.number}</span>`)}
        <div class="archive-entry__text">
          <p class="mono muted">${c.status}</p>
          <h2 class="serif" id="entry-${c.id}">${heading}</h2>
          ${raw(c.text.map((t, i) => html`<p${raw(i === 0 ? ' class="archive-entry__lede"' : '')}>${t}</p>`).join(''))}
          <div class="archive-entry__objects">${raw(c.products.map(p => html`<a href="${p.href}">${p.name}</a>`).join(''))}</div>
          ${raw(forShopGrid(c.products).length ? html`<a class="link ui" href="/collection.html?collection=${c.id}">View the exhibition</a>` : '')}
        </div>
        <div class="archive-entry__img">
          <img src="${img.src}" srcset="${img.srcset}" sizes="(max-width: 860px) 100vw, 40vw" width="${img.w}" height="${img.h}" alt="${heading}" loading="lazy">
        </div>
      </section>`;
  }).join('');
