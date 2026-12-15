import { ProductItem, ProductMediaFrame, ProductVariant, SortOption } from '../types/store';

export function hasAnyInStockVariant(product: ProductItem): boolean {
  return product.variants.some((v) => v.inStock);
}

export const FULL_BLEED_STUDIO_URLS = new Set([
  '/catalog/on-off-color-on-off-dark-mode-1912.jpg',
  '/catalog/socket-bag-color-socket-dark-mode-2728.jpg',
  '/catalog/single-rainboot-color-sky-blue-6120.jpg',
  '/catalog/single-rainboot-color-black-4248.jpg',
]);

const CANONICAL_IMAGE_ALIASES: Record<string, string> = {
  '/catalog/fluet-boston-3.jpg': '/catalog/fluet-boston-color-black-croc-4472.jpg',
  '/catalog/fluet-boston-4.jpg': '/catalog/fluet-boston-color-white-6312.jpg',
  '/catalog/knob-bag-small-2.jpg': '/catalog/knob-bag-small-color-black-canvas-9400.jpg',
  '/catalog/knob-mini-3.jpg': '/catalog/knob-mini-color-gray-5224.jpg',
  '/catalog/knob-script-large-3.jpg': '/catalog/knob-script-large-color-black-0616.jpg',
  '/catalog/knob-tote-3.jpg': '/catalog/knob-tote-color-olive-canvas-0248.jpg',
  '/catalog/muyu-aka-wooden-fish-2.jpg': '/catalog/muyu-aka-wooden-fish-model.jpg',
  '/catalog/socket-bag-2.jpg': '/catalog/socket-bag-color-white-5528.jpg',
  '/catalog/socket-bag-3.jpg': '/catalog/socket-bag-color-black-6328.jpg',
  '/catalog/single-rainboot-2.jpg': '/catalog/single-rainboot-color-black-glitter-2184.jpg',
};

export function getCanonicalImageKey(url: string): string {
  return CANONICAL_IMAGE_ALIASES[url] ?? url;
}

export function dedupeGalleryFrames(frames: ProductMediaFrame[]): ProductMediaFrame[] {
  const seen = new Set<string>();
  const result: ProductMediaFrame[] = [];
  for (const frame of frames) {
    if (!frame) continue;
    const key = getCanonicalImageKey(frame.url);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(frame);
  }
  return result;
}

/**
 * Returns the first in-stock colorway if available, falling back to variants[0]
 * so multi-color cards never flash "Sold Out" when stock exists in another shade.
 */
export function getDefaultVariant(product: ProductItem): ProductVariant {
  return product.variants.find((v) => v.inStock) ?? product.variants[0];
}

export function sortCatalogProducts(
  list: ProductItem[],
  sortBy: SortOption,
  recentOrderHandles: string[]
): ProductItem[] {
  if (sortBy === 'price-asc') {
    return [...list].sort((a, b) => a.priceHkd - b.priceHkd);
  }
  if (sortBy === 'price-desc') {
    return [...list].sort((a, b) => b.priceHkd - a.priceHkd);
  }
  if (sortBy === 'recent') {
    const recentIndex = (handle: string) => {
      const idx = recentOrderHandles.indexOf(handle);
      return idx >= 0 ? idx : Number.MAX_SAFE_INTEGER;
    };
    return [...list].sort((a, b) => {
      const aRec = recentIndex(a.handle);
      const bRec = recentIndex(b.handle);
      if (aRec !== bRec) return aRec - bRec;
      const aStock = hasAnyInStockVariant(a) ? 0 : 1;
      const bStock = hasAnyInStockVariant(b) ? 0 : 1;
      return aStock - bStock;
    });
  }
  // Featured sort: keep catalog order while floating items with stock ahead of sold-out bags
  return [...list].sort((a, b) => {
    const aStock = hasAnyInStockVariant(a) ? 0 : 1;
    const bStock = hasAnyInStockVariant(b) ? 0 : 1;
    return aStock - bStock;
  });
}

export interface ArchiveSegment {
  items: ProductItem[];
  breakAfter: 'stories' | null;
}

export function segmentArchiveProducts(
  displayedProducts: ProductItem[],
  isDefaultAllView: boolean,
  showFullArchive: boolean
): ArchiveSegment[] {
  if (!isDefaultAllView || !showFullArchive || displayedProducts.length <= 15) {
    return [{ items: displayedProducts, breakAfter: null }];
  }
  return [
    { items: displayedProducts.slice(0, 12), breakAfter: 'stories' },
    { items: displayedProducts.slice(12), breakAfter: null },
  ];
}
