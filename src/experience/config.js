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
};

/* Sparse star marks in depth. Scarcity: a handful, never a particle field. */
const STARS_DESKTOP = [
  [-0.9, -0.34, 1.5, 12], [0.95, -0.28, 2.2, 9], [-0.62, 0.3, 2.8, 8], [0.7, 0.36, 3.4, 11],
  [-0.3, -0.42, 4.1, 7], [0.4, -0.4, 4.8, 9], [-0.8, 0.1, 5.4, 10],
];
const STARS_MOBILE = [
  [-0.3, -0.32, 1.6, 10], [0.28, -0.22, 2.4, 8], [-0.24, 0.3, 3.2, 9], [0.26, 0.34, 4.0, 8],
];

export const COMPOSITIONS = {
  desktop: {
    segments: { door: 240, world: 340, entry: 90, film: 300, exit: 120 },
    worldDepth: 3.6, // camera travel through the world, after the door
    objects: [
      { key: 'knob-large', x: -0.42, y: 0.02, z: 1.9, size: 0.5, orbit: true },
      { key: 'lyre', x: 0.46, y: -0.1, z: 2.45, size: 0.34 },
      { key: 'rainboot', x: -0.38, y: 0.2, z: 2.95, size: 0.3 },
      { key: 'ocarina', x: 0.42, y: 0.14, z: 3.45, size: 0.34, ring: true },
      { key: 'socket', x: -0.46, y: -0.08, z: 3.95, size: 0.32 },
      { key: 'knob-mini', x: 0.34, y: -0.16, z: 4.35, size: 0.24 },
    ],
    stars: STARS_DESKTOP,
    titles: [
      { z: 1.45, x: 0, y: -0.2, kind: 'exhibition' },
      { z: 3.1, x: 0, y: 0.26, kind: 'line' },
    ],
  },
  mobile: {
    segments: { door: 170, world: 230, entry: 70, film: 240, exit: 100 },
    worldDepth: 3.0,
    objects: [
      { key: 'knob-large', x: -0.1, y: 0.0, z: 1.9, size: 0.4, orbit: true },
      { key: 'rainboot', x: 0.11, y: 0.1, z: 2.65, size: 0.22 },
      { key: 'ocarina', x: -0.11, y: -0.08, z: 3.4, size: 0.24, ring: true },
      { key: 'socket', x: 0.11, y: 0.05, z: 4.1, size: 0.22 },
    ],
    stars: STARS_MOBILE,
    titles: [
      { z: 1.4, x: 0, y: -0.24, kind: 'exhibition' },
      { z: 3.0, x: 0, y: 0.3, kind: 'line' },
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
