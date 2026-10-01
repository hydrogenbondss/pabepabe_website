/**
 * PB14 campaign — data only. The shoot does not exist.
 *
 * Nothing here is photography. `status` stays `pending` and every image or
 * film source stays null until real files are delivered. Do not point a
 * `ready` source at the homepage development slate or at docs/v5-journey.mp4.
 * Those are recorded under NOT_CAMPAIGN so they cannot be mistaken for this.
 *
 * Product photos in references/pb14-products/ are the objects. They are not
 * campaign frames. Unlisted cast (no Shopify handle) get no product page,
 * price, or cart line.
 *
 * The homepage film slot stays pending. The scroll sequence is a development
 * prototype of the 22s structure, not an mp4. Its hold is Flute Boston, which
 * has no catalogue handle, so the commerce line is provisional.
 */

export const ASSET_ROLES = {
  realCampaign: 'real-campaign',
  developmentPlaceholder: 'development-placeholder',
};

/** Files that are explicitly not the campaign. */
export const NOT_CAMPAIGN = [
  {
    role: ASSET_ROLES.developmentPlaceholder,
    id: 'homepage-slate',
    label: 'Development plate. Not footage.',
    files: [
      '/assets/film/dev/plate-16x9.mp4',
      '/assets/film/dev/plate-9x16.mp4',
      '/assets/film/dev/plate-poster.webp',
      '/assets/film/dev/plate-first.webp',
      '/assets/film/dev/plate-last.webp',
    ],
  },
  {
    role: ASSET_ROLES.developmentPlaceholder,
    id: 'v5-walkthrough',
    label: 'Site walkthrough. Not campaign footage.',
    files: ['docs/v5-journey.mp4'],
  },
];

/** Empty responsive hooks. Fill only when a real frame exists. */
function crops() {
  return { desktop: null, mobile: null, poster: null, reducedMotion: null };
}

function slot() {
  return { src: null, role: ASSET_ROLES.realCampaign, crops: crops() };
}

/**
 * Planned frames of one physical event. Emphasis, not a shot count.
 * Timing can change when footage exists. See docs/PB14-CAMPAIGN-SHOOT-MANIFEST.md.
 */
export const PLANNED_FRAMES = [
  {
    id: 'threshold-knob',
    band: '00–03',
    product: 'knob',
    state: 'WORLD',
    orientation: 'landscape',
    websiteRole: 'film-open',
    socialRole: 'still',
    film: '00–03',
    framing: 'Doorway. The product is the knob that would be there. Large negative space. Person absent, or deadpan and small.',
    negativeSpaceForType: true,
    worksAsStill: true,
    status: 'unshot',
    asset: slot(),
  },
  {
    id: 'boston-monument',
    band: '03–07',
    product: 'flute-boston',
    state: 'OBJECT',
    orientation: 'landscape',
    websiteRole: 'object-still',
    socialRole: 'still',
    film: '03–07',
    framing: 'Flute Boston sitting, no person required. Monumental against the one curve. Cream leather as in the product photo; do not recolour.',
    negativeSpaceForType: true,
    worksAsStill: true,
    status: 'unshot',
    asset: slot(),
  },
  {
    id: 'boston-world',
    band: '03–07',
    product: 'flute-boston',
    state: 'WORLD',
    orientation: 'landscape',
    websiteRole: 'brand-still',
    socialRole: 'still',
    film: '03–07',
    framing: 'Same placement as boston-monument, further back, so the bag occupies the architecture.',
    negativeSpaceForType: true,
    worksAsStill: true,
    status: 'unshot',
    asset: slot(),
  },
  {
    id: 'script-long-object',
    band: '07–11',
    product: 'knob-script-long',
    state: 'OBJECT',
    orientation: 'landscape',
    websiteRole: 'object-still',
    socialRole: 'still',
    film: '07–11',
    framing: 'Closer distance of the same pass. Script Long as sculpture on a ledge or in a doorway. Elongated silhouette.',
    negativeSpaceForType: true,
    worksAsStill: true,
    status: 'unshot',
    asset: slot(),
  },
  {
    id: 'script-long-body',
    band: '07–11',
    product: 'knob-script-long',
    state: 'BODY',
    orientation: 'landscape',
    websiteRole: 'worn-still',
    socialRole: 'still',
    film: '07–11',
    framing: 'Worn or carried. Line of the bag against the body and the architecture. Model deadpan, does not dominate.',
    negativeSpaceForType: true,
    worksAsStill: true,
    status: 'unshot',
    asset: slot(),
  },
  {
    id: 'long-mini-object',
    band: '11–14',
    product: 'knob-script-long-mini',
    state: 'OBJECT',
    orientation: 'landscape',
    websiteRole: 'object-still',
    socialRole: 'still',
    film: '11–14',
    framing: 'Closer, still serious. Not cute. The small object is treated as an ordinary object.',
    negativeSpaceForType: true,
    worksAsStill: true,
    status: 'unshot',
    asset: slot(),
  },
  {
    id: 'long-mini-body',
    band: '11–14',
    product: 'knob-script-long-mini',
    state: 'BODY',
    orientation: 'landscape',
    websiteRole: 'worn-still',
    socialRole: 'still',
    film: '11–14',
    framing: 'Carried. Deadpan. The room stays large; the person does not fill it.',
    negativeSpaceForType: true,
    worksAsStill: true,
    status: 'unshot',
    asset: slot(),
  },
  {
    id: 'long-mini-scale',
    band: '11–14',
    product: 'knob-script-long-mini',
    state: 'WORLD',
    orientation: 'landscape',
    websiteRole: 'brand-still',
    socialRole: 'still',
    film: '11–14',
    framing: 'Small object, large space. Absurd seriousness. Same room as the rest of the event.',
    negativeSpaceForType: true,
    worksAsStill: true,
    status: 'unshot',
    asset: slot(),
  },
  {
    id: 'coexistence',
    band: '14–18',
    product: 'cast',
    state: 'WORLD',
    orientation: 'landscape',
    websiteRole: 'brand-still',
    socialRole: 'still',
    film: '14–18',
    framing: 'The objects share the room. Nobody reacts. One domestic cue still in place.',
    negativeSpaceForType: true,
    worksAsStill: true,
    status: 'unshot',
    asset: slot(),
  },
  {
    id: 'hero-settle',
    band: '18–22',
    product: null,
    state: 'OBJECT',
    orientation: 'landscape',
    websiteRole: 'future-exit-match',
    socialRole: 'still',
    film: '18–22',
    framing: 'Stable composition. One recognisable product. Negative space for type. Product is not assigned until this frame exists. Do not retarget the shop dock.',
    negativeSpaceForType: true,
    worksAsStill: true,
    status: 'unshot',
    asset: slot(),
  },
  {
    id: 'hold-commerce',
    band: '22–24',
    product: null,
    state: 'OBJECT',
    orientation: 'landscape',
    websiteRole: 'future-exit-hold',
    socialRole: 'still',
    film: '22–24',
    framing: 'The hero frame held. Future match to commerce. The shop redesign is not built. Current dock remains knob-bag-large.',
    negativeSpaceForType: true,
    worksAsStill: true,
    status: 'unshot',
    asset: slot(),
  },
  {
    id: 'croc-material',
    band: 'selective',
    product: 'knob-croc',
    state: 'OBJECT',
    orientation: 'detail',
    websiteRole: 'detail',
    socialRole: 'detail',
    film: 'none — still inside the same event, not its own scene',
    framing: 'Material and colour only. Selective. Not a colour story. Exclude the discontinued teal.',
    negativeSpaceForType: false,
    worksAsStill: true,
    status: 'unshot',
    asset: slot(),
  },
];

export const CAMPAIGN = {
  id: 'pb14',
  status: 'pending',
  assetsPresent: false,

  /** One world, three distances. Emphasis, not a quota. */
  states: { object: 0.25, body: 0.40, world: 0.35 },

  /** Recorded logic for the shoot. Not a set to build on screen. */
  world: {
    places: ['gallery', 'apartment', 'theatrical architecture', 'night'],
    curve: 'one major curve — Art Nouveau as curve and asymmetry, not floral wallpaper',
    material: 'one material family',
    domesticCue: 'one',
    scale: 'one unusual scale',
    negativeSpace: 'large',
    rule: 'The product replaces the thing that would normally be there. Nobody reacts. The person is deadpan and does not dominate.',
  },

  film: {
    status: 'pending',
    role: ASSET_ROLES.realCampaign,
    source: null,
    poster: null,
    durationTargetSeconds: [18, 24],
    event: 'one physical event, not a montage',
    crops: crops(),
  },

  heroes: {
    desktop: null,
    mobile: null,
    poster: null,
    reducedMotion: null,
  },

  /**
   * Cast. `productId` is a live Shopify handle where one exists.
   * Null means there is no product page — do not invent one.
   * Croc colourways are reference only; they are not store variants.
   * Teal (croc-blue) is discontinued and is not in the cast.
   */
  cast: [
    {
      id: 'knob-script-long',
      name: 'KNOB Script Long',
      emphasis: 'fashion/line',
      productId: 'knob-script-bag-long',
      reference: null,
    },
    {
      id: 'knob-script-long-mini',
      name: 'KNOB Script Long Mini',
      emphasis: 'scale',
      productId: null,
      reference: 'references/pb14-products/knob-script-baguette-mini/',
    },
    {
      id: 'flute-boston',
      name: 'Flute Boston',
      emphasis: 'architecture/sculpture',
      productId: null,
      reference: 'references/pb14-products/flute-boston/',
      note: 'Already in the dream world as a real cream photo. Do not recolour it. Sit without a person is allowed.',
    },
    {
      id: 'knob-croc',
      name: 'KNOB crocodile',
      emphasis: 'material/colour, selective',
      productId: null,
      reference: 'references/pb14-products/',
      exclude: ['croc-blue'],
      note: 'Not a store colourway. No cart line. Teal excluded.',
    },
    {
      id: 'knob',
      name: 'KNOB',
      emphasis: 'continuity',
      productId: 'knob-bag-large',
      reference: null,
      note: 'Commerce landing of the film slot until a real final frame exists.',
    },
  ],

  images: {
    object: [],
    body: [],
    world: [],
    detail: [],
  },

  frames: PLANNED_FRAMES,
};
