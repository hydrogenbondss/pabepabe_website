# Security & Architecture Summary

**Reviewed Areas**: Live 3D AR Try-On Engine (Phase 1 V2), CSP & Local Assets, Form Sanitization
**Current State**: Pure On-Device Real-Time 3D Live Mirror

### Phase 1 Try-On V2 Architecture & Safeguards
| Area | File | Status | Implementation Notes |
|---|---|---|---|
| Pure On-Device Live Camera | `src/components/VirtualTryOnPanel.tsx` | Active | Opens continuous `getUserMedia` user-facing camera stream locally in memory. Zero image uploads, zero snapshot buttons, zero Gemini image generation, and zero camera frames leave the device. |
| Real 3D Bag & GLB Contract | `src/utils/tryOn3DBagLoader.ts`, `src/utils/fluteBostonDiagnosticModel.ts` | Active (Phase 1 Diagnostic) | Uses Three.js `GLTFLoader` + local `/three/draco/` & `/three/basis/` decoders ready for production `.glb` assets; builds an articulated 3D diagnostic placeholder (`24 × 18 × 9 cm`, `27 cm` strap drop) for `Flute Boston — Black Croc` strictly for Phase 1 evaluation with zero 2D PNG overlay fallback. |
| 3D Tracking, Occlusion & Lighting | `src/utils/mirrorTracking.ts`, `src/utils/mirrorWebGLBag.ts`, `src/utils/mirrorCanvasRenderer.ts` | Active | Local `@mediapipe/tasks-vision` pose tracking drives metric shoulder/hand placement, yaw-foreshortening compensation, prefiltered `RoomEnvironment` PMREM lighting, and 3D torso/shoulder-ridge/forearm/hand depth-buffer occlusion proxies. |
| Browser Security Policies | `index.html` | Fixed | Declares `<meta name="referrer" content="strict-origin-when-cross-origin">` and a restrictive `Content-Security-Policy` confining scripts, WASM, decoders, and webcam streams to `'self'` / local `mediastream:`. |
| Unbounded Form & Search Inputs | `src/components/ProductCard.tsx`, `src/components/ShoppingBagDrawer.tsx`, `src/App.tsx`, `src/utils/sanitize.ts` | Fixed | Enforces `sanitizeEmailInput()`, `sanitizeSearchInput()`, strict email format validation, explicit user consent checkboxes, and per-submission idempotency keys. |
| Legacy Server Route Audit Note | `server.ts`, `src/utils/tryOnError.ts` | Dormant (Untouched) | `/api/try-on` and `parseTryOnApiError` remain temporarily untouched while downstream references are audited and are unused by the V2 live experience. |
| Data Minimization & Privacy Copy | `src/components/LegalModal.tsx`, `src/App.tsx` | Active | Discloses local transient on-device camera processing with zero third-party analytics, zero server recording, and one-click local storage erasure. |
