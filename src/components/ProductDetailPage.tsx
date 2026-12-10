import { FormEvent, MouseEvent, TouchEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Volume2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { formatCurrencyPrice, getProductSpecs } from '../data/catalog';
import { CurrencyCode, LegalDocId, ProductItem, ProductMediaFrame, ProductVariant } from '../types/store';
import { dedupeGalleryFrames } from '../utils/catalogHelpers';
import { useTransparentCutout } from '../utils/cutoutFilter';
import {
  getInteractiveObjectFeature,
  playMechanicalClick,
  playPercussionHit,
  playPluckedNote,
  playWindChord,
} from '../utils/objectAudio';
import {
  createIdempotencyKey,
  isValidEmail,
  sanitizeEmailInput,
} from '../utils/sanitize';
import { ProportionScaleStage } from './ProportionScaleStage';
import { VirtualTryOnPanel } from './VirtualTryOnPanel';

const FULL_BLEED_PDP_PATTERNS = [
  'on-off-color-on-off-dark-mode',
  'on-off-4.jpg',
  'socket-bag-color-socket-dark-mode',
  'single-rainboot-color-sky-blue',
  'single-rainboot-color-black-4248',
  'knob-bag-small-4.jpg',
  'on-off-model.jpg',
  'socket-bag-model.jpg',
  'single-rainboot-model.jpg',
  'knob-script-bag-long-model.jpg',
  'knob-script-bag-small-model.jpg',
  'knob-script-large-model.jpg',
  'knob-tote-model.jpg',
  'flute-soft-bag-model.jpg',
  'rainboot-earpod-mini-bag-exclusive-pink-4.jpg',
  'knob-script-bag-long-mini-winter-limited-edition-model.jpg',
  'muyu-aka-wooden-fish-model.jpg',
];

function isFullBleedPlate(plate: ProductMediaFrame): boolean {
  if (plate.kind === 'model') return true;
  return FULL_BLEED_PDP_PATTERNS.some((pat) => plate.url.includes(pat));
}

function PdpPlateImage({
  plate,
  alt,
  isZoomed,
  zoomOriginPct,
  eager = false,
  onFullBleedDetected,
}: {
  plate: ProductMediaFrame;
  alt: string;
  isZoomed: boolean;
  zoomOriginPct: { x: number; y: number };
  eager?: boolean;
  onFullBleedDetected?: (fullBleed: boolean) => void;
}) {
  const fullBleed = isFullBleedPlate(plate);
  const rawSrc = !fullBleed && plate.cutoutUrl ? plate.cutoutUrl : plate.url;
  const processedSrc = useTransparentCutout(rawSrc, !fullBleed);

  useEffect(() => {
    onFullBleedDetected?.(fullBleed);
  }, [fullBleed, onFullBleedDetected]);

  return (
    <img
      src={processedSrc ?? rawSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      draggable={false}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={`h-full w-full transition-transform duration-200 ease-out ${
        fullBleed ? 'object-cover object-center' : 'object-contain'
      }`}
      style={{
        transform: isZoomed ? 'scale(2.15)' : 'scale(1)',
        transformOrigin: `${zoomOriginPct.x}% ${zoomOriginPct.y}%`,
      }}
    />
  );
}

function PdpThumbImage({ plate, alt }: { plate: ProductMediaFrame; alt: string }) {
  const fullBleed = isFullBleedPlate(plate);
  const rawSrc = !fullBleed && plate.cutoutUrl ? plate.cutoutUrl : plate.url;
  const processedSrc = useTransparentCutout(rawSrc, !fullBleed);
  return (
    <img
      src={processedSrc ?? rawSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      decoding="async"
      className={`h-full w-full ${fullBleed ? 'object-cover object-center' : 'object-contain p-1.5'}`}
    />
  );
}

interface ProductDetailPageProps {
  product: ProductItem;
  initialVariantId: string | null;
  initialTryOn?: boolean;
  isStudioMode?: boolean;
  currency: CurrencyCode;
  subscribedVariantKeys: Set<string>;
  isHungOnHero?: boolean;
  onToggleHeroBag?: (product: ProductItem) => void;
  onClose: () => void;
  onAddToBag: (product: ProductItem, variantId: string) => void;
  onNotifySubscribe: (
    product: ProductItem,
    variant: ProductVariant,
    email: string,
    requestId: string
  ) => void;
  onOpenLegal: (doc: LegalDocId) => void;
}

type AccordionSection = 'details' | 'dimensions' | 'shipping';

export function ProductDetailPage({
  product,
  initialVariantId,
  initialTryOn = false,
  isStudioMode = false,
  currency,
  subscribedVariantKeys,
  isHungOnHero = false,
  onToggleHeroBag,
  onClose,
  onAddToBag,
  onNotifySubscribe,
  onOpenLegal,
}: ProductDetailPageProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [openAccordion, setOpenAccordion] = useState<AccordionSection | null>('details');
  const [mobileSlideIdx, setMobileSlideIdx] = useState<number>(0);
  const [activeDesktopPlateIdx, setActiveDesktopPlateIdx] = useState<number>(0);
  const desktopPlateRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileTouchStartX = useRef<number | null>(null);

  // Tactile hardware & acoustic object interaction state
  const [switchEngaged, setSwitchEngaged] = useState<boolean>(false);
  const [activeSoundKey, setActiveSoundKey] = useState<string | null>(null);
  const soundPulseTimerRef = useRef<number | null>(null);

  // In-place optical zoom state keyed by plate URL + index so clicking zooms cleanly
  const [zoomedPlateKey, setZoomedPlateKey] = useState<string | null>(null);
  const [zoomOriginPct, setZoomOriginPct] = useState<{ x: number; y: number }>({ x: 50, y: 50 });

  // Clean focused overlays for Size & Fit and Virtual Try-On
  const [sizeFitOpen, setSizeFitOpen] = useState<boolean>(false);
  const [tryOnOpen, setTryOnOpen] = useState<boolean>(initialTryOn);

  // Sold-out restock notice state
  const [email, setEmail] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const targetVariant =
      product.variants.find((v) => v.id === initialVariantId) ?? product.variants[0];
    setSelectedVariantId(targetVariant.id);
    setMobileSlideIdx(0);
    setActiveDesktopPlateIdx(0);
    setZoomedPlateKey(null);
    setOpenAccordion('details');
    setSizeFitOpen(false);
    setTryOnOpen(initialTryOn);
    setSwitchEngaged(false);
    setActiveSoundKey(null);
    setError('');
    setConsentChecked(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [product, initialVariantId, initialTryOn]);

  useEffect(() => {
    return () => {
      if (soundPulseTimerRef.current !== null) {
        window.clearTimeout(soundPulseTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (sizeFitOpen) {
          setSizeFitOpen(false);
          return;
        }
        if (tryOnOpen) {
          setTryOnOpen(false);
          return;
        }
        if (zoomedPlateKey) {
          setZoomedPlateKey(null);
          return;
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sizeFitOpen, tryOnOpen, zoomedPlateKey]);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const specs = getProductSpecs(product, selectedVariant);
  const soundFeature = useMemo(
    () => getInteractiveObjectFeature({ handle: product.handle, series: product.series }),
    [product.handle, product.series]
  );

  // Clean gallery rhythm: [0] lead studio colorway plate, followed by unique detail angles/interiors, and on-model editorial plates
  const galleryPlates = useMemo<ProductMediaFrame[]>(() => {
    const leadStudioFrame = selectedVariant.noArchivePhoto
      ? {
          url: `archive-swatch://${selectedVariant.id}`,
          kind: 'studio' as const,
          label: `${selectedVariant.colorName} Swatch`,
        }
      : product.images[selectedVariant.preferredFrameIndex] ??
        product.images.find((f) => f.kind === 'studio') ??
        product.images[0];

    const detailFrames = product.images.filter((f) => f.kind === 'detail');
    const modelFrames = product.images.filter((f) => f.kind === 'model');

    return dedupeGalleryFrames([leadStudioFrame, ...detailFrames, ...modelFrames]);
  }, [product.images, selectedVariant]);

  const photographedVariantFallback = useMemo(
    () => product.variants.find((v) => !v.noArchivePhoto && v.id !== selectedVariant.id) ?? null,
    [product.variants, selectedVariant.id]
  );

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idxAttr = entry.target.getAttribute('data-plate-idx');
            if (idxAttr !== null) {
              setActiveDesktopPlateIdx(Number(idxAttr));
            }
          }
        }
      },
      { threshold: 0.4 }
    );
    desktopPlateRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [galleryPlates]);

  const pulseSoundFeedback = (key: string) => {
    setActiveSoundKey(key);
    if (soundPulseTimerRef.current !== null) {
      window.clearTimeout(soundPulseTimerRef.current);
    }
    soundPulseTimerRef.current = window.setTimeout(() => {
      setActiveSoundKey(null);
    }, 500);
  };

  const subKey = `${product.id}:${selectedVariant.id}`;
  const isSubscribed = subscribedVariantKeys.has(subKey);

  const handleNotify = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const clean = sanitizeEmailInput(email);
    if (!isValidEmail(clean)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!consentChecked) {
      setError('Please confirm consent to store your email for a restock alert.');
      return;
    }
    onNotifySubscribe(
      product,
      selectedVariant,
      clean,
      createIdempotencyKey('pdp-waitlist')
    );
    setEmail('');
    setConsentChecked(false);
  };

  const toggleAccordion = (section: AccordionSection) => {
    setOpenAccordion((prev) => (prev === section ? null : section));
  };

  const handlePlateClick = (plateKey: string, e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100));
    const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100));
    setZoomOriginPct({ x: xPct, y: yPct });
    setZoomedPlateKey((prev) => (prev === plateKey ? null : plateKey));
  };

  const handlePlateMove = (plateKey: string, e: MouseEvent<HTMLDivElement>) => {
    if (zoomedPlateKey !== plateKey) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100));
    const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100));
    setZoomOriginPct({ x: xPct, y: yPct });
  };

  const handleMobileTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    mobileTouchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleMobileTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (mobileTouchStartX.current === null || galleryPlates.length <= 1 || zoomedPlateKey) return;
    const endX = e.changedTouches[0]?.clientX ?? mobileTouchStartX.current;
    const delta = endX - mobileTouchStartX.current;
    mobileTouchStartX.current = null;
    if (Math.abs(delta) < 38) return;
    setZoomedPlateKey(null);
    if (delta < 0) {
      setMobileSlideIdx((prev) => (prev + 1) % galleryPlates.length);
    } else {
      setMobileSlideIdx((prev) => (prev - 1 + galleryPlates.length) % galleryPlates.length);
    }
  };

  const safeMobileIdx = mobileSlideIdx % Math.max(1, galleryPlates.length);
  const mobilePlate = galleryPlates[safeMobileIdx] ?? galleryPlates[0];

  const leadPlate = galleryPlates[0];
  const secondaryDetailPlates = galleryPlates
    .slice(1)
    .map((plate, i) => ({ plate, galleryIdx: i + 1 }))
    .filter(({ plate }) => plate.kind !== 'model');
  const modelEditorialPlates = galleryPlates
    .slice(1)
    .map((plate, i) => ({ plate, galleryIdx: i + 1 }))
    .filter(({ plate }) => plate.kind === 'model');

  const renderArchiveSwatchPlate = () => {
    const swatchBg = selectedVariant.hexSecondary
      ? `linear-gradient(135deg, ${selectedVariant.hex} 50%, ${selectedVariant.hexSecondary} 50%)`
      : selectedVariant.hex;
    return (
      <div
        data-testid="pdp-archive-swatch-plate"
        className="w-full aspect-[4/3.6] bg-[#F7F6F3] p-8 sm:p-14 flex flex-col items-center justify-center text-center gap-5"
      >
        <div
          className="h-28 w-28 sm:h-36 sm:w-36 border border-black/15 shadow-xs"
          style={{ background: swatchBg }}
          aria-hidden="true"
        />
        <div className="max-w-sm space-y-2">
          <p className="font-display text-lg text-[var(--pb-accent)]">
            {selectedVariant.colorName}
          </p>
          <p className="text-xs text-[var(--pb-text-secondary)] leading-relaxed">
            {specs.material}. Individual studio photography for this archive colorway is unavailable; structural angles appear below.
          </p>
          {photographedVariantFallback && (
            <button
              type="button"
              onClick={() => {
                setSelectedVariantId(photographedVariantFallback.id);
                setMobileSlideIdx(0);
                setZoomedPlateKey(null);
              }}
              className="mt-1 inline-block text-xs text-[var(--pb-accent)] underline underline-offset-4 hover:opacity-70 cursor-pointer"
            >
              View photographed {photographedVariantFallback.colorName} edition
            </button>
          )}
        </div>
      </div>
    );
  };

  const renderDesktopPlate = (
    plate: ProductMediaFrame,
    idx: number,
    aspectClass: string,
    paddingClass: string
  ) => {
    if (plate.url.startsWith('archive-swatch://')) {
      return (
        <div
          key={`desk-${idx}-${plate.url}`}
          ref={(el) => {
            desktopPlateRefs.current[idx] = el;
          }}
          data-plate-idx={idx}
          data-testid={`pdp-gallery-plate-${idx}`}
        >
          {renderArchiveSwatchPlate()}
        </div>
      );
    }
    const plateKey = `desk-${idx}-${plate.url}`;
    const isZoomed = zoomedPlateKey === plateKey;
    const fullBleed = isFullBleedPlate(plate);
    return (
      <div
        key={plateKey}
        ref={(el) => {
          desktopPlateRefs.current[idx] = el;
        }}
        data-plate-idx={idx}
        data-testid={`pdp-gallery-plate-${idx}`}
        onClick={(e) => handlePlateClick(plateKey, e)}
        onMouseMove={(e) => handlePlateMove(plateKey, e)}
        onMouseLeave={() => {
          if (isZoomed) setZoomedPlateKey(null);
        }}
        className={`group/plate relative w-full overflow-hidden flex items-center justify-center transition-colors duration-300 ${
          product.handle === 'on-off' && switchEngaged ? 'bg-[#161616]' : 'bg-[#F7F6F3]'
        } ${aspectClass} ${
          fullBleed ? '' : paddingClass
        } ${isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
      >
        <PdpPlateImage
          plate={plate}
          alt={`${product.name}, ${selectedVariant.colorName} · ${plate.label}`}
          isZoomed={isZoomed}
          zoomOriginPct={zoomOriginPct}
          eager={idx === 0}
        />

        {idx > 0 && plate.label && !isZoomed && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 left-3 px-2 py-0.5 text-[11px] text-[var(--pb-text-secondary)] bg-white/85 opacity-0 group-hover/plate:opacity-100 transition-opacity duration-200"
          >
            {plate.label}
          </span>
        )}

        <span
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] text-[var(--pb-accent)] bg-white/90 transition-opacity duration-200 ${
            isZoomed ? 'opacity-100' : 'opacity-0 group-hover/plate:opacity-100'
          }`}
        >
          {isZoomed ? (
            <>
              <ZoomOut className="w-3 h-3 stroke-[1.5]" />
              <span>Click to Reset Zoom</span>
            </>
          ) : (
            <>
              <ZoomIn className="w-3 h-3 stroke-[1.5]" />
              <span>Zoom</span>
            </>
          )}
        </span>
      </div>
    );
  };

  return (
    <article
      data-testid="product-detail-page"
      aria-labelledby="pdp-title"
      className="bg-white pb-24 lg:pb-16"
    >
      {/* Top Hairline Breadcrumb Return Bar */}
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 md:px-10 pt-2 pb-5">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 text-[length:var(--pb-fs-ui)] text-[var(--pb-text-secondary)] hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
          <span className="underline underline-offset-4">Back to Bags</span>
        </button>
      </div>

      {/* Row-Inspired Asymmetric 2-Column Editorial Architecture */}
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
        {/* Left Column: Clean Mobile Swipable Plate + Minimalist Desktop Gallery (Lead + 2-Up Angles + Model) */}
        <div className="lg:col-span-7">
          {/* Mobile Single-Frame Swipable Plate with Seamless Cutout */}
          <div className="lg:hidden space-y-3">
            {mobilePlate && (() => {
              if (mobilePlate.url.startsWith('archive-swatch://')) {
                return (
                  <div
                    onTouchStart={handleMobileTouchStart}
                    onTouchEnd={handleMobileTouchEnd}
                    className="relative"
                  >
                    {renderArchiveSwatchPlate()}
                  </div>
                );
              }
              const plateKey = `mob-${mobilePlate.url}`;
              const isZoomed = zoomedPlateKey === plateKey;
              const fullBleed = isFullBleedPlate(mobilePlate);
              return (
                <div
                  onTouchStart={handleMobileTouchStart}
                  onTouchEnd={handleMobileTouchEnd}
                  onClick={(e) => handlePlateClick(plateKey, e)}
                  className={`relative aspect-[4/4.3] w-full overflow-hidden flex items-center justify-center transition-colors duration-300 ${
                    product.handle === 'on-off' && switchEngaged ? 'bg-[#161616]' : 'bg-[#F7F6F3]'
                  } ${fullBleed ? '' : 'p-6'} ${isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
                >
                  <PdpPlateImage
                    plate={mobilePlate}
                    alt={`${product.name}, ${mobilePlate.label}`}
                    isZoomed={isZoomed}
                    zoomOriginPct={zoomOriginPct}
                    eager
                  />

                  {galleryPlates.length > 1 && !isZoomed && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setZoomedPlateKey(null);
                          setMobileSlideIdx(
                            (prev) => (prev - 1 + galleryPlates.length) % galleryPlates.length
                          );
                        }}
                        aria-label="Previous image"
                        className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center bg-white/85 text-[var(--pb-accent)] cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setZoomedPlateKey(null);
                          setMobileSlideIdx((prev) => (prev + 1) % galleryPlates.length);
                        }}
                        aria-label="Next image"
                        className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center bg-white/85 text-[var(--pb-accent)] cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>
              );
            })()}

            {galleryPlates.length > 1 && (
              <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[var(--pb-text-muted)]">
                <span>
                  {safeMobileIdx + 1} / {galleryPlates.length} · {mobilePlate?.label}
                </span>
                <div className="flex items-center gap-1.5">
                  {galleryPlates.map((plate, idx) => (
                    <button
                      key={plate.url + idx}
                      type="button"
                      onClick={() => {
                        setZoomedPlateKey(null);
                        setMobileSlideIdx(idx);
                      }}
                      aria-label={`View image ${idx + 1}: ${plate.label}`}
                      className={`h-1.5 transition-all cursor-pointer ${
                        idx === safeMobileIdx ? 'w-5 bg-[var(--pb-accent)]' : 'w-2 bg-black/20'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Desktop Museum Rhythm: Full-Width Lead Colorway -> Clean 2-Up Detail/Interior Grid -> Editorial On-Model */}
          <div className="hidden lg:flex flex-col gap-4">
            {leadPlate &&
              renderDesktopPlate(
                leadPlate,
                0,
                isFullBleedPlate(leadPlate) ? 'aspect-[4/4.2]' : 'aspect-[4/3.6]',
                'p-10 xl:p-14'
              )}

            {secondaryDetailPlates.length > 0 && (
              <div className="grid grid-cols-2 gap-4">
                {secondaryDetailPlates.map(({ plate, galleryIdx }, pos) => {
                  const isOddTrailing =
                    secondaryDetailPlates.length % 2 === 1 &&
                    pos === secondaryDetailPlates.length - 1;
                  return (
                    <div
                      key={`${plate.url}-${galleryIdx}`}
                      className={isOddTrailing ? 'col-span-2' : 'col-span-1'}
                    >
                      {renderDesktopPlate(
                        plate,
                        galleryIdx,
                        isOddTrailing ? 'aspect-[4/2.6]' : 'aspect-square',
                        isOddTrailing ? 'p-8 xl:p-10' : 'p-6 xl:p-8'
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {modelEditorialPlates.map(({ plate, galleryIdx }) =>
              renderDesktopPlate(plate, galleryIdx, 'aspect-[4/4.4]', 'p-0')
            )}
          </div>
        </div>

        {/* Right Column: Sticky Calm Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-8 space-y-6 bg-white">
          <div className="space-y-3">
            <p className="text-[12px] text-[var(--pb-text-muted)] tracking-[0.01em]">
              Bags · {product.seriesLabel}
            </p>

            <div className="space-y-1.5">
              <h1
                id="pdp-title"
                className="font-display text-[1.5rem] sm:text-[1.75rem] font-normal text-[var(--pb-accent)] leading-snug"
              >
                {product.name}
              </h1>
              <div className="flex items-center gap-3">
                <span className="font-mono-tabular text-[15px] font-normal text-[var(--pb-accent)]">
                  {formatCurrencyPrice(selectedVariant.priceHkd || product.priceHkd, currency)}
                </span>
                {!selectedVariant.inStock ? (
                  <span className="text-xs text-[#B91C1C]">Sold Out</span>
                ) : selectedVariant.lowStock ? (
                  <span className="text-xs text-[#B45309]">Low Stock</span>
                ) : null}
              </div>
            </div>
          </div>

          {/* Crisp Square Swatches + Active Colorway Label */}
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="radiogroup"
              aria-label="Select bag colorway"
              className="flex flex-wrap items-center gap-2"
            >
              {product.variants.map((variant) => {
                const active = variant.id === selectedVariant.id;
                const swatchBg = variant.hexSecondary
                  ? `linear-gradient(135deg, ${variant.hex} 50%, ${variant.hexSecondary} 50%)`
                  : variant.hex;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    aria-label={`${variant.colorName}${variant.inStock ? '' : ' (Sold Out)'}`}
                    title={variant.colorName}
                    onClick={() => {
                      setSelectedVariantId(variant.id);
                      setMobileSlideIdx(0);
                      setZoomedPlateKey(null);
                    }}
                    className={`relative p-[2px] border transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--pb-accent)]'
                        : 'border-transparent hover:border-black/25'
                    }`}
                  >
                    <span
                      className="block h-5 w-5 border border-black/15"
                      style={{ background: swatchBg }}
                    />
                    {!variant.inStock && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-[2px] opacity-80"
                        style={{
                          backgroundImage:
                            'linear-gradient(to top left, transparent calc(50% - 0.75px), rgba(17,17,17,0.55) 50%, transparent calc(50% + 0.75px))',
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <span className="text-[length:var(--pb-fs-ui)] text-[var(--pb-accent)]">
              {selectedVariant.colorName}
            </span>
          </div>

          {/* Desktop Interactive Angle Jump Strip */}
          {galleryPlates.length > 1 && (
            <div className="hidden lg:flex items-center gap-2 overflow-x-auto pb-1">
              {galleryPlates.map((plate, idx) => {
                const isActive = idx === activeDesktopPlateIdx;
                const isSwatchPlate = plate.url.startsWith('archive-swatch://');
                const swatchBg = selectedVariant.hexSecondary
                  ? `linear-gradient(135deg, ${selectedVariant.hex} 50%, ${selectedVariant.hexSecondary} 50%)`
                  : selectedVariant.hex;
                return (
                  <button
                    key={`thumb-${idx}-${plate.url}`}
                    type="button"
                    onClick={() => {
                      setActiveDesktopPlateIdx(idx);
                      desktopPlateRefs.current[idx]?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'center',
                      });
                    }}
                    title={plate.label}
                    aria-label={`Jump to ${plate.label}`}
                    className={`h-14 w-12 shrink-0 overflow-hidden bg-[#F7F6F3] border transition-colors cursor-pointer ${
                      isActive
                        ? 'border-[var(--pb-accent)]'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    {isSwatchPlate ? (
                      <span
                        className="flex h-full w-full items-center justify-center p-2"
                        aria-hidden="true"
                      >
                        <span
                          className="block h-6 w-6 border border-black/20"
                          style={{ background: swatchBg }}
                        />
                      </span>
                    ) : (
                      <PdpThumbImage plate={plate} alt={plate.label} />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Dimension Summary & Clean Size & Fit Trigger */}
          <div
            className="flex items-center justify-between gap-4 border-y py-3 text-[length:var(--pb-fs-ui)]"
            style={{ borderColor: 'var(--pb-border)' }}
          >
            <span className="text-[var(--pb-text-secondary)] tabular-nums">
              {product.dimensions}
            </span>
            <button
              type="button"
              onClick={() => setSizeFitOpen(true)}
              className="text-[var(--pb-accent)] underline underline-offset-4 hover:opacity-65 transition-opacity cursor-pointer"
            >
              Size &amp; Fit
            </button>
          </div>

          {/* Quiet Interactive Sound & Hardware Control (Opt-In Only on Matching Pieces) */}
          {soundFeature && (
            <div
              data-testid="pdp-object-audio"
              className="flex flex-wrap items-center justify-between gap-3 border-b pb-3 text-[length:var(--pb-fs-ui)]"
              style={{ borderColor: 'var(--pb-border)' }}
            >
              <div className="min-w-0">
                <p className="text-[var(--pb-accent)]">{soundFeature.title}</p>
                <p className="text-[11px] text-[var(--pb-text-muted)]">
                  {soundFeature.subtitle}
                </p>
              </div>

              {soundFeature.kind === 'notes' && (
                <div className="flex items-center gap-1.5" role="group" aria-label={soundFeature.title}>
                  {soundFeature.notes.map((note) => {
                    const isActive = activeSoundKey === note.label;
                    return (
                      <button
                        key={note.label}
                        type="button"
                        onClick={() => {
                          playPluckedNote(note.freqHz, soundFeature.timbre);
                          pulseSoundFeedback(note.label);
                        }}
                        className={`h-7 min-w-[28px] px-1.5 border font-mono-tabular text-[11px] transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[var(--pb-accent)] text-white border-[var(--pb-accent)]'
                            : 'bg-white text-[var(--pb-accent)] hover:bg-[#F7F6F3]'
                        }`}
                        style={!isActive ? { borderColor: 'var(--pb-border)' } : undefined}
                      >
                        {note.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {soundFeature.kind === 'wind' && (
                <button
                  type="button"
                  onClick={() => {
                    playWindChord(soundFeature.freqsHz, soundFeature.timbre);
                    pulseSoundFeedback('wind');
                  }}
                  className="inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs text-[var(--pb-accent)] hover:bg-[#F7F6F3] transition-colors cursor-pointer"
                  style={{ borderColor: 'var(--pb-border)' }}
                >
                  <Volume2 className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
                  <span>{activeSoundKey === 'wind' ? 'Playing...' : soundFeature.actionLabel}</span>
                </button>
              )}

              {soundFeature.kind === 'percussion' && (
                <button
                  type="button"
                  onClick={() => {
                    playPercussionHit(soundFeature.mode);
                    pulseSoundFeedback('percussion');
                  }}
                  className="inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs text-[var(--pb-accent)] hover:bg-[#F7F6F3] transition-colors cursor-pointer"
                  style={{ borderColor: 'var(--pb-border)' }}
                >
                  <Volume2 className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
                  <span>
                    {activeSoundKey === 'percussion' ? 'Resonating...' : soundFeature.actionLabel}
                  </span>
                </button>
              )}

              {soundFeature.kind === 'switch' && (
                <button
                  type="button"
                  role="switch"
                  aria-checked={switchEngaged}
                  onClick={() => {
                    const next = !switchEngaged;
                    setSwitchEngaged(next);
                    playMechanicalClick(next ? 'switch-on' : 'switch-off');
                  }}
                  className="inline-flex items-center border text-[11px] font-mono-tabular cursor-pointer overflow-hidden"
                  style={{ borderColor: 'var(--pb-border)' }}
                >
                  <span
                    className={`px-2.5 py-1 transition-colors ${
                      !switchEngaged
                        ? 'bg-[var(--pb-accent)] text-white'
                        : 'bg-white text-[var(--pb-text-muted)]'
                    }`}
                  >
                    OFF
                  </span>
                  <span
                    className={`px-2.5 py-1 transition-colors ${
                      switchEngaged
                        ? 'bg-[var(--pb-accent)] text-white'
                        : 'bg-white text-[var(--pb-text-muted)]'
                    }`}
                  >
                    ON
                  </span>
                </button>
              )}
            </div>
          )}

          {/* Primary Purchase Action */}
          <div className="space-y-3">
            {selectedVariant.inStock ? (
              <button
                type="button"
                onClick={() => onAddToBag(product, selectedVariant.id)}
                className="w-full py-3.5 text-xs uppercase tracking-[0.08em] font-medium cursor-pointer transition-opacity hover:opacity-85"
                style={{
                  backgroundColor: 'var(--pb-accent)',
                  color: 'var(--pb-accent-ink)',
                }}
              >
                ADD TO CART
              </button>
            ) : (
              <div
                className="border p-4 space-y-3 bg-[#F7F6F3]"
                style={{ borderColor: 'var(--pb-border)' }}
              >
                <p className="text-xs font-medium text-[#B91C1C]">
                  {selectedVariant.colorName} is currently Sold Out
                </p>

                {isSubscribed ? (
                  <p className="text-xs text-[#15803D] font-medium">
                    Restock alert recorded for {selectedVariant.colorName}.
                  </p>
                ) : (
                  <form onSubmit={handleNotify} className="space-y-2.5" noValidate>
                    <label
                      htmlFor="pdp-waitlist-email"
                      className="block text-xs text-[var(--pb-text-secondary)]"
                    >
                      Enter your email for a back-in-stock notice:
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="pdp-waitlist-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        maxLength={160}
                        autoComplete="email"
                        className="min-w-0 flex-1 border px-3.5 py-2 text-xs text-[var(--pb-text-primary)] bg-white placeholder:text-[var(--pb-text-muted)] focus:outline-none focus:border-[var(--pb-accent)]"
                        style={{ borderColor: 'var(--pb-border)' }}
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-medium hover:opacity-85 cursor-pointer whitespace-nowrap shrink-0"
                        style={{
                          backgroundColor: 'var(--pb-accent)',
                          color: 'var(--pb-accent-ink)',
                        }}
                      >
                        Notify Me
                      </button>
                    </div>

                    <label className="flex items-start gap-2 text-[11px] text-[var(--pb-text-secondary)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={consentChecked}
                        onChange={(e) => setConsentChecked(e.target.checked)}
                        className="mt-0.5 h-3.5 w-3.5 accent-[#111111] cursor-pointer"
                      />
                      <span>
                        I consent to store my email locally for this restock notice per the{' '}
                        <button
                          type="button"
                          onClick={() => onOpenLegal('privacy')}
                          className="underline text-[var(--pb-accent)] cursor-pointer"
                        >
                          Privacy Policy
                        </button>
                        .
                      </span>
                    </label>

                    {error && (
                      <p role="alert" className="text-xs text-[#B91C1C]">
                        {error}
                      </p>
                    )}
                  </form>
                )}
              </div>
            )}

            <div className="flex items-center justify-between pt-0.5 text-[length:var(--pb-fs-ui)]">
              <button
                type="button"
                onClick={() => setTryOnOpen(true)}
                className="text-[var(--pb-text-secondary)] hover:text-[var(--pb-accent)] underline underline-offset-4 transition-colors cursor-pointer"
              >
                Try it on
              </button>

              {isStudioMode && onToggleHeroBag && (
                <button
                  type="button"
                  onClick={() => onToggleHeroBag(product)}
                  className="text-[var(--pb-text-secondary)] hover:text-[var(--pb-accent)] underline underline-offset-4 transition-colors cursor-pointer"
                >
                  {isHungOnHero ? 'Remove from Stand' : '+ Hang on Stand'}
                </button>
              )}
            </div>
          </div>

          {/* Editorial Description */}
          <p className="text-[14px] leading-[1.7] text-[var(--pb-text-secondary)]">
            {product.description}
          </p>

          {/* Hairline Specifications Accordions */}
          <div className="border-b" style={{ borderColor: 'var(--pb-border)' }}>
            <div className="border-t" style={{ borderColor: 'var(--pb-border)' }}>
              <button
                type="button"
                aria-expanded={openAccordion === 'details'}
                onClick={() => toggleAccordion('details')}
                className="flex w-full items-center justify-between py-3.5 text-left text-[length:var(--pb-fs-ui)] font-normal text-[var(--pb-accent)] hover:opacity-70 cursor-pointer"
              >
                <span>Details &amp; Materials</span>
                {openAccordion === 'details' ? (
                  <Minus className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
                ) : (
                  <Plus className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
                )}
              </button>
              {openAccordion === 'details' && (
                <dl className="pb-4 space-y-2.5 text-xs text-[var(--pb-text-secondary)] leading-relaxed">
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-[var(--pb-text-muted)]">Material</dt>
                    <dd className="text-[var(--pb-accent)]">{specs.material}</dd>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-[var(--pb-text-muted)]">Hardware</dt>
                    <dd>{specs.hardware}</dd>
                  </div>
                </dl>
              )}
            </div>

            <div className="border-t" style={{ borderColor: 'var(--pb-border)' }}>
              <button
                type="button"
                aria-expanded={openAccordion === 'dimensions'}
                onClick={() => toggleAccordion('dimensions')}
                className="flex w-full items-center justify-between py-3.5 text-left text-[length:var(--pb-fs-ui)] font-normal text-[var(--pb-accent)] hover:opacity-70 cursor-pointer"
              >
                <span>Dimensions &amp; Capacity</span>
                {openAccordion === 'dimensions' ? (
                  <Minus className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
                ) : (
                  <Plus className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
                )}
              </button>
              {openAccordion === 'dimensions' && (
                <dl className="pb-4 space-y-2.5 text-xs text-[var(--pb-text-secondary)] leading-relaxed">
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-[var(--pb-text-muted)]">Dimensions</dt>
                    <dd className="text-[var(--pb-accent)] tabular-nums">{product.dimensions}</dd>
                  </div>
                  {product.fitsInside && (
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-[var(--pb-text-muted)]">Interior Capacity</dt>
                      <dd>{product.fitsInside}</dd>
                    </div>
                  )}
                </dl>
              )}
            </div>

            <div className="border-t" style={{ borderColor: 'var(--pb-border)' }}>
              <button
                type="button"
                aria-expanded={openAccordion === 'shipping'}
                onClick={() => toggleAccordion('shipping')}
                className="flex w-full items-center justify-between py-3.5 text-left text-[length:var(--pb-fs-ui)] font-normal text-[var(--pb-accent)] hover:opacity-70 cursor-pointer"
              >
                <span>Care, Shipping &amp; Returns</span>
                {openAccordion === 'shipping' ? (
                  <Minus className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
                ) : (
                  <Plus className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
                )}
              </button>
              {openAccordion === 'shipping' && (
                <div className="pb-4 space-y-2 text-xs text-[var(--pb-text-secondary)] leading-relaxed">
                  <p>
                    Store stuffed inside its archival dust bag away from prolonged humidity. Wipe brushed hardware gently with a dry cloth.
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenLegal('refunds')}
                    className="underline underline-offset-4 text-[var(--pb-accent)] cursor-pointer"
                  >
                    Read Refund &amp; Exchange Policy
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Focused Size & Fit Overlay */}
      {sizeFitOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="size-fit-dialog-title"
          onClick={() => setSizeFitOpen(false)}
        >
          <div
            className="w-full max-w-[780px] max-h-[92vh] overflow-y-auto bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex items-center justify-between border-b px-5 sm:px-8 py-4"
              style={{ borderColor: 'var(--pb-border)' }}
            >
              <div>
                <h2
                  id="size-fit-dialog-title"
                  className="font-display text-base font-normal text-[var(--pb-accent)]"
                >
                  Size &amp; Fit · {product.name}
                </h2>
                <p className="text-xs text-[var(--pb-text-muted)]">
                  True 1:1 Scale ({product.dimensions})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSizeFitOpen(false)}
                aria-label="Close Size & Fit guide"
                className="inline-flex h-9 w-9 items-center justify-center text-[var(--pb-accent)] hover:opacity-65 cursor-pointer"
              >
                <X className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
              </button>
            </div>

            <ProportionScaleStage
              key={product.id}
              product={product}
              selectedVariant={selectedVariant}
            />
          </div>
        </div>
      )}

      {/* Focused Virtual Try-On Overlay */}
      {tryOnOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tryon-dialog-title"
          onClick={() => setTryOnOpen(false)}
        >
          <div
            className="w-full max-w-[780px] max-h-[92vh] overflow-y-auto bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex items-center justify-between border-b px-5 sm:px-7 py-4"
              style={{ borderColor: 'var(--pb-border)' }}
            >
              <div>
                <h2
                  id="tryon-dialog-title"
                  className="font-display text-base font-normal text-[var(--pb-accent)]"
                >
                  Try it on · {product.name}
                </h2>
                <p className="text-xs text-[var(--pb-text-muted)]">
                  {selectedVariant.colorName} · {product.dimensions}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTryOnOpen(false)}
                aria-label="Close Try it on"
                className="inline-flex h-9 w-9 items-center justify-center text-[var(--pb-accent)] hover:opacity-65 cursor-pointer"
              >
                <X className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
              </button>
            </div>

            <VirtualTryOnPanel
              product={product}
              selectedVariant={selectedVariant}
              onSelectVariant={(variantId) => {
                setSelectedVariantId(variantId);
                setMobileSlideIdx(0);
                setZoomedPlateKey(null);
              }}
            />
          </div>
        </div>
      )}

      {/* Quiet Fixed Mobile Purchase Bar */}
      <div
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t bg-white px-5 py-3 flex items-center justify-between gap-3"
        style={{ borderColor: 'var(--pb-border)' }}
      >
        <div className="min-w-0">
          <p className="font-mono-tabular text-sm font-normal text-[var(--pb-accent)] truncate">
            {formatCurrencyPrice(selectedVariant.priceHkd || product.priceHkd, currency)}
          </p>
          <p className="text-[11px] text-[var(--pb-text-muted)] truncate">
            {selectedVariant.colorName}
          </p>
        </div>
        {selectedVariant.inStock ? (
          <button
            type="button"
            onClick={() => onAddToBag(product, selectedVariant.id)}
            className="px-5 py-2.5 text-xs uppercase tracking-[0.06em] font-medium cursor-pointer whitespace-nowrap shrink-0"
            style={{
              backgroundColor: 'var(--pb-accent)',
              color: 'var(--pb-accent-ink)',
            }}
          >
            ADD TO CART
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              document.getElementById('pdp-waitlist-email')?.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
              });
              document.getElementById('pdp-waitlist-email')?.focus();
            }}
            className="border px-4 py-2.5 text-xs font-medium text-[#B91C1C] cursor-pointer whitespace-nowrap shrink-0"
            style={{ borderColor: 'rgba(185, 28, 28, 0.35)' }}
          >
            Notify Me
          </button>
        )}
      </div>
    </article>
  );
}
