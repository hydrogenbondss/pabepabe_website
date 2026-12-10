import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import { formatCurrencyPrice, PRODUCT_CATALOG } from '../data/catalog';
import { CurrencyCode, ProductItem, SeriesFilter } from '../types/store';
import { PabePedestalStand } from './PabePedestalStand';
import { DizzyStars } from './DizzyStars';
import { sanitizeSearchInput } from '../utils/sanitize';

interface NotFoundPageProps {
  currency: CurrencyCode;
  onNavigateShop: (sectionHash?: string, series?: SeriesFilter) => void;
  onNavigateStories: () => void;
  onNavigateAbout: () => void;
  onInspectProduct: (product: ProductItem, openTryOn?: boolean) => void;
}

export function NotFoundPage({
  currency,
  onNavigateShop,
  onNavigateStories,
  onNavigateAbout,
  onInspectProduct,
}: NotFoundPageProps) {
  const [query, setQuery] = useState('');

  const quickMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      const picks = [
        'knob-bag-small',
        'fluet-boston',
        'knob-mini-fall26-winter-limited-edition',
        'socket-boston-large',
      ];
      return picks
        .map((h) => PRODUCT_CATALOG.find((p) => p.handle === h))
        .filter((p): p is ProductItem => Boolean(p));
    }
    return PRODUCT_CATALOG.filter((p) =>
      `${p.name} ${p.seriesLabel} ${p.variants.map((v) => v.colorName).join(' ')}`
        .toLowerCase()
        .includes(q)
    ).slice(0, 4);
  }, [query]);

  return (
    <section
      aria-labelledby="not-found-title"
      className="mx-auto max-w-[1160px] px-6 md:px-10 py-10 md:py-16"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Visual: Vacant Showroom Pedestal + Orbiting Dizzy Stars */}
        <div className="lg:col-span-5">
          <div
            className="relative overflow-hidden border pt-10 pb-0 flex flex-col items-center justify-end min-h-[380px] bg-[var(--pb-surface)]"
            style={{
              borderColor: 'var(--pb-border)',
            }}
          >
            <div className="relative w-[176px] h-[250px] flex items-end justify-center -mb-[16px] z-10">
              <DizzyStars visible={true} variant="rail" />
              <PabePedestalStand
                hangXPercent={50}
                saddleWidthPx={54}
                isFocused={true}
                standId="not-found-vacant-stand"
              />
            </div>

            {/* Architectural Gallery Floor Line */}
            <div
              aria-hidden="true"
              className="w-full h-[28px] border-t bg-white"
              style={{
                borderColor: 'var(--pb-border)',
              }}
            />

            <div className="w-full bg-white py-3 px-4 border-t text-center" style={{ borderColor: 'var(--pb-border)' }}>
              <span className="font-mono-tabular text-[11px] tracking-wider text-[var(--pb-text-muted)]">
                STAND VACANT · ERROR 404
              </span>
            </div>
          </div>
        </div>

        {/* Right Editorial Copy + Instant Catalog Finder */}
        <div className="lg:col-span-7 space-y-7">
          <div className="space-y-3">
            <p className="font-mono-tabular text-xs font-semibold tracking-widest text-[var(--pb-text-muted)]">
              404 · PAGE NOT FOUND
            </p>
            <h1
              id="not-found-title"
              className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-[var(--pb-accent)] leading-[1.06]"
              style={{ textWrap: 'balance' }}
            >
              Nothing Hanging on This Stand
            </h1>
            <p className="text-sm md:text-base text-[var(--pb-text-secondary)] leading-relaxed max-w-xl">
              The piece or link you followed may have moved from the display plinth. Search the
              archive below or return to the full collection.
            </p>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigateShop('#collections', 'all')}
              className="inline-flex items-center gap-2 px-6 py-3 text-xs font-medium tracking-[0.06em] uppercase transition-colors hover:bg-[#262626] cursor-pointer"
              style={{
                backgroundColor: 'var(--pb-accent)',
                color: 'var(--pb-accent-ink)',
              }}
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Browse Bags</span>
            </button>

            <button
              type="button"
              onClick={onNavigateStories}
              className="border px-5 py-3 text-xs font-medium text-[var(--pb-accent)] hover:bg-[var(--pb-surface)] transition-colors cursor-pointer"
              style={{ borderColor: 'var(--pb-border)' }}
            >
              Art Stories
            </button>

            <button
              type="button"
              onClick={onNavigateAbout}
              className="border px-5 py-3 text-xs font-medium text-[var(--pb-accent)] hover:bg-[var(--pb-surface)] transition-colors cursor-pointer"
              style={{ borderColor: 'var(--pb-border)' }}
            >
              About PabePabe®
            </button>
          </div>

          {/* Direct Bag Search & Quick Suggestions */}
          <div
            className="border bg-[var(--pb-surface)] p-5 space-y-4"
            style={{ borderColor: 'var(--pb-border)' }}
          >
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--pb-text-muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(sanitizeSearchInput(e.target.value))}
                placeholder="Search KNOB, Flute Boston, Sound Objects, Limited Edition..."
                aria-label="Search PabePabe® bags from 404 page"
                className="w-full border bg-white pl-11 pr-4 py-2.5 text-xs text-[var(--pb-text-primary)] placeholder:text-[var(--pb-text-muted)] focus:outline-none focus:border-[var(--pb-accent)]"
                style={{ borderColor: 'var(--pb-border)' }}
              />
            </div>

            {quickMatches.length === 0 ? (
              <p className="text-xs text-[var(--pb-text-muted)] py-2">
                No pieces match &ldquo;{query}&rdquo;. Clear the field or browse all bags.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {quickMatches.map((bag) => (
                  <button
                    key={bag.id}
                    type="button"
                    onClick={() => onInspectProduct(bag, false)}
                    className="group flex items-center gap-3 border bg-white p-2.5 text-left hover:border-[var(--pb-accent)] transition-colors cursor-pointer"
                    style={{ borderColor: 'var(--pb-border)' }}
                  >
                    <div
                      className="h-14 w-14 p-1 flex items-center justify-center shrink-0"
                      style={{ backgroundColor: 'var(--pb-surface)' }}
                    >
                      <img
                        src={bag.images[0]?.url}
                        alt={bag.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain mix-blend-multiply"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[var(--pb-accent)] truncate">
                        {bag.name}
                      </p>
                      <p className="text-[11px] font-mono-tabular text-[var(--pb-text-muted)] mt-0.5">
                        {formatCurrencyPrice(bag.priceHkd, currency)}
                      </p>
                    </div>
                    <ArrowRight
                      className="w-3.5 h-3.5 text-[var(--pb-text-muted)] group-hover:text-[var(--pb-accent)] shrink-0 mr-1"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
