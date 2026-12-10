import { useEffect, useState } from 'react';
import { MapPin, X } from 'lucide-react';
import { BUSINESS_DETAILS, STOCKIST_DIRECTORY, STOCKIST_NAMES } from '../data/catalog';

function StockistSequence({ onOpenDirectory }: { onOpenDirectory: () => void }) {
  return (
    <div className="flex items-center gap-10 pr-10">
      {STOCKIST_NAMES.map((name) => (
        <span key={name} className="inline-flex items-center gap-10 whitespace-nowrap">
          <button
            type="button"
            onClick={onOpenDirectory}
            className="text-lg md:text-xl font-normal tracking-[0.04em] uppercase text-[var(--pb-accent)] hover:opacity-60 transition-opacity cursor-pointer"
          >
            {name}
          </button>
          <span aria-hidden="true" className="text-[var(--pb-text-muted)] text-lg">
            ·
          </span>
        </span>
      ))}
    </div>
  );
}

export function StockistMarquee() {
  const [directoryOpen, setDirectoryOpen] = useState(false);

  useEffect(() => {
    if (!directoryOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDirectoryOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [directoryOpen]);

  return (
    <section
      id="stockists"
      aria-label="Global Stockists"
      className="border-y overflow-hidden py-7 bg-white"
      style={{
        borderColor: 'var(--pb-border)',
      }}
    >
      <div className="mx-auto max-w-[1360px] px-6 md:px-10 mb-4 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono-tabular text-[var(--pb-text-muted)]">
        <div className="flex items-center gap-3">
          <span>GLOBAL STOCKISTS</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setDirectoryOpen(true)}
            className="inline-flex items-center gap-1 text-[var(--pb-accent)] underline underline-offset-4 cursor-pointer"
          >
            <MapPin className="w-3 h-3" aria-hidden="true" />
            <span>View Hong Kong Store &amp; Stockist Directory</span>
          </button>
        </div>
        <span>HONG KONG · LONDON · SINGAPORE · SHANGHAI</span>
      </div>

      <div className="pb-marquee-wrap w-full overflow-hidden">
        <div className="pb-marquee-track">
          <StockistSequence onOpenDirectory={() => setDirectoryOpen(true)} />
          <StockistSequence onOpenDirectory={() => setDirectoryOpen(true)} />
          <StockistSequence onOpenDirectory={() => setDirectoryOpen(true)} />
          <StockistSequence onOpenDirectory={() => setDirectoryOpen(true)} />
        </div>
      </div>

      {directoryOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 md:p-8 pb-[max(1rem,env(safe-area-inset-bottom))]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="stockist-dir-title"
          onClick={() => setDirectoryOpen(false)}
        >
          <div
            className="w-full max-w-[820px] max-h-[86vh] overflow-y-auto border bg-white shadow-2xl"
            style={{ borderColor: 'var(--pb-border)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex items-start justify-between gap-4 border-b px-6 py-5"
              style={{ borderColor: 'var(--pb-border)' }}
            >
              <div>
                <p className="font-mono-tabular text-xs text-[var(--pb-text-muted)]">
                  HONG KONG STORE &amp; GLOBAL STOCKISTS
                </p>
                <h2
                  id="stockist-dir-title"
                  className="font-display text-xl font-normal text-[var(--pb-accent)] mt-1"
                >
                  PabePabe® Store &amp; Global Partners
                </h2>
                <p className="text-xs text-[var(--pb-text-secondary)] mt-1 max-w-xl leading-relaxed">
                  Established in {BUSINESS_DETAILS.founded} by Liu Xing and Logan Chan in Hong Kong.
                  Our Hong Kong store is located at {BUSINESS_DETAILS.address}.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setDirectoryOpen(false)}
                aria-label="Close stockist directory"
                className="inline-flex h-10 w-10 items-center justify-center border text-[var(--pb-text-secondary)] hover:text-[var(--pb-accent)] hover:bg-[var(--pb-surface)] cursor-pointer shrink-0"
                style={{ borderColor: 'var(--pb-border)' }}
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {STOCKIST_DIRECTORY.map((loc) => (
                <article
                  key={loc.name}
                  className="border p-4 space-y-1.5"
                  style={{ borderColor: 'var(--pb-border)', backgroundColor: 'var(--pb-surface)' }}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular text-[var(--pb-text-muted)]">
                    <span>{loc.city.toUpperCase()}</span>
                  </div>
                  <h3 className="text-sm font-medium text-[var(--pb-accent)]">
                    {loc.name}
                  </h3>
                  <p className="text-xs text-[var(--pb-text-secondary)]">
                    {loc.district}
                  </p>
                </article>
              ))}
            </div>

            <div
              className="border-t px-6 py-4 flex items-center justify-between text-xs text-[var(--pb-text-muted)]"
              style={{ borderColor: 'var(--pb-border)' }}
            >
              <span>Wholesale &amp; Press: {BUSINESS_DETAILS.email}</span>
              <button
                type="button"
                onClick={() => setDirectoryOpen(false)}
                className="px-5 py-2 text-xs font-medium hover:opacity-85 cursor-pointer"
                style={{
                  backgroundColor: 'var(--pb-accent)',
                  color: 'var(--pb-accent-ink)',
                }}
              >
                Close Directory
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
