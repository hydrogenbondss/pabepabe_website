/**
 * Editorial layer for every product. Commerce facts (variant ids, prices,
 * availability, OBJECT photography) come from catalog.snapshot.json, synced
 * from Shopify by scripts/sync-catalog.mjs. The two are merged in
 * src/lib/catalog.js, keyed by `id` === Shopify handle.
 *
 * images.card     [primary, hover]  — first frame of every card
 * images.gallery  PDP order. Snapshot images by index ('0', '3'),
 *                 BODY/WORLD photography by path ('body/lyre-bag-b').
 * leadTime        Shown for made-to-order / preorder items.
 */
export const PRODUCTS = [
  /* ---------- KNOB ---------- */
  {
    id: 'knob-bag-large',
    name: 'KNOB Bag Large',
    series: 'knob',
    collection: 'living-room',
    line: 'A large shoulder bag that opens with a door knob.',
    description: 'A large shoulder bag that opens with a door knob. The knob turns like the real thing, because it nearly is. Ox leather over a canvas lining, sized for the daily inventory: a laptop, a book, a smaller and less interesting bag. Door not included.',
    details: { dimensions: 'L41 × W15 × H31 cm', materials: 'Ox leather, canvas lining', closure: 'Door-knob lock on the front belt', fits: '13-inch laptop, A4 notebook' },
    images: {
      card: ['0'],
      gallery: ['0', '1', '2', '4', '7', '8', '9'],
    },
    related: ['knob-bag-small', 'knob-mini', 'knob-script-large'],
  },
  {
    id: 'knob-bag-small',
    name: 'KNOB Bag Small',
    series: 'knob',
    collection: 'living-room',
    line: 'The everyday KNOB.',
    description: 'The everyday KNOB. A compact shoulder bag with the signature flap and a tiny key on a leather tag. The current version closes magnetically; the knob stays on as a formality. Ox leather or suede over a canvas lining.',
    details: { dimensions: 'L30 × W12 × H22 cm', materials: 'Ox leather or suede, canvas lining', strap: 'Adjustable, 20–45 cm', closure: 'Magnetic, with door-knob detail' },
    images: {
      card: ['0', 'body/knob-bag-small-b'],
      gallery: ['0', '1', 'body/knob-bag-small-b', '3', '4', '6', '8', '9', '10'],
    },
    related: ['knob-bag-large', 'knob-mini', 'knob-tote'],
  },
  {
    id: 'knob-mini',
    name: 'KNOB Mini',
    series: 'knob',
    collection: 'living-room',
    line: 'The smallest door you will ever open.',
    description: 'The smallest door you will ever open. A top-handle mini with the door knob and key hardware at full seriousness and a fifth of the size. Carried by hand or on the detachable strap.',
    details: { dimensions: 'L20 × W7 × H15 cm', materials: 'Ox leather, suede or nubuck', strap: 'Top handle 8 cm · detachable strap 80–120 cm' },
    images: {
      card: ['0', '1'],
      gallery: ['0', '1', '3', '4', '5', '7', '8', '9', '10'],
    },
    related: ['knob-bag-small', 'knob-bag-large', 'mini-kalimba'],
  },
  {
    id: 'knob-tote',
    name: 'KNOB Tote',
    series: 'knob',
    collection: 'living-room',
    line: 'A tote that fastens with a door knob instead of a zip.',
    description: 'A slouchy everyday tote that fastens with a door knob instead of a zip. Canvas with ox leather trim, or all leather. The strap adjusts; the knob does not need to.',
    details: { dimensions: 'L39 × W13 × H41.5 cm', materials: 'Canvas and ox leather, or ox leather', strap: 'Adjustable, 30–45 cm' },
    images: {
      card: ['0', '1'],
      gallery: ['0', '1', '2', '3', '4', '6', '7'],
    },
    related: ['knob-bag-small', 'furniture-print-net-bag', 'scenario-tote'],
  },

  /* ---------- KNOB Script ---------- */
  {
    id: 'knob-script-bag-long',
    name: 'KNOB Script Bag Long',
    series: 'script',
    collection: 'living-room',
    line: 'The KNOB rewritten in a longer hand.',
    description: 'The KNOB rewritten in a longer hand. An east-west shoulder bag with expanding sides for drafts, documents and ideas still in progress. Ox leather, or leather with canvas.',
    details: { dimensions: 'L35.5 × W14 × H17 cm', expands: 'To 50 cm when fully opened', materials: 'Ox leather, or ox leather and canvas', handle: '28 cm drop' },
    images: {
      card: ['0', '1'],
      gallery: ['0', '1', '2', '3', '6', '7', '8', '9', '10'],
    },
    related: ['knob-script-bag-small', 'knob-script-large', 'knob-bag-large'],
  },
  {
    id: 'knob-script-bag-small',
    name: 'KNOB Script Bag Small',
    series: 'script',
    collection: 'living-room',
    line: 'A sharper KNOB, with room to expand.',
    description: 'A sharper, more architectural KNOB. Pointed flap, leather clochette, and snaps at the sides that let it widen by half again. Ox leather, or leather with canvas.',
    details: { dimensions: 'L33 × W14 × H24 cm', expands: 'To 47 cm when fully opened', materials: 'Ox leather, or ox leather and canvas', handle: '28 cm drop' },
    images: {
      card: ['0', '3'],
      gallery: ['0', '3', '4', '5', '2', '6', '7', '8', '9', '10'],
    },
    related: ['knob-script-bag-long', 'knob-script-large', 'knob-bag-small'],
  },
  {
    id: 'knob-script-large',
    name: 'KNOB Script Large',
    series: 'script',
    collection: 'living-room',
    line: 'A large bag for unfinished things.',
    cardLine: 'A large bag for unfinished things.',
    description: 'A generous form for documents, working drafts, and whatever the day keeps adding.',
    details: { dimensions: 'L41 × W15 × H29 cm', expands: 'To 56 cm when fully opened', materials: 'Ox leather, or ox leather and canvas', handle: '28 cm drop' },
    images: {
      card: ['1', '0'],
      gallery: ['1', '0', '2', '3', '4', '5', '8'],
    },
    related: ['knob-script-bag-long', 'knob-bag-large', 'knob-script-bag-small'],
  },

  /* ---------- Sound Objects ---------- */
  {
    id: 'ocarina-bag',
    name: 'Ocarina Bag',
    series: 'sound',
    collection: 'sound-practice',
    line: 'An ocarina you carry by its mouthpiece.',
    description: 'An ocarina, one of the oldest instruments on record, fitted with the sound system of the real thing and a leather body. It plays a little. Mostly it holds a phone, a wallet and a small sense of humour.',
    details: { dimensions: 'H23.3 × W29 × D11 cm', materials: 'Leather, 3D-printed parts', weight: '800 g', note: 'Not a professional instrument.' },
    images: {
      card: ['0', 'body/ocarina-bag-b'],
      gallery: ['0', 'body/ocarina-bag-b', '1', '2', '4', '5', '8'],
    },
    related: ['lyre-bag', 'horn-bag', 'shaker-bag'],
  },
  {
    id: 'lyre-bag',
    name: 'Lyre Bag',
    series: 'sound',
    collection: 'sound-practice',
    line: 'A seven-string lyre with a lining.',
    description: 'A seven-string lyre built around a wooden box, so it carries things and plays simple melodies. Real strings across the opening. Carried by the ring handle. Handle with the care you would give either object.',
    details: { dimensions: 'H30 × W22 × D11.5 cm', materials: 'Leather, wood structure', weight: '1500 g', note: 'Fragile. Not a professional instrument.' },
    images: {
      card: ['0', 'body/lyre-bag-b'],
      gallery: ['0', 'body/lyre-bag-b', '1', '2', '4', '6', '8'],
    },
    related: ['lap-harp-bag-mini', 'ocarina-bag', 'horn-bag'],
  },
  {
    id: 'lap-harp-bag-mini',
    name: 'Lap Harp Bag Mini',
    series: 'sound',
    collection: 'sound-practice',
    line: 'An eight-string lap harp, strung to order.',
    description: 'An eight-string lap harp with a wooden inner box. Each one is strung by an instrument specialist after the order arrives, so it leaves tuned and plays simple melodies. It also carries things.',
    details: { materials: 'Leather, wooden inner structure, strings', note: 'Made to order. Strings are not re-tuned after sale.' },
    leadTime: 'Made to order · ships in 2–3 weeks',
    images: {
      card: ['0', '1'],
      gallery: ['0', '1', '2', '3', '5', '7'],
    },
    related: ['lyre-bag', 'ocarina-bag', 'horn-bag'],
  },
  {
    id: 'horn-bag',
    name: 'Horn Bag',
    series: 'sound',
    collection: 'sound-practice',
    line: 'A French horn with a kazoo where the mouthpiece was.',
    description: 'The French horn, bent into a bag with the workings of a kazoo inside. It hums if you try. An inner lining makes the bell usable; the aluminium handle makes it portable.',
    details: { dimensions: 'H30 × W32 × D16 cm', materials: 'Leather, 3D-printed parts, aluminium handle', weight: '850 g', strap: 'Two ways, detachable' },
    images: {
      card: ['0', '1'],
      gallery: ['0', '1', '2', '3', '4', '6', '7'],
    },
    related: ['ocarina-bag', 'shaker-bag', 'lyre-bag'],
  },
  {
    id: 'shaker-bag',
    name: 'Shaker Bag',
    series: 'sound',
    collection: 'sound-practice',
    line: 'A shaker on a handle. The bag is attached.',
    description: 'After the gourd shakers of Africa and South America: a wooden shaker, a small drumstick and a metal handle, fastened to a leather box. Every step is percussion.',
    details: { dimensions: 'H13 × W20 × D8 cm', materials: 'Leather, PU lining, aluminium and wood handle', weight: '800 g' },
    images: {
      card: ['0', '1'],
      gallery: ['0', '1', '2', '3', '5', '8', '9', '11'],
    },
    related: ['muyu-aka-wooden-fish', 'mini-kalimba', 'horn-bag'],
  },
  {
    id: 'mini-kalimba',
    name: 'Mini Kalimba',
    series: 'sound',
    collection: 'sound-practice',
    line: 'A kiss-lock pouch with a kalimba on the front.',
    description: 'A kiss-lock pouch with kalimba tines mounted on the front. It plays. A second, smaller pouch clips to the strap for earphones.',
    details: { dimensions: 'L15 × W8 × H12 cm', materials: 'Ox leather', strap: '80–120 cm' },
    images: {
      card: ['0', '1'],
      gallery: ['0', '1', '2', '4', '6', '7', '8'],
    },
    related: ['knob-mini', 'shaker-bag', 'muyu-aka-wooden-fish'],
  },
  {
    id: 'muyu-aka-wooden-fish',
    name: 'MUYU aka Wooden Fish',
    series: 'sound',
    collection: 'sound-practice',
    line: 'A baguette bag with a wooden fish and a mallet.',
    description: 'A baguette bag fronted by a carved wooden fish — the temple percussion block — with a mallet included. Tap when necessary. Enlightenment, carried on the shoulder.',
    details: { dimensions: 'L26 × W7 × H13 cm', materials: 'Ox leather, wood', strap: 'Adjustable, 20–30 cm' },
    images: {
      card: ['0', '1'],
      gallery: ['0', '1', '2', '4', '6', '8', '9'],
    },
    related: ['shaker-bag', 'mini-kalimba', 'ocarina-bag'],
  },
  {
    id: 'flute-soft-bag',
    name: 'Flute SOFT Bag',
    series: 'sound',
    /* Remapped 2026-11-21: not in the store's Collection 07 Sound Practice
       (exactly 7 members, all accounted for) nor in ss25-is-here (8/8 KNOB).
       Created 2026-01-15 in the same drop as knob-tote — current-exhibition
       era. Marker kept until the brand signs off. See OPEN-DECISIONS.md. */
    collection: 'living-room',
    line: 'The flute, laid across a softer bag.',
    description: 'A working flute laid along a soft leather body, as a handle and as an instrument. The structure relaxed; the flute did not.',
    details: { dimensions: 'L34 × W15.5 × H13 cm', materials: 'Ox leather, flute hardware', handle: '25 cm' },
    images: {
      card: ['0', '1'],
      gallery: ['0', '1', '2', '9', '3', '4', '6', '7'],
    },
    related: ['knob-bag-small', 'muyu-aka-wooden-fish', 'lyre-bag'],
    confirm: ['collection'],
  },

  /* ---------- Socket ---------- */
  {
    id: 'socket-boston-large',
    name: 'Socket Boston Large',
    series: 'socket',
    collection: 'pabelectrican',
    line: 'A boston bag with a three-pin socket on the front.',
    description: 'A structured leather boston with a real three-pin socket on the front and the plug knotted around the handles. Nothing inside is live. Fully charged, obviously.',
    details: { dimensions: 'L32 × W14.5 × H9 cm', materials: 'Ox leather, socket parts', strap: 'Shoulder strap included' },
    images: {
      card: ['0', 'body/socket-boston-large-b'],
      gallery: ['0', 'body/socket-boston-large-b', '3', '4', '5', '7', '8', '9', '10', '11'],
    },
    related: ['socket-boston-small', 'socket-bag', 'on-off'],
  },
  {
    id: 'socket-boston-small',
    name: 'Socket Boston Small',
    series: 'socket',
    collection: 'pabelectrican',
    line: 'The compact boston, same socket.',
    description: 'The compact boston with the socket faceplate and the knotted plug cord. Smaller bag, identical wiring, which is to say none.',
    details: { dimensions: 'L19 × W12.5 × H8 cm', materials: 'Ox leather, socket parts', strap: 'Shoulder strap included' },
    images: {
      card: ['0', 'body/socket-boston-small-b'],
      gallery: ['0', 'body/socket-boston-small-b', '3', '4', '6', '8', '9', '10'],
    },
    related: ['socket-boston-large', 'socket-bag', 'knob-mini'],
  },
  {
    id: 'socket-bag',
    name: 'Socket Bag',
    series: 'socket',
    collection: 'pabelectrican',
    line: 'A power socket, rewired as a shoulder bag.',
    description: 'A power socket, rewired as a shoulder bag. The outlet is real and powers nothing. It holds everything else.',
    details: { dimensions: 'L17 × W8 × H12 cm', materials: 'Ox leather, socket', strap: '80–120 cm' },
    leadTime: 'Made to order · ships in 3–5 weeks',
    images: {
      card: ['0', '1'],
      gallery: ['0', '1', '2', '3', '4', '5'],
    },
    related: ['on-off', 'socket-boston-small', 'socket-boston-large'],
  },
  {
    id: 'on-off',
    name: 'On-Off Bag',
    series: 'socket',
    collection: 'pabelectrican',
    line: 'A shoulder bag with a working light switch.',
    description: 'A slim shoulder bag with a real light switch on the side. It clicks exactly like the one by your door and switches nothing on. Press as often as needed.',
    details: { dimensions: 'L30 × W7.5 × H12.8 cm', materials: 'Ox leather, light switch, fabric lining', strap: '80–120 cm' },
    leadTime: 'Made to order · ships in 3–5 weeks',
    images: {
      card: ['0', 'body/on-off-b'],
      gallery: ['0', 'body/on-off-b', '1', '2', '3', '4'],
    },
    related: ['socket-bag', 'socket-boston-large', 'knob-script-bag-long'],
  },

  /* ---------- Rainboot ---------- */
  {
    id: 'single-rainboot',
    name: 'Single Rainboot',
    series: 'rainboot',
    collection: 'rafter',
    line: 'One boot, no foot.',
    description: 'One boot, no foot. A real rain boot, reconstructed as a crossbody bag with the label strapped across the shaft. Fits a phone. Weather irrelevant.',
    details: { materials: 'Rubber boot, strap' },
    images: {
      card: ['2', '0'],
      gallery: ['2', '0', '1', '3'],
    },
    related: ['ninja-rainboot-phone-bag', 'rainboot-earpod-mini-bag-exclusive-pink', 'socket-bag'],
  },
  {
    id: 'ninja-rainboot-phone-bag',
    name: 'Ninja Rainboot Phone Bag',
    series: 'rainboot',
    collection: 'rafter',
    line: 'A split-toe boot for your phone.',
    description: 'A split-toe tabi boot, sized for a phone and worn crossbody. The Rainboot family, quieter on its feet.',
    details: { dimensions: 'H18 × W16 × D5 cm' },
    images: {
      card: ['0', '6'],
      gallery: ['0', '1', '2', '3', '6', '8', '9', '11'],
    },
    related: ['single-rainboot', 'rainboot-earpod-mini-bag-exclusive-pink', 'mini-kalimba'],
  },
  {
    id: 'rainboot-earpod-mini-bag-exclusive-pink',
    name: 'Rainboot EarPod Mini Bag',
    series: 'rainboot',
    collection: 'rafter',
    line: 'The smallest boot in the family.',
    description: 'The tiniest boot in the family, sized exactly for earbuds. Clips to a bigger bag or hangs from its own strap.',
    details: { dimensions: '8.5 × 7.5 × 4.5 cm', materials: 'PVC, PU strap' },
    images: {
      card: ['0', 'body/rainboot-earpod-b'],
      gallery: ['0', 'body/rainboot-earpod-b', '2', '3', '7', '8', '9', '10', '11'],
    },
    related: ['single-rainboot', 'ninja-rainboot-phone-bag', 'knob-mini'],
  },

  /* ---------- Furniture Print / Scenario ---------- */
  {
    id: 'furniture-print-net-bag',
    name: 'Furniture Print Net Bag',
    series: 'furniture',
    collection: 'living-room',
    line: 'A chair or a table, printed on a bag that carries everything.',
    description: 'A net carry-all printed with a chair or a table, in case the room needs to travel. Polyester body, leather strap, room for the week’s shopping.',
    details: { dimensions: 'L40 × W9 × H50 cm', materials: 'Polyester, split leather strap' },
    images: {
      card: ['0', '1'],
      gallery: ['0', '1', '2', '3', '4', '5', '8', '9'],
    },
    related: ['knob-tote', 'scenario-tote', 'knob-bag-small'],
  },
  {
    id: 'scenario-tote',
    name: 'Scenario Tote',
    series: 'scenario',
    collection: 'scenario',
    line: 'A flat tote with a fire on it.',
    description: 'A flat leather tote with a fire on the front. Each one takes about five hours of pattern cutting and hand-stitching. It is not hot to the touch.',
    details: { dimensions: 'L53 × W40 × D1 cm', handle: 'Arm hole 12 cm', materials: 'Leather, hand-stitched' },
    images: {
      card: ['0', '6'],
      gallery: ['0', '1', '2', '3', '5', '6', '7'],
    },
    related: ['knob-tote', 'furniture-print-net-bag', 'on-off'],
    confirm: ['collection'],
  },
];
