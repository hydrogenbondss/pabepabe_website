# Flute Boston — Black Croc | 3D review candidate

**Status: review candidate only. Not approved for customer-facing AR or production use.**

## Candidate files

- GLB: https://d2ol7oe51mr4n9.cloudfront.net/user_3D9n01XOnau0mp9G8sIiSIuAWCf/d26611a6-f849-497d-90ad-dfc792dcef2f.glb
- Six-view review sheet: https://d2ol7oe51mr4n9.cloudfront.net/user_3D9n01XOnau0mp9G8sIiSIuAWCf/440ff61d-d9fe-411c-a246-f3a37cdfb1eb.jpg
- Review package: https://d2ol7oe51mr4n9.cloudfront.net/user_3D9n01XOnau0mp9G8sIiSIuAWCf/df1235d6-dd0f-4e5e-9ed0-55dc30e29067.zip

The GLB is 31,029,904 bytes. Its authoring manifest reports 14 visible meshes and four embedded textures. Those validator and render checks are recorded from the asset handoff; they have not been independently rerun in this branch.

## Reference photography

The model uses the PB14 Flute Boston Black Croc source set from repository archive revision:

6d1c091c311de340cdfd10eb70ab4371548dee52

- IMG_3403.png — front
- IMG_3401.JPG — rear
- IMG_3399.JPG — one side profile
- IMG_3412.JPG — open interior
- IMG_3397.JPG — flute close-up
- IMG_3391.JPG and IMG_3410.JPG — three-quarter views

The front, rear and one side are reported as curved photo-backed surfaces. The opposite side, base geometry and strap remain partly generated. The interior is an interpretation of a single overhead photograph.

## Review boundary

The model is a photo-backed reconstruction, not a 3D scan or a factory-accurate replica.

- Its reported envelope is approximately 0.70 × 1.028 × 0.32 metres including the strap. These are model coordinates, not verified physical dimensions.
- The real bag has not been measured against the model.
- Shoulder and hand attachment anchors are not verified.
- One side/gusset does not have a dedicated source photograph.
- Hidden construction is not visible in the reference set.

Do not use the full model envelope as bag-body width. Do not use the generated dimensions for AR scale. Do not enable the candidate in the live try-on loader until the body-only bounds, orientation, real-world dimensions and attachment points have been checked.

## Private review UI

On the feature branch, add the query flag modelReview=1 to the preview URL, open Virtual Try-On for Flute Boston in Black Croc, and select Inspect 3D model. This opens an isolated orbit viewer which preserves the candidate geometry and reports the raw bounds. It does not change the live mirror asset or apply fitting transforms.

The review UI can fail to load if the model host blocks browser cross-origin requests; that is a transport issue, not proof that the GLB is malformed.


## Preview build configuration

This repository uses the Bun 1.4 lockfile (`bun.lock`). The linked Vercel preview projects must install with `bun install --frozen-lockfile`; `npm ci` is incompatible because the repository does not contain an npm `package-lock.json`.


## Expanded browser inspection

The isolated review viewer now provides a per-mesh visibility inventory. Hide or show individual meshes to isolate likely body, lining, hardware and strap geometry. The visible-envelope readout recalculates from the remaining visible meshes. This is a diagnostic inspection aid: mesh names and visibility do not establish which components are dimensionally authoritative.
