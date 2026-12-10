import { CartLineItem, ProductItem } from '../types/store';

export interface ShopifyConfig {
  storeDomain: string;
  storefrontAccessToken?: string;
}

/**
 * Generates a direct Shopify cart permalink from the current shopping bag items.
 * When live Shopify Storefront sync is activated with the client's storeDomain,
 * customers can transition seamlessly into native Shopify / Apple Pay checkout.
 */
export function buildShopifyCartPermalink(
  storeDomain: string,
  items: CartLineItem[]
): string | null {
  if (!storeDomain || items.length === 0) return null;
  const cleanDomain = storeDomain.replace(/^https?:\/\//, '').replace(/\/+$/, '');
  const lineParts = items
    .map((item) => {
      const numericVariantId = String(item.variantId).replace(/\D/g, '');
      return numericVariantId ? `${numericVariantId}:${item.quantity}` : null;
    })
    .filter((part): part is string => Boolean(part));

  if (lineParts.length === 0) return null;
  return `https://${cleanDomain}/cart/${lineParts.join(',')}`;
}

/**
 * Typed placeholder adapter for synchronizing live Shopify product inventory & pricing.
 */
export async function fetchLiveShopifyInventory(
  config: ShopifyConfig,
  fallbackCatalog: ProductItem[]
): Promise<ProductItem[]> {
  if (!config.storeDomain || !config.storefrontAccessToken) {
    return fallbackCatalog;
  }
  return fallbackCatalog;
}
