/**
 * Homepage journey configuration — every tunable number lives here.
 *
 * Units
 *   segment lengths: vh of scroll
 *   world x/y/size:  vh at camera distance 1 (x: + right, y: + down)
 *   z:               depth along the camera path; the door plane is z = 1
 */
import MEDIA from '../data/media.generated.json';

/* One master. Coordinates are fractions of that image, origin top-left.
   The phone uses mobileView of this same picture — not another door.
   hardwareAnchor is the centre of the silver turn-lock on the leaf.
   size is the native 98px hardware image as a fraction of master width. */
export const DOOR = {
  master: '/assets/world/door-master.webp',
  leaf: '/assets/world/door-leaf.webp',
  hardware: '/assets/cutouts/knob-hardware-hires.png',
  aspect: 2752 / 1536,
  /* Centre of the painted keyhole on the leaf. size stays the native 98px clasp. */
  hardwareAnchor: { x: 0.5340, y: 0.5232, size: 0.0356 },
  /* The painted keyhole sits under the clasp. No disc — the metal covers it. */
  paintedLock: { x: 0.5340, y: 0.5232, r: 0 },
  /* The latch that sticks into the gold jamb. Hidden so the clasp is the only lock. */
  paintedLatch: { x: 0.5914, y: 0.5143, w: 0.0040, h: 0.0234 },
  hinge: { x: 0.4281, y: 0.5 },
  aim: { x: 0.597, y: 0.5 },
  mobileView: { x: 0.32, w: 0.40 },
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

/* Scroll beats. Lengths are vh. The door stays a full entrance.
   The beats between the opened door and the shop are a short passage:
   the same sequence, compressed, so the shop arrives in about one and
   a half screens instead of a long film. The film file does not exist. */
export const BEAT_ORDER = ['door', 'object', 'line', 'scale', 'rupture', 'coexist', 'hold', 'exit'];

export const COMPOSITIONS = {
  desktop: {
    segments: { door: 210, object: 22, line: 18, scale: 16, rupture: 14, coexist: 16, hold: 30, exit: 44 },
    path: PATH_DESKTOP,
    surface: SURFACE_DESKTOP,
    architecture: ARCH_DESKTOP,
    objects: [],
    stars: [],
    titles: [],
  },
  mobile: {
    segments: { door: 160, object: 18, line: 14, scale: 14, rupture: 12, coexist: 14, hold: 24, exit: 34 },
    path: PATH_MOBILE,
    surface: SURFACE_MOBILE,
    architecture: ARCH_MOBILE,
    objects: [],
    stars: [],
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
