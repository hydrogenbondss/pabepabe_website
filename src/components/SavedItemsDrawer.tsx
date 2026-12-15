import { useEffect, useRef } from 'react';
import { Bookmark, X } from 'lucide-react';
import { CURRENCY_OPTIONS, formatCurrencyPrice, PRODUCT_CATALOG } from '../data/catalog';
import { CurrencyCode, ProductItem, SavedLineItem } from '../types/store';
import { FULL_BLEED_STUDIO_URLS } from '../utils/catalogHelpers';

interface SavedItemsDrawerProps {
  open: boolean;
  items: SavedLineItem[];
  currency: CurrencyCode;
  onChangeCurrency: (currency: CurrencyCode) => void;
  onInspectProduct: (product: ProductItem, variantId: string, openTryOn?: boolean) => void;
  onMoveToBag: (product: ProductItem, variantId: string) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  onClearSaved: () => void;
  onClose: () => void;
}

export function SavedItemsDrawer({
  open,
  items,
  currency,
  onChangeCurrency,
  onInspectProduct,
  onMoveToBag,
  onRemoveItem,
  onClearSaved,
  onClose,
}: SavedItemsDrawerProps) {
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const resolvedEntries = items
    .map((entry) => {
      const product = PRODUCT_CATALOG.find((p) => p.id === entry.productId);
      const variant = product?.variants.find((v) => v.id === entry.variantId);
      if (!product || !variant) return null;
      return { entry, product, variant };
    })
    .filter((row): row is NonNullable<typeof row> => row !== null);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Items"
      onClick={onClose}
    >
      <aside
        data-testid="saved-items-drawer"
        className="flex h-full w-full max-w-[440px] flex-col border-l bg-white shadow-2xl pb-[env(safe-area-inset-bottom)]"
        style={{ borderColor: 'var(--pb-border)' }}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          touchStartXRef.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const startX = touchStartXRef.current;
          const endX = e.changedTouches[0]?.clientX ?? null;
          if (startX !== null && endX !== null && endX - startX > 85) {
            onClose();
          }
          touchStartXRef.current = null;
        }}
      >
        {/* Header Bar matching ShoppingBagDrawer */}
        <div
          className="flex items-center justify-between gap-3 border-b px-6 py-4"
          style={{ borderColor: 'var(--pb-border)' }}
        >
          <h2 className="font-display text-base font-normal text-[var(--pb-accent)]">
            Saved ({resolvedEntries.length})
          </h2>

          <div className="flex items-center gap-2">
            <select
              aria-label="Select currency for saved items"
              value={currency}
              onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
              className="border bg-white px-3 py-1.5 text-xs text-[var(--pb-accent)] focus:outline-none focus:border-[var(--pb-accent)] cursor-pointer max-w-[165px]"
              style={{ borderColor: 'var(--pb-border)' }}
            >
              {CURRENCY_OPTIONS.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close saved items"
              className="inline-flex h-9 w-9 items-center justify-center border text-[var(--pb-text-secondary)] hover:text-[var(--pb-accent)] hover:bg-[var(--pb-surface)] cursor-pointer shrink-0"
              style={{ borderColor: 'var(--pb-border)' }}
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Saved List Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {resolvedEntries.length === 0 ? (
            <div className="py-20 px-4 text-center space-y-2.5">
              <Bookmark
                className="mx-auto w-5 h-5 text-[var(--pb-text-muted)] stroke-[1.35]"
                aria-hidden="true"
              />
              <p className="font-display text-base text-[var(--pb-accent)]">
                No saved bags yet
              </p>
              <p className="text-xs leading-relaxed text-[var(--pb-text-muted)] max-w-[260px] mx-auto">
                Bookmark any silhouette while browsing to revisit finishes, proportions, or try-on looks later.
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {resolvedEntries.map(({ product, variant }) => {
                const rawThumbUrl =
                  product.images[variant.preferredFrameIndex]?.url ?? product.images[0]?.url;
                const isFullBleedThumb = Boolean(rawThumbUrl && FULL_BLEED_STUDIO_URLS.has(rawThumbUrl));
                const thumbSrc = rawThumbUrl;
                const priceLabel = formatCurrencyPrice(
                  variant.priceHkd || product.priceHkd,
                  currency
                );
                return (
                  <li
                    key={`${product.id}:${variant.id}`}
                    className="flex gap-4 border-b pb-4"
                    style={{ borderColor: 'var(--pb-border)' }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onInspectProduct(product, variant.id, false);
                      }}
                      aria-label={`Inspect ${product.name} in ${variant.colorName}`}
                      className={`h-24 w-20 shrink-0 flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity overflow-hidden ${
                        isFullBleedThumb ? '' : 'p-1.5'
                      }`}
                      style={{ backgroundColor: 'var(--pb-surface)' }}
                    >
                      <img
                        src={thumbSrc}
                        alt={`${product.name} in ${variant.colorName}`}
                        referrerPolicy="no-referrer"
                        className={`h-full w-full ${
                          isFullBleedThumb
                            ? 'object-cover object-center'
                            : 'object-contain mix-blend-multiply'
                        }`}
                      />
                    </button>

                    <div className="flex flex-1 flex-col justify-between gap-2 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onInspectProduct(product, variant.id, false);
                            }}
                            className="text-left text-sm font-medium text-[var(--pb-accent)] hover:underline underline-offset-4 truncate block max-w-full cursor-pointer"
                          >
                            {product.name}
                          </button>
                          <p className="text-xs text-[var(--pb-text-muted)] mt-0.5 truncate">
                            {variant.colorName}
                          </p>
                          <p className="text-[11px] font-mono-tabular text-[var(--pb-text-muted)] mt-0.5">
                            {product.dimensions}
                          </p>
                        </div>

                        <span className="font-mono-tabular text-xs font-medium text-[var(--pb-accent)] shrink-0">
                          {priceLabel}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex items-center gap-3">
                          {variant.inStock ? (
                            <button
                              type="button"
                              onClick={() => onMoveToBag(product, variant.id)}
                              className="border px-3 py-1.5 text-[11px] uppercase tracking-[0.06em] font-medium text-[var(--pb-accent)] bg-white hover:bg-[#111111] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                              style={{ borderColor: 'var(--pb-accent)' }}
                            >
                              Move to Cart
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onInspectProduct(product, variant.id, false);
                              }}
                              className="text-[11px] text-[#B91C1C] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                            >
                              Sold Out · Notify Me
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onInspectProduct(product, variant.id, true);
                            }}
                            className="text-xs text-[var(--pb-text-secondary)] hover:text-[var(--pb-accent)] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                          >
                            Try it on
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id, variant.id)}
                          aria-label={`Remove ${product.name} (${variant.colorName}) from saved`}
                          className="py-1 text-xs text-[var(--pb-text-muted)] hover:text-[#B91C1C] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Quiet Footer Summary when populated */}
        {resolvedEntries.length > 0 && (
          <div
            className="border-t px-6 py-4 flex items-center justify-between gap-4 text-xs"
            style={{
              borderColor: 'var(--pb-border)',
              backgroundColor: 'var(--pb-surface)',
            }}
          >
            <span className="text-[var(--pb-text-secondary)]">
              Saved locally for your next visit
            </span>
            <button
              type="button"
              onClick={onClearSaved}
              className="text-[var(--pb-text-muted)] hover:text-[#B91C1C] underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              Clear All
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
