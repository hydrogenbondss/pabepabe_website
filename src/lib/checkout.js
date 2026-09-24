/**
 * Checkout handoff. PabePabe's Shopify store handles payment, shipping and
 * duties; the site hands the cart over with a Shopify cart permalink:
 *
 *   https://pabepabeofficial.com/cart/<variantId>:<qty>,<variantId>:<qty>
 *
 * Shopify re-validates stock and price at that point, so a stale snapshot
 * can never oversell.
 */
import { SITE } from '../data/site.js';

export function checkoutUrl(lines, { store = SITE.store } = {}) {
  if (!lines.length) return null;
  const items = lines.map(l => `${encodeURIComponent(l.variantId)}:${Math.max(1, Math.floor(l.qty))}`).join(',');
  const url = new URL(`/cart/${items}`, store);
  url.searchParams.set('ref', 'pabepabe-site');
  return url.toString();
}
