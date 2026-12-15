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


## Independent structural inspection (2026-12-15)

The hosted 31,029,904-byte GLB was downloaded directly and parsed independently. The gltf-validator reported **0 errors, 0 warnings and 0 informational notices**. This confirms file structure, not visual or dimensional accuracy.

- glTF 2.0; 14 mesh nodes, 8 materials and 4 embedded images.
- One unlabelled generated shell/strap mesh (node_0): 271,073 vertices and 479,363 triangles. Its node has a 90-degree X-axis rotation. Its world-axis envelope is approximately 61.5 × 102.8 × 31.2 cm, including the handle/strap geometry. It is one mesh, so the review UI cannot independently toggle body and strap.
- Front photograph surface: 8,349 vertices, 16,320 triangles; model-coordinate envelope approximately 70.0 × 32.5 × 12.5 cm.
- Rear photograph surface: 8,349 vertices, 16,320 triangles; envelope approximately 70.0 × 32.5 × 14.0 cm.
- Right gusset photograph surface: 10,201 vertices, 20,000 triangles; envelope approximately 15.2 × 32.5 × 30.0 cm.
- Ten additional small meshes represent interior lining, divider, zipper details, rear pocket and label.
- Four embedded images: one 4096 × 4096 base texture, one 512 × 256 front photograph texture, one 512 × 512 rear photograph texture and one 512 × 512 side photograph texture.

The scene contains no separately named left-gusset photograph surface. The source set does include a left/right profile photograph, but this candidate only maps the right-gusset photo onto its own surface. The opposite side remains part of generated geometry.

The dimensions above are bounds of the authored model in its coordinate system, not measurements of the physical handbag. The shell/strap is not segmented into independent parts, and its current full envelope must not be used as the body size or fitting anchor. The successful validator result does not resolve those limitations.

## Calibration gate

Before the model can drive customer-facing fitting, the physical PB14 bag must be measured independently in three axes, with body-only width, body-only height, depth, handle rise and attachment locations recorded. Then the shell and strap need separable geometry or verified segmentation, body bounds must be recalculated, and shoulder/hand anchors must be checked against the real object. Only after those checks should a calibrated copy be connected to the live fitting renderer.


## Review-only shell segmentation hypothesis

The unlabelled generated shell mesh is not a single watertight surface: a face-adjacency check found 534 disconnected face components, although triangle winding is consistent and no degenerate faces were reported. This is another reason not to treat it as a production CAD/AR asset.

For inspection only, the viewer now partitions its triangles by local-Z centroid at -0.35 model units (the GLB handoff describes the coordinates as metres):

- **Body-shell hypothesis:** 366,156 triangles; approximate world-axis envelope 61.5 × 35.5 × 31.2 cm.
- **Handle/strap hypothesis:** 113,207 triangles; approximate world-axis envelope 31.8 × 68.4 × 11.4 cm.

The split preserves every triangle and only changes how the viewer groups and displays the generated mesh. It does not edit the hosted GLB, infer a factory seam, create a watertight solid, or calibrate the model. The boundary is a visual-review hypothesis to test against the source photographs and the physical bag.
