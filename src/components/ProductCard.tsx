import { useEffect, useMemo, useState } from 'react';
import { Bookmark, ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';
import { formatCurrencyPrice } from '../data/catalog';
import { CurrencyCode, ProductItem, ProductVariant } from '../types/store';
import { FULL_BLEED_STUDIO_URLS, getDefaultVariant } from '../utils/catalogHelpers';
import { useTransparentCutout } from '../utils/cutoutFilter';

export function formatPrice(priceHkd: number, currency: CurrencyCode): string {
  return formatCurrencyPrice(priceHkd, currency);
}

interface ProductCardProps {
  product: ProductItem;
  currency: CurrencyCode;
  showDizzyStars?: boolean;
  priority?: boolean;
  isVariantSaved?: (productId: string, variantId: string) => boolean;
  onToggleSave?: (product: ProductItem, variantId: string) => void;
  onOpenDetail: (product: ProductItem, variantId: string, openTryOn?: boolean) => void;
}

export function ColorSwatchDot({
  hex,
  hexSecondary,
  className = 'h-3 w-3',
}: {
  hex: string;
  hexSecondary?: string;
  className?: string;
}) {
  const background = hexSecondary
    ? `linear-gradient(135deg, ${hex} 50%, ${hexSecondary} 50%)`
    : hex;
  return (
    <span
      className={`inline-block rounded-full border border-black/25 shrink-0 ${className}`}
      style={{ background }}
    />
  );
}

function getModelCropClasses(url: string): string {
  if (url.includes('furniture-print-net-bag-model')) {
    return 'object-cover object-center scale-[1.38] group-hover:scale-[1.42]';
  }
  if (url.includes('socket-boston-large-model') || url.includes('socket-boston-small-model')) {
    return 'object-cover object-[50%_60%] group-hover:scale-[1.03]';
  }
  if (url.includes('ocarina-bag-model') || url.includes('knob-bag-large-model')) {
    return 'object-cover object-[50%_28%] group-hover:scale-[1.03]';
  }
  return 'object-cover object-center group-hover:scale-[1.03]';
}

export function ProductCard({
  product,
  currency,
  priority = false,
  isVariantSaved,
  onToggleSave,
  onOpenDetail,
}: ProductCardProps) {
  const defaultVariant = getDefaultVariant(product);
  const [selectedVariantId, setSelectedVariantId] = useState<string>(defaultVariant.id);
  const [slideIndex, setSlideIndex] = useState<number>(defaultVariant.preferredFrameIndex);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [manualHoverSlide, setManualHoverSlide] = useState<boolean>(false);
  const [colorsOpen, setColorsOpen] = useState<boolean>(false);

  useEffect(() => {
    const nextDefault = getDefaultVariant(product);
    setSelectedVariantId(nextDefault.id);
    setSlideIndex(nextDefault.preferredFrameIndex);
    setManualHoverSlide(false);
    setColorsOpen(false);
  }, [product]);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? defaultVariant;
  const savedActive = Boolean(isVariantSaved?.(product.id, selectedVariant.id));

  const colorwayIndices = useMemo(() => {
    const unique: number[] = [];
    for (const variant of product.variants) {
      if (!unique.includes(variant.preferredFrameIndex)) {
        unique.push(variant.preferredFrameIndex);
      }
    }
    return unique.length > 0 ? unique : [0];
  }, [product.variants]);

  const studioFrame = product.images[slideIndex] ?? product.images[0];
  const modelFrame = useMemo(
    () => product.images.find((img) => img.kind === 'model'),
    [product.images]
  );

  const isStudioFullBleed = studioFrame?.url
    ? FULL_BLEED_STUDIO_URLS.has(studioFrame.url)
    : false;
  const isModelActive = Boolean(isHovered && !manualHoverSlide && modelFrame);

  const rawStudioSrc =
    !isStudioFullBleed && studioFrame?.cutoutUrl
      ? studioFrame.cutoutUrl
      : studioFrame?.url;

  const transparentStudioSrc = useTransparentCutout(rawStudioSrc, !isStudioFullBleed);

  const syncVariantForFrame = (targetIdx: number) => {
    const match = product.variants.find(
      (v) => v.preferredFrameIndex === targetIdx && !v.noArchivePhoto
    );
    if (match) {
      setSelectedVariantId(match.id);
    }
  };

  const handlePrevColorFrame = (e: React.MouseEvent) => {
    e.stopPropagation();
    setManualHoverSlide(true);
    const pos = colorwayIndices.indexOf(slideIndex);
    const nextIdx =
      pos <= 0
        ? colorwayIndices[colorwayIndices.length - 1]
        : colorwayIndices[pos - 1];
    setSlideIndex(nextIdx);
    syncVariantForFrame(nextIdx);
  };

  const handleNextColorFrame = (e: React.MouseEvent) => {
    e.stopPropagation();
    setManualHoverSlide(true);
    const pos = colorwayIndices.indexOf(slideIndex);
    const nextIdx =
      pos < 0 || pos >= colorwayIndices.length - 1
        ? colorwayIndices[0]
        : colorwayIndices[pos + 1];
    setSlideIndex(nextIdx);
    syncVariantForFrame(nextIdx);
  };

  const handleSelectVariant = (variant: ProductVariant) => {
    setSelectedVariantId(variant.id);
    setSlideIndex(variant.preferredFrameIndex);
    setManualHoverSlide(true);
  };

  const visibleInlineVariants = product.variants.slice(0, 5);
  const overflowCount = Math.max(0, product.variants.length - visibleInlineVariants.length);

  return (
    <article className="group flex flex-col">
      {/* Pure White Studio Frame -> Seamless 1:1 Editorial Model Lookbook on Hover */}
      <div
        className={`relative aspect-square w-full overflow-hidden bg-white cursor-pointer flex items-center justify-center ${
          isStudioFullBleed || isModelActive ? 'p-0' : 'p-4 sm:p-5'
        }`}
        onMouseEnter={() => {
          setIsHovered(true);
          setManualHoverSlide(false);
        }}
        onMouseLeave={() => {
          setIsHovered(false);
          setManualHoverSlide(false);
        }}
        onClick={() => onOpenDetail(product, selectedVariant.id, false)}
      >
        {onToggleSave && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(product, selectedVariant.id);
            }}
            aria-pressed={savedActive}
            aria-label={
              savedActive
                ? `Remove ${product.name} (${selectedVariant.colorName}) from saved items`
                : `Save ${product.name} (${selectedVariant.colorName})`
            }
            title={savedActive ? 'Saved' : 'Save bag'}
            className={`absolute right-2.5 top-2.5 z-30 inline-flex h-8 w-8 items-center justify-center bg-white/88 text-[var(--pb-accent)] transition-opacity duration-150 hover:bg-white cursor-pointer ${
              savedActive
                ? 'opacity-100'
                : 'opacity-80 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100'
            }`}
          >
            <Bookmark
              className="w-3.5 h-3.5 stroke-[1.5]"
              fill={savedActive ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>
        )}

        {selectedVariant.noArchivePhoto ? (
          <div className="relative z-10 h-full w-full bg-[#F7F6F3] flex flex-col items-center justify-center p-6 text-center gap-3">
            <span
              className="block h-16 w-16 border border-black/15"
              style={{
                background: selectedVariant.hexSecondary
                  ? `linear-gradient(135deg, ${selectedVariant.hex} 50%, ${selectedVariant.hexSecondary} 50%)`
                  : selectedVariant.hex,
              }}
              aria-hidden="true"
            />
            <span className="text-[11px] text-[var(--pb-text-secondary)]">
              {selectedVariant.colorName} Swatch · Archive Ref.
            </span>
          </div>
        ) : (
          <img
            src={transparentStudioSrc}
            alt={`${product.name} in ${selectedVariant.colorName}`}
            referrerPolicy="no-referrer"
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            className={`relative z-10 h-full w-full transition-transform duration-300 ease-out ${
              isStudioFullBleed
                ? 'object-cover object-center group-hover:scale-[1.03]'
                : 'object-contain group-hover:scale-[1.04]'
            }`}
          />
        )}

        {modelFrame && !selectedVariant.noArchivePhoto && (
          <img
            src={modelFrame.url}
            alt={`${product.name} editorial model lookbook`}
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            className={`pointer-events-none absolute inset-0 z-20 h-full w-full transition-opacity duration-200 ease-out ${
              getModelCropClasses(modelFrame.url)
            } ${isModelActive ? 'opacity-100' : 'opacity-0'}`}
          />
        )}

        {colorwayIndices.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrevColorFrame}
              aria-label={`Previous colorway image for ${product.name}`}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-30 inline-flex h-8 w-8 items-center justify-center bg-white/90 text-[var(--pb-accent)] opacity-80 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 hover:bg-white transition-opacity duration-150 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleNextColorFrame}
              aria-label={`Next colorway image for ${product.name}`}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-30 inline-flex h-8 w-8 items-center justify-center bg-white/90 text-[var(--pb-accent)] opacity-80 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 hover:bg-white transition-opacity duration-150 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </>
        )}

        {colorwayIndices.length > 1 && (
          <div
            className="pointer-events-none absolute inset-x-3 bottom-2 z-20 flex items-center justify-end gap-1"
            aria-hidden="true"
          >
            {colorwayIndices.map((idx) => (
              <span
                key={idx}
                className="h-[2px] transition-all duration-150"
                style={{
                  width: idx === slideIndex ? '14px' : '5px',
                  backgroundColor:
                    idx === slideIndex
                      ? 'var(--pb-accent)'
                      : 'rgba(17, 17, 17, 0.2)',
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Minimal Borderless Caption & One-Tap Square Swatches */}
      <div className="mt-3.5 flex flex-1 flex-col justify-between gap-2 pb-1">
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-[length:var(--pb-fs-body)] font-normal text-[var(--pb-text-primary)] leading-snug">
              <button
                type="button"
                onClick={() => onOpenDetail(product, selectedVariant.id, false)}
                className="text-left hover:underline underline-offset-4 cursor-pointer"
              >
                {product.name}
              </button>
            </h2>
            <span className="font-mono-tabular text-[length:var(--pb-fs-ui)] text-[var(--pb-text-primary)] shrink-0">
              {formatPrice(selectedVariant.priceHkd || product.priceHkd, currency)}
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div
                role="group"
                aria-label={`${product.name} colorways`}
                className="flex items-center gap-1.5"
              >
                {visibleInlineVariants.map((variant) => {
                  const isSelected = variant.id === selectedVariant.id;
                  const swatchBg = variant.hexSecondary
                    ? `linear-gradient(135deg, ${variant.hex} 50%, ${variant.hexSecondary} 50%)`
                    : variant.hex;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => {
                        handleSelectVariant(variant);
                        setColorsOpen(false);
                      }}
                      title={variant.colorName}
                      aria-label={`Select ${variant.colorName}${variant.inStock ? '' : ' (Sold Out)'}`}
                      aria-pressed={isSelected}
                      className={`relative p-[2px] border transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[var(--pb-accent)]'
                          : 'border-transparent hover:border-black/25'
                      }`}
                    >
                      <span
                        className="block h-3 w-3 border border-black/15"
                        style={{ background: swatchBg }}
                      />
                      {!variant.inStock && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-[2px] opacity-75"
                          style={{
                            backgroundImage:
                              'linear-gradient(to top left, transparent calc(50% - 0.6px), rgba(17,17,17,0.55) 50%, transparent calc(50% + 0.6px))',
                          }}
                        />
                      )}
                    </button>
                  );
                })}
                {overflowCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setColorsOpen((prev) => !prev)}
                    aria-expanded={colorsOpen}
                    aria-label={`Show all ${product.variants.length} colors`}
                    className="px-1 text-[11px] font-mono-tabular text-[var(--pb-text-muted)] hover:text-[var(--pb-accent)] cursor-pointer"
                  >
                    +{overflowCount}
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  if (product.variants.length > 1) setColorsOpen((prev) => !prev);
                }}
                aria-expanded={product.variants.length > 1 ? colorsOpen : undefined}
                className={`inline-flex items-center gap-1 min-w-0 text-[12px] text-[var(--pb-text-secondary)] ${
                  product.variants.length > 1
                    ? 'hover:text-[var(--pb-accent)] cursor-pointer'
                    : 'cursor-default'
                }`}
              >
                <span className="truncate">{selectedVariant.colorName}</span>
                {!selectedVariant.inStock ? (
                  <span className="text-[11px] text-[#B91C1C] shrink-0">Sold Out</span>
                ) : selectedVariant.lowStock ? (
                  <span className="text-[11px] text-[#B45309] shrink-0">Low Stock</span>
                ) : null}
                {product.variants.length > 1 && (
                  colorsOpen ? (
                    <ChevronUp className="w-3 h-3 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-3 h-3 shrink-0" aria-hidden="true" />
                  )
                )}
              </button>
            </div>

            {colorsOpen && product.variants.length > 1 && (
              <div
                className="border bg-white p-1 space-y-0.5 max-h-44 overflow-y-auto"
                style={{ borderColor: 'var(--pb-border)' }}
              >
                {product.variants.map((variant) => {
                  const isSelected = variant.id === selectedVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => {
                        handleSelectVariant(variant);
                        setColorsOpen(false);
                      }}
                      className={`flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--pb-surface)] text-[var(--pb-accent)] font-medium'
                          : 'text-[var(--pb-text-secondary)] hover:bg-[var(--pb-surface)]'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <ColorSwatchDot
                          hex={variant.hex}
                          hexSecondary={variant.hexSecondary}
                        />
                        <span className="break-words">{variant.colorName}</span>
                      </span>
                      {!variant.inStock ? (
                        <span className="text-[11px] text-[#B91C1C] shrink-0 whitespace-nowrap">
                          Sold Out
                        </span>
                      ) : variant.lowStock ? (
                        <span className="text-[11px] text-[#B45309] shrink-0 whitespace-nowrap">
                          Low Stock
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
