# Spatial Journey — Photo, Motion and Campaign Asset Brief (Reset 18 Oct 2026)

**Creative authority:** [CREATIVE-DIRECTION-RESET-2026-10-18.md](../CREATIVE-DIRECTION-RESET-2026-10-18.md)  
**Status:** Story direction restored; final source masters and campaign footage remain blocked. This file replaces the earlier two-frame hard-cut photo brief.

## The visual narrative to capture

1. A full, ordinary door centered in the opening composition, set into a wall that contains one purposeful surreal contradiction.
2. The same actual KNOB production hardware as the Script Long Mini, fitted near the latch edge at normal handle height.
3. A coherent threshold-crossing view that preserves the physical door edge, light, perspective and camera axis as the viewer scrolls in.
4. The real unreleased KNOB Script Long Mini in flight. The two long handles become wings; the bag body, clasp, material and hardware remain true to the actual product.
5. A corridor whose material/object relationships become steadily more PabePabe-specific.
6. A real campaign film whose first frame continues the hallway's vanishing point and motion; its ending frame is designed to hand off to the ecommerce shop.

This is not a two-photo cut. It is a scroll-driven cinematic/interactive journey with continuous spatial logic.

## Existing source inventory — what it can and cannot prove

| Asset | What it is | Use / limitation |
|---|---|---|
| `public/assets/world/door-master.webp` | Current dark wall/background plate | Existing prototype only. It is visually plain, not the final surreal wall; art direction is required. |
| `public/assets/world/door-leaf.webp` | Isolated normal dark door leaf on transparent background | A layout/composition reference. Check the actual installed door frame and lighting against the new concept. |
| `public/assets/cutouts/knob-hardware-hires.png` | Provisional 98×98 hardware crop | Not enough to confirm the exact production part or final large-screen detail. |
| `references/pb14-products/knob-script-baguette-mini/croc-black/IMG_3608.JPG` | PB14 product reference showing the unreleased Script Long Mini | Faithful source reference, but only an 800 px web export. |
| `references/pb14-products/knob-script-baguette-mini/croc-black/IMG_3608.png` | Cutout reference of the same PB14 view | Useful for rough blocking only; not a final 4K flight master. |
| `src/experience/journey.js` | Existing single-progress/camera engine | Useful baseline to restore/refine; currently the flight object is not the requested Script Long Mini. |
| `src/experience/config.js` | Door, path, architecture and beat configuration | Must be revised to the intended hall progression; it currently describes a mostly empty architecture. |
| `src/data/film.js` | Campaign slot configuration | Actual campaign is pending; development slate must not be called real footage. |

## Source-quality requirements

- Obtain the brand's full-resolution master of the exact Script Long Mini shown in PB14. At least 2048 px on the longest edge is a minimum for reference stills; target a larger master for the primary desktop flight render.
- Need clear bag views: front, back, left/right sides, base, top/interior, handle roots, lock/front closure, plus a transparent-background cutout where the brand has supplied one.
- Preserve product silhouette, leather pattern, hardware finish, keyhole/lock shape, handle count, handle attachment points and proportions. Do not generatively redraw the bag.
- Verify the exact production KNOB hardware model and finish against the selected Script Long Mini, then capture/source the door fitting. Do not transplant a digital lock onto a door photo and present it as physically installed.
- If the straps act as wings, animate their movement around the true attachment points while retaining recognisable construction. Use source-guided 2D/3D deformation only after product-accuracy review; no literal additional wings.

## Capture and art-direction brief

### Door and surreal wall
Compose the door in the center of the viewer's opening field. Keep its handle near the latch edge at normal physical handle height. The wall—not incorrect handle placement—carries the surrealism. Begin with credible plaster/wood/light; introduce one strong dream contradiction in silhouette, shadow, reflection or perspective. Do not use generic portals, space nebulae, neon, excessive glow or random floating props.

### Flight and hallway
The bag should appear ahead of the camera as a guide, not become a mascot or a generic floating product card. Its actual two long handles read as wings through restrained asymmetric lift and beat. The hallway evolves in steps: ordinary architecture → subtly displaced geometry/light → recognizable PabePabe object/material motifs integrated into the space → a visually precise vanishing point aligned with the film.

### Campaign seam
The real film's first frame must be storyboarded with the final hallway view. Match camera axis, motion direction, scale, light and horizon/vanishing point so the visitor does not perceive a video embed being inserted. The film's final frame should prepare a related composition for product-grid reveal. The existing development slate can test timing only; it is not a substitute for the campaign.

### Responsive variants
Compose wide and portrait versions intentionally. The phone composition must retain the centered door, readable KNOB hardware, handle-wing silhouette and hall vanishing point. Do not create portrait by indiscriminately cropping desktop masters.

## Production gates

- [ ] Exact Script Long Mini source master obtained and approved for this use.
- [ ] Hardware model/finish verified against the real bag.
- [ ] Surreal wall and door storyboard approved.
- [ ] Bag flight motion/storyboard approved against the real source silhouette.
- [ ] Hall transformation and PabePabe motif progression approved.
- [ ] Real campaign footage and its first/last frames delivered.
- [ ] Desktop/portrait compositions and reduced-motion fallback approved.
- [ ] All public assets are source-faithful, licensed, versioned and recorded in an asset manifest.

No supplier/brand contact, master-photo request, purchase, photographer booking, paid generation or public deployment has been authorized by this brief.
