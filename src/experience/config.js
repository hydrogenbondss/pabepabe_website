/**
 * Homepage journey configuration — every tunable number lives here.
 *
 * Units
 *   segment lengths: vh of scroll
 *   world x/y/size:  vh at camera distance 1 (x: + right, y: + down)
 *   z:               depth along the camera path; the door plane is z = 1
 */
import MEDIA from '../data/media.generated.json';

/* Door plates are 2752×1536 masters. Coordinates are fractions of the
   master. The phone plates are a portrait crop (scripts/build-world-assets.mjs). */
export const DOOR = {
  aspect: 2752 / 1536,
  mobileCrop: { x: 0.32, w: 0.40 },
  /* the lit gap on the ajar plate, clockwise from top-left */
  gap: [[0.527, 0.105], [0.573, 0.115], [0.574, 0.88], [0.527, 0.895]],
  gapCentre: [0.5505, 0.5],
  /* painted brass knob on the closed plate: centre + radius (fraction of width) */
  knob: { x: 0.5535, y: 0.5045, r: 0.0155 },
};

function cutout(name, product, label) {
  const [w, h] = MEDIA[`cutouts/${name}`].sizes.base;
  return { src: `/assets/cutouts/${name}.webp`, w, h, product, label };
}

const OBJECTS = {
  'knob-large': cutout('knob-large', 'knob-bag-large', 'KNOB Bag Large'),
  lyre: cutout('lyre', 'lyre-bag', 'Lyre Bag'),
  rainboot: cutout('rainboot', 'single-rainboot', 'Single Rainboot'),
  ocarina: cutout('ocarina', 'ocarina-bag', 'Ocarina Bag'),
  socket: cutout('socket', 'socket-boston-large', 'Socket Boston Large'),
  'knob-mini': cutout('knob-mini', 'knob-mini', 'KNOB Mini'),
  /* Unlisted installation piece. No Shopify page — world object only.
     Source: references/pb14-products/flute-boston/cream/IMG_5061.png */
  'flute-boston': cutout('flute-boston', null, 'Flute Boston'),
};

/* One principal illustrated star. Not a field. */
const STARS_DESKTOP = [
  [0.34, -0.30, 2.42, 132],
];
const STARS_MOBILE = [
  [0.28, -0.04, 2.4, 52],
];

export const COMPOSITIONS = {
  desktop: {
    segments: { door: 240, world: 340, entry: 90, film: 300, exit: 120 },
    worldDepth: 3.6, // camera travel through the world, after the door
    objects: [
      /* Cream monolith. Low, large, planted — architecture, not a floater. */
      { key: 'flute-boston', x: 0.26, y: 0.06, z: 2.08, size: 0.56 },
      /* Existing KNOB, passing close on the left as the camera moves on. */
      { key: 'knob-large', x: -0.62, y: 0.06, z: 3.35, size: 0.62 },
      { key: 'ocarina', x: 0.26, y: -0.02, z: 4.45, size: 0.24 },
    ],
    stars: STARS_DESKTOP,
    titles: [
      { z: 2.36, x: -0.58, y: -0.08, kind: 'poster', anchor: 'left' },
      { z: 4.15, x: 0.12, y: 0.18, kind: 'editorial', anchor: 'left' },
    ],
  },
  mobile: {
    segments: { door: 170, world: 230, entry: 70, film: 240, exit: 100 },
    worldDepth: 3.0,
    objects: [
      { key: 'flute-boston', x: 0.0, y: 0.1, z: 2.04, size: 0.42 },
      { key: 'knob-large', x: -0.08, y: 0.04, z: 3.4, size: 0.42 },
    ],
    stars: STARS_MOBILE,
    titles: [
      { z: 2.18, x: 0, y: -0.36, kind: 'poster', anchor: 'center' },
      { z: 3.7, x: 0, y: 0.16, kind: 'editorial', anchor: 'center' },
    ],
  },
};

export { OBJECTS };

/* Depth window in which a world element is visible (camera distance). */
/* Tight on purpose: one or two objects are present at a time, and they
   leave before they grow past their source resolution. */
export const FOG = { far: 1.75, farFull: 1.3, near: 0.62, nearGone: 0.42 };

/* Scroll damping: fraction of the remaining distance covered per 1/60 s.
   Lower = heavier camera. */
export const DAMPING = 0.085;

export const JOURNEY_SEEN_KEY = 'pabe:journey:seen';
