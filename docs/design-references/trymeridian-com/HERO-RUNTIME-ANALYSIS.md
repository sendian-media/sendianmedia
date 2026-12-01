# Reference hero: runtime and component analysis

Reference: https://trymeridian.com/ . Inspected live DOM, computed styles, loaded resource inventory, public stylesheet, and public custom bundle on 2026-11-30. This report supersedes the earlier screenshot-only assumption that the globe could be represented by a circular image. No application code changed during this investigation.

## Primary evidence

- Canvas: `canvas#sphereCanvas.home_hero_sphere_canvas[data-select="canvas"]`, runtime `data-engine="three.js r179"`; `window.__THREE__` is `179`.
- Controller mount: `[data-component="sphere"]`.
- Public custom bundle: https://meridian-custom-code-trymeridian.vercel.app/main.js . Observed response 200, 771,262 text characters; this includes bundled libraries and unrelated site features, not just the hero. No source-map URL was present at the end of this response.
- Stylesheet: https://cdn.prod.website-files.com/687d383c5c43a806fd4cd9cd/css/meridian-stage.webflow.shared.676eb4d71.min.css .
- Webflow classes/CMS markup and Webflow runtime scripts identify the site platform. This is not a React or Framer hero.
- GSAP banner reports 3.13.0. CustomEase and GSAP's ticker/timelines are used by the custom application. Other site-wide plugins should not be mistaken for hero requirements.

Downloaded source was inspected only as reference evidence in browser memory. Its implementation has not been copied into Sendian.

## Is there an original globe asset to download?

**No model/image/texture asset is used by this globe implementation.** The inspected scene constructs its geometry and shaders procedurally. No GLB/GLTF, OBJ, FBX, HDR environment, image texture, video, or globe JSON asset is loaded by that scene. The resource inventory corroborated the procedural scene code.

The `fallback-img.avif` visible in the network inventory belongs to the case-study carousel below the hero; it is not a globe fallback. The AI-provider logos and mentioned-company logos inside prompt cards are real image assets, but do not form the globe. The current hero contains 21 CMS prompt records. No such logos are needed for Sendian's own service-card overlay.

Reusing the original *appearance* therefore requires implementing the procedural renderer, not downloading a model or rotating a flat image. Reusing the exact original implementation would require a supplied standalone source component and its dependency rights; importing the entire production bundle is inappropriate because it also contains unrelated forms, navigation, analytics-adjacent site logic, and page-specific initialization.

## Scene construction

- Three.js revision 179 (`0.179.x` family), transparent antialiased WebGL canvas.
- Perspective camera: 60° field of view, near 0.1, far 200, position `(0, 0, 6)`; aspect follows container size.
- Scene group: an invisible sphere used for raycasting plus an instanced particle mesh.
- Invisible sphere: radius 3, 64 width segments, 32 height segments; transparent, opacity zero, double-sided, depth writing off. It is not the visible shaded ball.
- Visible particles: **2,200** instances of a **0.125 × 0.125** plane. One shared plane geometry and shader material, with instance transforms.
- Distribution: Fibonacci sphere (golden-angle spacing). Each plane is positioned on radius 3 and oriented outward along its local surface normal. Their perspective distortion creates the oval rings near the globe edges.
- Random highlighted fraction: **7.5%** (about 165 instances on average, not a fixed selected count). This is reseeded using runtime randomness, so exact highlighted dots differ on reload.
- Base particle color: `#F75D00`.
- Custom fragment shader draws antialiased circular outlines and filled highlighted discs from UV coordinates, rather than sampling a ring texture.
- Ring shader parameters: normalized radius 0.8, thickness 0.1. These are shader-space values, not scene-unit dimensions.
- Depth test and depth write are disabled on the particle material. Do not replace this automatically with an opaque physically lit sphere: that would change how rear-facing particles contribute to the effect.
- Pixel ratio: 1 for DPR 1, otherwise 2 at initialization; size/camera aspect updated by ResizeObserver. The inspected resize handler recomputes a scale field but does not itself reapply pixel ratio.

## CSS layers are essential

The apparent metallic/dark ball is a combination of CSS and the transparent WebGL particles:

1. `.home_hero_sphere_background`: circular gradient from orange `#F97D33` to light grey `#EFF0F0` at 52%, with a large white outer glow (`0 4px 54px 40px`, 75% white).
2. `.home_hero_sphere_highlight`: radial black-to-white gradient centered at 35%/35%, `mix-blend-mode: luminosity`, plus a similarly sized white inset glow.
3. `canvas.home_hero_sphere_canvas`: transparent, circular clipped, `mix-blend-mode: lighten`.
4. Absolutely positioned CMS cards above the canvas.

No evidence of a conventional textured/metallic mesh, HDR lighting rig, bloom postprocessing, or imported 3D material was found in this globe setup. Omitting the CSS layers would not reproduce its visible result.

## Motion and interactions

### Continuous sphere motion

- GSAP ticker drives a frame callback, which updates the group and renders the scene.
- Idle rotation configuration: `0.00018`; hovered rotation configuration: `0.0001`, multiplied by ticker delta in the inspected update path. GSAP supplies delta in milliseconds, so the nominal rates correspond to approximately 0.18 and 0.10 radians/second, respectively. These are code-derived estimates, not measured frame traces.
- Pointer enter/leave smoothly changes auto-rotation speed. Opening a prompt animates the speed to zero; closing resumes the hover speed.
- The vertex shader uses animated 3D simplex noise: spatial scale 0.5, time speed 0.2. Highlight scale uniform 4 and intensity 0.75 cause highlighted discs to pulse/enlarge. This is not merely rotating a fixed dotted texture.
- A raycast-derived local hover position adds nearby particle enlargement.

### Dragging

- Pointer-down starts dragging; pointer movement changes X/Y rotation.
- Sensitivity: 0.0025 radians per CSS pixel.
- Release retains angular velocity; damping multiplies velocity by 0.9 per frame.
- X rotation is clamped to ±0.45π (about ±81°).
- Highlighted-particle raycasts are suppressed while dragging or while a prompt is already open.

### Prompt cards

- 21 Webflow CMS prompt records; a shuffled order avoids simple consecutive repeats within a cycle.
- Autoplay initializes on the reference, including desktop, until hovering a highlighted dot switches desktop into manual mode. The manual-mode switch is gated above 991px; tablet/mobile retain autoplay behavior.
- Cards appear at the projected screen position of a highlighted particle in manual mode, not as WebGL meshes.
- Appearance: scale 0.8 → 1, opacity 0 → 1 over 0.5 seconds.
- Query text typewriter: approximately 1 second total, Unicode-aware character iteration, trailing cursor removed on completion.
- Header: light peach `#FDDFCC` to orange `#F75D00`, a conic-gradient border sweep rotating 360° over about 1 second, then a 0.2-second finishing transition.
- Header/body vertical reveal: 0.75rem → 0; standard short motion 0.2 seconds.
- Stats fade/stagger in; common duration 0.5 seconds and stagger setting 0.09.
- Autoplay dwell: 4 seconds after the reveal completes; not a strict four-second start-to-start cycle.
- Pointer-leaving a manually shown card closes it and releases the globe pause.

### Hero entry

The page fade and hero entrance are separate from sphere rotation: main/footer fade 0.5 seconds, then `[r-page-transition="heroEl"]` elements fade/translate from 2rem to zero over 0.5 seconds, staggered by 0.025 seconds. This is time-driven, not a hero scroll-scrub animation. Scroll-triggered orbit effects elsewhere on the page are separate components.

Common custom easing curves observed: `(0.17, 0.25, 0.30, 1)` for entrances and `(0.70, 0, 0.30, 1)` for the alternate ease.

## DOM/component structure

```text
page wrapper / grid-guide and gradient backdrop
├── header (separate existing site component)
└── main
    └── home_hero_section
        └── c-container
            └── home_hero_layout
                ├── home_hero_col
                │   └── home_hero_left_center
                │       ├── h1
                │       └── inner copy group
                │           ├── paragraph
                │           └── g_btn_group
                │               ├── primary CTA
                │               └── secondary CTA
                └── home_hero_col
                    └── home_hero_sphere_wrap [data-component=sphere]
                        ├── home_hero_sphere_background
                        ├── home_hero_sphere_highlight
                        ├── canvas#sphereCanvas
                        └── home_hero_prompts_cms_wrap
                            └── CMS list (21 prompt items)
                                └── tooltip
                                    ├── query header (provider icon + typed query)
                                    └── results card
                                        ├── Analysis label
                                        └── four stat columns
                                            ├── Visibility
                                            ├── Sentiment
                                            ├── Position
                                            └── Mentioned logos
```

## Responsive geometry and typography

At 1440×1000, scroll 0:
- Hero layout at x≈20, y=132, width≈1400, height=736.
- Desktop grid proportions 1:2; left column≈467px, right≈933px.
- Sphere 736×736 (`max-width:46rem`), aligned toward the trailing edge.
- Hero section height is `min(100svh,1000px)` in base CSS.
- Headline: Formular regular, approximately 49.97px / 54.96px (1.1), two lines, width≈427px. Body also Formular; mono face used for small metric labels.
- Prompt header/results widths 380px; corners 10px; header height 40px, result card≈104px.

At tablet/down the grid becomes one column with auto-height and generous top/bottom spacing. At 768px the sphere remains large under the copy. Small-phone CSS fixes sphere width to 30rem (480px) with a 4.5rem leading margin, intentionally clipping it beyond the viewport. This is different from the current Sendian adaptation, which keeps the circle within the viewport.

## Proposed Sendian integration

Keep the approved dark hero, existing Sendian copy/emblem, local actions, bilingual layout, and service-card meaning. Replace only the static globe artwork with an independently authored procedural Three.js component using the observed geometry/visual parameters, CSS compositing, rotation, hover response, and drag inertia. Use local bundled code; no CDN hotlink or production-bundle execution. Do not copy Meridian's demo metrics into Sendian.

Preserve a static no-WebGL/no-JS fallback. Add a visible pause control and keyboard rotation; stop autonomous animation under reduced motion and while offscreen/backgrounded. These are necessary accessibility/performance accommodations, not properties verified on the reference.

Licensing note: the inspected shader includes helper comments referencing Lygia/Prosperity/Patron licensing. Owner authorization for the website does not by itself establish rights to every upstream dependency. Independently implement the simple ring/disc and noise effects rather than copying those shader fragments or the minified bundle. Three.js itself is available under MIT; verify the chosen package/license before implementation.

## Verification limits

Engine version, geometry, shader parameters, controller logic, motion configuration, DOM layers, and desktop CSS were inspected directly. A pointer hover was exercised; full reference drag/motion/reduced-motion fidelity has not been independently instrumented frame-by-frame. Source minification obscures original module filenames; the tree above is observed DOM responsibility, not a claim about source file organization. No model assets, source code, or live integrations were added to Sendian during this investigation.

## Implemented after owner approval

The owner selected **Rebuild the 3D globe**. `/en/` and `/ar/` now render the procedural scene, without importing the reference's code or external assets:

- `src/components/home/ParticleGlobe.astro`: CSS sphere/shading/canvas layers, existing artwork fallback, bilingual 44px pause/rotation controls, near-viewport dynamic import.
- `src/scripts/hero-globe.ts`: independently authored 2,200-instance Fibonacci sphere, outward-facing planes, ring/disc shaders, stable 7.5% highlights, 60° camera at z=6, continuous rotation, hover proximity response, pointer drag/inertia, and one instanced draw per frame. A regression test guards against highlights correlating with Fibonacci longitude and disappearing onto the rear hemisphere.
- `src/components/home/HeroSection.astro`: mount the globe instead of the circular SVG, preserve Sendian copy/actions/card and provide a dark backing for the caption's contrast.
- `package.json` / `package-lock.json`: exact `three@0.179.1`, development-only `@types/three@0.179.0`, new geometry test included in `npm test`. Existing dependency versions were not upgraded; npm regenerated stale lock metadata/unused peer records.
- `public/licenses/three-LICENSE.txt`: distributed Three.js MIT attribution.
- `tests/hero-globe.test.mjs`, `tests/browser_check.py`: geometry/orientation/highlight distribution, real WebGL draws, pause/resume, keyboard rotation, pointer drag, offscreen suspension, reduced motion, context loss, blocked WebGL, no-JS fallback, responsive and RTL checks.

Native requestAnimationFrame supplies the timebase; GSAP was not added for a single continuous animation. Pausing freezes rotation and shader time; direct input still rotates the paused sphere. GPU work stops offscreen or when the document is hidden, DPR is capped at 2, observers/listeners and GPU resources are cleaned up. The globe module is not requested by non-homepage routes.

Intentional differences: a simple independently authored smooth wave field approximates the source's third-party simplex noise; highlights are stable rather than random per load; the glow is toned for Sendian's dark backdrop; mobile remains contained. The Sendian service card remains static and centered—no Meridian CMS prompts, typewriter/metric cycling, projected-dot popups, or invented performance data were added. Its hover pauses globe rotation. No exact pixel/motion fidelity claim.

Final checks: `npm run check` (0 diagnostics), `npm run build` (80 pages, integrity scan), `npm run lint`, `npm test` (27 passing), and `uv run --with playwright python tests/browser_check.py` (82 passing; Chromium). The browser suite catches console errors as well as page errors, so shader compilation errors cannot silently pass. Responsive coverage remains 320, 375, 390, 768, 1024, 1440px in both locales, plus existing axe-core tests. Source and local viewport captures are in this folder; updated full-page local captures and results are under `verification/`.

Bundle cost: before, shared script 4,694 bytes / 2,012 gzip. After, shared script unchanged; homepage loader 2,178 bytes / 1,093 gzip; lazy Three.js/globe module approximately 484,398 bytes / 120,156 gzip (measured from the built artifact before the final license-only addition). This is additional capability, not a claim of faster page load. No real-device FPS, Lighthouse, field Core Web Vitals, Safari/Firefox, or screen-reader testing was performed.

Preview remains http://127.0.0.1:4400/en/ and `/ar/`, started with `npm run build && PORT=4400 npm run preview`. Local-only, fixture content and mock contact flow remain; no deployment or external activation.
