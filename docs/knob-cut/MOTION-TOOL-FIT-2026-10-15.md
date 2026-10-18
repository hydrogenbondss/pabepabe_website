# Motion Tool Fit — Spatial Journey (Updated 18 Oct 2026)

**Verdict:** keep the existing scroll-progress/camera engine as the first implementation candidate. Do not add a motion library until a concrete limitation is demonstrated. No tool was installed and no paid generation was run.

## What the restored story needs

- Scroll-driven camera/perspective travel through a door and hallway.
- A bag flight path that follows the camera's vanishing point.
- Two long handles that act as wings while the bag's true body and hardware remain recognizable.
- A hall that changes in authored stages and hands off into a real campaign film.
- A robust, reversible and accessible experience with reduced-motion treatment.

The repo's existing journey.js/config.js already contain one scroll progress and perspective projection system, flight beat, hall, film scrub and shop handoff. The work is to restore the intended route, replace the wrong flight object, strengthen the wall/hall art direction and create the correct source assets—not replace the engine with a new framework by default.

## Tool fit

- **Vanilla JS/CSS + existing renderer:** preferred for the journey scaffold. Keep one source of scroll progress and avoid multiple animation controllers.
- **Motion:** optional later if precise orchestration of HTML/SVG motion becomes materially easier; not required merely because the journey has motion.
- **Remotion:** potentially useful for rendering or testing a frame-accurate campaign/transition video, subject to a license/cost review. It does not solve website scroll interaction by itself.
- **Three.js/Drei:** not the default. Consider only if real 3D bag geometry or handle articulation becomes necessary and can be built from accurate assets.
- **Higgsfield / image generation:** may be used for clearly labelled mood/concept exploration. Do not use generated product hardware, generated bag details or generated placeholders as final product/campaign footage. Higgsfield spend requires a separate credit quote and explicit confirmation.
- **Rive:** possible for a later small vector interaction; unnecessary for the main scene unless a specific need emerges.

## Current blockers are not libraries

The full-resolution Script Long Mini master, hardware identity and actual campaign film are missing. Those are the critical fidelity dependencies. A new library cannot substitute for them.
