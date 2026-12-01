# Meridian-inspired Sendian homepage hero

## 04 / CAPABILITIES: the feature-card grid

Owner-directed clone of the reference's `g_feat_content_wrap` feature-card section onto the homepage's `04 / CAPABILITIES`, as a light surface reusing the `02 / OUR PHILOSOPHY` background. The six service rows that previously occupied the section became the six cards, so no capability copy was lost; `ServiceRow.astro` is no longer used on the homepage but still renders the services pages.

Measured from the live source (`meridian-stage.webflow.shared.676eb4d71.min.css` and the custom module at `meridian-custom-code-trymeridian.vercel.app/main.js`):

- Header: flex row, `align-items: flex-end`, `margin-bottom: 3.75rem`; heading max-width 43.125rem.
- Grid: two explicit columns (`grid-template-columns: 1fr 1fr`, `gap: var(--size--gutter)`) with `row-gap: 3.75rem`; cards alternate a `24.25rem` and `32.5rem` minimum height per column.
- Card: 10px radius, near-white surface, `padding: 1.25rem`, `overflow: clip`, header row of a 20px icon plus a mono uppercase label, copy capped at 16rem, and a visual filling the card absolutely behind the text.
- Heading reveal: lines split at render time, each `from { scale: 1.2, opacity: 0 }`, 1s, `cubic-bezier(.17,.25,.3,1)`, `stagger: .09`, `transform-origin: center top`, trigger `top bottom`, play once.
- Card reveal: `from { scale: 1.1, opacity: 0 }`, same easing, trigger `top bottom`.
- Parallax: `r-parallax-speed` 1 → `y: -0.6 * 8rem`, scrubbed `top bottom` → `bottom top`.

Implementation is vanilla JS plus CSS, no GSAP, ScrollTrigger, SplitText, or Swiper. The heading is authored as two explicit line spans (the reference's DOM ends up with explicit `.line` blocks too), each carrying `--i` for its 90ms stagger. One IntersectionObserver adds `is-in` to the head and each card; one rAF-throttled scroll listener writes `--parallax` for the card images.

Deliberate deviations:

- Sendian's light tokens on the philosophy surface (`#e8e0d5` paper, `#18201e` ink, `#f7f2ea` cards, `#8f4009` for the section link, which the site's `--accent` would have made unreadable on paper).
- The background is the `02 / OUR PHILOSOPHY` gradient-ASCII field, mounted a second time with the same options; without WebGL2 both sections keep their static radial gradient.
- Card visuals are Pexels photographs (see `public/licenses/pexels.md`) instead of the reference's proprietary product screenshots. They are reference-grade placeholders, not commissioned assets; two show third-party software interfaces and should be replaced before launch.
- No icon set: a 6px brand dot marks each card header instead of six new stroke icons.
- Card images are decorative (`alt=""`) because the card is a link whose text already names and describes the service.
- The image fades into the card surface and parallaxes within a clipped box, rather than filling the card edge to edge, because the photographs are darker than the reference's product screenshots.

Evidence: `capabilities-en-1440.png`, `capabilities-ar-1440.png`, `capabilities-en-390.png`, `capabilities-end-1440.png` (hand-off to the next section).

Not replicated: the reference's chart draw-on, count-up, floating UI layers and tag pills (they depend on its product UI). Not checked: real-device scrolling, exact easing parity against reference frames.

**Update:** the static circular SVG below describes the initial adaptation. It has now been replaced by a locally rendered procedural Three.js globe after deeper inspection and owner approval. See [HERO-RUNTIME-ANALYSIS.md](HERO-RUNTIME-ANALYSIS.md) for the full source breakdown and current implementation/verification. The original comparison captures remain historical evidence; `sendian-globe-desktop.png` and `sendian-globe-ar-mobile.png` show the updated globe.

## Authorized scope

The owner confirmed authorized reproduction of https://trymeridian.com/ and approved changing both existing Sendian homepage heroes in this working copy, local-only. The selected design was the **dark Sendian interpretation**, using existing Sendian content/assets/components. No publishing, tunnels, uploads, external submissions, analytics activation, or remote services.

Route map: reference `/` (hero only) → existing `/en/` and `/ar/`. All lower sections and the existing header remain unchanged. No new public routes.

Implementation ownership:
- `src/components/home/HeroSection.astro`: shared bilingual hero markup and scoped responsive styles.
- `src/styles/site.css`: remove superseded global hero rules only (previous banner removal remains intact).
- `tests/browser_check.py`: hero regression checks alongside existing browser/accessibility tests.

## Reference observations and substitutions

Source observed at scroll position 0, normal settled state, with 1440×1000, 768×1000, and 375×900 CSS-pixel viewports. Desktop uses left-aligned compact headline, paired actions, a large circular animated canvas, floating query/analysis cards, vertical guide lines, and a grey-to-orange backdrop. Tablet/mobile stack copy above the visual. The source canvas and sample query/metrics change with time, not scrolling. Header/announcement behavior and sections below the hero are out of scope.

Substitutions: existing dark ink/copper tokens instead of the light theme; existing Sendian heading/body font stacks (system fallbacks, no downloaded fonts); existing bilingual copy and local portfolio/contact links; a static circular crop of `/assets/hero.svg` instead of the animated canvas; Sendian service labels instead of queries/performance metrics; no motion library. Mobile keeps the whole composition in bounds rather than reproducing the reference's clipped globe. Arabic mirrors layout and text direction, not the emblem geometry.

Assets: existing `public/assets/hero.svg` (1200×800 SVG, cover-cropped into a circle) and `public/assets/mark.svg` (existing approved emblem, displayed 24×24). Neither file was altered. Existing `ActionLink.astro` renders the local CTAs. No reference assets, fonts, code, bundles, or third-party scripts were imported.

## Comparison evidence

All captures are at scroll 0, no menus open, normal state:
- `source-desktop.png`: 1440×1000 CSS viewport (T3 raster capture scaled to 1280×889).
- `source-tablet.png`: 768×1000.
- `source-mobile.png`: 375×900.
- `sendian-desktop.png`, `sendian-ar-desktop.png`: 1440×1000.
- `sendian-tablet.png`: 768×1000.
- `sendian-mobile.png`, `sendian-ar-mobile.png`: 375×900.

Local screenshots were visually inspected against the source at matching CSS viewport sizes. This is an approved dark adaptation, not a pixel-identical clone. Source captured through T3 preview; local captures used agent-browser after T3 local screenshot frames were unavailable.

## Verification

- `npm run check`: 0 errors/warnings/hints.
- `npm run build`: 80 pages; integrity scan passed.
- `npm test`: 26 passed.
- `uv run --with playwright python tests/browser_check.py`: 68 browser/accessibility checks passed, including both locales at 320, 375, 390, 768, 1024, 1440px; hero assets/actions/panel bounds; desktop reading direction; keyboard focus and Enter navigation; existing mobile menu, reduced motion, no-JS fallback, and axe-core checks. No browser errors or failed local network requests. See `verification/browser-check.json` and updated full-page screenshots.
- Hero ESLint/Prettier checks and `git diff --check` passed.

The first test attempt lacked a compatible Playwright browser; Chromium was installed in the local user cache. A subsequent test race was fixed by awaiting completed destination loads after CTA navigation; final suite passed. Python Playwright was run through uv, without changing project dependencies/lockfiles.

Preview (already running on loopback): http://127.0.0.1:4400/en/ and `/ar/`.
Rebuild/restart: `npm run build && PORT=4400 npm run preview` (stop any existing server on that port first).

**Header update (owner-requested extension):** `src/components/layout/SiteHeader.astro` and `src/styles/site.css` now also reproduce the reference's header design/animations with Sendian colors and fonts: a rounded pill nav container with a 1px `var(--orange)` border, hover/focus text-roll on menu links (dual stacked labels, 0.3s `cubic-bezier(.17,.25,.3,1)`, duplicate `aria-hidden`), a solid `var(--accent)` pill CTA, and (initially) the reference's scroll-scrubbed emblem rotation, which the owner has since asked to remove — the mark in the header is static now. Existing nav items, bilingual language link, current-page accent, mobile menu toggle/Escape behavior, skip link, and axe checks unchanged. Verified: check/build/lint, 27 unit tests, 92 browser checks; hover roll, pill border, CTA fill, and rotating emblem observed in real-browser captures (`/tmp/sendian-nav-hover.png`). Not replicated: the reference's announcement banner (no Sendian announcement content exists), dropdown submenus (Sendian has none), and its Formular fonts.

Not checked: Safari/Firefox, real-device or screen-reader testing. Private fixture content, mock enquiries, and non-indexable preview safeguards remain; no production readiness claim.

**Selected-work slider clone, second pass (owner correction):** the first pass approximated the source. The owner then asked for the layout, components, buttons, spacing and heading placement to match trymeridian.com exactly, keeping only Sendian's palette. `src/components/home/WorkSlider.astro` was rebuilt against live measurements at 1440×900 (`docs/design-references/trymeridian-com/work-slider-source.png`).

Measured source values now reproduced:
- Section padding-block 68px (48px under 1024), content width min(100%, 1600px) with the site gutter.
- Header: 456px-wide heading, `clamp(2.5rem, 3.47vw, 3.125rem)` (50px at 1440), weight 400, line-height 1.1, tracking −0.05em, 60px gap to the strip.
- Strip: 20px gaps, two cards per container width, centred active card with both neighbours bleeding to the viewport edges (the source's centred Swiper loop).
- Card: image frame `aspect-ratio 690/384`, 8px plate inset at the top and start (source `#EFF0F0` → Sendian `--graphite`), radius 10px (4px on mobile), content 40px below the image (24px mobile), card title 400 weight, `clamp(1.5rem, 2.38vw, 2.145rem)` (34px at 1440), −0.05em, and a 12px meta row with the source's 6px accent square between entries.
- Arrows: 40×40, radius 10, 20×20 stroke icons, absolutely placed at the container edges on the card-title row (`image height + 40`), hidden below 1024px and without JS.
- CTA: centred below the strip, 43px tall, radius 10, 10px/20px padding, 16px text, `margin-top` 60px.

Behaviour: the strip starts on a second copy of the list so a card peeks on both sides; scrolling wraps by one copy so the loop has no seam; the centred card keeps full-strength copy while neighbours fade (the source hides theirs behind its parallax); images keep a small parallax; pointer drag scrolls; RTL mirrors the strip and flips the arrow icons; reduced motion drops the parallax; without JS the heading is visible, the arrows are hidden and the strip is a plain scroller.

Known deltas: Sendian's own fonts, colours and bilingual copy (no Formular, no orange #F75D00, no client logos); no per-slide pagination (the source hides its dots on desktop); scroll uses native snap instead of Swiper; the "01 / SELECTED WORK" eyebrow was removed on the owner's direction (the source header carries the title only); the source's marketing line under the heading has no Sendian equivalent.

Headline: the section now reads "Sendian makes the idea do the selling." / "سنديان تجعل الفكرة هي التي تبيع." (owner-chosen from three Meridian-cadence options). It names the agency, states the outcome instead of the craft, continues the hero's "One idea. Every medium." thread, and renders as exactly two lines in the 456px column at every width measured, matching the source's two-line heading block. The source's own marketing line has no Sendian equivalent and was not copied.

Verified: `npm run check` 0 diagnostics, build 80 pages, `npm run lint` clean, 28 Node tests, 146 browser/accessibility checks (added: centred resting card, faded neighbour copy, mobile arrows hidden, no-JS arrows hidden and heading visible). Captures: `work-slider.png` (1440 EN), `work-slider-ar.png` (1440 AR), `work-slider-390.png` (390 EN).
