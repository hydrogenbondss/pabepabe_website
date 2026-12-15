export type SeriesFilter =
  | 'all'
  | 'knob'
  | 'sound'
  | 'object'
  | 'limited';

export type SortOption = 'featured' | 'recent' | 'price-asc' | 'price-desc';

export type CurrencyCode =
  | 'HKD'
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'CAD'
  | 'JPY'
  | 'RMB'
  | 'SGD';

export type LegalDocId = 'privacy' | 'terms' | 'cookies' | 'refunds';

export interface ProductMediaFrame {
  url: string;
  cutoutUrl?: string;
  kind: 'studio' | 'model' | 'detail';
  label: string;
}

export interface ProductVariant {
  id: string;
  colorName: string;
  hex: string;
  hexSecondary?: string;
  inStock: boolean;
  lowStock?: boolean;
  noArchivePhoto?: boolean;
  priceHkd: number;
  preferredFrameIndex: number;
}

export interface HeroCuratedSpec {
  handle: string;
  variantColorName: string;
  heroImageUrl: string;
  aspect: number;
  hangX: number;
  bodyWidthFrac: number;
  topTrimFrac?: number;
  standHeightPx?: number;
  displayWidthPx: number;
  standPostHeightPx: number;
  saddleOffsetPx?: number;
}

export interface ProductSpecs {
  material: string;
  hardware: string;
}

export interface ProductItem {
  id: string;
  handle: string;
  name: string;
  series: Exclude<SeriesFilter, 'all' | 'recent'>;
  seriesLabel: string;
  priceHkd: number;
  dimensions: string;
  widthCm: number;
  heightCm: number;
  fitsInside?: string;
  description: string;
  cutoutUrl?: string;
  cutoutAspect?: number;
  hangXPercent?: number;
  hasEditorialHover?: boolean;
  glbUrl?: string;
  images: ProductMediaFrame[];
  variants: ProductVariant[];
}

export interface ArtStoryGalleryPlate {
  src: string;
  caption: string;
}

export interface ArtStory {
  id: string;
  category: 'Exhibitions' | 'Runway' | 'Installations';
  yearLocation: string;
  collaborators: string;
  title: string;
  lead: string;
  body: string;
  fullArticle: string[];
  featuredHandles: string[];
  imageSrc: string;
  imageAlt: string;
  galleryImages?: ArtStoryGalleryPlate[];
  actionType:
    | 'knob-focus'
    | 'sound-focus'
    | 'object-focus'
    | 'about-page'
    | 'stockists-scroll'
    | 'gates-modal';
  actionLabel: string;
}

export interface GateStudy {
  id: string;
  plateNumber: string;
  title: string;
  subtitle: string;
  imageSrc: string;
  notes: string;
}

export interface CartLineItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface SavedLineItem {
  productId: string;
  variantId: string;
  savedAt: string;
}

export interface RestockSubscription {
  key: string;
  productId: string;
  productName: string;
  variantId: string;
  colorName: string;
  email: string;
  consentAt: string;
  createdAt: string;
}

export interface DesignTokens {
  whiteWarmth: number;
  blueHue: number;
  blueLightness: number;
  gridColumns: 2 | 3 | 4;
  cardRadius: number;
  sectionPadding: number;
  displayScale: number;
  bodySize: number;
  starOrbitSpeed: number;
  showDizzyStars: boolean;
}
