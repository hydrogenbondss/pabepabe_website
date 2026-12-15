import { useState } from 'react';
import { Bookmark, Menu, X } from 'lucide-react';
import { STACKED_AMBIGRAM_LOGO } from '../data/catalog';
import { SeriesFilter } from '../types/store';

interface NavbarProps {
  bagCount: number;
  savedCount?: number;
  activePage: 'shop' | 'stories' | 'about' | '404';
  activeSeries?: SeriesFilter;
  overHero?: boolean;
  stageRevealed?: boolean;
  onSelectPage: (page: 'shop' | 'stories' | 'about', sectionHash?: string) => void;
  onSelectSeries?: (series: SeriesFilter) => void;
  onOpenBag: () => void;
  onOpenSaved?: () => void;
  onOpenSearch: () => void;
}

export function Navbar({
  bagCount,
  savedCount = 0,
  activePage,
  activeSeries = 'all',
  overHero = false,
  stageRevealed = true,
  onSelectPage,
  onSelectSeries,
  onOpenBag,
  onOpenSaved,
  onOpenSearch,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigateAndClose = (page: 'shop' | 'stories' | 'about', sectionHash?: string) => {
    setMobileMenuOpen(false);
    onSelectPage(page, sectionHash);
  };

  const navigateSeries = (series: SeriesFilter) => {
    setMobileMenuOpen(false);
    if (onSelectSeries) {
      onSelectSeries(series);
    } else {
      onSelectPage('shop', '#collections');
    }
  };

  const isShopActive = activePage === 'shop';
  const inkClass = overHero ? 'text-white' : 'text-[var(--pb-accent)]';
  const navMutedClass = overHero
    ? 'text-white/85 hover:text-white'
    : 'text-[var(--pb-text-secondary)] hover:text-[var(--pb-accent)]';
  const navActiveClass = overHero
    ? 'text-white underline underline-offset-4'
    : 'text-[var(--pb-accent)] underline underline-offset-4';

  return (
    <header
      className={
        overHero
          ? 'absolute top-0 inset-x-0 z-40 text-white'
          : 'relative z-40 bg-white text-[var(--pb-accent)]'
      }
    >
      {/* Desktop 3-Zone Editorial Layout (Left Links · Center Logo · Right Utility) */}
      <div className="mx-auto grid h-16 max-w-[1440px] grid-cols-3 items-center px-5 sm:px-8 md:px-10">
        {/* Left Navigation Group */}
        <div className="flex items-center">
          <div className="flex md:hidden items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className={`inline-flex h-10 w-8 items-center justify-start hover:opacity-70 transition-opacity cursor-pointer ${inkClass}`}
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={onOpenSearch}
              className={`text-[length:var(--pb-fs-ui)] font-normal hover:opacity-70 transition-opacity cursor-pointer ${inkClass}`}
            >
              Search
            </button>
          </div>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-5 lg:gap-7 text-[length:var(--pb-fs-ui)] font-normal"
          >
            <button
              type="button"
              onClick={() => navigateSeries('all')}
              className={`py-1 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                isShopActive && activeSeries === 'all'
                  ? navActiveClass
                  : `${navMutedClass} hover:underline underline-offset-4`
              }`}
            >
              Shop All
            </button>
            <button
              type="button"
              onClick={() => navigateSeries('knob')}
              className={`py-1 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                isShopActive && activeSeries === 'knob'
                  ? navActiveClass
                  : `${navMutedClass} hover:underline underline-offset-4`
              }`}
            >
              KNOB
            </button>
            <button
              type="button"
              onClick={() => navigateSeries('object')}
              className={`py-1 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                isShopActive && activeSeries === 'object'
                  ? navActiveClass
                  : `${navMutedClass} hover:underline underline-offset-4`
              }`}
            >
              Objects
            </button>
            <button
              type="button"
              onClick={() => navigateAndClose('stories')}
              className={`py-1 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                activePage === 'stories'
                  ? navActiveClass
                  : `${navMutedClass} hover:underline underline-offset-4`
              }`}
            >
              Art Stories
            </button>
            <button
              type="button"
              onClick={() => navigateAndClose('about')}
              className={`py-1 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                activePage === 'about'
                  ? navActiveClass
                  : `${navMutedClass} hover:underline underline-offset-4`
              }`}
            >
              About
            </button>
          </nav>
        </div>

        {/* Centered PabePabe® Stacked Ambigram */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigateAndClose('shop', '#top');
          }}
          aria-label="PabePabe® Home"
          className={`justify-self-center inline-flex items-center justify-center shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-current ${
            stageRevealed ? 'pb-logo-reveal' : 'opacity-0'
          }`}
        >
          <img
            src={STACKED_AMBIGRAM_LOGO}
            alt="PabePabe®"
            className={`h-9 sm:h-10 w-auto object-contain transition-all duration-300 ${
              overHero
                ? 'brightness-0 invert drop-shadow-[0_1px_8px_rgba(0,0,0,0.4)]'
                : 'brightness-0'
            }`}
          />
        </a>

        {/* Right Borderless Utility Links */}
        <div
          className={`justify-self-end flex items-center gap-3.5 sm:gap-5 md:gap-6 text-[length:var(--pb-fs-ui)] font-normal ${inkClass}`}
        >
          <button
            type="button"
            onClick={onOpenSearch}
            className="hidden md:inline-block py-1 hover:underline underline-offset-4 transition-opacity cursor-pointer whitespace-nowrap"
          >
            Search
          </button>

          {onOpenSaved && (
            <button
              type="button"
              onClick={onOpenSaved}
              aria-label={`Open saved items (${savedCount} items)`}
              className="inline-flex items-center gap-1.5 py-1 font-mono-tabular hover:underline underline-offset-4 transition-opacity cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-current"
            >
              <Bookmark
                className="w-3.5 h-3.5 stroke-[1.5] shrink-0 sm:hidden"
                fill={savedCount > 0 ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              <span className="sm:hidden text-[12px]">({savedCount})</span>
              <span className="hidden sm:inline">Saved ({savedCount})</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Open cart (${bagCount} items)`}
            className="py-1 font-mono-tabular hover:underline underline-offset-4 transition-opacity cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-current"
          >
            Cart ({bagCount})
          </button>
        </div>
      </div>

      {/* Minimal Flat Mobile Menu Panel */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation drawer"
          className="md:hidden border-y border-black/10 bg-white px-5 py-4 space-y-1 text-[length:var(--pb-fs-body)] font-normal text-[var(--pb-accent)]"
        >
          <button
            type="button"
            onClick={() => navigateSeries('all')}
            className={`block w-full text-left py-2.5 cursor-pointer ${
              isShopActive && activeSeries === 'all' ? 'underline underline-offset-4' : ''
            }`}
          >
            Shop All
          </button>
          <button
            type="button"
            onClick={() => navigateSeries('knob')}
            className={`block w-full text-left py-2.5 cursor-pointer ${
              isShopActive && activeSeries === 'knob' ? 'underline underline-offset-4' : ''
            }`}
          >
            KNOB
          </button>
          <button
            type="button"
            onClick={() => navigateSeries('object')}
            className={`block w-full text-left py-2.5 cursor-pointer ${
              isShopActive && activeSeries === 'object' ? 'underline underline-offset-4' : ''
            }`}
          >
            Objects
          </button>
          <button
            type="button"
            onClick={() => navigateAndClose('stories')}
            className={`block w-full text-left py-2.5 cursor-pointer ${
              activePage === 'stories' ? 'underline underline-offset-4' : ''
            }`}
          >
            Art Stories
          </button>
          <button
            type="button"
            onClick={() => navigateAndClose('about')}
            className={`block w-full text-left py-2.5 cursor-pointer ${
              activePage === 'about' ? 'underline underline-offset-4' : ''
            }`}
          >
            About
          </button>
        </nav>
      )}
    </header>
  );
}
