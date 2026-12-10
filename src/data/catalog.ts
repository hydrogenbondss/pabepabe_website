import {
  ArtStory,
  CurrencyCode,
  DesignTokens,
  GateStudy,
  HeroCuratedSpec,
  ProductItem,
  ProductSpecs,
  ProductVariant,
} from '../types/store';
import { OFFICIAL_PRODUCTS } from './officialProducts';

export const STACKED_AMBIGRAM_LOGO = '/assets/aistudio/logo-stack-night_de911c9d.png';

export const HERO_SCALE_PX_PER_CM = 5.4;

export const CAMPAIGN_MEDIA = {
  heroCampaignVideoUrl: '/media/hero-duo-left.mp4',
  heroCampaignMobileUrl: '/media/hero-duo-left.mp4',
  heroCampaignTwoVideoUrl: '/media/hero-duo-right.mp4',
  heroCampaignTwoMobileUrl: '/media/hero-duo-right.mp4',
  heroFilmPosterUrl: '/media/hero-film-poster.jpg',
  bannerImageUrl: '/catalog/generated/campaign-banner.jpg',
  mannequinUrl: '/media/mannequin-3d.png',
} as const;

export const BUSINESS_DETAILS = {
  brandName: 'PabePabe®',
  legalEntity: 'PabePabe®',
  address: 'G/F, 62B Staunton Street, Central, Hong Kong',
  email: 'info@pabepabeofficial.com',
  instagramHandle: '@pabepabe_official',
  founded: '2018',
  jurisdiction: 'Hong Kong SAR',
};

export interface CurrencyConfig {
  code: CurrencyCode;
  label: string;
  symbol: string;
  rateFromHkd: number;
  decimals?: number;
}

export const CURRENCY_OPTIONS: CurrencyConfig[] = [
  { code: 'HKD', label: 'HKD · Hong Kong Dollar', symbol: 'HK$', rateFromHkd: 1 },
  { code: 'USD', label: 'USD · US Dollar', symbol: 'US$', rateFromHkd: 1 / 7.8 },
  { code: 'EUR', label: 'EUR · Euro', symbol: '€', rateFromHkd: 1 / 8.45 },
  { code: 'GBP', label: 'GBP · British Pound', symbol: '£', rateFromHkd: 1 / 9.9 },
  { code: 'CAD', label: 'CAD · Canadian Dollar', symbol: 'CA$', rateFromHkd: 1 / 5.75 },
  { code: 'JPY', label: 'JPY · Japanese Yen', symbol: '¥', rateFromHkd: 19.3 },
  { code: 'RMB', label: 'RMB · Chinese Yuan', symbol: '¥', rateFromHkd: 0.93 },
  { code: 'SGD', label: 'SGD · Singapore Dollar', symbol: 'S$', rateFromHkd: 1 / 5.82 },
];

export function formatCurrencyPrice(priceHkd: number, currency: CurrencyCode): string {
  const cfg = CURRENCY_OPTIONS.find((c) => c.code === currency) ?? CURRENCY_OPTIONS[0];
  const converted =
    cfg.code === 'JPY'
      ? Math.round((priceHkd * cfg.rateFromHkd) / 10) * 10
      : Math.round(priceHkd * cfg.rateFromHkd);
  if (cfg.code === 'RMB') {
    return `RMB ¥${converted.toLocaleString()}`;
  }
  return `${cfg.symbol}${converted.toLocaleString()}`;
}

export const PRODUCT_CATALOG: ProductItem[] = OFFICIAL_PRODUCTS;

/**
 * Exact curated hero pedestal lineup (left-to-right showcase order):
 * 1. KNOB bag LARGE (Dark chocolate)
 * 2. KNOB bag SMALL (Black)
 * 3. KNOB mini (Smog Blue)
 * 4. KNOB Script Bag Long Mini (Black + Canvas)
 * 5. KNOB Script Bag Long (Black)
 * 6. Flute Boston (Black Croc)
 */
export const RECENTLY_ADDED_HANDLES: string[] = [
  'knob-mini-fall26-winter-limited-edition',
  'knob-script-bag-long-mini-winter-limited-edition',
  'fluet-boston',
  'knob-script-bag-mini',
  'knob-script-bag-long',
  'knob-script-bag-small',
];

export const HERO_CURATED_SHOWROOM: HeroCuratedSpec[] = [
  {
    handle: 'knob-bag-large',
    variantColorName: 'Dark chocolate',
    heroImageUrl: '/catalog/hero-knob-large-chocolate.png',
    aspect: 1.25,
    hangX: 52.0,
    bodyWidthFrac: 0.949,
    topTrimFrac: 0,
    standHeightPx: 472,
    displayWidthPx: 218,
    standPostHeightPx: 92,
    saddleOffsetPx: 4,
  },
  {
    handle: 'knob-bag-small',
    variantColorName: 'Gray',
    heroImageUrl: '/catalog/hero-knob-small-gray.png',
    aspect: 1.293,
    hangX: 55.2,
    bodyWidthFrac: 0.628,
    topTrimFrac: 0.068,
    standHeightPx: 448,
    displayWidthPx: 241,
    standPostHeightPx: 92,
    saddleOffsetPx: 3,
  },
  {
    handle: 'knob-mini',
    variantColorName: 'Smog Blue',
    heroImageUrl: '/catalog/hero-knob-mini-smog-blue.png',
    aspect: 1.062,
    hangX: 47.7,
    bodyWidthFrac: 0.881,
    topTrimFrac: 0,
    standHeightPx: 368,
    displayWidthPx: 118,
    standPostHeightPx: 105,
    saddleOffsetPx: 5,
  },
  {
    handle: 'knob-script-bag-mini',
    variantColorName: 'Black + Canvas',
    heroImageUrl: '/catalog/hero-knob-script-long-mini-canvas.png',
    aspect: 1.329,
    hangX: 50.3,
    bodyWidthFrac: 0.969,
    topTrimFrac: 0,
    standHeightPx: 422,
    displayWidthPx: 193,
    standPostHeightPx: 94,
    saddleOffsetPx: 3,
  },
  {
    handle: 'knob-script-bag-long',
    variantColorName: 'Black',
    heroImageUrl: '/catalog/hero-knob-script-long-black.png',
    aspect: 1.203,
    hangX: 49.7,
    bodyWidthFrac: 0.982,
    topTrimFrac: 0,
    standHeightPx: 465,
    displayWidthPx: 257,
    standPostHeightPx: 92,
    saddleOffsetPx: 3,
  },
  {
    handle: 'fluet-boston',
    variantColorName: 'Black Croc',
    heroImageUrl: '/catalog/hero-flute-boston.png',
    aspect: 1.622,
    hangX: 45.6,
    bodyWidthFrac: 0.99,
    topTrimFrac: 0,
    standHeightPx: 418,
    displayWidthPx: 156,
    standPostHeightPx: 98,
    saddleOffsetPx: 3,
  },
];

export const HERO_RAIL_HANDLES: string[] = HERO_CURATED_SHOWROOM.map((s) => s.handle);

export const HERO_RAIL_PRODUCTS: ProductItem[] = HERO_RAIL_HANDLES.map((handle) =>
  OFFICIAL_PRODUCTS.find((p) => p.handle === handle)
).filter((p): p is ProductItem => Boolean(p));

export function getHeroSpecForProduct(handle: string): HeroCuratedSpec | undefined {
  return HERO_CURATED_SHOWROOM.find((spec) => spec.handle === handle);
}

export function getProductSpecs(
  product: ProductItem,
  variant?: ProductVariant | null
): ProductSpecs {
  const colorLower = (variant?.colorName ?? '').toLowerCase();
  const handle = product.handle;
  const descLower = product.description.toLowerCase();

  let material = 'First-layer full-grain ox leather with tonal bonded interior';
  if (handle === 'rainboot-earpod-mini-bag-exclusive-pink') {
    material = 'Molded matte rubberized calfskin & sculpted protective shell';
  } else if (handle === 'single-rainboot') {
    material = 'Sculpted matte polymer shell & braided cord lanyard';
  } else if (handle === 'ninja-rainboot-phone-bag') {
    material = 'First-layer ox leather & weather-resistant molded rubber trim';
  } else if (handle === 'furniture-print-net-bag') {
    material = 'Architectural open-weave mesh & custom printed cotton canvas';
  } else if (handle === 'scenario-tote') {
    material = 'Heavyweight archival unbleached cotton canvas';
  } else if (colorLower.includes('canvas')) {
    material = 'Heavyweight cotton canvas & full-grain ox leather trim';
  } else if (colorLower.includes('suede')) {
    material = 'Velvet-brushed suede ox leather with structured backing';
  } else if (colorLower.includes('nubuck')) {
    material = 'Velvet-brushed nubuck ox leather with structured backing';
  } else if (colorLower.includes('ostrich') || descLower.includes('ostrich')) {
    material = 'Ostrich-embossed first-layer ox leather';
  } else if (colorLower.includes('croc')) {
    material = 'Crocodile-embossed first-layer ox leather';
  }

  let hardware = 'Brushed stainless-steel fittings & engraved PabePabe® mark';
  if (product.series === 'knob' || product.series === 'limited') {
    hardware = 'Turned brushed-chrome doorknob turn-lock & key tag charm';
  } else if (handle === 'fluet-boston' || handle === 'flute-soft-bag') {
    hardware = 'Machined brushed-stainless transverse flute bar & rings';
  } else if (handle.startsWith('socket')) {
    hardware = 'Recessed 3-pin architectural socket plate & corded handle';
  } else if (handle === 'on-off') {
    hardware = 'Tactile industrial rocker switch assembly & brushed plate';
  } else if (handle === 'lyre-bag' || handle === 'lap-harp-bag-mini') {
    hardware = 'Brushed stainless-steel acoustic harp bridge & tensioned strings';
  } else if (handle === 'shaker-bag') {
    hardware = 'Turned hardwood maraca spheres & brushed stainless swivel clasps';
  } else if (handle === 'muyu-aka-wooden-fish') {
    hardware = 'Carved hardwood temple mallet & brushed stainless D-rings';
  } else if (handle === 'mini-kalimba') {
    hardware = 'Tuned spring-steel kalimba keys & solid bridge bar';
  } else if (handle === 'ocarina-bag' || handle === 'horn-bag') {
    hardware = 'Brushed stainless-steel valve fittings & concealed gusset clasps';
  } else if (handle.includes('rainboot')) {
    hardware = 'Brushed metal eyelet grommets & detachable swivel clip';
  }

  return { material, hardware };
}

export const DEFAULT_DESIGN_TOKENS: DesignTokens = {
  whiteWarmth: 0,
  blueHue: 0,
  blueLightness: 7,
  gridColumns: 3,
  cardRadius: 0,
  sectionPadding: 76,
  displayScale: 1,
  bodySize: 14,
  starOrbitSpeed: 1,
  showDizzyStars: true,
};

export const STOCKIST_NAMES = [
  'PabePabe® Hong Kong',
  'Selfridges',
  'CLUB21',
  'HBX',
  'K11 MUSEA',
  'SocietyA',
];

export interface StockistLocation {
  name: string;
  city: string;
  district: string;
}

export const STOCKIST_DIRECTORY: StockistLocation[] = [
  {
    name: 'PabePabe® Store',
    city: 'Hong Kong',
    district: 'G/F, 62B Staunton Street, Central',
  },
  {
    name: 'K11 MUSEA',
    city: 'Hong Kong',
    district: 'Victoria Dockside, 18 Salisbury Road, Tsim Sha Tsui',
  },
  {
    name: 'HBX',
    city: 'Hong Kong',
    district: 'Landmark Atrium, 15 Queen’s Road Central',
  },
  {
    name: 'Selfridges',
    city: 'London',
    district: '400 Oxford Street, Marylebone, London W1A 1AB',
  },
  {
    name: 'CLUB21',
    city: 'Singapore',
    district: 'COMO Orchard, 30 Bideford Road, Levels 1 & 2, Singapore 229922',
  },
  {
    name: 'SocietyA',
    city: 'Singapore',
    district: 'Takashimaya S.C., 391 Orchard Road, Singapore 238872',
  },
];

export const ART_STORIES: ArtStory[] = [
  {
    id: 'story-body-sculpture',
    category: 'Runway',
    yearLocation: 'Paris Haute Couture Week · Autumn/Winter "Becoming"',
    collaborators: 'Robert Wun × PabePabe® Leather Workshop',
    title: 'Robert Wun "Becoming": Body Sculpture',
    lead: 'Anatomical couture forms translated into 3D-molded ox leather and metallic sculpture for the Paris runway.',
    body: 'Co-created with Hong Kong couturier Robert Wun for his Paris Haute Couture presentation "Becoming" at the Théâtre du Châtelet, the Body Sculpture series merges 3D core sculpting, damp-molded full-grain ox leather, and sculpted metallic fittings.',
    fullArticle: [
      'Presented in Paris as part of Robert Wun’s Autumn/Winter 2025 Haute Couture collection "Becoming," the Body Sculpture series examines how rigid leather bags can act as wearable anatomical architecture rather than passive pouches.',
      'Working between Hong Kong and Paris from Robert Wun’s original corset sketches, founders Liu Xing and Logan Chan engineered 3D-printed core shells over which damp vegetable-tanned ox leather was stretched and hand-shaped along skeletal ridges.',
      'Finished in bone white, crimson, and deep matte black with high-shine hardware rings, the four collaborative silhouettes extend the same sculptural discipline found in PabePabe’s Sound Objects and Objects archive.',
      'The partnership reflects PabePabe’s studio practice since 2018: treating structural tooling and unexpected hardware as load-bearing architecture.'
    ],
    featuredHandles: ['lyre-bag', 'ocarina-bag', 'fluet-boston'],
    imageSrc: '/stories/rw_3.jpg',
    imageAlt: 'White and crimson Robert Wun × PabePabe® Body Sculpture leather bags photographed in the Hong Kong workshop',
    galleryImages: [
      {
        src: '/stories/rw_2.jpg',
        caption: 'Anatomical leather shell hand-molded over sculptural lasts in PabePabe®’s studio',
      },
      {
        src: '/stories/rw_4.jpg',
        caption: 'Robert Wun "Becoming" · Black and crimson Body Sculpture bag study',
      },
    ],
    actionType: 'object-focus',
    actionLabel: 'Explore Objects',
  },
  {
    id: 'story-gallery-programs',
    category: 'Exhibitions',
    yearLocation: 'Hong Kong · 2021–2025 Curatorial Cycle',
    collaborators: 'Amy Tong, Wu Jiaru, Shavonne Yang, Issac Lam',
    title: 'Pick A Card & Gallery Residencies',
    lead: 'Site-specific exhibitions turning the Hong Kong retail gallery into a chroma-green stage for contemporary painting, ceramics, and photography.',
    body: 'From Amy Tong and Wu Jiaru’s green-room duo show "Pick A Card (問情)" to Shavonne Yang’s "Recovery Programme" and Issac Lam’s 《2021— 》 portrait study, PabePabe® stages contemporary art directly beside its leather objects.',
    fullArticle: [
      'Rather than separating commercial shelving from studio inquiry, PabePabe® transforms its Hong Kong gallery space each season into an exhibition room for independent visual artists across painting, ceramics, and photography.',
      'In the duo exhibition "Pick A Card (問情)," artists Amy Tong and Wu Jiaru saturated the gallery walls in chroma-key studio green, spotlighting intimate card-sized oil canvases framed like illuminated portals alongside leather bags.',
      'Subsequent programs pushed that dialogue further: Shavonne Yang’s "Recovery Programme" suspended stoneware vessels and solitary candles on clinical white wall brackets, while photographer Issac Lam documented young Hong Kongers born on July 1, 1997 in 《2021— 》.',
      'Visitors encounter sculptural bags and live art installations on equal terms within a single gallery floor.'
    ],
    featuredHandles: ['shaker-bag', 'muyu-aka-wooden-fish', 'on-off'],
    imageSrc: '/stories/pick_card_1.jpg',
    imageAlt: 'Amy Tong and Wu Jiaru Pick A Card chroma-green exhibition view inside PabePabe® Hong Kong',
    galleryImages: [
      {
        src: '/stories/pick_card_2.jpg',
        caption: 'Pick A Card (問情) · Spotlighted oil works across the chroma-green gallery corridor',
      },
      {
        src: '/stories/recovery_1.jpg',
        caption: 'Shavonne Yang · "Recovery Programme" stoneware vessels & tapered candle installation',
      },
    ],
    actionType: 'about-page',
    actionLabel: 'Read Studio Story',
  },
  {
    id: 'story-human-theatre',
    category: 'Installations',
    yearLocation: 'Shanghai Design 10x10 · Wuyuan Road City Walk',
    collaborators: 'StudioTODO × OWLBOU × PabePabe®',
    title: 'BootieBootie & Shanghai Installations',
    lead: 'Molded Rainboot silhouettes blown up into a giant roving sidewalk sculpture and architectural shoebox editions across Shanghai.',
    body: 'Recognized at Shanghai Design 10x10 and created with StudioTODO for the OWLBOU × PabePabe® "BootieBootie" pop-up, everyday waterproof boots became giant street sculptures carried across Wuyuan Road crosswalks.',
    fullArticle: [
      'Titled "The Art of Walking," the OWLBOU × PabePabe® "BootieBootie" project collapsed boundaries between footwear, handbags, and street performance throughout Xuhui District in Shanghai.',
      'Designed in collaboration with StudioTODO, the shoe turned into a bag, its container became an L-shaped matte white boot box stamped with the stacked ambigram logo, and even the press invitation arrived as a pink rubber boot carved with walking maps on the sole.',
      'Out on Wuyuan Road and neighborhood intersections, an oversized bright pink PabePabe® Rainboot bag took to the sidewalks as a movable public monument among everyday commuters and bicycles.',
      'The series captures how PabePabe® works with scale: enlarging or shrinking a humble everyday object just enough to alter how the city moves around it.'
    ],
    featuredHandles: ['rainboot-earpod-mini-bag-exclusive-pink', 'single-rainboot', 'knob-mini'],
    imageSrc: '/stories/bootie_street_shanghai.jpg',
    imageAlt: 'Oversized Shocking Pink PabePabe® Rainboot installation on the sidewalk at Wuyuan Road in Shanghai',
    galleryImages: [
      {
        src: '/stories/bootie_03.jpg',
        caption: 'StudioTODO × PabePabe® · L-molded architectural shoebox packaging & Shocking Pink Rainboot bag',
      },
      {
        src: '/stories/bootie_05.jpg',
        caption: 'OWLBOU × PabePabe® BootieBootie engraved Shanghai walking-map outsole & molded rainboot',
      },
    ],
    actionType: 'knob-focus',
    actionLabel: 'Explore Objects',
  },
];

export const GATE_STUDIES_ON_HOLD: GateStudy[] = [
  {
    id: 'gate-tulip',
    plateNumber: 'Gate 01 · Parked',
    title: 'Tulip Gate',
    subtitle: 'Botanical petal threshold with embedded timber door',
    imageSrc: '/media/tulip-gate.png',
    notes: 'Currently parked on hold as an early doorway entrance concept.',
  },
  {
    id: 'gate-market',
    plateNumber: 'Gate 02 · Parked',
    title: 'Blue Aisle Checkout',
    subtitle: 'Midnight blue grocery corridor and checkout belt study',
    imageSrc: '/media/night-market.png',
    notes: 'Currently parked on hold as a midnight-blue architectural aisle reference.',
  },
];
