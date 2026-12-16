import { useEffect, useRef, useState, type MutableRefObject, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { getHeroSpecForProduct } from '../data/catalog';
import type { ProductItem } from '../types/store';

interface HeroOrbitStageProps {
  products: ProductItem[];
  scrollSignalRef: MutableRefObject<number>;
  stageRevealed?: boolean;
  onTexturesProgress?: (loaded: number, total: number) => void;
  onSlideAvailability?: (canLeft: boolean, canRight: boolean) => void;
  onInspectProduct: (product: ProductItem, variantId?: string) => void;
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

export function HeroOrbitStage({
  products,
  scrollSignalRef,
  stageRevealed = true,
  onTexturesProgress,
  onSlideAvailability,
  onInspectProduct,
}: HeroOrbitStageProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(1200);
  const [dragDelta, setDragDelta] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const pointerStartRef = useRef<{ x: number; pointerId: number } | null>(null);
  const suppressClickRef = useRef(false);
  const loadedImagesRef = useRef<Set<string>>(new Set());

  const count = products.length;
  const safeActiveIndex = clampIndex(activeIndex, count);
  const activeProduct = products[safeActiveIndex];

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
    loadedImagesRef.current.clear();
    const total = products.length + 1;
    onTexturesProgress?.(1, total);
    onSlideAvailability?.(products.length > 1, products.length > 1);
  }, [products, onTexturesProgress, onSlideAvailability]);

  useEffect(() => {
    if (count <= 1) return;
    const interval = window.setInterval(() => {
      const signal = scrollSignalRef.current;
      if (!signal) return;
      scrollSignalRef.current = 0;
      const steps = Math.max(1, Math.round(Math.abs(signal) / 340));
      setActiveIndex((current) => clampIndex(current + (signal > 0 ? steps : -steps), count));
    }, 60);
    return () => window.clearInterval(interval);
  }, [count, scrollSignalRef]);

  const markImageLoaded = (handle: string) => {
    if (loadedImagesRef.current.has(handle)) return;
    loadedImagesRef.current.add(handle);
    onTexturesProgress?.(loadedImagesRef.current.size + 1, count + 1);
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
      const steps = Math.round(-delta / 150);
      if (steps !== 0) {
        setActiveIndex((current) => clampIndex(current + steps, count));
      }
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 80);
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

  if (!activeProduct) return null;

  const isMobile = viewportWidth < 768;
  const radiusX = Math.min(440, Math.max(280, viewportWidth * 0.36));
  const radiusY = 158;
  const dragOffsetSteps = isMobile ? dragDelta / 150 : dragDelta / 170;
  const activeVariant = activeProduct.variants[0];

  return (
    <section
      aria-label="PabePabe rotating collection"
      className="relative bg-white px-4 pb-8 pt-7 sm:px-8 sm:pt-9"
      style={{
        opacity: stageRevealed ? 1 : 0,
        transition: reducedMotion ? 'none' : 'opacity 650ms ease',
      }}
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-1 flex items-center justify-between gap-4 border-b border-black/10 pb-3">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--pb-text-muted)] sm:text-[11px]">
            The Collection
          </p>
          <p className="hidden text-[10px] uppercase tracking-[0.16em] text-[var(--pb-text-muted)] sm:block">
            Drag to explore <span className="px-2 text-black/25">/</span> Select a piece
          </p>
          <p className="text-[10px] uppercase tracking-[0.12em] text-[var(--pb-text-muted)] sm:hidden">
            Swipe to explore
          </p>
        </div>

        <div
          className={`relative h-[430px] touch-pan-y select-none overflow-hidden sm:h-[520px] ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={finishDrag}
          onPointerCancel={cancelDrag}
          onLostPointerCapture={cancelDrag}
        >
          {!isMobile && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[316px] w-[min(88vw,1120px)] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-black/[0.055]"
            />
          )}

          {products.map((product, index) => {
            const spec = getHeroSpecForProduct(product.handle);
            const imageUrl = spec?.heroImageUrl || product.cutoutUrl || product.images[0]?.url || '';
            const aspect = spec?.aspect ?? product.cutoutAspect ?? 1.1;
            const rawWidth = spec?.displayWidthPx ?? Math.max(150, Math.min(238, product.widthCm * 5.8));
            const imageWidth = isMobile ? Math.min(196, Math.max(132, rawWidth * 0.86)) : rawWidth;
            const imageHeight = Math.min(238, imageWidth * aspect);
            const active = index === safeActiveIndex;
            let x = 0;
            let y = 0;
            let scale = 1;
            let opacity = 1;
            let zIndex = 1;
            let distance = 0;

            if (isMobile) {
              distance = signedCircularDistance(index, safeActiveIndex, count);
              const dragSpacing = Math.min(156, viewportWidth * 0.43);
              x = distance * dragSpacing + dragDelta;
              scale = distance === 0 ? 1 : Math.max(0.48, 0.76 - Math.abs(distance) * 0.12);
              opacity = Math.abs(distance) > 2 ? 0 : distance === 0 ? 1 : 0.64;
              zIndex = 20 - Math.abs(distance);
            } else {
              const angle = Math.PI + (index - safeActiveIndex + dragOffsetSteps) * ((Math.PI * 2) / count);
              const depth = (1 - Math.cos(angle)) / 2;
              x = Math.sin(angle) * radiusX;
              y = -Math.cos(angle) * radiusY;
              scale = 0.54 + depth * 0.46;
              opacity = 0.62 + depth * 0.38;
              zIndex = Math.round(depth * 100) + 1;
            }

            const transform = isMobile
              ? `translate3d(calc(-50% + ${x}px), -50%, 0) scale(${scale})`
              : `translate3d(calc(-50% + ${x}px), calc(-50% + ${y}px), 0) scale(${scale})`;

            return (
              <button
                key={product.id}
                type="button"
                aria-label={active ? `View ${product.name}` : `Bring ${product.name} to the front`}
                aria-pressed={active}
                onClick={() => {
                  if (suppressClickRef.current) return;
                  if (!active) {
                    goTo(index);
                    return;
                  }
                  onInspectProduct(product, product.variants[0]?.id);
                }}
                className="absolute left-1/2 top-1/2 flex h-[250px] w-[260px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center outline-none focus-visible:ring-1 focus-visible:ring-black/70"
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
                <img
                  src={imageUrl}
                  alt=""
                  draggable={false}
                  loading={index < 3 ? 'eager' : 'lazy'}
                  decoding="async"
                  onLoad={() => markImageLoaded(product.handle)}
                  onError={() => markImageLoaded(product.handle)}
                  className="pointer-events-none max-h-[238px] max-w-[248px] object-contain mix-blend-multiply"
                  style={{
                    width: imageWidth,
                    height: imageHeight,
                    filter: active
                      ? 'drop-shadow(0 16px 15px rgba(0,0,0,0.12))'
                      : 'drop-shadow(0 10px 10px rgba(0,0,0,0.075))',
                  }}
                />
              </button>
            );
          })}

          <div className="pointer-events-none absolute inset-x-0 bottom-2 flex items-center justify-between px-1 sm:hidden">
            <span className="text-[9px] uppercase tracking-[0.15em] text-black/40">PabePabe®</span>
            <span className="text-[9px] tabular-nums text-black/40">
              {String(safeActiveIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
          </div>
        </div>

        <div className="flex min-h-[76px] items-center justify-between gap-3 border-t border-black/10 pt-4">
          <button
            type="button"
            onClick={() => goTo(safeActiveIndex - 1)}
            aria-label="Previous bag"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center text-black/65 transition-colors hover:text-black focus-visible:outline focus-visible:outline-1 focus-visible:outline-black"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={1.4} />
          </button>

          <div className="min-w-0 flex-1 text-center" aria-live="polite" aria-atomic="true">
            <p className="truncate text-[13px] text-[var(--pb-accent)] sm:text-sm">
              {activeProduct.name}
              {activeVariant?.colorName ? <span className="text-[var(--pb-text-muted)]"> — {activeVariant.colorName}</span> : null}
            </p>
            <p className="mt-1 text-[9px] uppercase tracking-[0.16em] text-[var(--pb-text-muted)]">
              {String(safeActiveIndex + 1).padStart(2, '0')} <span className="px-1 text-black/25">/</span> {String(count).padStart(2, '0')}
            </p>
          </div>

          <button
            type="button"
            onClick={() => goTo(safeActiveIndex + 1)}
            aria-label="Next bag"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center text-black/65 transition-colors hover:text-black focus-visible:outline focus-visible:outline-1 focus-visible:outline-black"
          >
            <ChevronRight className="h-5 w-5" strokeWidth={1.4} />
          </button>

          <button
            type="button"
            onClick={() => onInspectProduct(activeProduct, activeVariant?.id)}
            className="ml-1 inline-flex shrink-0 items-center gap-2 border-b border-black/80 pb-1 text-[10px] uppercase tracking-[0.1em] text-black transition-opacity hover:opacity-55 sm:ml-4 sm:text-[11px]"
          >
            Explore bag <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </section>
  );
}
