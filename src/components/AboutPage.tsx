import { ArrowLeft } from 'lucide-react';
import { BUSINESS_DETAILS, STOCKIST_DIRECTORY } from '../data/catalog';

interface AboutPageProps {
  onBackToShop: () => void;
}

export function AboutPage({ onBackToShop }: AboutPageProps) {
  return (
    <section
      aria-labelledby="about-heading"
      className="mx-auto max-w-[1160px] px-6 md:px-10 py-12 md:py-16 space-y-16"
    >
      <div className="space-y-8">
        <button
          type="button"
          onClick={onBackToShop}
          className="inline-flex items-center gap-2 border px-4 py-2 text-xs text-[var(--pb-accent)] hover:bg-[var(--pb-surface)] transition-colors cursor-pointer"
          style={{ borderColor: 'var(--pb-border)' }}
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Back to Bags
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-5">
            <h1
              id="about-heading"
              className="font-display text-[length:var(--pb-fs-display)] font-normal text-[var(--pb-accent)] leading-[1.12]"
            >
              About {BUSINESS_DETAILS.brandName}
            </h1>
            <p className="text-base md:text-lg text-[var(--pb-text-primary)] leading-relaxed max-w-2xl">
              Founded in {BUSINESS_DETAILS.founded} by Liu Xing and Logan Chan, PabePabe® is an
              independent accessories house rooted in functional surrealism and sculptural object
              design.
            </p>
            <p className="text-sm md:text-base text-[var(--pb-text-secondary)] leading-relaxed max-w-2xl">
              Rather than decorating bags with logos, PabePabe® draws from everyday readymades,
              architectural hardware, electrical plates, and acoustic instruments, rebuilding each
              familiar form in full-grain ox leather and custom-molded detailing.
            </p>
          </div>
          <div className="lg:col-span-4 text-xs text-[var(--pb-text-muted)] space-y-1.5 lg:text-right">
            <p className="text-[var(--pb-accent)] font-medium">{BUSINESS_DETAILS.instagramHandle}</p>
            <p>
              <a
                href={`mailto:${BUSINESS_DETAILS.email}`}
                className="underline hover:text-[var(--pb-accent)]"
              >
                {BUSINESS_DETAILS.email}
              </a>
            </p>
          </div>
        </div>
      </div>

      {/* Edge-to-Edge Editorial Lookbook Portraits */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="overflow-hidden bg-[var(--pb-surface)] aspect-[4/5]">
          <img
            src="/catalog/knob-bag-small-model.jpg"
            alt="PabePabe® KNOB bag SMALL carried in soft-draped suede with brushed door latch"
            className="h-full w-full object-cover object-top"
          />
        </div>
        <div className="overflow-hidden bg-[var(--pb-surface)] aspect-[4/5]">
          <img
            src="/catalog/knob-bag-large-model.jpg"
            alt="PabePabe® KNOB bag LARGE editorial portrait"
            className="h-full w-full object-cover object-top"
          />
        </div>
      </div>

      {/* Store & Partner Locations */}
      <div className="space-y-6 pt-2">
        <h2 className="font-display text-xl font-normal text-[var(--pb-accent)]">
          Stores &amp; Global Stockists
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {STOCKIST_DIRECTORY.map((loc) => (
            <div
              key={loc.name}
              className="border bg-white p-5 space-y-2"
              style={{ borderColor: 'var(--pb-border)' }}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[var(--pb-accent)]">{loc.name}</span>
                <span className="text-[var(--pb-text-muted)]">{loc.city}</span>
              </div>
              <p className="text-xs text-[var(--pb-text-secondary)]">{loc.district}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
