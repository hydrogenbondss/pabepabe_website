/**
 * Homepage entrance + four-scene campaign — DATA ONLY.
 * Source of truth: PABEPABE_CREATIVE_ROADMAP.md (locked 19 Oct 2026).
 * Runtime: src/experience/threshold.js + src/experience/frame-sequence.js.
 * Interface notes for Visuals / Motion: docs/THRESHOLD-RUNTIME.md.
 *
 * Order: door → 01 Fruit Weather → 02 Unfinished Post → 03 Script Garden →
 * 04 Gravity Room → real shop. Exactly four scenes. No On-Off, no flying
 * Mini guide, no "Same Knob, Two Jobs" hard cut.
 *
 * Every image is a SLOT. A slot has one status:
 *   null        nothing delivered yet ("asset pending")
 *   'reference' a real product/hardware photo; never presented as campaign art
 *   'draft'     a blocking draft; shown in QA only (?qa=1), never to visitors
 *   'master'    approved final; the only status visitors see as campaign art
 * Visitors never see a pending or draft slot. They see an honest fallback.
 *
 * Desktop frames are 16:9, phone frames 9:16, composed separately (no
 * centre crop of the desktop file). Inside one sequence, every frame of a
 * breakpoint is the same size and camera, so hinge, door edge and KNOB
 * stay put when frames swap.
 */

export const SLOT_STATUS = Object.freeze(['reference', 'draft', 'master']);

/* GATE. false = visitors land straight on the shop; the whole entrance and
   the four scenes exist only behind ?qa=1. Turning this to true is not
   enough on its own: the runtime also requires every door slot of the
   active door mode, at both breakpoints, to be 'master' with a file
   (thresholdGate() in src/experience/threshold.js). */
export const THRESHOLD_PUBLIC = false;

/* Frame box per breakpoint. Aspect follows the draft door frames from
   Visuals (2688×1520 desktop ≈16:9, 1520×2688 phone ≈9:16). Every frame
   and layer of one breakpoint must be exactly this size. */
export const BREAKPOINTS = Object.freeze({
  desktop: { aspect: [2688, 1520], minLongEdge: 2048, deliver: '2688×1520 webp (≈16:9), 2048 px long edge minimum' },
  mobile: { aspect: [1520, 2688], minLongEdge: 2048, deliver: '1520×2688 webp (≈9:16), 2048 px long edge minimum' },
});

/* Safe area inside each frame box. The stage sits below the header and
   the box covers it, so the edges are cropped by viewport shape:
   1440×900 desktop crops ~2% each side; a 390×844 phone crops ~6% each side;
   iPhone SE (375×667) crops ~4% top and bottom. Keep the door, the KNOB and
   anything that must read inside this box. */
export const SAFE_AREA = Object.freeze({
  desktop: { x: [0.04, 0.96], y: [0.05, 0.95] },
  mobile: { x: [0.1, 0.9], y: [0.05, 0.95] },
});

function slot(id, { label, kind = 'frame', owner = 'PabePabe Visuals', needs, desktop = null, mobile = null, src = null, status = null, alt = '', still = false, knob = undefined }) {
  const out = { id, label, kind, owner, needs, status, src: src ?? { desktop, mobile }, alt, still };
  if (knob !== undefined) out.knob = knob;
  return out;
}

/* ---------- door hardware overlay ----------
   The KNOB is NOT baked into the door art. Each door frame may carry a
   separate overlay layer: the real photo cut out, placed per breakpoint and
   per frame. Position is the knob CENTRE as a fraction of the frame box
   (x of width, y of height); size is the knob diameter as a fraction of the
   frame box HEIGHT. `knob: null` hides it on that frame. Replace the file or
   numbers here when Visuals delivers final frames; nothing else changes.
   Source: original KNOB-family hardware (Shopify KNOB mini IMG_7506, front),
   NOT claimed identical to the KNOB Script hardware. */
export const KNOB_OVERLAY = Object.freeze({
  src: '/assets/hardware/knob-original-7506-front-472.webp',
  srcSmall: '/assets/hardware/knob-original-7506-front-236.webp',
  px: 472,
  status: 'reference',
  provenance: 'original KNOB-family hardware — Shopify product photo IMG_7506 (KNOB mini, front), 4960 px original; cut-out at native resolution. Not verified identical to KNOB Script hardware.',
  depthReference: '/workspace/pabepabe/knob-hires/knob-side-7535-v2.jpg (1073 px, from full IMG_7535 side view; outside repo) — depth reference only, never shown.',
  alt: '',
});

/* x, y: centre (fraction of box width / height). size: diameter as a
   fraction of box height. scaleX: horizontal narrowing (1 = face-on).
   rotateY: degrees, with perspective, for a door turning on its hinge.
   provisional: true until Motion Director supplies per-frame numbers.
   Current numbers: Visuals' v1 draft frames (/workspace/pabepabe/door-frames-v1/
   knob-positions.json, 19 Oct) converted to fractions. The v1 frame images
   themselves are NOT shipped (3 of 6 failed QA). */
const knob = (x, y, size, { scaleX = 1, rotateY = 0, provisional = true } = {}) => ({ x, y, size, scaleX, rotateY, provisional });

/* ---------- entrance (door frames) ----------
   Motion Director spec: hard-swapped held frames, no fade or blend.
   Default 3 frames per breakpoint (closed, half-open, open), Jeffrey 19 Oct
   12:12 HKT; the runtime also accepts 2. Same camera and frame size inside a
   breakpoint so hinge, door edge and KNOB stay put. The next step after the
   open door is Fruit Weather frame A on the same axis. `still: true` marks
   frame 01 and frame 02, shown as plain stacked stills under reduced motion. */
const DOOR_NEEDS = 'Ordinary full wooden door, centred, 55–65% of frame height, in a hand-built street set. Road surface and lane markings run into the door and continue through it. KNOB fitting position on the RIGHT latch edge at handle height (the real KNOB is a separate overlay layer). Daylight.';

/* ---------- leaf mode ----------
   Alternative door build: one fixed set/background image per breakpoint +
   one flat, front-on door-leaf image that the runtime turns about a fixed
   hinge in stepped angles (CSS perspective + rotateY), darker at each step.
   The KNOB is a child of the leaf, so it turns with it.
   rect: the leaf's closed position in the frame box (fractions).
   hinge: 'left' | 'right' edge of the leaf. angle: degrees; positive swings
   the latch edge AWAY from the viewer, into the street (an inward-opening
   door, pushed open). Negative (toward the viewer, as in the v1 drafts)
   makes the leaf grow past the doorway head and jamb, which read as a paper
   cut-out pasted on the set, so it is no longer used.
   perspective: camera distance as a multiple of the frame box width.
   vanish: perspective origin (camera axis) in box fractions; must match the
   background plate's vanishing point once a master plate exists. Default:
   doorway centre at KNOB height (provisional).
   reveal: wall thickness of the doorway as a fraction of leaf width (an
   11 cm wall on a 90 cm leaf ≈ 0.12). The leaf hangs at the back of the
   reveal, the jamb/head/sill faces are drawn in the same 3D space, and
   everything is clipped to the doorway opening, so the leaf can never
   poke out over the wall. Set depth 0 if a master plate paints its own.
   knob: centre + size as fractions of the LEAF (x of leaf width, y of leaf
   height, size of leaf height). All numbers provisional. */
/* Per-step lighting, all provisional (Motion Director owns final values):
   face.darken    flat black over the leaf face (0–1)
   face.gradient  extra black at the HINGE side, fading to 0 at the latch edge
   edge.darken / edge.lighten  black / white over the thickness face; the
                  edge gets lighter as it turns toward the light
   shadow.opacity / shadow.spread  soft floor shadow under the leaf
   contact.opacity  sharp contact line at the leaf's bottom edge */
const LEAF_STEPS = [
  { id: 'closed', angle: 0, still: true, face: { darken: 0, gradient: 0.05 }, edge: { darken: 0.45, lighten: 0 }, shadow: { opacity: 0.38, spread: 1 }, contact: { opacity: 0.6 } },
  { id: 'cracked', angle: 18, face: { darken: 0.07, gradient: 0.1 }, edge: { darken: 0.22, lighten: 0 }, shadow: { opacity: 0.34, spread: 1.1 }, contact: { opacity: 0.58 } },
  { id: 'half', angle: 48, face: { darken: 0.18, gradient: 0.16 }, edge: { darken: 0.1, lighten: 0.04 }, shadow: { opacity: 0.3, spread: 1.25 }, contact: { opacity: 0.52 } },
  { id: 'open', angle: 78, still: true, face: { darken: 0.32, gradient: 0.2 }, edge: { darken: 0, lighten: 0.12 }, shadow: { opacity: 0.24, spread: 1.4 }, contact: { opacity: 0.45 } },
];

const leafSet = ({ rect, knob: k }) => ({
  background: { src: null, status: null, needs: 'Fixed set/background: street set, door frame (jambs, head, threshold) and the doorway view of the fruit-rain street, with NO leaf in it.' },
  leaf: { src: null, status: null, needs: 'Flat, front-on door leaf (closed), same pixel scale as the background, cut out on transparency, KNOB position left clean.' },
  /* latch-edge thickness face. thickness: fraction of leaf width (a 4 cm
     door on a 90 cm leaf ≈ 0.044; default thinner for a set-built door).
     src: optional edge texture (tall, thin). color: fallback when there is
     no texture; when a leaf image loads, the runtime samples its latch-edge
     column and darkens it instead (sampleEdge). */
  edge: { src: null, status: null, thickness: 0.044, color: '#9E8F77', sampleEdge: true, sampleDarken: 0.78 },
  /* floor contact shadow: band height as a fraction of leaf height, blur
     as a fraction of leaf width */
  shadow: { band: 0.035, blur: 0.06, color: '0, 0, 0' },
  /* sharp contact line where the leaf's bottom edge meets the floor. It is a
     strip lying in the floor plane (rotateX 90°) as a child of the leaf, so it
     turns with the leaf and stays on its bottom edge. depth: total floor
     depth of the strip as a fraction of leaf width, centred on the bottom
     edge (the half behind the leaf is hidden by it). opacity: darkest point;
     per step, steps[].contact.opacity overrides. blur in px at 1×. */
  contact: { depth: 0.05, opacity: 0.6, blur: 0.4, color: '0, 0, 0' },
  rect,
  hinge: 'left',
  perspective: 1.6,
  vanish: { x: rect.x + rect.w / 2, y: rect.y + rect.h * k.y },
  reveal: { depth: 0.12, color: '#D8C9AE', shade: { jamb: 0.1, head: 0.28, sill: -0.06 } },
  knob: k,
  steps: LEAF_STEPS,
});

/* knob (leaf mode): depth = how far it stands proud of the leaf, as a
   fraction of leaf width (translateZ); shadow = drop-shadow in px at 1×. */
const leafKnob = (x, y, size) => ({ x, y, size, depth: 0.05, shadow: { x: 1, y: 2, blur: 2.5, opacity: 0.45 }, provisional: true });

/* Door composition (approved 19 Oct): an ordinary full door, 90 × 210 cm
   (width:height ≈ 0.43), centred horizontally, standing on the same floor
   line as the v1 drafts. Desktop 62 % of the 2688×1520 box height, phone 60 %
   of the 1520×2688 box height. Rects are derived from pixel sizes so the
   leaf box keeps the door's real aspect; the leaf image is scaled uniformly
   (object-fit: contain), never stretched. Knob position as fractions of the
   leaf is unchanged from knob-positions.json. Master art must be composed to
   this geometry (docs/THRESHOLD-RUNTIME.md, "Door geometry"). */
export const DOOR_RATIO = 90 / 210;
const doorRect = ([bw, bh], heightFrac, floorY) => {
  const hPx = bh * heightFrac;
  const wPx = hPx * DOOR_RATIO;
  return { x: 0.5 - wPx / bw / 2, y: floorY - heightFrac, w: wPx / bw, h: heightFrac };
};
const DESKTOP_KNOB = leafKnob((1424 / 2688 - 0.418) / 0.127, (667 / 1520 - 0.115) / 0.68, (46 / 1520) / 0.68);
const MOBILE_KNOB = leafKnob((823 / 1520 - 0.37) / 0.185, (1256 / 2688 - 0.27) / 0.44, (44 / 2688) / 0.44);

const LEAF = {
  desktop: leafSet({ rect: doorRect([2688, 1520], 0.62, 0.795), knob: DESKTOP_KNOB }),
  mobile: leafSet({ rect: doorRect([1520, 2688], 0.6, 0.79), knob: MOBILE_KNOB }),
};

export const DOOR_MODES = Object.freeze(['frames', 'leaf']);

export const ENTRANCE = Object.freeze({
  id: 'entrance',
  title: 'The door',
  /* 'leaf':   PRIMARY. Fixed background + one flat leaf turned on its hinge
               + KNOB child (approved 19 Oct). Visitors get it only once
               both layers are master at both breakpoints.
     'frames': QA / reference only: full pre-rendered draft frames + per-
               frame KNOB overlay. Reach it with ?qa=1&door=frames.
     ?qa=1&door=leaf|frames forces either in QA; ignored for visitors. */
  mode: 'leaf',
  leaf: LEAF,
  frames: {
    desktop: [
      slot('door-01', { label: 'Frame 01 — door closed, glimpse of fruit rain + Script Large', needs: DOOR_NEEDS, still: true, knob: knob(1424 / 2688, 667 / 1520, 46 / 1520), alt: 'An ordinary wooden door standing on a city road, its lane markings running under the door.' }),
      slot('door-01b', { label: 'Frame 01b — door half open, same camera', needs: 'Same camera, hinge and door edge as frame 01. Door about half open.', knob: knob(1130 / 2688, 640 / 1520, 46 / 1520, { scaleX: 36 / 46 }) }),
      slot('door-02', { label: 'Frame 02 — door fully open onto the fruit-rain street', needs: 'Same camera as frame 01. Door open; road, cars, pedestrians and falling fruit visible through it, aligned with Fruit Weather frame A.', still: true, knob: knob(994 / 2688, 617 / 1520, 46 / 1520, { scaleX: 36 / 46 }), alt: 'The door open onto a busy city street where fruit is falling from the sky.' }),
    ],
    mobile: [
      slot('door-01', { label: 'Frame 01 — door closed (phone composition)', needs: DOOR_NEEDS, still: true, knob: knob(823 / 1520, 1256 / 2688, 44 / 2688), alt: 'An ordinary wooden door standing on a city road, its lane markings running under the door.' }),
      slot('door-01b', { label: 'Frame 01b — door half open (phone)', needs: 'Same camera as phone frame 01.', knob: knob(580 / 1520, 1226 / 2688, 44 / 2688, { scaleX: 36 / 44 }) }),
      slot('door-02', { label: 'Frame 02 — door fully open (phone composition)', needs: 'Same camera as phone frame 01.', still: true, knob: knob(496 / 1520, 1222 / 2688, 44 / 2688, { scaleX: 36 / 44 }), alt: 'The door open onto a busy city street where fruit is falling from the sky.' }),
    ],
  },
});

/* ---------- hardware ----------
   The only verified KNOB fittings on hand are small crops. They may be
   used as reference, never upscaled into a hero. */
export const HARDWARE = Object.freeze({
  status: 'reference',
  files: [
    { path: 'public/assets/hardware/knob-original-7506-front-472.webp', px: '472×472 cut-out (native pixels of a 4960 px photo)', source: 'original KNOB-family hardware, Shopify KNOB mini IMG_7506 front' },
    { path: '/workspace/pabepabe/knob-hires/knob-side-7535-v2.jpg (outside repo)', px: '1073 px', source: 'original KNOB-family hardware, side view from IMG_7535 — depth reference only, not shown' },
    { path: 'public/assets/cutouts/knob-hardware-hires.png', px: '98×98', source: 'older crop, KNOB product photography (superseded by the above)' },
    { path: '/workspace/pabepabe/door/knob-ref-img3662.png (outside repo)', px: '300 px crop', source: 'PB14 IMG_3662, Script Long Mini black (Script hardware)' },
  ],
  note: 'The door uses original KNOB-family hardware. It is not claimed identical to KNOB Script hardware. Brand confirmation of the model/finish for the door is still open.',
});

/* ---------- the four scenes ----------
   products: what the scene sells. `variant` is the Shopify variant name in
   catalog.snapshot.json (resolved at runtime for the real photo, price and
   link). `unreleased` products have no Shopify product: no link, no price,
   and their PB14 reference photos are NOT shipped in the public build. */
export const SCENES = Object.freeze([
  {
    id: 'fruit-weather',
    number: '01',
    title: 'Fruit Weather',
    line: 'A busy city road. Fruit falls from the sky. One person shelters under a KNOB Script Large, then uses it to catch.',
    products: [
      { handle: 'knob-script-large', variant: 'Black', role: 'Hero — shelter, then catch' },
    ],
    frames: [
      slot('fruit-weather-a', { label: 'A — the street, same axis as the door hand-off', needs: 'City road, cars, scrambling pedestrians, full variety of fruit raining. Script Large intact and legible.', still: true }),
      slot('fruit-weather-b', { label: 'B — Script Large held overhead as shelter', needs: 'Separate beat. Bag face, Script detail, handles and silver hardware legible. Bag not reshaped.' }),
      slot('fruit-weather-c', { label: 'C — Script Large positioned to catch fruit', needs: 'Separate beat from B. Do not reshape the bag into a bowl or basket.' }),
      slot('fruit-to-post', { label: 'Transition — fruit passing close to camera gives way to an envelope', kind: 'transition', needs: 'Stop-motion match cut. No morph of the bag.' }),
    ],
  },
  {
    id: 'unfinished-post',
    number: '02',
    title: 'Unfinished Post',
    line: 'A postman slowly merges into an office wall buried in correspondence. Two KNOB Totes, black leather and olive.',
    products: [
      { handle: 'knob-tote', variant: 'Black', role: 'Black leather tote' },
      { handle: 'knob-tote', variant: 'Olive Canvas', role: 'Olive tote' },
    ],
    frames: [
      slot('unfinished-post-a', { label: 'A — postman and wall of letters, both totes readable', needs: 'Black-leather and olive totes each with an intentional role; letters never bury handles or silhouettes.', still: true }),
      slot('unfinished-post-b', { label: 'B — tote detail (leather vs olive contrast)', needs: 'Supporting frame.' }),
      slot('post-to-garden', { label: 'Transition — a sheet of correspondence sweeps across and becomes the picnic blanket', kind: 'transition', needs: 'Controlled stop-motion beat.' }),
    ],
  },
  {
    id: 'script-garden',
    number: '03',
    title: 'Script Garden',
    line: 'A picnic on an enormous sunflower. Black croc Script Long, a black-and-white canvas Script Long Mini, a coffee-and-cream Script Long.',
    products: [
      { handle: null, unreleased: true, name: 'KNOB Script Long, black croc', role: 'Primary hero on the blanket', reference: 'references/pb14-products/knob-script-baguette/ (800 px, unreleased; folder name "baguette" — match to "Script Long" not verified)' },
      { handle: null, unreleased: true, name: 'KNOB Script Long Mini, black + white canvas', role: 'Worn by a friend', reference: 'references/pb14-products/knob-script-baguette-mini/black-white-linen/ (800 px, unreleased). Nearest Shopify variant "Black + Canvas" of KNOB Script Bag Long is NOT verified as the same bag.' },
      { handle: 'knob-script-bag-long', variant: 'Coffee + Cream Canvas', role: 'Secondary picnic bag' },
    ],
    frames: [
      slot('script-garden-a', { label: 'A — picnic on the sunflower, black croc Long as hero', needs: 'Clear hierarchy: croc Long principal; Mini and coffee-and-cream Long distinct and smaller in role.', still: true }),
      slot('script-garden-b', { label: 'B — friend wearing the Long Mini', needs: 'Smaller silhouette unmistakable.' }),
      slot('script-garden-c', { label: 'C — coffee-and-cream Long (optional wine bottle gag)', needs: 'Bag shape unchanged.' }),
      slot('garden-to-gravity', { label: 'Transition — a sunflower petal rises through frame, revealing sky', kind: 'transition', needs: 'Stop-motion beat, intimate to wide.' }),
    ],
  },
  {
    id: 'gravity-room',
    number: '04',
    title: 'Gravity Room',
    line: 'People float in the sky holding KNOB bags like balloons — Mini, Small and Large — then settle into the collection.',
    products: [
      { handle: 'knob-mini', variant: 'Olive Green', role: 'Mini' },
      { handle: 'knob-bag-small', variant: 'Gray', role: 'Small' },
      { handle: 'knob-bag-large', variant: 'Black + Canvas', role: 'Large' },
    ],
    frames: [
      slot('gravity-room-a', { label: 'A — floating figures holding Mini, Small, Large', needs: 'Foreground/middle/background spread. Straps and hardware physically plausible; multiple verified colourways.', still: true }),
      slot('gravity-room-b', { label: 'B — figures settle into a composition that lines up with the shop grid', kind: 'transition', needs: 'Compositional continuity into the real collection, no product morph.' }),
    ],
  },
]);

export const SCENE_IDS = SCENES.map(s => s.id);
