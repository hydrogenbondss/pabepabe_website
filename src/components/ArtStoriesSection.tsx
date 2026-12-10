import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ART_STORIES, PRODUCT_CATALOG } from '../data/catalog';
import { ArtStory, ProductItem } from '../types/store';

interface ArtStoriesSectionProps {
  initialStoryId?: string | null;
  onBackToShop: () => void;
  onStoryAction: (action: ArtStory['actionType']) => void;
  onInspectProduct?: (product: ProductItem) => void;
}

type StoryCategoryFilter = 'All' | ArtStory['category'];

const CATEGORY_TABS: StoryCategoryFilter[] = ['All', 'Exhibitions', 'Runway', 'Installations'];

export function ArtStoriesSection({
  initialStoryId = null,
  onBackToShop,
  onStoryAction,
  onInspectProduct,
}: ArtStoriesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<StoryCategoryFilter>('All');
  const [selectedStory, setSelectedStory] = useState<ArtStory | null>(
    () => ART_STORIES.find((s) => s.id === initialStoryId) ?? null
  );

  useEffect(() => {
    setSelectedStory(ART_STORIES.find((s) => s.id === initialStoryId) ?? null);
  }, [initialStoryId]);

  const visibleStories = useMemo(() => {
    if (activeCategory === 'All') return ART_STORIES;
    return ART_STORIES.filter((s) => s.category === activeCategory);
  }, [activeCategory]);

  const featuredProducts = useMemo(() => {
    if (!selectedStory) return [];
    return selectedStory.featuredHandles
      .map((handle) => PRODUCT_CATALOG.find((p) => p.handle === handle))
      .filter((p): p is ProductItem => Boolean(p));
  }, [selectedStory]);

  const nextStory = useMemo(() => {
    if (!selectedStory) return null;
    const idx = ART_STORIES.findIndex((s) => s.id === selectedStory.id);
    if (idx < 0) return null;
    return ART_STORIES[(idx + 1) % ART_STORIES.length];
  }, [selectedStory]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [selectedStory]);

  if (selectedStory) {
    return (
      <article
        id="art-stories"
        aria-labelledby="art-story-monograph-title"
        className="mx-auto max-w-[1160px] px-5 sm:px-8 md:px-10 py-10 md:py-16 space-y-12 md:space-y-16"
      >
        {/* Top Navigation Back to Index */}
        <div className="flex items-center justify-between gap-4 border-b pb-5" style={{ borderColor: 'var(--pb-border)' }}>
          <button
            type="button"
            onClick={() => setSelectedStory(null)}
            className="inline-flex items-center gap-2 text-[length:var(--pb-fs-ui)] text-[var(--pb-accent)] border-b border-black/30 hover:border-[var(--pb-accent)] pb-0.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
            <span>Back to Art Stories</span>
          </button>

          <span className="text-[length:var(--pb-fs-ui)] text-[var(--pb-text-muted)]">
            {selectedStory.category} · {selectedStory.yearLocation}
          </span>
        </div>

        {/* Hero Composition */}
        <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          <div className="lg:col-span-6 aspect-[4/3] w-full overflow-hidden bg-[#F7F6F3]">
            <img
              src={selectedStory.imageSrc}
              alt={selectedStory.imageAlt}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
            />
          </div>

          <div className="lg:col-span-6 space-y-5">
            <p className="text-[length:var(--pb-fs-ui)] text-[var(--pb-text-muted)]">
              Collaborators: <span className="text-[var(--pb-accent)]">{selectedStory.collaborators}</span>
            </p>
            <h1
              id="art-story-monograph-title"
              className="font-display text-2xl sm:text-4xl font-normal text-[var(--pb-accent)] leading-[1.16]"
              style={{ textWrap: 'balance' }}
            >
              {selectedStory.title}
            </h1>
            <p className="text-base sm:text-[1.0625rem] text-[var(--pb-text-primary)] leading-[1.65]">
              {selectedStory.lead}
            </p>
          </div>
        </header>

        {/* Centered Editorial Essay */}
        <div className="mx-auto max-w-[64ch] space-y-5 text-[15px] text-[var(--pb-text-secondary)] leading-[1.8]">
          {selectedStory.fullArticle.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        {/* Unboxed 2-Column Exhibition Study Plates (The Row Store Architecture Cadence) */}
        {selectedStory.galleryImages && selectedStory.galleryImages.length > 0 && (
          <section className="space-y-6 pt-4">
            <h2 className="text-[length:var(--pb-fs-ui)] text-[var(--pb-text-muted)]">
              Exhibition Study Plates
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10">
              {selectedStory.galleryImages.map((plate, i) => (
                <figure key={plate.src + i} className="space-y-3">
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#F7F6F3]">
                    <img
                      src={plate.src}
                      alt={plate.caption}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                  <figcaption className="text-[length:var(--pb-fs-ui)] text-[var(--pb-text-secondary)]">
                    {plate.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* Featured Sculptural Pieces */}
        {featuredProducts.length > 0 && (
          <section
            className="border-t pt-10 space-y-6"
            style={{ borderColor: 'var(--pb-border)' }}
          >
            <h2 className="text-[length:var(--pb-fs-ui)] text-[var(--pb-text-muted)]">
              Pieces Featured in This Story
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {featuredProducts.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onInspectProduct?.(item)}
                  className="group text-left cursor-pointer space-y-3"
                >
                  <div className="aspect-square w-full bg-[#F7F6F3] flex items-center justify-center p-6 overflow-hidden">
                    <img
                      src={item.cutoutUrl || item.images[0]?.url}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-[length:var(--pb-fs-body)] text-[var(--pb-accent)] group-hover:underline underline-offset-4">
                      {item.name}
                    </p>
                    <p className="text-[length:var(--pb-fs-ui)] text-[var(--pb-text-muted)] tabular-nums">
                      {item.dimensions}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Monograph Footer Actions */}
        <footer
          className="border-t pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{ borderColor: 'var(--pb-border)' }}
        >
          <button
            type="button"
            onClick={() => onStoryAction(selectedStory.actionType)}
            className="inline-flex items-center gap-2 border-b border-[var(--pb-accent)] pb-1 text-[length:var(--pb-fs-ui)] text-[var(--pb-accent)] hover:opacity-65 transition-opacity cursor-pointer self-start"
          >
            <span>{selectedStory.actionLabel}</span>
            <ArrowRight className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
          </button>

          {nextStory && (
            <button
              type="button"
              onClick={() => setSelectedStory(nextStory)}
              className="inline-flex items-center gap-2 text-[length:var(--pb-fs-ui)] text-[var(--pb-text-secondary)] hover:text-[var(--pb-accent)] transition-colors cursor-pointer self-start sm:self-auto"
            >
              <span>Next Story: {nextStory.title}</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
            </button>
          )}
        </footer>
      </article>
    );
  }

  return (
    <section
      id="art-stories"
      aria-labelledby="art-stories-heading"
      className="mx-auto max-w-[1220px] px-5 sm:px-8 md:px-10 py-10 md:py-14 space-y-12"
    >
      <div className="space-y-7">
        <button
          type="button"
          onClick={onBackToShop}
          className="inline-flex items-center gap-2 text-[length:var(--pb-fs-ui)] text-[var(--pb-accent)] border-b border-black/30 hover:border-[var(--pb-accent)] pb-0.5 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
          <span>Back to Bags</span>
        </button>

        <div
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-6"
          style={{ borderColor: 'var(--pb-border)' }}
        >
          <h1
            id="art-stories-heading"
            className="font-display text-[length:var(--pb-fs-display)] font-normal text-[var(--pb-accent)] leading-[1.12]"
            style={{ textWrap: 'balance' }}
          >
            Art Stories
          </h1>
          <p className="text-[length:var(--pb-fs-body)] text-[var(--pb-text-secondary)] max-w-md leading-relaxed">
            Exhibitions, runway collaborations, and public art installations across Hong Kong, Paris, and Shanghai.
          </p>
        </div>

        {/* Unboxed Full-Width Genuine PabePabe® Editorial Plate */}
        <figure className="space-y-2.5">
          <div className="relative aspect-[16/7] w-full overflow-hidden bg-[#F7F6F3]">
            <img
              src="/stories/rw_3.jpg"
              alt="Robert Wun × PabePabe® Body Sculpture leather bags on studio worktable"
              className="h-full w-full object-cover object-center"
            />
          </div>
          <figcaption className="text-[12px] text-[var(--pb-text-muted)]">
            Exhibitions, Paris Couture Leatherwork &amp; Urban Installations
          </figcaption>
        </figure>

        {/* Quiet Underlined Text Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter art stories by category"
          className="flex flex-wrap items-center gap-7 border-b pt-1"
          style={{ borderColor: 'var(--pb-border)' }}
        >
          {CATEGORY_TABS.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat)}
                className={`relative pb-3 text-[length:var(--pb-fs-ui)] transition-colors cursor-pointer ${
                  active
                    ? 'text-[var(--pb-accent)] font-medium'
                    : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-accent)]'
                }`}
              >
                <span>{cat}</span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[var(--pb-accent)]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Airy Editorial Rows */}
      <div
        className="divide-y border-b"
        style={{ borderColor: 'var(--pb-border)' }}
      >
        {visibleStories.map((story) => (
          <article
            key={story.id}
            className="group grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-12 py-10 md:py-14 items-center"
            style={{ borderColor: 'var(--pb-border)' }}
          >
            <div className="md:col-span-6">
              <button
                type="button"
                onClick={() => setSelectedStory(story)}
                className="block w-full aspect-[4/3] overflow-hidden bg-[#F7F6F3] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--pb-accent)]"
              >
                <img
                  src={story.imageSrc}
                  alt={story.imageAlt}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </button>
            </div>

            <div className="md:col-span-6 flex flex-col items-start justify-center gap-4">
              <div className="flex flex-wrap items-center gap-2.5 text-[12px] text-[var(--pb-text-muted)]">
                <span className="text-[var(--pb-accent)]">{story.category}</span>
                <span aria-hidden="true">·</span>
                <span>{story.yearLocation}</span>
              </div>

              <h2 className="font-display text-2xl sm:text-[1.75rem] font-normal text-[var(--pb-accent)] leading-snug">
                <button
                  type="button"
                  onClick={() => setSelectedStory(story)}
                  className="text-left hover:underline underline-offset-4 cursor-pointer"
                >
                  {story.title}
                </button>
              </h2>

              <p className="text-[length:var(--pb-fs-body)] text-[var(--pb-text-primary)] leading-relaxed">
                {story.lead}
              </p>

              <p className="text-[length:var(--pb-fs-ui)] text-[var(--pb-text-secondary)] leading-relaxed">
                {story.body}
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedStory(story)}
                  className="inline-flex items-center gap-2 border-b border-[var(--pb-accent)] pb-1 text-[length:var(--pb-fs-ui)] text-[var(--pb-accent)] hover:opacity-65 transition-opacity cursor-pointer"
                >
                  <span>Read More</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
