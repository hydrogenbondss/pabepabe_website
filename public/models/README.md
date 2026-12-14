# Flute Boston — Black Croc 3D asset

Photo-guided reconstruction v1, authored in Blender 5.2 and exported as a compressed glTF 2.0 binary.

- File: fluet-boston-black-croc.glb
- Body envelope: approximately 240 × 91.2 × 180 mm (width × depth × height).
- Components: tapered leather shell, inner lining, divider and zipper details, twin shoulder straps, flute bar, six tone holes, mouthpiece/end caps, keeper loops and magnetic snaps.
- Materials: black crocodile leather with packed base-colour, roughness and tangent-space normal textures; strap leather; brushed chrome; lining and detail materials.
- AR nodes: BAG_ROOT, anchor_shoulder_apex, anchor_hand_grip, anchor_torso_contact and bounds_body_ref.
- Compression: KHR_draco_mesh_compression geometry and EXT_texture_webp texture maps. Configure Three.js GLTFLoader with DRACOLoader; WebP is natively supported by modern browsers.

Accuracy note: this is a photo-guided reconstruction, not a scan or factory-accurate replica. The catalogue envelope was used for scale; unseen construction, back panel, exact metal dimensions and underside details remain approximate until checked against the physical handbag.

Source references in this repository: public/catalog/fluet-boston-1.jpg, fluet-boston-2.jpg, fluet-boston-color-black-croc-4472.jpg and fluet-boston-model.jpg.
