/**
 * Homepage journey configuration — every tunable number lives here.
 *
 * Units
 *   segment lengths: vh of scroll
 *   world x/y/size:  vh at camera distance 1 (x: + right, y: + down)
 *   z:               depth along the camera path; the door plane is z = 1
 */
import MEDIA from '../data/media.generated.json';

/* One master. Coordinates are fractions of the 2752×1536 plate, origin top-left.
   The phone uses mobileView of this same picture — not another door.
   hardwareAnchor is the lock on the right stile. The clasp is still the
   provisional 98×98 keyhole. size is that file as a fraction of plate width.
   It is not a 2048 macro, and it is not stretched past 98 screen pixels. */
export const DOOR = {
  master: '/assets/world/door-master.webp',
  leaf: '/assets/world/door-leaf.webp',
  hardware: '/assets/cutouts/knob-hardware-hires.png',
  hardwareProvisional: true,
  /* True while public/assets/cutouts/knob-hardware-hires.png is the 98px crop.
     The visitor UI does not announce it. Dev consoles and the image data attribute may. */
  hardwareStatus: 'provisional-source-crop',
  hardwareSource: 'official KNOB product photography',
  hardwareRequiredMinimum: 2048,
  plate: { w: 2752, h: 1536 },
  aspect: 2752 / 1536,
  hardwareAnchor: { x: 1566 / 2752, y: 940 / 1536, size: 98 / 2752 },
  paintedLock: { x: 1566 / 2752, y: 940 / 1536, r: 0 },
  paintedLatch: { x: 1566 / 2752, y: 940 / 1536, w: 0, h: 0 },
  hinge: { x: 1130 / 2752, y: 0.5 },
  aim: { x: (1130 + 1621) / 2 / 2752, y: (217 + 1316) / 2 / 1536 },
  mobileView: { x: 0.32, w: 0.36 },
};

function cutout(name, product, label) {
  const [w, h] = MEDIA[`cutouts/${name}`].sizes.base;
  return { src: `/assets/cutouts/${name}.webp`, w, h, product, label };
}

/* Cutouts available to the object-entry film mechanism (?entry=object).
   The dream world itself is empty architecture — no product stands in it. */
const OBJECTS = {
  'knob-large': cutout('knob-large', 'knob-bag-large', 'KNOB Bag Large'),
  lyre: cutout('lyre', 'lyre-bag', 'Lyre Bag'),
  rainboot: cutout('rainboot', 'single-rainboot', 'Single Rainboot'),
  ocarina: cutout('ocarina', 'ocarina-bag', 'Ocarina Bag'),
  socket: cutout('socket', 'socket-boston-large', 'Socket Boston Large'),
  'knob-mini': cutout('knob-mini', 'knob-mini', 'KNOB Mini'),
};

/* Architecture. The wall edge is traced with the wall on the right-hand side
   of travel (screen y points down); `close` walks around the wall back to
   the start, off frame. Tones are ambient + gain × moonlight.
   `floor` is the ground plane (y down). `recess` is the shadowed continuation
   of the building through the opening: its top is where the night begins.
   `anchor` is a point on the plaster, used to fold the place the right way. */
const ARCH_TONES = {
  faceTone: { ambient: 0.3, gain: 0.6 },
  returnTone: { ambient: 0.08, gain: 1.15 },
};

/* Desktop: the right jamb of an arch too large for the frame. It springs
   into the soffit, plants in the floor, and leaves the frame. The recess is
   the same passage, further back — not a second arch. */
const ARCH_DESKTOP = {
  ...ARCH_TONES,
  wall: {
    z: 2.52, depth: 0.55,
    edge: [[0.4, 5], [0.34, 1.6], [0.24, 0.85], [0.165, 0.36], [0.145, 0.02], [0.11, -0.24],
      [0.0, -0.44], [-0.2, -0.6], [-0.38, -0.86], [-0.5, -1.4], [-0.6, -5]],
    close: [[9, -5], [9, 5]],
  },
  floor: { y: 0.42, x0: -3.2, x1: 4.6 },
  /* the other side of the passage: a plain dark mass, mostly off the left,
     so the Art Nouveau pier stays the only monument. Edge travels downward
     with the mass on its left. */
  recess: {
    z: 3.28, depth: 0.26,
    edge: [[-1.0, -8], [-1.05, 8]],
    close: [[-9, 6], [-9, -6]],
  },
  anchor: [1.4, 0],
};

/* Phone: quieter. The same arch, less of the recess, a shorter ground.
   Tablet portrait uses this composition. */
const ARCH_MOBILE = {
  ...ARCH_TONES,
  wall: {
    z: 2.5, depth: 0.5,
    edge: [[-0.62, 5], [-0.5, 1.2], [-0.36, 0.52], [-0.24, 0.26], [-0.12, 0.12], [-0.03, 0.0], [0.05, -0.14],
      [0.13, -0.3], [0.24, -0.44], [0.42, -0.56], [0.8, -0.7], [3, -1.1]],
    close: [[6, -1.1], [6, 5]],
  },
  floor: { y: 0.4, x0: -2.6, x1: 3.4 },
  recess: {
    z: 3.15, depth: 0.36,
    edge: [[-0.55, -6], [-0.62, 0.1], [-0.7, 6]],
    close: [[-7, 6], [-7, -6]],
  },
  anchor: [1.1, 0.1],
};

/* World camera, keyed on world progress (0…1): x/y in vh from the door gap,
   z absolute. It leaves the door aimed through the gap, drifts into the
   empty passage, and settles on the pier, floor and recess before the fold.
   The entry carries that velocity on while the place itself becomes the
   surface (journey.js). `still` is the reduced-motion frame: the empty
   place, not cropped. */
const PATH_DESKTOP = {
  keys: [
    { at: 0, x: 0, y: 0, z: 1.08 },
    { at: 0.24, x: -0.16, y: -0.06, z: 1.22, ease: 'out' },
    { at: 0.48, x: -0.11, y: -0.02, z: 1.32, ease: 'inOut' },
    { at: 0.74, x: -0.02, y: 0.02, z: 1.5, ease: 'inOut' },
    { at: 0.9, x: -0.08, y: 0, z: 1.44, ease: 'inOut' },
    { at: 1, x: -0.05, y: 0, z: 1.52, ease: 'linear' },
  ],
  still: 4,
};
const PATH_MOBILE = {
  keys: [
    { at: 0, x: 0, y: 0, z: 1.08 },
    { at: 0.42, x: -0.05, y: -0.04, z: 1.24, ease: 'out' },
    { at: 0.78, x: 0.01, y: 0.02, z: 1.44, ease: 'inOut' },
    { at: 1, x: 0, y: 0.01, z: 1.5, ease: 'linear' },
  ],
  still: 2,
};

/* Entry: the frozen world is one painted surface. `pitch` leans that whole
   surface (entry-progress range and degrees). Then it parts on the arch —
   `sky` and `wall` swing back about the arch's chord, the wall later and
   less, and leave the frame. The camera travels `travel` z and comes to rest
   one unit in front of the first frame. Phone: shorter, and the sky side
   does most of the opening. */
const SURFACE_DESKTOP = {
  travel: 1.25, lead: 0.1, perspective: 780,
  pitch: { range: [0.02, 0.2], deg: 7 },
  sky: { range: [0.16, 0.58], deg: 64 },
  wall: { range: [0.26, 0.68], deg: 52 },
};
const SURFACE_MOBILE = {
  travel: 1.05, lead: 0.06, perspective: 640,
  pitch: { range: [0.02, 0.14], deg: 4 },
  sky: { range: [0.1, 0.46], deg: 68 },
  wall: { range: [0.2, 0.48], deg: 32 },
};

/* Scroll beats. Lengths are vh. Every beat after the door keeps a positive
   length: door → KNOB Mini flight → match → film → commerce.
   Mobile is a shorter passage, not the desktop scene pinned to a phone. */
export const BEAT_ORDER = ['door', 'world', 'flight', 'match', 'film', 'commerce'];

const STARS_DESKTOP = [
  [-0.82, -0.24, 2.2, 7],
  [0.74, 0.29, 3.1, 6],
  [-0.32, 0.38, 4.1, 5],
];
const STARS_MOBILE = [
  [-0.2, -0.24, 2.4, 5],
  [0.18, 0.27, 3.4, 5],
];

export const COMPOSITIONS = {
  desktop: {
    segments: { door: 130, world: 240, flight: 90, match: 12, film: 200, commerce: 60 },
    path: PATH_DESKTOP,
    worldDepth: 3.6,
    surface: SURFACE_DESKTOP,
    architecture: ARCH_DESKTOP,
    /* Actual PabePabe object forms enter one at a time and leave before growing
       beyond their source resolution. This is the hallway's growing vocabulary,
       not a random floating-product carousel. */
    objects: [
      { key: 'knob-large', x: -0.48, y: -0.02, z: 1.78, size: 0.28 },
      { key: 'socket', x: 0.44, y: 0.12, z: 2.25, size: 0.25 },
      { key: 'ocarina', x: -0.42, y: 0.12, z: 2.82, size: 0.27, ring: true },
      { key: 'rainboot', x: 0.42, y: -0.08, z: 3.36, size: 0.25 },
      { key: 'lyre', x: -0.32, y: -0.14, z: 3.9, size: 0.24 },
    ],
    stars: STARS_DESKTOP,
    titles: [],
  },
  mobile: {
    segments: { door: 92, world: 176, flight: 64, match: 12, film: 178, commerce: 48 },
    path: PATH_MOBILE,
    worldDepth: 3.0,
    surface: SURFACE_MOBILE,
    architecture: ARCH_MOBILE,
    objects: [
      { key: 'knob-large', x: -0.16, y: -0.02, z: 1.8, size: 0.22 },
      { key: 'socket', x: 0.16, y: 0.1, z: 2.45, size: 0.2 },
      { key: 'ocarina', x: -0.14, y: 0.12, z: 3.08, size: 0.2, ring: true },
      { key: 'rainboot', x: 0.14, y: -0.05, z: 3.7, size: 0.19 },
    ],
    stars: STARS_MOBILE,
    titles: [],
  },
};

export { OBJECTS };

/* Depth window in which a world element is visible (camera distance). */
/* Tight on purpose: one or two objects are present at a time, and they
   leave before they grow past their source resolution. */
export const FOG = { far: 1.75, farFull: 1.3, near: 0.62, nearGone: 0.42 };

/* Architecture comes out of the night earlier (it is seen through the door
   gap) and leaves by passing the frame edge. */
export const ARCH_FOG = { far: 2.7, farFull: 1.7, near: 0.3, nearGone: 0.18 };

/* Scroll damping: fraction of the remaining distance covered per 1/60 s.
   Lower = heavier camera. */
export const DAMPING = 0.085;

export const JOURNEY_SEEN_KEY = 'pabe:journey:seen';
