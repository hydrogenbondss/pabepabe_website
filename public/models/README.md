# Flute Boston — Black Croc

Photo-derived Blender reconstruction v3, built from the original PabePabe product photographs.

## Web asset

- `fluet-boston-black-croc.glb` — compressed glTF 2.0 binary (181,968 bytes).
- Geometry compression: `KHR_draco_mesh_compression`.
- Texture compression: `EXT_texture_webp`.
- Three.js loading: use `GLTFLoader` with `DRACOLoader` configured for the local Draco decoder. WebP textures are embedded.

## Model contents

- Curved 3D body shell with photo-derived front silhouette, body depth and back surface.
- Original Flute Boston front crocodile-leather photograph mapped to the curved front surface.
- Side gusset texture derived from the actual three-quarter photograph.
- Separate flute hardware: horizontal metal bar, six recessed tone holes, left flared mouthpiece, stepped right end and keeper loops.
- Shoulder strap loop, anchor tabs, body piping and interior floor/divider/pocket details.
- AR nodes: `BAG_ROOT`, `FluteBoston_Body_Shell`, `flute_hardware_bar`, `strap_main_loop`, `anchor_shoulder_apex`, `anchor_hand_grip`, `anchor_torso_contact`, `bounds_body_ref`.

## Accuracy and limitations

This is a photo-derived reconstruction, not a 3D scan or factory-accurate replica. The front photograph is used as a UV texture on a curved 3D shell; the product is not a flat billboard. Side depth, hardware, strap and fitting anchors are separate 3D geometry. The model's visual front-body height is approximately 14.2 cm when scaled to the catalogue width of 24 cm, while catalogue data lists an 18 cm height. That discrepancy must be checked against the physical bag before production fitting. Unseen rear and underside construction remains approximate.

Source references: `public/catalog/fluet-boston-1.jpg`, `public/catalog/fluet-boston-color-black-croc-4472.jpg`, and `public/catalog/fluet-boston-model.jpg`.
