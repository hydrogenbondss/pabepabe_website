import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { CAMPAIGN_MEDIA, HERO_RAIL_HANDLES } from '../data/catalog';
import { ProductItem } from '../types/store';
import { HeroWebGLStage } from './HeroWebGLStage';

export type HeroMediaScene = 'campaign' | 'campaign-two';

interface HeroBagRailProps {
  products: ProductItem[];
  allProducts: ProductItem[];
  isStudioMode?: boolean;
  stageRevealed?: boolean;
  onTexturesProgress?: (loaded: number, total: number) => void;
  onInspectProduct: (product: ProductItem, openTryOn?: boolean, variantId?: string) => void;
  onUpdateHeroHandles: (nextHandles: string[]) => void;
}

const HERO_MEDIA_SCENES: { id: HeroMediaScene; ariaLabel: string }[] = [
  { id: 'campaign', ariaLabel: 'Campaign video 1 of 2' },
  { id: 'campaign-two', ariaLabel: 'Campaign video 2 of 2' },
];

export function HeroBagRail({
  products,
  allProducts,
  isStudioMode = false,
  stageRevealed = true,
  onTexturesProgress,
  onInspectProduct,
  onUpdateHeroHandles,
}: HeroBagRailProps) {
  const [curatorOpen, setCuratorOpen] = useState(false);
  const [curatorSearch, setCuratorSearch] = useState('');
  const [canSlideLeft, setCanSlideLeft] = useState(false);
  const [canSlideRight, setCanSlideRight] = useState(products.length > 1);
  const [activeMedia, setActiveMedia] = useState<HeroMediaScene>('campaign');
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  const scrollSignalRef = useRef<number>(0);
  const videoRefs = useRef<Record<HeroMediaScene, HTMLVideoElement | null>>({
    campaign: null,
    'campaign-two': null,
  });

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const mobileCampaignSrc = CAMPAIGN_MEDIA.heroCampaignMobileUrl;
  const mobileCampaignTwoSrc = CAMPAIGN_MEDIA.heroCampaignTwoMobileUrl;

  useEffect(() => {
    const videos = isMobileViewport
      ? [videoRefs.current[activeMedia]]
      : [videoRefs.current.campaign, videoRefs.current['campaign-two']];

    const cleanups: (() => void)[] = [];
    for (const vid of videos) {
      if (!vid) continue;
      vid.defaultMuted = true;
      vid.muted = true;
      vid.setAttribute('muted', '');
      vid.setAttribute('playsinline', '');
      const ensurePlay = () => {
        vid.play().catch(() => {});
      };
      ensurePlay();
      vid.addEventListener('canplay', ensurePlay);
      cleanups.push(() => vid.removeEventListener('canplay', ensurePlay));
    }

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [activeMedia, isMobileViewport]);

  const activeHandleSet = useMemo(
    () => new Set(products.map((p) => p.handle)),
    [products]
  );

  const filteredCuratorList = useMemo(() => {
    const q = curatorSearch.trim().toLowerCase();
    if (!q) return allProducts;
    return allProducts.filter((item) =>
      `${item.name} ${item.seriesLabel}`.toLowerCase().includes(q)
    );
  }, [allProducts, curatorSearch]);

  const scrollRackBy = (offsetPx: number) => {
    scrollSignalRef.current += offsetPx;
  };

  const toggleHandleOnStand = (handle: string) => {
    const current = products.map((p) => p.handle);
    if (current.includes(handle)) {
      if (current.length <= 1) return;
      onUpdateHeroHandles(current.filter((h) => h !== handle));
    } else {
      onUpdateHeroHandles([...current, handle]);
    }
  };

  const moveHandleOrder = (handle: string, dir: -1 | 1) => {
    const current = products.map((p) => p.handle);
    const idx = current.indexOf(handle);
    if (idx < 0) return;
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= current.length) return;
    const copy = [...current];
    const [removed] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, removed);
    onUpdateHeroHandles(copy);
  };

  return (
    <section
      id="bag-rail"
      aria-label="Campaign Film & Pedestal Bag Showcase"
      className="relative overflow-hidden bg-white"
    >
      {/* Desktop: Full-Screen Side-by-Side [][] Portrait Films | Mobile: Full-Screen Single Frame + Bottom-Right 2-Dot Switcher */}
      <div className="relative h-[100svh] min-h-[620px] w-full overflow-hidden bg-[#efece4]">
        {isMobileViewport ? (
          <>
            <video
              key="campaign-mob"
              ref={(el) => {
                videoRefs.current.campaign = el;
              }}
              data-testid="hero-campaign-video"
              poster={CAMPAIGN_MEDIA.heroFilmPosterUrl}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              aria-label="PabePabe studio campaign video 1"
              className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500 ${
                activeMedia === 'campaign' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <source src={mobileCampaignSrc} type="video/mp4" />
            </video>

            <video
              key="campaign-two-mob"
              ref={(el) => {
                videoRefs.current['campaign-two'] = el;
              }}
              data-testid="hero-campaign-two-video"
              autoPlay
              loop
              muted
              playsInline
              preload={activeMedia === 'campaign-two' ? 'auto' : 'metadata'}
              aria-label="PabePabe studio campaign video 2"
              className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500 ${
                activeMedia === 'campaign-two' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <source src={mobileCampaignTwoSrc} type="video/mp4" />
            </video>

            {/* Bottom-Right 2-Dot Hero Film Switcher (Mobile Single Frame) */}
            <div
              role="group"
              aria-label="Switch campaign video"
              className={`absolute bottom-5 right-5 z-20 flex items-center gap-1.5 ${
                stageRevealed ? 'pb-hero-rise' : 'opacity-0'
              }`}
            >
              {HERO_MEDIA_SCENES.map((scene) => {
                const isActive = activeMedia === scene.id;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => setActiveMedia(scene.id)}
                    aria-label={scene.ariaLabel}
                    aria-pressed={isActive}
                    className="inline-flex h-9 w-9 items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-white"
                  >
                    <span
                      className={`block h-2.5 w-2.5 rounded-full transition-all duration-200 ${
                        isActive
                          ? 'bg-white scale-110 ring-1 ring-black/35'
                          : 'bg-white/45 ring-1 ring-black/30 hover:bg-white/80'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <div className="grid h-full w-full grid-cols-2">
            <div className="relative h-full w-full overflow-hidden bg-[#efece4]">
              <video
                key="campaign-desk-left"
                ref={(el) => {
                  videoRefs.current.campaign = el;
                }}
                data-testid="hero-campaign-video"
                poster={CAMPAIGN_MEDIA.heroFilmPosterUrl}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                aria-label="PabePabe studio campaign video 1"
                className="h-full w-full object-cover object-center"
              >
                <source src={mobileCampaignSrc} type="video/mp4" />
              </video>
            </div>

            <div className="relative h-full w-full overflow-hidden bg-[#efece4]">
              <video
                key="campaign-desk-right"
                ref={(el) => {
                  videoRefs.current['campaign-two'] = el;
                }}
                data-testid="hero-campaign-two-video"
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                aria-label="PabePabe studio campaign video 2"
                className="h-full w-full object-cover object-center"
              >
                <source src={mobileCampaignTwoSrc} type="video/mp4" />
              </video>
            </div>
          </div>
        )}

        {/* Quiet Top Gradient Solely Protecting Transparent Header Readability */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-black/45 via-black/15 to-transparent"
        />

        {isStudioMode && (
          <button
            type="button"
            onClick={() => setCuratorOpen(true)}
            className="absolute right-6 bottom-6 z-20 inline-flex items-center gap-1.5 border border-white/50 bg-black/40 px-3 py-1.5 text-[length:var(--pb-fs-ui)] text-white hover:bg-black/65 transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Stands</span>
          </button>
        )}
      </div>

      {/* Seamless Showroom Pedestal Stands Stage (~1/2 inch gap below full-screen videos) */}
      <div
        id="hero-pedestal-stage"
        className="group/pedestal relative bg-white pt-10 sm:pt-12 pb-4"
      >
        <div className="relative mx-auto max-w-[1440px]">
          <HeroWebGLStage
            products={products}
            scrollSignalRef={scrollSignalRef}
            stageRevealed={stageRevealed}
            onTexturesProgress={onTexturesProgress}
            onSlideAvailability={(canLeft, canRight) => {
              setCanSlideLeft(canLeft);
              setCanSlideRight(canRight);
            }}
            onInspectProduct={(product, variantId) =>
              onInspectProduct(product, false, variantId)
            }
          />

          <button
            type="button"
            disabled={!canSlideLeft}
            onClick={() => scrollRackBy(-340)}
            aria-label="Slide pedestal rail left"
            className={`inline-flex absolute left-2.5 sm:left-4 top-[42%] -translate-y-1/2 z-30 h-9 w-9 items-center justify-center border bg-white/95 text-[var(--pb-accent)] transition-opacity duration-200 cursor-pointer disabled:pointer-events-none ${
              canSlideLeft
                ? 'opacity-85 md:opacity-0 md:group-hover/pedestal:opacity-100 focus-visible:opacity-100 hover:bg-[var(--pb-surface)]'
                : 'opacity-0'
            }`}
            style={{ borderColor: 'var(--pb-border)' }}
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            disabled={!canSlideRight}
            onClick={() => scrollRackBy(340)}
            aria-label="Slide pedestal rail right"
            className={`inline-flex absolute right-2.5 sm:right-4 top-[42%] -translate-y-1/2 z-30 h-9 w-9 items-center justify-center border bg-white/95 text-[var(--pb-accent)] transition-opacity duration-200 cursor-pointer disabled:pointer-events-none ${
              canSlideRight
                ? 'opacity-85 md:opacity-0 md:group-hover/pedestal:opacity-100 focus-visible:opacity-100 hover:bg-[var(--pb-surface)]'
                : 'opacity-0'
            }`}
            style={{ borderColor: 'var(--pb-border)' }}
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Curator Modal (Accessible via ?studio=1) */}
      {curatorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 md:p-8 pb-[max(1rem,env(safe-area-inset-bottom))]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="hero-curator-title"
          onClick={() => setCuratorOpen(false)}
        >
          <div
            className="w-full max-w-[960px] max-h-[88vh] flex flex-col border bg-white shadow-2xl overflow-hidden"
            style={{ borderColor: 'var(--pb-border)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex items-start justify-between gap-4 border-b px-6 py-5"
              style={{ borderColor: 'var(--pb-border)' }}
            >
              <div>
                <p className="text-[length:var(--pb-fs-ui)] text-[var(--pb-text-muted)]">
                  Stand Display Curator
                </p>
                <h2
                  id="hero-curator-title"
                  className="font-display text-xl font-normal text-[var(--pb-accent)] mt-1"
                >
                  Choose Bags to Hang in Stand Display
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setCuratorOpen(false)}
                aria-label="Close hero bag selector"
                className="inline-flex h-10 w-10 items-center justify-center border text-[var(--pb-text-secondary)] hover:text-[var(--pb-accent)] cursor-pointer shrink-0"
                style={{ borderColor: 'var(--pb-border)' }}
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div
              className="border-b px-6 py-3 bg-[var(--pb-surface)] flex flex-col gap-2"
              style={{ borderColor: 'var(--pb-border)' }}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-[length:var(--pb-fs-ui)] font-medium text-[var(--pb-accent)]">
                  Current Display Order
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateHeroHandles(HERO_RAIL_HANDLES)}
                  className="inline-flex items-center gap-1 text-[length:var(--pb-fs-ui)] text-[var(--pb-text-muted)] hover:text-[var(--pb-accent)] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  Reset Default
                </button>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {products.map((item, idx) => (
                  <div
                    key={item.id}
                    className="shrink-0 flex items-center gap-1.5 border bg-white px-3 py-1 text-[length:var(--pb-fs-ui)]"
                    style={{ borderColor: 'var(--pb-border)' }}
                  >
                    <span className="font-medium text-[var(--pb-accent)] max-w-[140px] truncate">
                      {item.name}
                    </span>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveHandleOrder(item.handle, -1)}
                      aria-label={`Move ${item.name} earlier`}
                      className="px-1 text-[var(--pb-text-muted)] hover:text-[var(--pb-accent)] disabled:opacity-25 cursor-pointer"
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      disabled={idx === products.length - 1}
                      onClick={() => moveHandleOrder(item.handle, 1)}
                      aria-label={`Move ${item.name} later`}
                      className="px-1 text-[var(--pb-text-muted)] hover:text-[var(--pb-accent)] disabled:opacity-25 cursor-pointer"
                    >
                      ›
                    </button>
                    {products.length > 1 && (
                      <button
                        type="button"
                        onClick={() => toggleHandleOnStand(item.handle)}
                        aria-label={`Remove ${item.name} from stand`}
                        className="pl-0.5 text-[#B91C1C] hover:opacity-75 cursor-pointer"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="px-6 pt-4 pb-2">
              <input
                type="search"
                value={curatorSearch}
                onChange={(e) => setCuratorSearch(e.target.value)}
                placeholder="Search PabePabe® bags by name..."
                className="w-full border bg-white px-4 py-2 text-[length:var(--pb-fs-ui)] text-[var(--pb-text-primary)] placeholder:text-[var(--pb-text-muted)] focus:outline-none focus:border-[var(--pb-accent)]"
                style={{ borderColor: 'var(--pb-border)' }}
              />
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {filteredCuratorList.map((item) => {
                const isSelected = activeHandleSet.has(item.handle);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleHandleOnStand(item.handle)}
                    className={`group flex flex-col justify-between border p-3 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[var(--pb-accent)] bg-[var(--pb-surface)]'
                        : 'border-[var(--pb-border)] bg-white hover:border-[var(--pb-accent)]/50'
                    }`}
                  >
                    <div className="aspect-square w-full flex items-center justify-center p-2 bg-white">
                      <img
                        src={item.cutoutUrl || item.images[0]?.url}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <div className="pt-2.5 space-y-1">
                      <p className="text-[length:var(--pb-fs-ui)] font-medium text-[var(--pb-accent)] line-clamp-1">
                        {item.name}
                      </p>
                      <div className="flex items-center justify-between text-[length:var(--pb-fs-ui)] font-mono-tabular">
                        <span className="text-[var(--pb-text-muted)]">{item.dimensions}</span>
                        {isSelected ? (
                          <span className="inline-flex items-center gap-0.5 text-[var(--pb-accent)] font-medium">
                            <Check className="w-3 h-3" aria-hidden="true" />
                            Hung
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 text-[var(--pb-text-muted)] group-hover:text-[var(--pb-accent)]">
                            <Plus className="w-3 h-3" aria-hidden="true" />
                            Hang
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div
              className="border-t px-6 py-4 flex items-center justify-between bg-white"
              style={{ borderColor: 'var(--pb-border)' }}
            >
              <span className="text-[length:var(--pb-fs-ui)] text-[var(--pb-text-muted)]">
                Saved locally in browser.
              </span>
              <button
                type="button"
                onClick={() => setCuratorOpen(false)}
                className="px-6 py-2.5 text-[length:var(--pb-fs-ui)] font-medium cursor-pointer"
                style={{
                  backgroundColor: 'var(--pb-accent)',
                  color: 'var(--pb-accent-ink)',
                }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
