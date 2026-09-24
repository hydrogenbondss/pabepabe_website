/**
 * Site-wide facts. Values marked `confirm` are operational facts to verify
 * with PabePabe before launch (docs/OPEN-DECISIONS.md).
 */
export const SITE = {
  name: 'PabePabe',
  url: 'https://pabepabe.com',
  locale: 'en-HK',
  currency: 'HKD',
  /* Shopify remains the commerce backend; checkout is handed off there. */
  store: 'https://pabepabeofficial.com',
  freeShippingThresholdCents: 150000, // confirm
  announcements: [
    'Ships worldwide from Hong Kong. Import duties may apply.',
    'Collection 10 — Living/Room. Now showing.',
    'Gallery+Store, 62B Staunton St, Central. Tue–Sun 14:00–19:00',
  ],
  gallery: {
    name: 'Gallery+Store',
    address: 'G/F 62B Staunton Street, Central, Hong Kong',
    hours: 'Tuesday to Sunday, 14:00–19:00',
  },
  stockists: ['Selfridges', 'CLUB21', 'HBX', 'K11 MUSEA', 'SocietyA', 'Novelty Lane'],
  social: {
    instagram: null, // confirm handle
    xiaohongshu: null, // confirm
  },
};
