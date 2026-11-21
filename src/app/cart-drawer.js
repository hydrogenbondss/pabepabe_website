import * as cart from '../lib/cart.js';
import { checkoutUrl } from '../lib/checkout.js';
import { formatPrice, html, raw } from '../lib/format.js';
import { SITE } from '../data/site.js';
import { open } from './overlays.js';

const MINUS = '<svg viewBox="0 0 10 10" width="10" height="10" aria-hidden="true"><path d="M1 5h8" stroke="currentColor"/></svg>';
const PLUS = '<svg viewBox="0 0 10 10" width="10" height="10" aria-hidden="true"><path d="M1 5h8M5 1v8" stroke="currentColor"/></svg>';

function shipMessage(subtotal) {
  const threshold = SITE.freeShippingThresholdCents;
  const pct = Math.min(100, Math.round((subtotal / threshold) * 100));
  const text = subtotal >= threshold
    ? 'Free worldwide shipping. The objects travel on us.'
    : subtotal > 0
      ? `${formatPrice(threshold - subtotal)} away from free worldwide shipping.`
      : `Free worldwide shipping over ${formatPrice(threshold)}.`;
  return html`<span>${text}</span><div class="cart__ship-track" aria-hidden="true"><div class="cart__ship-fill" style="width:${pct}%"></div></div>`;
}

function lineMarkup(l) {
  const img = l.variant.image ?? l.product.images.card[0];
  const status = l.variant.preorder ? `Preorder${l.variant.shipWindow ? ` · ships ${l.variant.shipWindow}` : ''}` : l.product.leadTime ?? '';
  return html`
    <div class="cart-line" data-variant="${l.variantId}">
      <a class="cart-line__img" href="${l.product.href}" tabindex="-1" aria-hidden="true">
        <img src="${img.src.replace('-1200', '-600')}" alt="" width="${img.w}" height="${img.h}" loading="lazy">
      </a>
      <div>
        <div class="cart-line__top">
          <a class="cart-line__name" href="${l.product.href}">${l.product.name}</a>
          <span class="card__price">${formatPrice(l.lineCents)}</span>
        </div>
        <div class="cart-line__meta mono">${l.variant.name}${status ? raw(`<br>${status}`) : ''}</div>
        <div class="cart-line__row">
          <div class="qty">
            <button type="button" data-qty="-1" aria-label="Decrease quantity of ${l.product.name}">${raw(MINUS)}</button>
            <span aria-label="Quantity">${l.qty}</span>
            <button type="button" data-qty="1" aria-label="Increase quantity of ${l.product.name}">${raw(PLUS)}</button>
          </div>
          <button class="link mono" type="button" data-remove>Remove</button>
        </div>
      </div>
    </div>`;
}

export function renderCart() {
  const root = document.getElementById('cart');
  const lines = cart.detailedLines();
  const count = cart.count();
  const subtotal = cart.subtotalCents();

  document.querySelectorAll('[data-cart-count]').forEach(n => {
    n.textContent = String(count);
    n.setAttribute('aria-label', count === 1 ? '1 item in cart' : `${count} items in cart`);
  });
  if (!root) return;
  root.querySelector('[data-cart-count-label]').textContent = `(${count})`;
  root.querySelector('[data-cart-ship]').innerHTML = shipMessage(subtotal);
  root.querySelector('[data-cart-lines]').innerHTML = lines.map(lineMarkup).join('');
  root.querySelector('[data-cart-empty]').classList.toggle('is-on', !lines.length);
  root.querySelector('[data-cart-foot]').hidden = !lines.length;
  root.querySelector('[data-cart-subtotal]').textContent = formatPrice(subtotal);
  const checkout = root.querySelector('[data-checkout]');
  const url = checkoutUrl(lines);
  if (url) checkout.href = url;
}

export function initCartDrawer() {
  renderCart();
  window.addEventListener('cart:change', renderCart);
  document.getElementById('cart')?.addEventListener('click', e => {
    const line = e.target.closest('[data-variant]');
    if (!line) return;
    const variantId = line.dataset.variant;
    const current = cart.getLines().find(l => String(l.variantId) === variantId);
    if (!current) return;
    if (e.target.closest('[data-qty]')) cart.setQty(variantId, current.qty + Number(e.target.closest('[data-qty]').dataset.qty));
    if (e.target.closest('[data-remove]')) cart.remove(variantId);
  });
}

export function addAndOpen(productId, variantId) {
  const ok = cart.add(productId, variantId);
  if (ok) open('cart');
  return ok;
}
