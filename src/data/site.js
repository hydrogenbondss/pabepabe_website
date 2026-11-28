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
    'Ships worldwide from China. Import duties may apply.',
    'Gallery+Store, 62B Staunton St, Central. Tue–Sun 14:00–19:00. Only by appointment.',
  ],
  gallery: {
    name: 'Gallery+Store',
    address: 'G/F 62B Staunton Street, Central, Hong Kong',
    hours: 'Tuesday to Sunday, 14:00–19:00. Only by appointment.',
  },
  stockists: ['Selfridges', 'CLUB21', 'HBX', 'SocietyA', 'Communite Turkey', 'Empty Seoul', 'Antonia Milan', 'Harvey Nichols Hong Kong'],
  social: {
    instagram: null, // confirm handle
    xiaohongshu: null, // confirm
  },
};
