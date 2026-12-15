import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { formatCurrencyPrice, PRODUCT_CATALOG } from '../data/catalog';
import { CurrencyCode, LegalDocId, ProductItem, SeriesFilter } from '../types/store';
import { sanitizeSearchInput } from '../utils/sanitize';

interface CommandMenuModalProps {
  open: boolean;
  currency: CurrencyCode;
  onClose: () => void;
  onSelectProduct: (product: ProductItem) => void;
  onSelectSeries: (series: SeriesFilter) => void;
  onSelectRecent: () => void;
  onSelectStories: () => void;
  onOpenSaved?: () => void;
  onOpenBag: () => void;
  onOpenLegal: (doc: LegalDocId) => void;
}

export function CommandMenuModal({
  open,
  currency,
  onClose,
  onSelectProduct,
  onSelectSeries,
  onSelectRecent,
  onSelectStories,
  onOpenSaved,
  onOpenBag,
  onOpenLegal,
}: CommandMenuModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const matches = useMemo(() => {
    const clean = query.trim().toLowerCase();
    if (!clean) return PRODUCT_CATALOG.slice(0, 6);
    return PRODUCT_CATALOG.filter((p) => {
      const hay = `${p.name} ${p.seriesLabel} ${p.variants
        .map((v) => v.colorName)
        .join(' ')}`.toLowerCase();
      return hay.includes(clean);
    }).slice(0, 8);
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 pt-[10vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Quick store search and command menu"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[600px] border bg-white shadow-2xl overflow-hidden"
        style={{ borderColor: 'var(--pb-border)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center gap-3 border-b px-4 py-3"
          style={{ borderColor: 'var(--pb-border)' }}
        >
          <Search className="w-4 h-4 text-[var(--pb-text-muted)] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(sanitizeSearchInput(e.target.value))}
            placeholder="Search bags, colorways, or jump to a section..."
            aria-label="Command menu search"
            className="flex-1 bg-transparent text-sm text-[var(--pb-text-primary)] placeholder:text-[var(--pb-text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command menu"
            className="inline-flex h-9 w-9 items-center justify-center text-[var(--pb-text-muted)] hover:text-[var(--pb-accent)] hover:bg-[var(--pb-surface)] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y" style={{ borderColor: 'var(--pb-border)' }}>
          <div className="p-2">
            <p className="px-3 py-1.5 text-[11px] font-mono-tabular text-[var(--pb-text-muted)]">
              {query.trim() ? `Matches (${matches.length})` : 'Featured Bags'}
            </p>
            {matches.length === 0 ? (
              <p className="px-3 py-6 text-xs text-[var(--pb-text-muted)]">
                No bags match &ldquo;{query}&rdquo;.
              </p>
            ) : (
              matches.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => {
                    onSelectProduct(product);
                    onClose();
                  }}
                  className="group flex w-full items-center justify-between gap-3 px-3 py-2 text-left hover:bg-[var(--pb-surface)] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={product.images[0]?.url}
                      alt=""
                      className="h-10 w-10 object-contain mix-blend-multiply shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[var(--pb-accent)] truncate">
                        {product.name}
                      </p>
                      <p className="text-[11px] font-mono-tabular text-[var(--pb-text-muted)]">
                        {formatCurrencyPrice(product.priceHkd, currency)}
                      </p>
                    </div>
                  </div>

                  <ArrowRight
                    className="w-3.5 h-3.5 text-[var(--pb-text-muted)] opacity-0 group-hover:opacity-100 group-hover:text-[var(--pb-accent)] transition-opacity shrink-0"
                    aria-hidden="true"
                  />
                </button>
              ))
            )}
          </div>

          <div className="p-2">
            <p className="px-3 py-1.5 text-[11px] font-mono-tabular text-[var(--pb-text-muted)]">
              Collections &amp; Store
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 px-2 pb-1 text-xs">
              {(
                [
                  { label: 'Recently Added', action: onSelectRecent },
                  { label: 'KNOB Series', action: () => onSelectSeries('knob') },
                  { label: 'Sound Objects', action: () => onSelectSeries('sound') },
                  { label: 'Objects', action: () => onSelectSeries('object') },
                  { label: 'Limited Edition', action: () => onSelectSeries('limited') },
                  { label: 'Art Stories', action: onSelectStories },
                  ...(onOpenSaved ? [{ label: 'Saved Items', action: onOpenSaved }] : []),
                  { label: 'Open Cart', action: onOpenBag },
                  { label: 'Refund Policy', action: () => onOpenLegal('refunds') },
                ] as const
              ).map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  className="px-3 py-2 text-left text-[var(--pb-text-secondary)] hover:text-[var(--pb-accent)] hover:bg-[var(--pb-surface)] transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
