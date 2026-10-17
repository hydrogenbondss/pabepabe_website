/**
 * "The Same Knob, Two Jobs" entrance — asset slots.
 *
 * ASSET SLOT — AWAITING THE MATCHED PHOTO PAIR. Do not fill these with
 * generated, retouched, substituted or public-shop images. Every slot stays
 * `null` until real photography is approved (docs/ASSET-APPROVAL.md):
 *
 *   door: the real KNOB hardware fitted as a handle at the edge of a real door
 *   bag:  the same KNOB on the real KNOB Script Bag Long, Black + Canvas
 *
 * Both shots: same camera angle, lens and distance; KNOB centred at the same
 * point with the keyhole at the same rotation; similar light direction;
 * source >= 2048 px on the long edge; separate phone (portrait) and desktop
 * (wide) framings. No title, price or copy inside either photo.
 *
 * Filled slot shape: { src: '/assets/knob-cut/door-phone.webp', width, height }
 * This module is test-only. The production homepage uses the scroll-led journey in journey.js.
 */
export const KNOB_CUT = {
  status: 'awaiting-matched-photo-pair',
  /* Product/variant IDs recorded from the 2026-10-14 catalog read.
     The 2026-10-17 public PDP has a conflicting stale pre-order notice, so
     current variant purchasability remains unverified. Title and price are
     page-layer data, never part of the photographs. */
  product: {
    handle: 'knob-script-bag-long',
    title: 'KNOB Script Bag Long',
    variantId: 48863316902040,
    variantTitle: 'Black + Canvas',
  },
  timing: {
    doorHoldMs: 400,      /* door knob still */
    bagHoldMs: 600,       /* bag KNOB holds, then the shop */
    maxTotalMs: 1500,     /* hard ceiling for the visible sequence */
    preloadTimeoutMs: 2500, /* not ready by then -> straight to the shop */
  },
  /* Phone framing at or below this width (matches the site's 760px breakpoint). */
  phoneMaxWidth: 760,
  slots: {
    door: { phone: null, desktop: null, alt: '' },
    bag: { phone: null, desktop: null, alt: '' },
  },
};
