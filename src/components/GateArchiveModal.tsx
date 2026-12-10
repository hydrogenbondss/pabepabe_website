import { useEffect } from 'react';
import { X } from 'lucide-react';
import { GATE_STUDIES_ON_HOLD } from '../data/catalog';

interface GateArchiveModalProps {
  open: boolean;
  onClose: () => void;
}

export function GateArchiveModal({ open, onClose }: GateArchiveModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 md:p-8 pb-[max(1rem,env(safe-area-inset-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gates-hold-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[920px] max-h-[88vh] overflow-y-auto border bg-white shadow-2xl"
        style={{
          borderColor: 'var(--pb-border)',
          borderRadius: 'var(--pb-radius)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-start justify-between gap-4 border-b px-6 py-5"
          style={{ borderColor: 'var(--pb-border)' }}
        >
          <div>
            <p className="font-mono-tabular text-xs text-[var(--pb-text-muted)]">
              PARKED CONCEPTS · ON HOLD
            </p>
            <h2
              id="gates-hold-title"
              className="font-display text-2xl font-semibold text-[var(--pb-accent)] mt-1"
            >
              Entrance Gate Concepts (Parked)
            </h2>
            <p className="text-sm text-[var(--pb-text-secondary)] mt-1">
              Both spatial entrance gate references remain parked on hold outside active shopping flows.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close parked entrance gate notes"
            className="inline-flex h-11 w-11 items-center justify-center border text-[var(--pb-text-secondary)] hover:text-[var(--pb-accent)] hover:bg-[var(--pb-surface)] cursor-pointer shrink-0"
            style={{ borderColor: 'var(--pb-border)' }}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {GATE_STUDIES_ON_HOLD.map((gate) => (
            <article key={gate.id} className="space-y-3">
              <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--pb-surface)]">
                <img
                  src={gate.imageSrc}
                  alt={gate.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="space-y-1">
                <p className="font-mono-tabular text-[11px] text-[var(--pb-text-muted)]">
                  {gate.plateNumber}
                </p>
                <h3 className="font-display text-lg font-semibold text-[var(--pb-accent)]">
                  {gate.title}
                </h3>
                <p className="text-xs text-[var(--pb-text-secondary)] leading-relaxed">
                  {gate.notes}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div
          className="border-t px-6 py-4 flex justify-end bg-[var(--pb-surface)]"
          style={{ borderColor: 'var(--pb-border)' }}
        >
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-xs font-medium tracking-[0.06em] uppercase hover:bg-[#262626] cursor-pointer"
            style={{
              backgroundColor: 'var(--pb-accent)',
              color: 'var(--pb-accent-ink)',
            }}
          >
            Return to Storefront
          </button>
        </div>
      </div>
    </div>
  );
}
