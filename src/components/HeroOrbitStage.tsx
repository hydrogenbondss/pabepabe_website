import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatCurrencyPrice, getHeroSpecForProduct } from '../data/catalog';
import type { CurrencyCode, ProductItem, ProductVariant } from '../types/store';

interface HeroOrbitStageProps {
  products: ProductItem[];
  currency: CurrencyCode;
  stageRevealed?: boolean;
  onTexturesProgress?: (loaded: number, total: number) => void;
  onInspectProduct: (product: ProductItem, variantId?: string) => void;
  onAddToBag: (product: ProductItem, variantId: string) => void;
}

const clampIndex = (value: number, length: number) =>
  length > 0 ? ((value % length) + length) % length : 0;

function signedCircularDistance(index: number, activeIndex: number, length: number) {
  if (length <= 1) return 0;
  let distance = index - activeIndex;
  if (distance > length / 2) distance -= length;
  if (distance < -length / 2) distance += length;
  return distance;
}

function variantFor(product: ProductItem, selectedId?: string): ProductVariant {
  return product.variants.find((variant) => variant.id === selectedId) ?? product.variants[0];
}

function imageFor(product: ProductItem, variant: ProductVariant, isActive: boolean) {
  const selectedFrame = product.images[variant?.preferredFrameIndex ?? -1];
  if (isActive && selectedFrame?.cutoutUrl) return selectedFrame.cutoutUrl;
  const curated = getHeroSpecForProduct(product.handle);
  if (curated?.heroImageUrl) return curated.heroImageUrl;
  return product.cutoutUrl || selectedFrame?.cutoutUrl || selectedFrame?.url || product.images[0]?.url || '';
}

export function HeroOrbitStage({
  products,
  currency,
  stageRevealed = true,
  onTexturesProgress,
  onInspectProduct,
  onAddToBag,
}: HeroOrbitStageProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window === 'undefined' ? 1200 : window.innerWidth
  );
  const [dragDelta, setDragDelta] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const pointerStartRef = useRef<{ x: number; pointerId: number } | null>(null);
  const suppressClickRef = useRef(false);
  const loadedImagesRef = useRef<Set<string>>(new Set());
  const progressKeyRef = useRef('');
  const onTexturesProgressRef = useRef(onTexturesProgress);
  onTexturesProgressRef.current = onTexturesProgress;

  const productsKey = products.map((product) => product.handle).join('|');
  if (progressKeyRef.current !== productsKey) {
    progressKeyRef.current = productsKey;
    loadedImagesRef.current.clear();
  }

  const count = products.length;
  const safeActiveIndex = clampIndex(activeIndex, count);
  const activeProduct = products[safeActiveIndex];
  const activeVariant = activeProduct
    ? variantFor(activeProduct, selectedVariants[activeProduct.id])
    : undefined;

  useEffect(() => {
    const syncViewport = () => setViewportWidth(window.innerWidth);
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReducedMotion(motionQuery.matches);
    syncViewport();
    syncMotion();
    window.addEventListener('resize', syncViewport);
    motionQuery.addEventListener('change', syncMotion);
    return () => {
      window.removeEventListener('resize', syncViewport);
      motionQuery.removeEventListener('change', syncMotion);
    };
  }, []);

  useEffect(() => {
    setActiveIndex((current) => clampIndex(current, products.length));
    onTexturesProgressRef.current?.(loadedImagesRef.current.size + 1, products.length + 1);
  }, [productsKey, count]);

  const markImageLoaded = (handle: string) => {
    if (loadedImagesRef.current.has(handle)) return;
    loadedImagesRef.current.add(handle);
    onTexturesProgressRef.current?.(loadedImagesRef.current.size + 1, count + 1);
  };

  const finishDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    if (!start || start.pointerId !== event.pointerId) return;
    const delta = event.clientX - start.x;
    pointerStartRef.current = null;
    setIsDragging(false);
    setDragDelta(0);
    if (Math.abs(delta) > 12) {
      suppressClickRef.current = true;
      if (Math.abs(delta) > 38) {
        const steps = Math.max(1, Math.round(Math.abs(delta) / 145));
        setActiveIndex((current) => clampIndex(current - Math.sign(delta) * steps, count));
      }
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 90);
    }
  };

  const startDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    pointerStartRef.current = { x: event.clientX, pointerId: event.pointerId };
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const moveDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    if (!start || start.pointerId !== event.pointerId) return;
    setDragDelta(event.clientX - start.x);
  };

  const cancelDrag = () => {
    pointerStartRef.current = null;
    setIsDragging(false);
    setDragDelta(0);
  };

  const goTo = (nextIndex: number) => {
    setActiveIndex(clampIndex(nextIndex, count));
  };

  if (!activeProduct || !activeVariant) return null;

  const isMobile = viewportWidth < 1024;
  const radiusX = Math.min(340, Math.max(205, viewportWidth * 0.27));
  const radiusY = 54;
  const dragOffsetSteps = dragDelta / 170;

  return (
    <section
      aria-label="PabePabe featured bag carousel"
      className="relative bg-white px-4 pb-8 pt-5 sm:px-7 sm:pt-7"
      style={{
        opacity: stageRevealed ? 1 : 0,
        transition: reducedMotion ? 'none' : 'opacity 650ms ease',
      }}
    >
      <div className="mx-auto max-w-[1460px]">
        <div className="mb-3 flex items-center justify-between border-b border-black/10 pb-3">
          <p className="text-[10px] uppercase tracking-[0.22em] text-black/55 sm:text-[11px]">
            PabePabe Objects
          </p>
          <p className="text-[9px] uppercase tracking-[0.16em] text-black/40 sm:text-[10px]">
            {isMobile ? 'Swipe to rotate' : 'Drag to rotate'} <span className="px-2">/</span> Select a bag
          </p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-[minmax(0,1fr)_310px] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_350px]">
          <div className="min-w-0">
            <div
              className={
                'relative h-[370px] touch-pan-y select-none overflow-hidden sm:h-[450px] lg:h-[510px] ' +
                (isDragging ? 'cursor-grabbing' : 'cursor-grab')
              }
              onPointerDown={startDrag}
              onPointerMove={moveDrag}
              onPointerUp={finishDrag}
              onPointerCancel={cancelDrag}
              onLostPointerCapture={cancelDrag}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[37px] left-1/2 h-[100px] w-[78%] -translate-x-1/2 rounded-[50%]"
                style={{
                  background: 'radial-gradient(ellipse at center, rgba(30,32,35,0.075) 0%, rgba(30,32,35,0.025) 42%, rgba(30,32,35,0) 72%)',
                }}
              />

              {products.map((product, index) => {
                const active = index === safeActiveIndex;
                const distance = signedCircularDistance(index, safeActiveIndex, count);
                const variant = variantFor(product, selectedVariants[product.id]);
                const spec = getHeroSpecForProduct(product.handle);
                const imageUrl = imageFor(product, variant, active);
                const rawWidth = spec?.displayWidthPx ?? Math.max(150, Math.min(238, product.widthCm * 5.8));
                const baseWidth = isMobile
                  ? Math.min(210, Math.max(145, rawWidth * 0.9))
                  : Math.min(250, Math.max(155, rawWidth * 1.04));
                const aspect = spec?.aspect ?? product.cutoutAspect ?? 1;
                let x = 0;
                let y = 0;
                let scale = 1;
                let opacity = 1;
                let zIndex = 100;

                if (isMobile) {
                  const spacing = Math.min(255, viewportWidth * 0.57);
                  x = distance * spacing + dragDelta;
                  scale = distance === 0 ? 1 : Math.max(0.48, 0.8 - Math.abs(distance) * 0.13);
                  opacity = Math.abs(distance) > 1.5 ? 0 : distance === 0 ? 1 : 0.58;
                  zIndex = 80 - Math.abs(distance) * 10;
                } else {
                  const angle = (distance + dragOffsetSteps) * ((Math.PI * 2) / Math.max(count, 4));
                  const depth = (1 + Math.cos(angle)) / 2;
                  x = Math.sin(angle) * radiusX;
                  y = -(1 - Math.cos(angle)) * radiusY;
                  scale = 0.56 + depth * 0.44;
                  opacity = 0.5 + depth * 0.5;
                  zIndex = Math.round(depth * 70) + 10;
                }

                const transform = isMobile
                  ? 'translate3d(calc(-50% + ' + x + 'px), -50%, 0) scale(' + scale + ')'
                  : 'translate3d(calc(-50% + ' + x + 'px), calc(-50% + ' + y + 'px), 0) scale(' + scale + ')';
                const imageWidth = baseWidth * scale;
                const imageHeight = Math.min(320, imageWidth * aspect);
                const shadowOpacity = active ? 0.19 : 0.1 + (scale * 0.035);

                return (
                  <button
                    key={product.id}
                    type="button"
                    aria-label={active ? 'Featured bag: ' + product.name : 'Bring ' + product.name + ' to the front'}
                    aria-pressed={active}
                    onClick={() => {
                      if (suppressClickRef.current) return;
                      if (!active) goTo(index);
                      else onInspectProduct(product, variant?.id);
                    }}
                    className="absolute left-1/2 top-1/2 flex h-[330px] w-[290px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-end outline-none focus-visible:ring-1 focus-visible:ring-black/70"
                    style={{
                      zIndex,
                      opacity,
                      transform,
                      transition: reducedMotion || isDragging
                        ? 'none'
                        : 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1), opacity 520ms ease',
                      pointerEvents: opacity < 0.05 ? 'none' : 'auto',
                    }}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-[32px] left-1/2 h-[19px] w-[62%] -translate-x-1/2 rounded-[50%] blur-[8px]"
                      style={{
                        background: 'radial-gradient(ellipse at center, rgba(24,25,27,' + shadowOpacity + ') 0%, rgba(24,25,27,0.045) 48%, rgba(24,25,27,0) 76%)',
                        transform: 'translateX(-50%) scale(' + (0.72 + scale * 0.28) + ', 1)',
                      }}
                    />
                    <img
                      src={imageUrl}
                      alt=""
                      draggable={false}
                      loading={Math.abs(distance) < 2 ? 'eager' : 'lazy'}
                      decoding="async"
                      onLoad={() => markImageLoaded(product.handle)}
                      onError={() => markImageLoaded(product.handle)}
                      className="pointer-events-none relative z-[1] mb-[48px] object-contain mix-blend-multiply"
                      style={{
                        width: imageWidth,
                        height: imageHeight,
                        filter: 'drop-shadow(0 18px 14px rgba(0,0,0,' + shadowOpacity + ')) drop-shadow(0 3px 3px rgba(0,0,0,0.075))',
                      }}
                    />
                  </button>
                );
              })}

              <div className="pointer-events-none absolute inset-x-0 bottom-2 flex items-center justify-between px-1 lg:hidden">
                <span className="text-[9px] uppercase tracking-[0.15em] text-black/35">PabePabe®</span>
                <span className="text-[9px] tabular-nums text-black/40">
                  {String(safeActiveIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-black/10 pt-2">
              <button
                type="button"
                onClick={() => goTo(safeActiveIndex - 1)}
                aria-label="Previous bag"
                className="inline-flex h-9 w-9 items-center justify-center text-black/60 transition-colors hover:text-black focus-visible:outline focus-visible:outline-1 focus-visible:outline-black"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.4} />
              </button>
              <div className="flex flex-1 items-center justify-center gap-1.5">
                {products.map((product, index) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => goTo(index)}
                    aria-label={'Show ' + product.name}
                    aria-pressed={index === safeActiveIndex}
                    className={
                      'h-1 rounded-full transition-all duration-300 ' +
                      (index === safeActiveIndex ? 'w-7 bg-black/75' : 'w-3 bg-black/15 hover:bg-black/35')
                    }
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => goTo(safeActiveIndex + 1)}
                aria-label="Next bag"
                className="inline-flex h-9 w-9 items-center justify-center text-black/60 transition-colors hover:text-black focus-visible:outline focus-visible:outline-1 focus-visible:outline-black"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.4} />
              </button>
            </div>
          </div>

          <aside
            aria-live="polite"
            aria-atomic="true"
            className="flex min-w-0 flex-col border-t border-black/10 pt-4 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-7"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-[9px] uppercase tracking-[0.2em] text-black/45">Featured bag</p>
              <p className="text-[9px] tabular-nums tracking-[0.12em] text-black/40">
                {String(safeActiveIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
              </p>
            </div>

            <p className="mt-5 text-[10px] uppercase tracking-[0.15em] text-black/45">
              {activeProduct.seriesLabel}
            </p>
            <h2 className="mt-2 font-display text-[25px] font-normal leading-[1.12] text-[var(--pb-accent)] sm:text-[28px]">
              {activeProduct.name}
            </h2>
            <p className="mt-3 font-mono-tabular text-[15px] text-[var(--pb-accent)]">
              {formatCurrencyPrice(activeVariant.priceHkd || activeProduct.priceHkd, currency)}
            </p>
            <p className="mt-4 text-[12px] leading-[1.75] text-[var(--pb-text-secondary)]">
              {activeProduct.description}
            </p>

            <div className="mt-6 border-t border-black/10 pt-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[9px] uppercase tracking-[0.16em] text-black/45">Colour</p>
                <p className="text-[10px] text-black/60">{activeVariant.colorName}</p>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {activeProduct.variants.map((variant) => (
                  <button
                    key={variant.id}
                    type="button"
                    title={variant.colorName}
                    aria-label={'Select ' + variant.colorName}
                    aria-pressed={variant.id === activeVariant.id}
                    onClick={() =>
                      setSelectedVariants((current) => ({
                        ...current,
                        [activeProduct.id]: variant.id,
                      }))
                    }
                    className={
                      'inline-flex h-7 w-7 items-center justify-center rounded-full border transition-all ' +
                      (variant.id === activeVariant.id ? 'border-black ring-1 ring-black ring-offset-2' : 'border-black/15 hover:border-black/55')
                    }
                    style={{
                      background: variant.hexSecondary
                        ? 'linear-gradient(135deg, ' + variant.hex + ' 50%, ' + variant.hexSecondary + ' 50%)'
                        : variant.hex,
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="mt-6 border-t border-black/10 pt-4">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-black/45">Dimensions</span>
                <span className="text-black/70">{activeProduct.dimensions}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-[10px]">
                <span className="text-black/45">Availability</span>
                <span className={activeVariant.inStock ? 'text-black/70' : 'text-[#9b2e2e]'}>
                  {activeVariant.inStock ? (activeVariant.lowStock ? 'Low stock' : 'In stock') : 'Sold out'}
                </span>
              </div>
            </div>

            <div className="mt-auto space-y-3 pt-7">
              {activeVariant.inStock ? (
                <button
                  type="button"
                  onClick={() => onAddToBag(activeProduct, activeVariant.id)}
                  className="flex w-full items-center justify-center bg-[var(--pb-accent)] px-5 py-3.5 text-[10px] font-medium uppercase tracking-[0.13em] text-[var(--pb-accent-ink)] transition-opacity hover:opacity-80"
                >
                  Add to bag
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onInspectProduct(activeProduct, activeVariant.id)}
                  className="flex w-full items-center justify-center border border-black/35 px-5 py-3.5 text-[10px] font-medium uppercase tracking-[0.13em] text-[var(--pb-accent)] transition-colors hover:bg-black/[0.035]"
                >
                  Restock details
                </button>
              )}
              <button
                type="button"
                onClick={() => onInspectProduct(activeProduct, activeVariant.id)}
                className="flex w-full items-center justify-center gap-2 py-2 text-[10px] uppercase tracking-[0.12em] text-black/65 transition-colors hover:text-black"
              >
                View full details <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
