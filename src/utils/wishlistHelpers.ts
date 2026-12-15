import { ProductItem, SavedLineItem } from '../types/store';

export function isVariantSaved(
  savedItems: SavedLineItem[],
  productId: string,
  variantId: string
): boolean {
  return savedItems.some(
    (item) => item.productId === productId && item.variantId === variantId
  );
}

export function toggleSavedItemInList(
  savedItems: SavedLineItem[],
  productId: string,
  variantId: string,
  nowIso: string = new Date().toISOString()
): { nextItems: SavedLineItem[]; saved: boolean } {
  const exists = isVariantSaved(savedItems, productId, variantId);
  if (exists) {
    return {
      nextItems: savedItems.filter(
        (item) => !(item.productId === productId && item.variantId === variantId)
      ),
      saved: false,
    };
  }
  return {
    nextItems: [{ productId, variantId, savedAt: nowIso }, ...savedItems],
    saved: true,
  };
}

export function pruneSavedItems(
  savedItems: SavedLineItem[],
  catalog: ProductItem[]
): SavedLineItem[] {
  const seen = new Set<string>();
  const valid: SavedLineItem[] = [];
  for (const item of savedItems) {
    const product = catalog.find((p) => p.id === item.productId);
    const variant = product?.variants.find((v) => v.id === item.variantId);
    if (!product || !variant) continue;
    const key = `${item.productId}:${item.variantId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    valid.push(item);
  }
  return valid;
}
