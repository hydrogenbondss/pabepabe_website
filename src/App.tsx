import { useEffect, useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import {
  BUSINESS_DETAILS,
  CURRENCY_OPTIONS,
  DEFAULT_DESIGN_TOKENS,
  HERO_RAIL_HANDLES,
  PRODUCT_CATALOG,
  RECENTLY_ADDED_HANDLES,
} from './data/catalog';
import {
  ArtStory,
  CartLineItem,
  CurrencyCode,
  DesignTokens,
  LegalDocId,
  ProductItem,
  ProductVariant,
  RestockSubscription,
  SavedLineItem,
  SeriesFilter,
  SortOption,
} from './types/store';
import { Navbar } from './components/Navbar';
import { HeroBagRail } from './components/HeroBagRail';
import { ProductCard } from './components/ProductCard';
import { ArtStoriesBanner } from './components/ArtStoriesBanner';
import { ArtStoriesSection } from './components/ArtStoriesSection';
import { StockistMarquee } from './components/StockistMarquee';
import { ProductDetailPage } from './components/ProductDetailPage';
import { ShoppingBagDrawer } from './components/ShoppingBagDrawer';
import { SavedItemsDrawer } from './components/SavedItemsDrawer';
import { GateArchiveModal } from './components/GateArchiveModal';
import { DesignSlidersDrawer } from './components/DesignSlidersDrawer';
import { LegalModal } from './components/LegalModal';
import { CommandMenuModal } from './components/CommandMenuModal';
import { AboutPage } from './components/AboutPage';
import { NotFoundPage } from './components/NotFoundPage';
import { PaymentMethodsBar } from './components/PaymentMethodsBar';
import { ShowroomPreloader } from './components/ShowroomPreloader';
import { AppPageRoute, resolveStoreRoute } from './utils/routing';
import {
  getDefaultVariant,
  hasAnyInStockVariant,
  segmentArchiveProducts,
  sortCatalogProducts,
} from './utils/catalogHelpers';
import {
  isVariantSaved as checkVariantSaved,
  pruneSavedItems,
  toggleSavedItemInList,
} from './utils/wishlistHelpers';

const TOKENS_STORAGE_KEY = 'pabepabe-gallery-tokens-v5';
const BAG_STORAGE_KEY = 'pabepabe-bag-v2';
const SAVED_STORAGE_KEY = 'pabepabe-saved-v1';
const WAITLIST_STORAGE_KEY = 'pabepabe-waitlist-v2';
const HERO_HANDLES_STORAGE_KEY = 'pabepabe-hero-handles-v3';

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface ToastState {
  message: string;
  undoLabel?: string;
  onUndo?: () => void;
}

const KNOWN_PRODUCT_HANDLES = new Set(PRODUCT_CATALOG.map((p) => p.handle));

export function App() {
  const initialRoute = useMemo(
    () =>
      resolveStoreRoute(
        window.location.pathname,
        window.location.search,
        KNOWN_PRODUCT_HANDLES
      ),
    []
  );

  const [tokens, setTokens] = useState<DesignTokens>(() =>
    loadStoredJson(TOKENS_STORAGE_KEY, DEFAULT_DESIGN_TOKENS)
  );
  const [cartItems, setCartItems] = useState<CartLineItem[]>(() =>
    loadStoredJson(BAG_STORAGE_KEY, [])
  );
  const [savedItems, setSavedItems] = useState<SavedLineItem[]>(() =>
    pruneSavedItems(loadStoredJson(SAVED_STORAGE_KEY, []), PRODUCT_CATALOG)
  );
  const [waitlist, setWaitlist] = useState<RestockSubscription[]>(() =>
    loadStoredJson(WAITLIST_STORAGE_KEY, [])
  );
  const [heroHandles, setHeroHandles] = useState<string[]>(() => {
    const saved = loadStoredJson<string[]>(HERO_HANDLES_STORAGE_KEY, HERO_RAIL_HANDLES);
    const valid = saved.filter((h) => PRODUCT_CATALOG.some((p) => p.handle === h));
    return valid.length > 0 ? valid : HERO_RAIL_HANDLES;
  });

  const [seriesFilter, setSeriesFilter] = useState<SeriesFilter>('all');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [currency, setCurrency] = useState<CurrencyCode>('HKD');
  const [showFullArchive, setShowFullArchive] = useState<boolean>(false);
  const [activePage, setActivePage] = useState<AppPageRoute>(initialRoute.page);
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);

  const [detailState, setDetailState] = useState<{
    product: ProductItem;
    variantId: string;
    openTryOn: boolean;
    openTryOnNonce: number;
  } | null>(() => {
    if (!initialRoute.productHandle) return null;
    const matched = PRODUCT_CATALOG.find((p) => p.handle === initialRoute.productHandle);
    if (!matched) return null;
    return {
      product: matched,
      variantId: getDefaultVariant(matched).id,
      openTryOn: false,
      openTryOnNonce: 0,
    };
  });
  const [bagOpen, setBagOpen] = useState<boolean>(false);
  const [savedOpen, setSavedOpen] = useState<boolean>(false);
  const [gatesOpen, setGatesOpen] = useState<boolean>(false);
  const [slidersOpen, setSlidersOpen] = useState<boolean>(false);
  const [commandOpen, setCommandOpen] = useState<boolean>(false);
  const [legalDoc, setLegalDoc] = useState<LegalDocId | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [heroProgress, setHeroProgress] = useState<{ loaded: number; total: number }>(() =>
    initialRoute.page === 'shop' && !initialRoute.productHandle
      ? { loaded: 0, total: 7 }
      : { loaded: 1, total: 1 }
  );
  const [stageRevealed, setStageRevealed] = useState<boolean>(
    initialRoute.page !== 'shop' || Boolean(initialRoute.productHandle)
  );
  const toastTimerRef = useRef<number | null>(null);
  const seenRequestIdsRef = useRef<Set<string>>(new Set());

  const openProductDetail = (
    product: ProductItem,
    variantId?: string,
    openTryOn = false
  ) => {
    const targetVariant =
      product.variants.find((v) => v.id === variantId) ?? getDefaultVariant(product);
    setDetailState((prev) => ({
      product,
      variantId: targetVariant.id,
      openTryOn,
      openTryOnNonce: (prev?.openTryOnNonce ?? 0) + 1,
    }));
    const targetPath = `/bags/${product.handle}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
  };

  const closeProductDetail = () => {
    setDetailState(null);
    if (window.location.pathname.startsWith('/bags/')) {
      const returnPath =
        activePage === 'about' ? '/about' : activePage === 'stories' ? '/stories' : '/';
      window.history.pushState({}, '', returnPath);
    }
  };

  const handleSelectPage = (
    page: 'shop' | 'stories' | 'about',
    sectionHash?: string,
    storyId: string | null = null
  ) => {
    setDetailState(null);
    setSelectedStoryId(page === 'stories' ? storyId : null);
    const targetPath = page === 'about' ? '/about' : page === 'stories' ? '/stories' : '/';
    if (window.location.pathname !== targetPath || window.location.search.includes('notfound')) {
      window.history.pushState({}, '', sectionHash ? `${targetPath}${sectionHash}` : targetPath);
    }
    setActivePage(page);
    window.setTimeout(() => {
      if (page === 'about' || page === 'stories') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (sectionHash && sectionHash !== '#top') {
        document.querySelector(sectionHash)?.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 35);
  };

  useEffect(() => {
    if (initialRoute.sectionHash) {
      window.setTimeout(() => {
        document.querySelector(initialRoute.sectionHash!)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  }, [initialRoute.sectionHash]);

  useEffect(() => {
    const onPopState = () => {
      const resolved = resolveStoreRoute(
        window.location.pathname,
        window.location.search,
        KNOWN_PRODUCT_HANDLES
      );
      setActivePage(resolved.page);
      if (resolved.productHandle) {
        const matched = PRODUCT_CATALOG.find((p) => p.handle === resolved.productHandle);
        setDetailState((prev) =>
          matched
            ? {
                product: matched,
                variantId: getDefaultVariant(matched).id,
                openTryOn: false,
                openTryOnNonce: (prev?.openTryOnNonce ?? 0) + 1,
              }
            : null
        );
      } else {
        setDetailState(null);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const isStudioMode = useMemo(() => {
    try {
      return new URLSearchParams(window.location.search).get('studio') === '1';
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const canvasLight = 100 - tokens.whiteWarmth * 0.6;
    const canvasSat = tokens.whiteWarmth > 0 ? 14 : 0;
    const accentSat = tokens.blueHue === 0 ? 0 : 68;

    root.style.setProperty('--pb-canvas', `hsl(40, ${canvasSat}%, ${canvasLight}%)`);
    root.style.setProperty(
      '--pb-surface',
      tokens.blueHue === 0
        ? `hsl(0, 0%, ${Math.max(94, canvasLight - 2)}%)`
        : `hsl(220, ${tokens.whiteWarmth > 0 ? 12 : 18}%, ${Math.max(92, canvasLight - 3.5)}%)`
    );
    root.style.setProperty(
      '--pb-accent',
      `hsl(${tokens.blueHue}, ${accentSat}%, ${tokens.blueLightness}%)`
    );
    root.style.setProperty(
      '--pb-text-primary',
      `hsl(${tokens.blueHue}, ${accentSat}%, ${tokens.blueLightness}%)`
    );
    root.style.setProperty('--pb-radius', `${tokens.cardRadius}px`);
    root.style.setProperty('--pb-section-py', `${tokens.sectionPadding}px`);
    root.style.setProperty('--pb-display-scale', String(tokens.displayScale));
    root.style.setProperty('--pb-body-size', `${tokens.bodySize}px`);
    root.style.setProperty('--pb-orbit-duration', `${(9 / tokens.starOrbitSpeed).toFixed(2)}s`);

    try {
      window.localStorage.setItem(TOKENS_STORAGE_KEY, JSON.stringify(tokens));
    } catch {
      // Ignore storage quota errors
    }
  }, [tokens]);

  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WAITLIST_STORAGE_KEY, JSON.stringify(waitlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [waitlist]);

  useEffect(() => {
    try {
      window.localStorage.setItem(HERO_HANDLES_STORAGE_KEY, JSON.stringify(heroHandles));
    } catch {
      // Ignore storage quota errors
    }
  }, [heroHandles]);

  useEffect(() => {
    const currentUrl = window.location.origin + window.location.pathname;
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', currentUrl);
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', currentUrl);

    const activeProduct = detailState?.product;
    const pageTitle = activeProduct
      ? `${activeProduct.name} | PabePabe® Sculptural Leather Bags`
      : activePage === 'stories'
      ? 'Art Stories | PabePabe®'
      : activePage === 'about'
      ? 'About | PabePabe®'
      : activePage === '404'
      ? 'Page Not Found | PabePabe®'
      : 'PabePabe® | Sculptural Leather Bags & Objects';
    const pageDesc = activeProduct
      ? `${activeProduct.name} (${activeProduct.dimensions}). ${activeProduct.description.slice(0, 140)}`
      : activePage === 'stories'
      ? 'Exhibitions, Paris Couture collaborations, and urban installations by PabePabe®.'
      : activePage === 'about'
      ? 'Founded in 2018 by Liu Xing and Logan Chan. Functional surrealism and everyday objects rebuilt into structured leather bags.'
      : 'Official PabePabe® storefront. Explore sculptural leather bags across KNOB, Sound Objects, and Objects.';

    document.title = pageTitle;
    document.querySelector('meta[name="description"]')?.setAttribute('content', pageDesc);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', pageTitle);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', pageDesc);
    document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', pageTitle);
    document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', pageDesc);

    const scriptId = 'pabepabe-dynamic-product-jsonld';
    const existingScript = document.getElementById(scriptId);
    if (activeProduct) {
      const scriptEl =
        existingScript ??
        (() => {
          const el = document.createElement('script');
          el.id = scriptId;
          el.setAttribute('type', 'application/ld+json');
          document.head.appendChild(el);
          return el;
        })();
      const available = hasAnyInStockVariant(activeProduct);
      const schemaPayload = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: activeProduct.name,
        description: activeProduct.description,
        sku: activeProduct.handle,
        brand: {
          '@type': 'Brand',
          name: 'PabePabe®',
        },
        image: activeProduct.images.slice(0, 3).map((i) => `${window.location.origin}${i.url}`),
        offers: {
          '@type': 'Offer',
          url: currentUrl,
          priceCurrency: 'HKD',
          price: String(activeProduct.priceHkd),
          availability: available
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        },
      };
      scriptEl.textContent = JSON.stringify(schemaPayload);
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [detailState, activePage]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
        return;
      }
      if (e.shiftKey && e.key.toLowerCase() === 'd') {
        const target = e.target as HTMLElement | null;
        if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA') return;
        setSlidersOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = (next: ToastState) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(next);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3800);
  };

  const subscribedVariantKeys = useMemo(
    () => new Set(waitlist.map((entry) => entry.key)),
    [waitlist]
  );

  const totalBagCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const heroProducts = useMemo(
    () =>
      heroHandles
        .map((handle) => PRODUCT_CATALOG.find((p) => p.handle === handle))
        .filter((p): p is ProductItem => Boolean(p)),
    [heroHandles]
  );

  const handleToggleHeroBag = (product: ProductItem) => {
    const isCurrentlyHung = heroHandles.includes(product.handle);
    if (isCurrentlyHung) {
      if (heroHandles.length <= 1) {
        showToast({ message: 'Keep at least 1 bag displayed on the Hero stand.' });
        return;
      }
      setHeroHandles((prev) => prev.filter((h) => h !== product.handle));
      showToast({ message: `Removed ${product.name} from Top Hero stand` });
    } else {
      setHeroHandles((prev) => [product.handle, ...prev]);
      showToast({ message: `Hung ${product.name} on Top Hero stand` });
    }
  };

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = PRODUCT_CATALOG.filter((product) => {
      if (seriesFilter !== 'all' && product.series !== seriesFilter) {
        return false;
      }
      if (inStockOnly && !product.variants.some((v) => v.inStock)) return false;
      if (query) {
        const haystack = `${product.name} ${product.seriesLabel} ${product.description} ${product.variants
          .map((v) => v.colorName)
          .join(' ')}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    return sortCatalogProducts(list, sortBy, RECENTLY_ADDED_HANDLES);
  }, [seriesFilter, inStockOnly, searchQuery, sortBy]);

  const isDefaultAllView =
    seriesFilter === 'all' &&
    !inStockOnly &&
    searchQuery.trim() === '' &&
    sortBy === 'featured';

  const displayedProducts = useMemo(() => {
    if (!isDefaultAllView || showFullArchive) {
      return filteredProducts;
    }
    const curatedHandles = [
      'knob-bag-small',
      'fluet-boston',
      'socket-boston-large',
      'knob-script-bag-small',
      'shaker-bag',
      'lyre-bag',
      'knob-mini-fall26-winter-limited-edition',
      'on-off',
      'rainboot-earpod-mini-bag-exclusive-pink',
    ];
    const curated = curatedHandles
      .map((handle) => filteredProducts.find((p) => p.handle === handle))
      .filter((p): p is ProductItem => Boolean(p));
    return curated.length > 0 ? curated : filteredProducts.slice(0, 9);
  }, [filteredProducts, isDefaultAllView, showFullArchive]);

  const handleAddToBag = (product: ProductItem, variantId: string) => {
    setCartItems((prev) => {
      const existing = prev.find(
        (item) => item.productId === product.id && item.variantId === variantId
      );
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id && item.variantId === variantId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { productId: product.id, variantId, quantity: 1 }];
    });
    const variant = product.variants.find((v) => v.id === variantId);
    showToast({
      message: `Added ${product.name} (${variant?.colorName ?? ''}) to Cart`,
    });
  };

  const handleUpdateQty = (productId: string, variantId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.variantId === variantId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, variantId: string) => {
    const removed = cartItems.find(
      (item) => item.productId === productId && item.variantId === variantId
    );
    const product = PRODUCT_CATALOG.find((p) => p.id === productId);
    setCartItems((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variantId === variantId))
    );
    if (removed) {
      showToast({
        message: `Removed ${product?.name ?? 'item'} from Cart`,
        undoLabel: 'Undo',
        onUndo: () => {
          setCartItems((prev) => {
            const exists = prev.some(
              (entry) =>
                entry.productId === removed.productId && entry.variantId === removed.variantId
            );
            return exists ? prev : [...prev, removed];
          });
        },
      });
    }
  };

  const handleNotifySubscribe = (
    product: ProductItem,
    variant: ProductVariant,
    email: string,
    requestId: string
  ) => {
    if (seenRequestIdsRef.current.has(requestId)) return;
    seenRequestIdsRef.current.add(requestId);
    const key = `${product.id}:${variant.id}`;
    const nowIso = new Date().toISOString();
    setWaitlist((prev) => {
      if (prev.some((entry) => entry.key === key)) return prev;
      return [
        ...prev,
        {
          key,
          productId: product.id,
          productName: product.name,
          variantId: variant.id,
          colorName: variant.colorName,
          email,
          consentAt: nowIso,
          createdAt: nowIso,
        },
      ];
    });
    showToast({
      message: `Restock alert saved for ${product.name} · ${variant.colorName}`,
    });
  };

  const handleToggleSave = (product: ProductItem, variantId: string) => {
    const variant = product.variants.find((v) => v.id === variantId);
    const { nextItems, saved } = toggleSavedItemInList(savedItems, product.id, variantId);
    setSavedItems(nextItems);
    showToast(
      saved
        ? {
            message: `Saved ${product.name} (${variant?.colorName ?? ''})`,
            undoLabel: 'View Saved',
            onUndo: () => {
              setBagOpen(false);
              setSavedOpen(true);
            },
          }
        : {
            message: `Removed ${product.name} from Saved`,
          }
    );
  };

  const handleRemoveSavedItem = (productId: string, variantId: string) => {
    setSavedItems((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variantId === variantId))
    );
  };

  const handleMoveSavedToBag = (product: ProductItem, variantId: string) => {
    handleAddToBag(product, variantId);
    handleRemoveSavedItem(product.id, variantId);
  };

  const handleEraseLocalData = () => {
    setCartItems([]);
    setSavedItems([]);
    setWaitlist([]);
    setHeroHandles(HERO_RAIL_HANDLES);
    setTokens(DEFAULT_DESIGN_TOKENS);
    try {
      window.localStorage.removeItem(BAG_STORAGE_KEY);
      window.localStorage.removeItem(SAVED_STORAGE_KEY);
      window.localStorage.removeItem(WAITLIST_STORAGE_KEY);
      window.localStorage.removeItem(HERO_HANDLES_STORAGE_KEY);
      window.localStorage.removeItem(TOKENS_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setLegalDoc(null);
    showToast({ message: 'All stored browser data cleared.' });
  };

  const handleStoryAction = (action: ArtStory['actionType']) => {
    if (action === 'about-page') {
      handleSelectPage('about');
      return;
    }
    if (action === 'knob-focus') {
      setSeriesFilter('knob');
    } else if (action === 'sound-focus') {
      setSeriesFilter('sound');
    } else if (action === 'object-focus') {
      setSeriesFilter('object');
    }
    handleSelectPage('shop', action === 'stockists-scroll' ? '#stockists' : '#collections');
    if (action === 'gates-modal' && isStudioMode) {
      setGatesOpen(true);
    }
  };

  const gridColumnClass =
    tokens.gridColumns === 2
      ? 'grid-cols-1 md:grid-cols-2'
      : tokens.gridColumns === 4
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  const archiveChapteredSegments = useMemo(
    () => segmentArchiveProducts(displayedProducts, isDefaultAllView, showFullArchive),
    [displayedProducts, isDefaultAllView, showFullArchive]
  );

  return (
    <div
      id="top"
      className="min-h-screen transition-colors duration-150"
      style={{ backgroundColor: 'var(--pb-canvas)', color: 'var(--pb-text-primary)' }}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-[#111111] focus:text-white focus:px-4 focus:py-2 focus:text-xs"
      >
        Skip to main content
      </a>

      <ShowroomPreloader
        loadedAssets={heroProgress.loaded}
        totalAssets={heroProgress.total}
        onComplete={() => setStageRevealed(true)}
      />

      <Navbar
        bagCount={totalBagCount}
        savedCount={savedItems.length}
        activePage={activePage}
        activeSeries={seriesFilter}
        overHero={activePage === 'shop' && !detailState}
        stageRevealed={stageRevealed}
        onSelectPage={handleSelectPage}
        onSelectSeries={(series) => {
          setSeriesFilter(series);
          handleSelectPage('shop', '#collections');
        }}
        onOpenBag={() => {
          setSavedOpen(false);
          setBagOpen(true);
        }}
        onOpenSaved={() => {
          setBagOpen(false);
          setSavedOpen(true);
        }}
        onOpenSearch={() => setCommandOpen(true)}
      />

      <main id="main-content">
        {detailState ? (
          <ProductDetailPage
            product={detailState.product}
            initialVariantId={detailState.variantId}
            initialTryOn={detailState.openTryOn}
            initialTryOnNonce={detailState.openTryOnNonce}
            isStudioMode={isStudioMode}
            currency={currency}
            subscribedVariantKeys={subscribedVariantKeys}
            isHungOnHero={heroHandles.includes(detailState.product.handle)}
            isVariantSaved={(productId, variantId) =>
              checkVariantSaved(savedItems, productId, variantId)
            }
            onToggleSave={handleToggleSave}
            onToggleHeroBag={isStudioMode ? handleToggleHeroBag : undefined}
            onClose={closeProductDetail}
            onAddToBag={handleAddToBag}
            onNotifySubscribe={handleNotifySubscribe}
            onOpenLegal={(doc) => setLegalDoc(doc)}
          />
        ) : activePage === '404' ? (
          <NotFoundPage
            currency={currency}
            onNavigateShop={(hash, series) => {
              if (series) setSeriesFilter(series);
              handleSelectPage('shop', hash ?? '#collections');
            }}
            onNavigateStories={() => handleSelectPage('stories')}
            onNavigateAbout={() => handleSelectPage('about')}
            onInspectProduct={(product, openTryOn = false) =>
              openProductDetail(product, undefined, openTryOn)
            }
          />
        ) : activePage === 'stories' ? (
          <ArtStoriesSection
            initialStoryId={selectedStoryId}
            onBackToShop={() => handleSelectPage('shop', '#collections')}
            onStoryAction={handleStoryAction}
            onInspectProduct={(product) => openProductDetail(product, undefined, false)}
          />
        ) : activePage === 'about' ? (
          <AboutPage onBackToShop={() => handleSelectPage('shop', '#collections')} />
        ) : (
          <>
            <h1 className="sr-only">
              PabePabe® Sculptural Leather Bags &amp; Objects
            </h1>
            {/* Physical PabePabe® Store Pedestal Bag Display */}
            <HeroBagRail
              products={heroProducts}
              allProducts={PRODUCT_CATALOG}
              currency={currency}
              onAddToBag={handleAddToBag}
              isStudioMode={isStudioMode}
              stageRevealed={stageRevealed}
              onTexturesProgress={(loaded, total) => setHeroProgress({ loaded, total })}
              onInspectProduct={(product, openTryOn = false, variantId) =>
                openProductDetail(product, variantId, openTryOn)
              }
              onUpdateHeroHandles={setHeroHandles}
            />

            {/* PabePabe® Bag Catalog */}
            <section
              id="collections"
              style={{
                paddingTop: 'var(--pb-section-py)',
                paddingBottom: 'var(--pb-section-py)',
              }}
            >
              <div className="mx-auto max-w-[1360px] px-5 sm:px-6 md:px-10 space-y-8">
                {(seriesFilter !== 'all' || searchQuery.trim() !== '') && (
                  <div className="flex items-center justify-between gap-4 border-b pb-3 text-[length:var(--pb-fs-ui)]" style={{ borderColor: 'var(--pb-border)' }}>
                    <span className="font-medium text-[var(--pb-accent)] uppercase tracking-[0.08em]">
                      {searchQuery.trim()
                        ? `Results for "${searchQuery.trim()}"`
                        : `${seriesFilter} Collection`}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSeriesFilter('all');
                        setInStockOnly(false);
                        setSearchQuery('');
                      }}
                      className="text-[length:var(--pb-fs-ui)] font-medium text-[var(--pb-accent)] underline underline-offset-4 hover:opacity-70 cursor-pointer"
                    >
                      Show All
                    </button>
                  </div>
                )}

                {filteredProducts.length === 0 ? (
                  <div
                    className="border py-16 px-6 text-center space-y-3 bg-white"
                    style={{
                      borderColor: 'var(--pb-border)',
                    }}
                  >
                    <p className="text-[length:var(--pb-fs-body)] text-[var(--pb-accent)]">
                      No pieces match these filters
                    </p>
                    <p className="text-[length:var(--pb-fs-ui)] text-[var(--pb-text-secondary)]">
                      Clear your search or availability filter to browse all pieces.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const prev = { seriesFilter, inStockOnly, searchQuery };
                        setSeriesFilter('all');
                        setInStockOnly(false);
                        setSearchQuery('');
                        showToast({
                          message: 'Filters reset',
                          undoLabel: 'Undo',
                          onUndo: () => {
                            setSeriesFilter(prev.seriesFilter);
                            setInStockOnly(prev.inStockOnly);
                            setSearchQuery(prev.searchQuery);
                          },
                        });
                      }}
                      className="px-5 py-2.5 text-xs font-medium hover:opacity-85 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--pb-accent)',
                        color: 'var(--pb-accent-ink)',
                      }}
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div className="space-y-12">
                    {archiveChapteredSegments.map((segment, segIdx) => (
                      <div key={segIdx} className="space-y-12">
                        <div className={`grid ${gridColumnClass} gap-x-7 gap-y-12`}>
                          {segment.items.map((product, itemIdx) => (
                            <ProductCard
                              key={product.id}
                              product={product}
                              currency={currency}
                              showDizzyStars={tokens.showDizzyStars}
                              priority={segIdx === 0 && itemIdx < 3}
                              isVariantSaved={(productId, variantId) =>
                                checkVariantSaved(savedItems, productId, variantId)
                              }
                              onToggleSave={handleToggleSave}
                              onOpenDetail={(item, variantId, openTryOn = false) =>
                                openProductDetail(item, variantId, openTryOn)
                              }
                            />
                          ))}
                        </div>

                        {segment.breakAfter === 'stories' && (
                          <ArtStoriesBanner
                            onOpenStories={(storyId) =>
                              handleSelectPage('stories', undefined, storyId ?? null)
                            }
                            onInspectProduct={(product) =>
                              openProductDetail(product, undefined, false)
                            }
                          />
                        )}
                      </div>
                    ))}

                    {isDefaultAllView && filteredProducts.length > displayedProducts.length && (
                      <div className="flex justify-center pt-4">
                        <button
                          type="button"
                          onClick={() => setShowFullArchive(true)}
                          className="border-b border-[var(--pb-accent)] pb-1 text-[length:var(--pb-fs-ui)] font-semibold text-[var(--pb-accent)] hover:opacity-65 transition-opacity cursor-pointer whitespace-nowrap"
                        >
                          View All
                        </button>
                      </div>
                    )}

                    {archiveChapteredSegments.every((seg) => seg.breakAfter !== 'stories') && (
                      <div className="pt-4">
                        <ArtStoriesBanner
                          onOpenStories={(storyId) =>
                            handleSelectPage('stories', undefined, storyId ?? null)
                          }
                          onInspectProduct={(product) =>
                            openProductDetail(product, undefined, false)
                          }
                        />
                      </div>
                    )}

                    {isDefaultAllView && showFullArchive && (
                      <div className="flex justify-center pt-2">
                        <button
                          type="button"
                          onClick={() => setShowFullArchive(false)}
                          className="border-b border-transparent hover:border-[var(--pb-accent)] pb-1 text-[length:var(--pb-fs-ui)] text-[var(--pb-text-muted)] hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
                        >
                          Show Featured Pieces
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* Endless Looping Stockist Marquee */}
            <StockistMarquee />
          </>
        )}
      </main>

      <footer className="mx-auto max-w-[1360px] px-6 md:px-10 py-10 space-y-6 text-xs text-[var(--pb-text-muted)]">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[var(--pb-accent)] font-medium">
              © 2026 {BUSINESS_DETAILS.legalEntity}
            </p>
            <p>
              Inquiries:{' '}
              <a
                href={`mailto:${BUSINESS_DETAILS.email}`}
                className="underline hover:text-[var(--pb-accent)]"
              >
                {BUSINESS_DETAILS.email}
              </a>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <select
              aria-label="Select currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="bg-transparent text-xs font-medium text-[var(--pb-accent)] underline underline-offset-4 focus:outline-none cursor-pointer"
            >
              {CURRENCY_OPTIONS.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} · {c.symbol}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => handleSelectPage('shop', '#collections')}
              className="hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
            >
              Bags
            </button>
            <button
              type="button"
              onClick={() => handleSelectPage('stories')}
              className="hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
            >
              Art Stories
            </button>
            <button
              type="button"
              onClick={() => handleSelectPage('about')}
              className="hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => handleSelectPage('shop', '#stockists')}
              className="hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
            >
              Stockists
            </button>
            {isStudioMode && (
              <button
                type="button"
                onClick={() => setSlidersOpen((prev) => !prev)}
                className="hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
                title="Shortcut: Shift + D"
              >
                Design Sliders
              </button>
            )}
          </div>
        </div>

        <div
          className="border-t pt-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 text-[length:var(--pb-fs-ui)]"
          style={{ borderColor: 'var(--pb-border)' }}
        >
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setLegalDoc('privacy')}
              className="hover:text-[var(--pb-accent)] underline underline-offset-4 cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalDoc('terms')}
              className="hover:text-[var(--pb-accent)] underline underline-offset-4 cursor-pointer"
            >
              Terms &amp; Conditions
            </button>
            <button
              type="button"
              onClick={() => setLegalDoc('cookies')}
              className="hover:text-[var(--pb-accent)] underline underline-offset-4 cursor-pointer"
            >
              Cookies Notice
            </button>
            <button
              type="button"
              onClick={() => setLegalDoc('refunds')}
              className="hover:text-[var(--pb-accent)] underline underline-offset-4 cursor-pointer"
            >
              Refund Policy
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="font-medium text-[var(--pb-text-secondary)] whitespace-nowrap">
              Accepted Payments
            </span>
            <PaymentMethodsBar compact />
          </div>
        </div>
      </footer>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed left-5 right-5 sm:right-auto z-50 inline-flex items-center gap-3 border bg-white px-5 py-3 text-xs text-[var(--pb-accent)] shadow-xl ${
            detailState
              ? 'bottom-[calc(4.75rem+env(safe-area-inset-bottom))] lg:bottom-[max(1.25rem,env(safe-area-inset-bottom))]'
              : 'bottom-[max(1.25rem,env(safe-area-inset-bottom))]'
          }`}
          style={{ borderColor: 'var(--pb-accent)' }}
        >
          <Check className="w-3.5 h-3.5 text-[#15803D] shrink-0" aria-hidden="true" />
          <span>{toast.message}</span>
          {toast.undoLabel && toast.onUndo && (
            <button
              type="button"
              onClick={() => {
                toast.onUndo?.();
                setToast(null);
              }}
              className="ml-1 font-semibold underline underline-offset-4 text-[var(--pb-accent)] cursor-pointer"
            >
              {toast.undoLabel}
            </button>
          )}
        </div>
      )}

      <ShoppingBagDrawer
        open={bagOpen}
        items={cartItems}
        currency={currency}
        onChangeCurrency={setCurrency}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearBag={() => setCartItems([])}
        onClose={() => setBagOpen(false)}
        onOpenLegal={(doc) => {
          setBagOpen(false);
          setLegalDoc(doc);
        }}
      />

      <SavedItemsDrawer
        open={savedOpen}
        items={savedItems}
        currency={currency}
        onChangeCurrency={setCurrency}
        onInspectProduct={(product, variantId, openTryOn = false) =>
          openProductDetail(product, variantId, openTryOn)
        }
        onMoveToBag={handleMoveSavedToBag}
        onRemoveItem={handleRemoveSavedItem}
        onClearSaved={() => {
          setSavedItems([]);
          showToast({ message: 'Saved items cleared.' });
        }}
        onClose={() => setSavedOpen(false)}
      />

      <GateArchiveModal
        open={gatesOpen}
        onClose={() => setGatesOpen(false)}
      />

      <CommandMenuModal
        open={commandOpen}
        currency={currency}
        onClose={() => setCommandOpen(false)}
        onSelectProduct={(product) => openProductDetail(product, undefined, false)}
        onSelectSeries={(series) => {
          setSeriesFilter(series);
          handleSelectPage('shop', '#collections');
        }}
        onSelectRecent={() => {
          setSeriesFilter('all');
          setSortBy('recent');
          handleSelectPage('shop', '#collections');
        }}
        onSelectStories={() => handleSelectPage('stories')}
        onOpenSaved={() => {
          setBagOpen(false);
          setSavedOpen(true);
        }}
        onOpenBag={() => {
          setSavedOpen(false);
          setBagOpen(true);
        }}
        onOpenLegal={(doc) => setLegalDoc(doc)}
      />

      <LegalModal
        activeDoc={legalDoc}
        onSelectDoc={setLegalDoc}
        onClose={() => setLegalDoc(null)}
        onEraseLocalData={handleEraseLocalData}
      />

      <DesignSlidersDrawer
        open={slidersOpen}
        onClose={() => setSlidersOpen(false)}
        tokens={tokens}
        onChange={setTokens}
        onReset={() => setTokens(DEFAULT_DESIGN_TOKENS)}
      />
    </div>
  );
}

export default App;
