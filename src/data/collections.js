/**
 * Collections are exhibitions. Numbered, dated, sometimes still showing.
 * Order = reverse chronological (current exhibition first).
 */
export const COLLECTIONS = [
  {
    id: 'living-room',
    /* public name confirmed 2026-11-21: the store's own PDP copy reads
       "Collection 10 : Living/Room - KNOB" (knob-bag-small/large) and
       "Collection 10 : Living/Room - Furniture Print Net bag" */
    named: true,
    number: 'Collection 10',
    title: 'Living/Room',
    status: 'Now showing',
    line: 'Household objects, rehomed as bags.',
    text: [
      'A door knob promoted to closure. A chair and a table, printed flat and carried. The current exhibition is the KNOB series in leather, suede and canvas, sized for the daily inventory.',
      'Every piece opens, closes and carries. The room it lives in is up to you.',
    ],
    image: 'editorial/editorial-tiles',
  },
  {
    id: 'sound-practice',
    number: 'Collection 07',
    title: 'Sound Practice',
    status: 'Paris Fashion Week',
    line: 'Instruments that do not play, presented as a concert that did.',
    text: [
      'Sound Practice was shown at Paris Fashion Week with Fashion Farm Foundation — ocarinas, lyres, kalimbas and a wooden fish, remade in leather and performed live.',
      'The instruments kept their shapes and lost their voices. The bags kept everything else.',
    ],
    image: 'body/lyre-bag-b',
  },
  {
    id: 'pabelectrican',
    number: 'SS22',
    title: 'Pabelectrican',
    status: 'From the archive',
    line: 'A light switch you can press as often as you like.',
    text: [
      'Real sockets and switches, fitted to leather and disconnected from everything. The Socket Boston joined the circuit later, in two sizes.',
    ],
    image: 'editorial/hero-campaign',
  },
  {
    id: 'rafter',
    number: 'SS21',
    title: 'Rafter',
    status: 'From the archive',
    line: 'The working wardrobe of the factory floor, rebuilt in leather.',
    text: [
      'Rafter looked at water boots, paint buckets and labour gloves. One boot, no foot. The Single Rainboot has been in the collection ever since, weather irrelevant.',
    ],
    image: 'body/rainboot-earpod-b',
  },
  {
    id: 'scenario',
    number: 'Scenario',
    title: 'Scenario',
    status: 'Standalone',
    line: 'Objects made outside a numbered room.',
    text: ['Pieces that arrived between exhibitions and stayed.'],
    image: null,
    /* editorial construct with no store equivalent (2026-11-21: no Scenario
       collection exists in the store); kept pending brand sign-off */
    confirm: true,
  },
];

export const COLLECTION_BY_ID = Object.fromEntries(COLLECTIONS.map(c => [c.id, c]));
export const CURRENT_COLLECTION = COLLECTIONS[0];
