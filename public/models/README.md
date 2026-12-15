# Flute Boston — Black Croc | PB14 3D review candidate

**Status: review candidate. Not yet approved for AR or production.**

The reviewed model is currently hosted as a downloadable GLB because the available GitHub file-write connector cannot commit this 30 MB binary. The earlier 181,968-byte placeholder in this branch has been removed; do not use that earlier asset.

## Current files

- [Download the reviewed GLB](https://d2ol7oe51mr4n9.cloudfront.net/user_3D9n01XOnau0mp9G8sIiSIuAWCf/d26611a6-f849-497d-90ad-dfc792dcef2f.glb) — 31,029,904 bytes.
- [Download the review package](https://d2ol7oe51mr4n9.cloudfront.net/user_3D9n01XOnau0mp9G8sIiSIuAWCf/df1235d6-dd0f-4e5e-9ed0-55dc30e29067.zip) — includes the GLB, source manifest and this review documentation.
- [Six-view review sheet](https://d2ol7oe51mr4n9.cloudfront.net/user_3D9n01XOnau0mp9G8sIiSIuAWCf/440ff61d-d9fe-411c-a246-f3a37cdfb1eb.jpg).

## What is in this model

- Hunyuan-generated 3D body and strap shell retained for body depth and volume.
- The actual PB14 front photograph mapped to a curved 3D front surface.
- The actual PB14 rear photograph mapped to a curved 3D rear surface.
- The actual PB14 side-profile photograph mapped to one curved side/gusset surface. The opposite side remains generated because the source set has only one dedicated side-profile photograph.
- A widened top opening with separately modelled black lining, central divider and zipper, rear zip pocket, zipper details and a blank label patch, based on the actual PB14 interior photograph.

The front, rear and photographed side surfaces follow the curved body mesh; they are not flat billboards. Fine crocodile texture, front flute hardware and visible mounting details are retained from the real product photographs. The flute is not duplicated as a second 3D assembly.

## Source of truth

All references are from the original PB14 folder in `hydrogenbondss/pabepabe_website`, archive revision `6d1c091c311de340cdfd10eb70ab4371548dee52`:

- `IMG_3403.png` — front.
- `IMG_3401.JPG` — rear.
- `IMG_3399.JPG` — side profile.
- `IMG_3412.JPG` — open interior.
- `IMG_3397.JPG` — flute close-up.
- `IMG_3391.JPG` and `IMG_3410.JPG` — three-quarter views.

## Verification

- glTF 2.0 binary.
- 14 visible meshes and four embedded textures.
- Three.js `GLTFLoader` successfully loaded and rendered front, rear, both side views, three-quarter and overhead views.
- glTF Validator: **0 errors, 0 warnings, 0 informational notices**.
- Three.js bounds, including the strap: approximately **0.70 × 1.028 × 0.32 metres**. These are generated-model coordinates, not calibrated physical measurements.

## Accuracy limits and remaining work

This is a photo-backed 3D reconstruction, not a 3D scan or factory-accurate replica.

1. The body shape, depth, strap and opposite side are still based on generated geometry. The side profile is closer to the single PB14 side photograph but is not dimensionally exact.
2. Only one side/gusset uses a dedicated PB14 side photograph.
3. The interior is a geometric interpretation of one overhead photograph. Unseen construction and hidden details remain unknown.
4. The model has not been calibrated against the physical handbag. Do not use the generated bounds for AR sizing until the actual item is measured.
5. No verified shoulder/hand attachment anchors, camera-tracking integration or production website changes are included.

## Next gate

Review the downloadable GLB. If the exterior is accepted, measure the physical handbag, calibrate its scale, then add and test AR attachment anchors in the existing fitting-room project. Do not integrate this candidate into the customer experience before those checks.
