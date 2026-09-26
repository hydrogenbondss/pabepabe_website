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

/* One principal illustrated star, far off in the opening. Not a field.
   [x (vw), y (vh), z, size] */
const STARS_DESKTOP = [
  [-1.07, 0.69, 4.6, 150],
];
const STARS_MOBILE = [
  [-1.15, 0.19, 4.6, 120],
];

/* The object that rests on the ledge sits a little in front of the wall, on
   the ledge's top (y), so its base and the ledge project together. */
function resting(arch, { key, x, size, gap }) {
  return { key, x, y: arch.ledge.y - size / 2, z: arch.wall.z - gap, size, rest: true };
}

/* Architecture. The wall edge is traced with the wall on the right-hand side
   of travel (screen y points down); `close` walks around the wall back to
   the start, off frame. Tones are ambient + gain × moonlight. */
const ARCH_TONES = {
  faceTone: { ambient: 0.3, gain: 0.6 },
  returnTone: { ambient: 0.08, gain: 1.15 },
};

/* The seat (`ledge`): the face swells out by `depth` along a tapered curve,
   rolls over a `shoulder` and meets the face again `drop` below its top. */

/* Desktop: the right jamb of an arch too large for the frame. It springs
   into the soffit and leaves at the top; the seat swells out of its face. */
const ARCH_DESKTOP = {
  ...ARCH_TONES,
  wall: {
    z: 2.52, depth: 0.55,
    edge: [[0.4, 5], [0.34, 1.6], [0.24, 0.85], [0.165, 0.36], [0.145, 0.02], [0.11, -0.24],
      [0.0, -0.44], [-0.2, -0.6], [-0.38, -0.86], [-0.5, -1.4], [-0.6, -5]],
    close: [[9, -5], [9, 5]],
  },
  ledge: { y: 0.363, from: 0.2, to: 0.58, depth: 0.075, peak: 0.42, fullness: 2.2, shoulder: 0.02, drop: 0.13 },
};

/* Phone: the haunch of the same arch, cropped. The wall fills the lower
   right; its edge sweeps up through the frame beside the type. */
const ARCH_MOBILE = {
  ...ARCH_TONES,
  wall: {
    z: 2.5, depth: 0.5,
    edge: [[-0.62, 5], [-0.5, 1.2], [-0.36, 0.52], [-0.24, 0.26], [-0.12, 0.12], [-0.03, 0.0], [0.05, -0.14],
      [0.13, -0.3], [0.24, -0.44], [0.42, -0.56], [0.8, -0.7], [3, -1.1]],
    close: [[6, -1.1], [6, 5]],
  },
  ledge: { y: 0.463, from: -0.17, to: 0.24, depth: 0.065, peak: 0.47, fullness: 2.2, shoulder: 0.018, drop: 0.11 },
};

/* World camera, keyed on world progress (0…1): x/y in vh from the door gap,
   z absolute. It starts where the door leaves it, pushes in close past the
   resting object (discovery), eases back and left into the still where the
   type comes out from behind the wall, holds, then travels on.
   The poster is only revealed (`reveal`, world progress) once the object
   has been passed, so the rush in never flashes it.
   `still` is the key the reduced-motion frame is taken from. */
const PATH_DESKTOP = {
  keys: [
    { at: 0, x: 0, y: 0, z: 1.08 },
    { at: 0.16, x: 0.16, y: 0.06, z: 1.88, ease: 'out' },
    { at: 0.34, x: -0.05, y: -0.02, z: 1.45, ease: 'inOut' },
    { at: 0.44, x: -0.06, y: -0.02, z: 1.5, ease: 'linear' },
    { at: 1, x: -0.25, y: 0, z: 4.68, ease: 'in' },
  ],
  reveal: [0.17, 0.3],
  still: 2,
};
const PATH_MOBILE = {
  keys: [
    { at: 0, x: 0, y: 0, z: 1.08 },
    { at: 0.16, x: 0.05, y: 0.19, z: 1.95, ease: 'out' },
    { at: 0.34, x: 0.02, y: 0, z: 1.34, ease: 'inOut' },
    { at: 0.44, x: 0.02, y: 0, z: 1.39, ease: 'linear' },
    { at: 1, x: -0.05, y: 0, z: 4.08, ease: 'in' },
  ],
  reveal: [0.17, 0.3],
  still: 2,
};

export const COMPOSITIONS = {
  desktop: {
    segments: { door: 240, world: 340, entry: 90, film: 300, exit: 120 },
    path: PATH_DESKTOP,
    architecture: ARCH_DESKTOP,
    objects: [
      resting(ARCH_DESKTOP, { key: 'flute-boston', x: 0.36, size: 0.4, gap: 0.042 }),
      /* Existing KNOB, seen beyond the arch as the camera moves on. */
      { key: 'knob-large', x: -0.62, y: 0.06, z: 3.35, size: 0.62 },
      { key: 'ocarina', x: 0.26, y: -0.02, z: 4.45, size: 0.24 },
    ],
    stars: STARS_DESKTOP,
    titles: [
      /* inside the arch, behind the jamb: the camera slides the wall off it */
      { z: 2.74, x: -0.79, y: -0.19, size: 0.34, kind: 'poster', anchor: 'left' },
      { z: 4.15, x: 0.12, y: 0.18, kind: 'editorial', anchor: 'left' },
    ],
  },
  mobile: {
    segments: { door: 170, world: 230, entry: 70, film: 240, exit: 100 },
    path: PATH_MOBILE,
    architecture: ARCH_MOBILE,
    objects: [
      resting(ARCH_MOBILE, { key: 'flute-boston', x: 0.04, size: 0.3, gap: 0.036 }),
      { key: 'knob-large', x: -0.08, y: 0.04, z: 3.4, size: 0.42 },
    ],
    stars: STARS_MOBILE,
    titles: [
      { z: 2.7, x: -0.25, y: -0.33, size: 0.149, kind: 'poster', anchor: 'left' },
      { z: 3.7, x: 0, y: 0.16, kind: 'editorial', anchor: 'center' },
    ],
  },
};

export { OBJECTS };

/* Depth window in which a world element is visible (camera distance). */
/* Tight on purpose: one or two objects are present at a time, and they
   leave before they grow past their source resolution. */
export const FOG = { far: 1.75, farFull: 1.3, near: 0.62, nearGone: 0.42 };

/* Architecture, and whatever rests on it, comes out of the night earlier
   (it is seen through the door gap) and leaves by passing the frame edge. */
export const ARCH_FOG = { far: 2.7, farFull: 1.7, near: 0.3, nearGone: 0.18 };

/* Scroll damping: fraction of the remaining distance covered per 1/60 s.
   Lower = heavier camera. */
export const DAMPING = 0.085;

export const JOURNEY_SEEN_KEY = 'pabe:journey:seen';
