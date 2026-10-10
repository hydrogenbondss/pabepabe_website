> **SUPERSEDED FOR THE ENTRANCE (2026-10-10):** This historical document specifies the rejected night-sky / floating-product concept. Do not execute those sections for the entrance. The current authority is [ENTRANCE-CONCEPT-DEVELOPMENT-2026-10-10.md](./ENTRANCE-CONCEPT-DEVELOPMENT-2026-10-10.md); overall rules live in [MASTER-CREATIVE-DIRECTION.md](./MASTER-CREATIVE-DIRECTION.md). Typography/graphic notes may be reused only if they do not contradict those current authorities.

# PabePabe — Art Direction: "The Knob Door"

> **Source of truth (Sept 2026):** [`MASTER-CREATIVE-DIRECTION.md`](./MASTER-CREATIVE-DIRECTION.md) is now the canonical creative lock (sections 01–24). Where this document conflicts with the master brief — especially homepage sequence (film act), palette emphasis (`#0E1B3D` Night Navy / `#F5EFDD` Warm Cream / near-black commerce), architecture (one source → one build → one deploy), or the hard no list — **the master wins**. This file remains valuable prototype specification and artist-mapping detail for the Knob Door world; treat it as superseded on conflicts, not deleted.

**Version:** v1.0 · **Date:** September 2026 · **Branch:** `cursor/pabepabe-preview-prototype-2ab4`
**Status:** Superseded on conflicts by master creative lock. Useful as deep prototype craft notes.
**Companions:** `MASTER-CREATIVE-DIRECTION.md` (canonical) · `PHASE-0-CREATIVE-LOCK.md` · `PABEPABE-SITE-AUDIT.md` · `AWARD-REFERENCES.md` · `COPY-DECK.md` · `PHOTOGRAPHY-BRIEF.md`

---

## 1. The concept

**The Knob Door.** The website is the Gallery+Store at 62B Staunton Street rebuilt as a place you enter. It opens on a giant door standing in a night-blue void, hung with the brand's signature object: a door knob. The visitor turns it — one gesture, no tutorial — and the door opens onto the gallery dimension: a slow scroll-descent through a surrealist night sky where the products float untethered among stars, moon and drifting clouds, composed at impossible scales like a Chagall dream. The descent ends where the dream always ends: on the shop floor — a disciplined, white, Camperlab-style utilitarian grid where the same objects stand still, priced and ready. Gallery on top, store underneath: the exact structure of the Staunton Street room, where the bags live among the art. The products you drift past in the sky are the products you meet in the grid — the descent is the merchandising, and the current exhibition (Collection 10, KNOB first) floats highest.

---

## 2. World-building rules — the night-sky dimension

### 2.1 What's in the sky (exhaustive inventory)

If an element is not on this list, it is not in the sky.

1. **The moon.** One star-cream disc, 12–18vw, hung high and nearly still (parallax 0.10). A soft radial glow, ≤20% opacity. Optional: a single Mucha hairline rosette ring — the knob's rosette, promoted to a moon. The moon never overlaps body text.
2. **The stars.** Pin stars in three sizes (1px / 2px / 3px), star-cream, at 40% / 70% / 100% opacity. No more than 20% of stars twinkle (opacity ±20%, 2–4s period). No constellations, no shooting stars near text (see §7).
3. **Drifting clouds.** Two or three soft forms, star-cream at 6–10% opacity, heavily blurred, drifting slower than the scroll (parallax 0.35). They suggest weather; they never obscure product.
4. **Floating product cutouts.** Real packshots, cleanly masked, adrift at Ernst scales (§6). Six to eight objects maximum across the whole descent — the current exhibition first, KNOB bags highest. Each bobs gently (±8px, 4–6s sine). Each carries one soft cool shadow, cast away from the moon.
5. **Grain.** A charcoal grain lies over the entire night zone (§6.4) — the Kentridge layer, the trace of the hand.
6. **Hairline ornament.** Occasional 1px star-cream rules and rings (the Mucha layer), used as punctuation, never as decoration for its own sake.

No audio anywhere on the site. No custom cursor except at the gate, where the cursor gains a subtle circular "turn" affordance over the knob.

### 2.2 How deep it goes

- **Five parallax layers plus the ground plane:** moon (0.10) → far stars (0.15) → near stars (0.25) → clouds (0.35) → products (0.50 near / 0.70 far) → foreground ornament (0.85). Never more than five moving layers; depth comes from restraint, not count.
- **Scroll depth:** the descent occupies roughly 400vh on desktop — four viewport-heights of fall from threshold to seam. Long enough to dream, short enough to reach the shop before the spell becomes a chore.
- **The sky darkens as you fall:** the single system gradient runs `#12245A` at the gate to `#0E1B3D` at maximum depth, just above the seam (§4.3).

### 2.3 How it ends — the seam

The landing *is* the grid. In the final 100vh, the white ground plane rises through the deepest blue like a floor coming up to meet the visitor; the floating products descend with the scroll and settle into their grid positions; the last stars fade; the grain lifts. The transition is a Kentridge smudge — an erased edge, not a hard cut. One viewport after the last star, the page is pure commerce: white ground, ink type, the utilitarian grid. The night sky never appears behind a price.

### 2.4 The gate is an overlay, never a wall

The gate sits on top of the homepage as an optional layer. All content remains indexable and directly linkable; crawlers, deep links and returning visitors (remembered 30 days via localStorage) arrive with the door already open. The gate is the first thing interactive on the page — never the thing you are waiting on.

---

## 3. Artist references → concrete design moves

Each of the client's named artists has exactly one job. One mapping each — no artist freelances.

### 3.1 Dalí — flotation, not melting
**The move:** objects adrift. Products hang untethered in the night sky, weightless, dream-placed — the persistence of the object in an illogical space.
**Appears:** the gate void, the descent's floating cutouts, the Art Stories hero.
**Never appears:** the product itself never melts, warps or deforms — Dalí softened clocks; we do not soften bags. No flotation in PLP, PDP, cart or any commerce zone, where every object stands on the ground.

### 3.2 Chagall — the blue and the drift
**The move:** the deep-blue dream palette and the lovers-over-Vitebsk levitation — slow, gentle, vertical drift as the site's resting motion.
**Appears:** the entire night-zone palette (the client's dark blue, systematized in §4); the bob and drift easing of every floating element.
**Never appears:** blue grounds in commerce zones (the shop stays white); blue body text anywhere; drift applied to anything a shopper must read.

### 3.3 Max Ernst — collage scale
**The move:** juxtaposition at impossible scale — a rainboot the size of a moon, a kalimba small as a star, product cutouts collaged against celestial bodies.
**Appears:** descent compositions, series-banner editorial art, Art Stories entries.
**Never appears:** PLP or PDP, where scale must always be unambiguous (the scale-reference frame per `PHOTOGRAPHY-BRIEF.md` §3.3 is mandatory in commerce); never more than one oversized object per viewport; never scale play that makes a mini read as full-size in a purchasable view.

### 3.4 Mucha — the hairline
**The move:** decorative line as structure — 1px star-cream rules, rosette rings, ornamental cartouches framing exhibition titles.
**Appears:** Art Stories frames, exhibition-title cartouches, the gate door's panel molding, the footer ornament, the moon's ring.
**Never appears:** commerce UI chrome — buttons, inputs, tables, price rows stay bare; never around or touching product imagery; never more than one ornamental frame per viewport.

### 3.5 Rauschenberg — the combine
**The move:** mixed-media editorial blocks layering photography + type + texture in one composed surface.
**Appears:** homepage editorial modules, the Gallery+Store block, Art Stories entries.
**Never appears:** the PLP grid, PDP, cart; never more than three layers (photograph, type, texture) per block; never layered under body copy at readability cost.

### 3.6 Kentridge — the trace of the hand
**The move:** process made visible — charcoal grain, erased-line ghosts, sketch annotations (measurement marks, arrows, hand-written notes), and transitions that smudge rather than wipe.
**Appears:** grain across all night zones; sketch annotations on PDP craft modules ("how the KNOB is made"); the smudge at the descent→grid seam.
**Never appears:** annotations on packshots or any purchasable view; grain over body text at readability-damaging opacity (§6.4 caps it); smudge transitions inside the shop funnel.

### 3.7 German Expressionism — angular tension
**The move:** occasional tilted banner type (2–4°, never more) and hard, sharp-edged graphic shadows — tension as punctuation, extending the bold typographic-banner language that is the current site's strongest asset.
**Appears:** series banners (KNOB / Sound Objects / Rainboot / Socket), the 404, empty states.
**Never appears:** more than one tilted element per viewport; never tilted body copy, prices, navigation or forms; never sharp shadows on product photography (photographic shadows stay soft, per §6.3); never in cart or checkout.

---

## 4. Palette specification

### 4.1 The system — six values, no more

| Token | Hex | Role |
|---|---|---|
| **Night Blue** | `#12245A` | Primary night-sky ground; announcement bar; editorial blocks |
| **Deep Night** | `#0E1B3D` | Maximum-depth ground; gate void; footer. The darkest note in the system — pure black is banned |
| **Star Cream** | `#F5EFDD` | Stars, moon, display type on blue, hairline ornament, focus ring on blue |
| **Ink** | `#1A1A1A` | Body text on white and cream grounds. Never grey body text — ink or nothing |
| **White** | `#FFFFFF` | Commerce grounds: PLP, PDP, cart, checkout, nav |
| **Sweep** | `#F5F4F2` | Product-photography ground and alternate card ground (per `PHOTOGRAPHY-BRIEF.md` §3.1) |

### 4.2 Usage ratios

- **Night zones** (gate, descent, Art Stories, footer): blues ≈ 85% of pixels · star-cream ≈ 8–10% (stars, moon, type, hairlines) · imagery ≈ 5–7%.
- **Commerce zones** (PLP, PDP, cart, checkout, nav): white/sweep ≈ 92% · ink for text · star-cream ≤ 2%, hairline ornament only. Blue enters commerce chrome in exactly two places: the Night Blue announcement bar and the Deep Night footer.
- **Full session target:** a typical journey (gate → descent → PLP → PDP → cart) renders ≈ 60% white ground, ≈ 35% night blue, ≤ 8% cream. The shop is where time is spent; white wins by time-on-screen. This is the Loewe/Gentle Monster discipline: the interface stays monochrome so the imagery can be insane.

### 4.3 Gradient rules

1. **One gradient exists in the entire design system:** vertical linear, `#12245A → #0E1B3D`, top to bottom, darkening in the direction of descent.
2. **One glow:** the moon's radial cream glow, ≤20% opacity, radius ≤ 2× the moon's diameter.
3. **No other gradients.** No purple, teal or magenta stops. No pure black — `#0E1B3D` is the floor.
4. **Commerce zones are flat.** White ground, no gradient, no tint, no shadowed backdrop.

### 4.4 Contrast & accessibility minimums

- Body text ≥ 4.5:1 (WCAG AA), targeting ≥ 7:1 (AAA). Display type ≥ 3:1.
- Measured system pairs, all passing AAA: Star Cream on Deep Night ≈ 15.2:1 · Star Cream on Night Blue ≈ 13.8:1 · Ink on White ≈ 18.1:1 · Ink on Star Cream ≈ 15.8:1 · White on Night Blue ≈ 15.8:1.
- **Banned pairs:** cream text on white (≈1.1:1) · ink text on Night Blue · any text over photography without a Deep Night scrim at 55–70% opacity.
- Focus ring: 2px, Star Cream on blue grounds / Night Blue on white grounds, ≥3:1 against adjacent colors. Outlines are never removed.

---

## 5. Typography

Three voices. Every text element on the site belongs to exactly one.

### 5.1 The Gallery face — display serif
A high-contrast, Times-class serif (the Gentle Monster / SSENSE precedent: monumental, editorial, free of irony). Prototype default: Times New Roman; production upgrade path: a licensed editorial serif (PP Editorial New class).
**Sets:** exhibition titles ("Collection 10 — Living/Room"), the gate invitation, Art Stories headlines, collection numerals, the homepage hero headline.
**Never sets:** prices, buttons, product names in commerce, navigation, forms, policies.

### 5.2 The Shop face — grotesque
One neutral grotesque, two to three weights (prototype default: Inter; upgrade path: Neue Haas / ABC Diatype class — the Camperlab voice). Uppercase at a single size for banners and grid chrome, per the Camperlab grid discipline.
**Sets:** everything functional — nav, buttons, prices, body copy, forms, policies, filters, badges, cart, checkout. Prices and dimensions use tabular lining numerals; a price is set at the same size as the product name, never amplified.
**This is the only voice allowed in commerce zones.**

### 5.3 The Sketch hand — accent
Hand-drawn lettering — preferably scans of the founders' actual handwriting (both are CAFA-trained; the hand is a brand asset), a hand-style font as fallback.
**Allowed:** exhibition-title flourishes, Art Stories marginalia, Kentridge sketch annotations on craft modules, the gate's invitation line ("Turn the knob.").
**Banned:** prices, buttons, policies, navigation, forms, product names in commerce — anything a user must read in order to buy.

### 5.4 Scale & setting rules

| Role | Size (desktop) | Rules |
|---|---|---|
| Gate / exhibition display | clamp(64px, 10vw, 128px) | Gallery face, cream on blue |
| Section headline | 40–56px | Gallery face |
| Banner type | 48–96px, uppercase, +0.04em | Shop face; may tilt 2–4° (§3.7) |
| Body | 16–18px, line-height 1.55, measure 60–70ch | Shop face, ink on white |
| Eyebrow / micro | 12px, uppercase, +0.08em | Shop face |
| Price | = product-name size | Shop face, tabular numerals |

Body text is never set below 15px, never in grey, never in the Gallery face or Sketch hand.

---

## 6. Imagery treatment

### 6.1 The prime rule
**The product is never surreal.** Surrealism happens *around* the product — in placement, scale, context and the motion of the world. Product imagery is never warped, melted, liquified, recolored, duotoned, glitched or motion-blurred. The joke is the object; the photography stays serious (`PHOTOGRAPHY-BRIEF.md` §3.4).

### 6.2 Cutout & collage rules
- Cutouts are masked only from standard sweep packshots (off-white `#FFFFFF–#F5F4F2`, per the photography brief).
- Edges are clean and hand-finished. No torn, ripped or rough edges — that is DICH's signature, not ours.
- On night grounds, a 1px star-cream hairline may separate a cutout's edge from the sky.
- Cutouts exist in night zones and editorial combines only. In commerce, products stay on the sweep.

### 6.3 Shadow rules
- **Floating (night zones):** one soft cool shadow per object, cast away from the moon as the single light source — offset 12–24px, blur 32–48px, Deep Night at 30–40%. One shadow per object; never two light sources.
- **Grounded (commerce):** the soft natural contact shadow of the packshot standard — no floating cutouts, no hard flash shadows (photography brief §3.1).
- **Graphic (banners):** sharp-edged German-Expressionist shadows are allowed on *type and graphic shapes only*, never on product photography.

### 6.4 Grain overlay spec
Monochrome charcoal noise tile, ≥256×256px, blend mode soft-light (fallback: overlay), static within the content (no screen-fixed shimmer). Opacity: **5% in night zones · ≤3% on editorial combines on white · 0% on commerce UI, product imagery in commerce, and body text.** Kentridge smudge frames are permitted at transitions only — above all at the seam.

### 6.5 Duotone rules
Duotone is allowed on editorial and campaign imagery inside night zones and Art Stories only: a two-color Night Blue (shadow) + Star Cream (highlight) treatment. **Product imagery is never duotoned. Campaign imagery in commerce zones stays full color** — in the shop, the only color on the page comes from the photography, never the UI.

### 6.6 Photography standards
Image capture, cropping and the packshot→on-body hover swap defer to `PHOTOGRAPHY-BRIEF.md` in full. The hover swap (200ms) is the only animation permitted on a product card.

---

## 7. Motion language

### 7.1 Stack and law
GSAP ScrollTrigger + Lenis, one shared clock for the whole page. Animate **transforms and opacity only** (`yPercent`, `xPercent`, `scale`, `rotate`) — never layout properties. Scroll-scrubbed scenes use `scrub: 1.2` — the difference between expensive and template.

### 7.2 Parallax speed ratios (scroll = 1.0)

| Layer | Ratio |
|---|---|
| Moon | 0.10 |
| Far stars | 0.15 |
| Near stars | 0.25 |
| Clouds | 0.35 |
| Far products | 0.50 |
| Near products | 0.70 |
| Foreground ornament | 0.85 |

### 7.3 The gate interaction (timed sequence)
1. **0ms — the turn.** Click (or tap) the knob: it rotates 80° over 400ms, `cubic-bezier(0.22, 1, 0.36, 1)`. The knob on the door is the actual KNOB hardware macro photograph (photography brief §3.4: shoot the doorknob like jewelry) — the gate is literally made of product.
2. **400ms — the door.** The panel swings open over 800ms, `power2.inOut`.
3. **1200ms — the threshold.** The camera passes through, scale 1.0 → 1.15 over 600ms, ease-in.
4. **≤2000ms — scroll unlocks.** The descent begins.

Hard limits: the gate is interactive within 1.5s of first paint; total passage ≤5s including hesitation; an always-visible "Enter the Gallery" text control and ESC key provide the alternative path; returning visitors (localStorage, 30 days) and deep links bypass to the opened-door state. No content is ever gated from crawlers.

### 7.4 Shooting-star behavior
One star every 12–20s (randomized), traveling 20–30vw in 700–900ms, `power1.out`, fading tail. Maximum one concurrent. Never within 24px of text or product. Night zones only. Off on mobile and under reduced motion.

### 7.5 Duration budgets
- UI state changes: 150–250ms · hover swaps: 200ms · banner/element entrances: ≤400ms.
- Nothing in a commerce zone exceeds 300ms. No ambient loop shorter than a 2s period. Gate total ≤2.5s of animation.
- **Performance is part of the art direction** (the Jacquemus lesson): LCP ≤2.5s, INP ≤200ms, CLS ≤0.1. Hero statically rendered; gate payload minimal; everything below the fold lazy.

### 7.6 Reduced-motion fallbacks
Honoring `prefers-reduced-motion`, plus a site-level "Reduce motion" toggle in the footer: gate → 200ms crossfade to the opened state; descent → static chapter compositions with crossfades; parallax, bob, twinkle and shooting stars off; hover swaps instant. Every piece of information available in motion is available at rest.

### 7.7 Mobile translation — compress, don't port
- Gate: single tap → vertical door-wipe, ≤1s.
- Descent: three static chapters with crossfades, or one muted ≤6s loop. **No pinned scroll scenes on phones.**
- Grid: 2-up. Navigation: a contextual dock at the foot of the screen, at the thumb (the Moncler pattern).
- All duration budgets halved. Test scrub and loops on mid-tier Android, not just desktop.

---

## 8. Zoned intensity

| Zone | Intensity | What that means concretely |
|---|---|---|
| **Entrance gate** | **Maximum** | The full night-sky render: knob interaction, moon, stars, grain, drift. The only moment the interface itself performs. Still bound by law: interactive ≤1.5s after first paint, one gesture to pass, always skippable. |
| **Homepage descent** | **High** | All five parallax layers live; Ernst scale compositions; shooting stars; scrub-driven; ends at the seam within ~400vh. |
| **Art Stories** | **High, at rest** | The dimension at reading pace: full night dressing, Mucha frames, Rauschenberg combines, duotone editorial imagery. Motion limited to grain and twinkle — the deep surrealist satellite, so the shop funnel stays light. |
| **Series banners / editorial modules** | **Medium** | Night-blue or white blocks; at most one floating cutout; tilted uppercase banner type allowed (2–4°); entrances ≤400ms; combines capped at three layers. |
| **PLP** | **Minimal** | The Camperlab grid on white: single-size uppercase grotesque, cut-out-feeling sweep packshots, visible prices. The only motion is the packshot→on-body hover swap. Cream hairlines permitted. |
| **PDP** | **Minimal** | White ground, giant imagery, accordions. One Kentridge-annotated craft module allowed; KNOB PDPs may add one scrubbed 360° reveal. Nothing else moves. |
| **Cart / checkout** | **Zero** | Pure utility: white, ink, Shop face. No ornament, no grain, no night sky, no animation beyond 150ms state changes. |
| **Nav / announcement / footer** | **Low** | Nav stays white, conventional and persistent through every theatrical moment — the torn-paper drama never costs the shopper their bearings or their bag. Announcement bar Night Blue; footer Deep Night with one Mucha hairline. |

---

## 9. Do / Don't

**Do**

1. Keep the shop white and the sky blue — the only crossing between them is the seam.
2. Let products float in the sky, and stand still in the shop.
3. Treat the knob as the site's compass: it opens the door, and its rosette ring marks the moon.
4. Keep one ordinary nav — Menu, Shop, Search, Bag — reachable at the most theatrical moment.
5. Say "Collection 10 — Now showing," never "New season drop."
6. Tilt banner type 2–4° when a moment needs tension — one tilted element per viewport.
7. Shoot the joke dead clean; the photography stays serious.
8. Land every descent on white within one viewport of the last star.
9. Remember returning visitors for 30 days — for them, the door is already open.
10. Make the gate one gesture: turn, open, through.

**Don't**

1. Never melt, warp, recolor, duotone or glitch a product. The object stays true; the world dreams.
2. Never set body text in grey — ink on white, cream on blue, nothing between.
3. Never set a price, a button, a policy or a form in anything but the Shop face.
4. Never let the night sky leak into cart or checkout.
5. Never put more than one oversized object in a viewport.
6. Never pin a scroll scene on mobile.
7. Never animate anything the shopper must read in order to buy.
8. Never use pure black — `#0E1B3D` is the darkest note.
9. Never add a second gradient, a fourth typeface, or sound.
10. Never keep anyone at the door longer than five seconds — and never without a visible way in.

---

## 10. Presenting this to the client

Walk the room in the order the visitor walks it: open the door first, fall through the sky second, land on the grid third — then leave behind the Do/Don't page. The pitch:

> The new PabePabe site is the Gallery+Store rebuilt as a place: you turn the knob on a giant door, drift down through a night-blue sky where the objects float like Chagall dreamers, and land on a calm white shop floor where those same objects stand still and sell. Every artist you named has one assigned job — Dalí floats the products, Ernst scales them, Mucha frames the exhibitions, Kentridge leaves the grain — so the surrealism is a system with rules, not decoration. And because the strangeness always happens around the product and never on it, the site can be as dreamlike as the gallery and as disciplined as the best shops on the internet at the same time.
