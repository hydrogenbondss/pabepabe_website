import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ART_STORIES } from '../data/catalog';
import { ProductItem } from '../types/store';

interface ArtStoriesBannerProps {
  onOpenStories: (storyId?: string) => void;
  onInspectProduct?: (product: ProductItem) => void;
}

const STORY_SHORT_TITLES: Record<string, string> = {
  'story-body-sculpture': 'Robert Wun "Becoming"',
  'story-gallery-programs': 'Pick A Card',
  'story-human-theatre': 'BootieBootie Shanghai',
};

export function ArtStoriesBanner({ onOpenStories }: ArtStoriesBannerProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const activeStory = ART_STORIES[activeIndex] ?? ART_STORIES[0];

  if (!activeStory) return null;

  return (
    <section
      aria-labelledby="home-art-stories-heading"
      data-testid="art-stories-banner"
      data-active-story={activeStory.id}
      className="border-y bg-[#F7F6F3] px-5 py-12 sm:px-10 sm:py-16 lg:px-14 lg:py-20"
      style={{ borderColor: 'var(--pb-border)' }}
    >
      <div className="mx-auto max-w-[1280px] space-y-10 lg:space-y-14">
        {/* Quiet Architectural Masthead & Exhibition Index */}
        <div
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5"
          style={{ borderColor: 'var(--pb-border)' }}
        >
          <h2
            id="home-art-stories-heading"
            className="text-[11px] uppercase tracking-[0.22em] text-[var(--pb-text-muted)]"
          >
            Art Stories
          </h2>

          <nav
            role="tablist"
            aria-label="Exhibition stories"
            className="flex flex-wrap items-center gap-x-7 gap-y-2"
          >
            {ART_STORIES.map((story, idx) => {
              const active = idx === activeIndex;
              const shortLabel = STORY_SHORT_TITLES[story.id] ?? story.title;
              return (
                <button
                  key={story.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveIndex(idx)}
                  className={`relative pb-1 text-[12px] tracking-[0.02em] transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'text-[var(--pb-accent)] font-medium'
                      : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-accent)]'
                  }`}
                >
                  <span>{shortLabel}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-px bg-[var(--pb-accent)]"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Asymmetric Museum Plate Composition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">
          {/* Editorial Copy & Negative Space */}
          <div className="lg:col-span-5 flex flex-col items-start justify-center space-y-6 lg:py-6">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[var(--pb-text-muted)]">
              {activeStory.category} · {activeStory.yearLocation}
            </p>

            <h3
              className="font-editorial-serif font-normal text-[clamp(1.9rem,3.1vw,2.85rem)] leading-[1.1] tracking-[-0.02em] text-[var(--pb-accent)]"
              style={{ textWrap: 'balance' }}
            >
              {activeStory.title}
            </h3>

            <p className="max-w-[40ch] text-[14px] leading-[1.72] text-[var(--pb-text-secondary)]">
              {activeStory.lead}
            </p>

            <div className="flex flex-wrap items-center gap-7 pt-2">
              <button
                type="button"
                onClick={() => onOpenStories(activeStory.id)}
                className="inline-flex items-center gap-2 border-b border-[var(--pb-accent)] pb-1 text-[12px] font-medium tracking-[0.04em] text-[var(--pb-accent)] transition-opacity hover:opacity-65 cursor-pointer"
              >
                <span>Read Story</span>
                <ArrowUpRight className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onOpenStories()}
                className="text-[12px] text-[var(--pb-text-muted)] underline underline-offset-4 transition-colors hover:text-[var(--pb-accent)] cursor-pointer"
              >
                All Stories
              </button>
            </div>
          </div>

          {/* Unobstructed Exhibition Photograph */}
          <div className="lg:col-span-7">
            <figure className="space-y-3">
              <button
                type="button"
                onClick={() => onOpenStories(activeStory.id)}
                aria-label={`Read ${activeStory.title}`}
                className="group block w-full relative aspect-[16/10] overflow-hidden bg-[#ECEAE4] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--pb-accent)]"
              >
                {ART_STORIES.map((story, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <img
                      key={story.id}
                      src={story.imageSrc}
                      alt={story.imageAlt}
                      referrerPolicy="no-referrer"
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-700 ease-out ${
                        active
                          ? 'opacity-100 scale-100 group-hover:scale-[1.015]'
                          : 'opacity-0 scale-[1.015] pointer-events-none'
                      }`}
                    />
                  );
                })}
              </button>

              <figcaption className="flex flex-wrap items-center justify-between gap-2 text-[11px] tracking-[0.02em] text-[var(--pb-text-muted)]">
                <span>{activeStory.collaborators}</span>
                <span>PabePabe® Archive</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
