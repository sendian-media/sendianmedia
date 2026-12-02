# TitanGate-inspired homepage elements

## Connected thinking: the benefits scroll scene

Owner-authorised reproduction of the `benefits-section` scroll scene on the homepage's `03 / CONNECTED THINKING` section, local-only. Sendian's own six channels and copy replace the reference's four investment claims, which would be untrue here.

Measured from the live source (`tge-staging.webflow.shared.63b49a1bd.css` plus the site's `/scripts/app.js`):

- `.benefits-left` is the tall scroll track and `.benefits-right` is `position: sticky; top: 0; height: 100lvh`, so the right-hand pair of boxes holds still while the titles scroll past. `.benefits-left-inner` pads `45vh` top and `65vh` bottom with a `65vh` gap between titles.
- Titles are `heading-4`: `3.8rem / 0.95 / -0.1rem`, weight 400, second line in `.gradient-text` (`linear-gradient(90deg, #898989, #494949)` clipped to the text).
- The counter is `sticky top: 3rem`, `height: 1em; overflow: clip`, rolling `y: -<index>em`, scrubbed between each title's `top bottom` and `center 50%`.
- Boxes are 25px conic-gradient corner brackets around an opaque inner panel; the bottom panel uses the darker stroke colour.
- Copy swaps are split into words. The top sentence fades out with `(word-1) * 22ms` and blinks in with `(word-1) * 32ms + 125ms`; the gradient sentence cannot use opacity because `background-clip: text` paints the parent gradient through descendant glyphs whatever their opacity, so each word is masked with the panel colour (`22ms` out, `32ms + 100ms` in).

Implementation is dependency-free vanilla JS plus CSS; no GSAP, ScrollTrigger, SplitText, or Lenis was added. Words are split at build time. One scroll listener drives both the active slide (each title's centre against the viewport centre) and the counter (`translateY(calc(var(--roll) * -1em))`), so the number lands on `01`–`06` exactly when a title centres.

Deliberate deviations:

- Sendian palette instead of the reference's black/grey: `--surface` panels, `--line`/`--fg` brackets, and an `--accent` → `--orange` gradient for the second title line and the bottom sentence.
- The reference's sticky full-height background photograph is dropped; there is no licensed asset for it and the ink background carries the scene.
- Mobile is a plain readable list instead of the reference's draggable `centered-slider`: no carousel dependency, all six channels readable, and the same markup serves no-JS and reduced-motion.
- The counter's `/ 06` total uses `--muted` instead of the reference's 15% opacity, which fails WCAG contrast (axe `color-contrast`, 1.54:1).
- Panel padding and the box title scale with viewport height (`clamp()`), because at a 1000px-wide, 800px-tall window the reference's fixed `3rem`/`2.5rem` collide the title with the sentence.

Not replicated: the reference's copy, background imagery, brand mark, and `1/4` counter length (Sendian has six channels). Not checked: real-device scrolling, exact easing parity against reference frames.

Evidence: `connected-en-1440.png`, `connected-ar-1440.png`, `connected-en-390.png` (list), `connected-cascade-1440.png` (mid-swap word cascade).

---

# TitanGate-inspired homepage ticker marquee

## Current refinement: white text and subtle card edges

The owner corrected the initial orange-text interpretation using a supplied screenshot. The current `/en/` and `/ar/` strips use plain white Sendian discipline labels centered in dark rectangular cards, not gradient text. Orange dots and the full-strip divider lines are removed.

Live reference inspection confirmed `.marquee-advanced__item-width` is a 1px-padded gradient frame: `linear-gradient(240deg, #080808 9%, #313131 45%, #000)`. The inner `.logo-cover` is opaque black. There is no border glow filter, box shadow, or pseudo-element animation: the faint directional highlight comes from the gradient showing around the inner card. Source dimensions are 17vw × 10vw on desktop, 34vw × 22vw on tablet, and 50vw × 34vw on phones. Relevant source stylesheet: https://cdn.prod.website-files.com/68e3c26f7edb22bc9e5314b2/css/tge-staging.webflow.shared.63b49a1bd.css .

`TickerStrip.astro` uses the same framing technique and proportions, with Sendian's ink background/font and white text instead of logos. Three repeated groups prevent a short five-term sequence exposing an empty trailing edge; repetitions are hidden from assistive technology. The wrap distance is measured from one complete group, with RTL-aware translation. Scroll-reactive drift remains; no-JS/reduced-motion mode wraps all five readable terms and live preference changes stop animation. `site.css` no longer contains obsolete ticker border/dot rules.

Verified: types/check, build (80 pages), lint, 27 Node tests, 122 browser/accessibility checks. Added responsive checks for white text without a gradient, 1px gradient frames without shadows, and hidden duplicate labels in both locales at six widths. Two initial browser runs hit the existing 4-second timeout budget while unrelated/reference GPU pages were active; closing the agent-owned reference and previous preview pages allowed the unchanged timeout budget to pass. No real-device or exact source-motion timing verification.

Current captures: `marquee-white-cards.png` (1440×600) and `marquee-white-cards-ar.png` (375×700), scrolled to 60px before the strip; `source-border-reference.png` is the owner's supplied reference screenshot. Earlier orange-gradient captures and implementation notes below are historical, superseded by this refinement.

## Authorized scope

The owner confirmed authorized reproduction of the titangatequity.com `marquee-advanced` logo-strip element and its animation, to be placed as the next section after the homepage hero, local-only. Content was changed by owner decision: the strip scrolls Sendian's own discipline terms (STRATEGY · DESIGN · DIGITAL · MEDIA · GROWTH with Arabic equivalents) instead of the reference's third-party client logos, whose trademarks Sendian cannot present as its clients. No publishing, tunnels, uploads, external submissions, or analytics activation.

Reference evidence: the owner-supplied page dump (`marquee-advanced__scroll` / `__collection` / `__item-width` structure, transform-driven translate, duplicated collection for seamless wrap). The reference animation is a scroll-reactive marquee: constant drift plus velocity and direction coupled to page scrolling.

## Implementation

- `src/components/home/TickerStrip.astro`: replaced the former static strip (same five term pairs, previously plain text) with the marquee. Doubled `ticker-group` track for seamless wrapping; `requestAnimationFrame` loop applying `translateX(-offset)` with modulo wrap; scroll delta accumulates velocity (0.012 factor), decays 0.9/frame, so scrolling accelerates and reverses direction; pauses offscreen and when the document is hidden; static single-group row without JS or under reduced motion.
- `src/styles/site.css`: removed superseded global `.ticker` rules; borders remain on the section.
- `tests/browser_check.py`: added checks — JS activation, continuous drift, scroll acceleration, direction reversal with scroll, reduced-motion static state, and no-JS static fallback. Existing overflow/axe suites cover both locales and six widths.

Motion is an independent vanilla-JS implementation of the observed behavior; no reference code, assets, or third-party marquee libraries were imported. No new dependencies.

## Verification

- `npm run check` 0 diagnostics; `npm run build` 80 pages, integrity scan clean; `npm run lint`; `npm test` 27 passing; browser suite 98 passing (includes new marquee checks, axe-core on /en/, /ar/, /en/work/, /en/contact/, both locales at 320–1440px).
- Real-browser captures: `marquee-desktop.png` (1440×1000, scroll 820) and `marquee-arabic.png` — gradient terms render, track offset mid-drift in both directions.

Not replicated: reference's client-logo imagery (substituted by owner decision) and its exact velocity tuning (coupling constants chosen by feel). Not checked: real-device testing, exact easing parity against live reference frames.

## Approach steps (`.process-section`) — second clone

Owner request: clone the reference's four-column manifesto strip (giant cropped numeral → dashed hairline → 40px icon → 32px title → gradient description) into the homepage "06 / OUR APPROACH" section, same CSS and motion, with Sendian content and five columns. Local-only.

### Reference anatomy (measured at 1440 and 390)

- `.steps-container`: full width, `padding-inline: 3rem`, `padding-bottom: 22rem`, `margin-top: -8rem`, flex column, `gap: 8rem`.
- `.global-grid`: 12 columns, `gap: 0.8rem`; each `.icon-column` spans 3 columns (326px at 1440). At ≤991 the grid becomes 6 columns and each column spans all 6 (single stack).
- Numerals: `.number-mask { height: 7vw; overflow-y: clip }` over `.step-number { font-size: 12vw; line-height: 1; font-weight: 500; letter-spacing: -0.3vw; margin-left: -0.5rem; color: #202020 }`. The mask crops the digits to roughly their top two thirds; mobile overrides are `15vw` mask / `22vw` type at ≤991 and `22vw` / `35vw` at ≤479.
- Rule: `.divider-line-short { height: 1px; border-bottom: 1px dashed #3f3f3f }` plus a `::after` gradient (`#141414 → #383838 29.81% → #111`) with `mix-blend-mode: multiply`.
- Column: `.icon-container { padding-top: 24px; row-gap: 8rem }` holding a `.step-icon` (2.5rem) and `.step-flex { gap: 3rem; padding-right: 8% }`.
- Type: `.body-large` = 32px/1.1, weight 400, `-0.01em` for both the title and the description; the description carries `.gradient-text { -webkit-text-fill-color: transparent; background-image: linear-gradient(90deg, #898989, #494949); background-clip: text }`.
- Motion: GSAP slides each numeral from `translateY(35%)` to `0` behind the mask; the digits are stamped by script and the stagger follows `--index` on `.number-mask`. No hover state on the columns.

### What was built

`src/components/home/ProcessGrid.astro` rewritten (same file, same `{ locale }` prop, still rendered by `src/pages/[locale]/index.astro`); the obsolete `.process-grid` rules left `src/styles/site.css`.

- Five equal columns (owner decision: keep all five Sendian process steps rather than merge or drop one), `gap: 0.8rem`, numerals at `10.5vw` so a five-column grid keeps the reference's number-to-column proportion instead of overflowing into the next column.
- Numerals are painted as generated content (`content: attr(data-n)` inside an `aria-hidden` mask) so the decorative digits stay out of the accessibility tree and out of contrast scoring; the reference's dark-on-black numerals measure 1.28:1 and would otherwise fail the site's axe gate.
- Reveal: numerals start `translateY(35%)` and rise to `0` behind the clipped mask, staggered 90 ms per column by an IntersectionObserver at 20% visibility; skipped entirely under `prefers-reduced-motion`, and without JS the numerals simply sit in place.
- The dashed rule keeps the reference's 1px dashed hairlines but drops the `mix-blend-mode: multiply` overlay: over the reference's video background it darkens the line, over Sendian's near-black panel it erases it.
- Descriptions reuse the site's own clipped prompt gradient from section 03 / CONNECTED THINKING — `linear-gradient(90deg, var(--accent), var(--orange))`, i.e. `#e8a365 → #c5630c` — instead of the reference's gray `#898989 → #494949`. Computed values were compared in-browser and match.
- Type scale: `clamp(1.3rem, 2.2vw, 2rem)` so titles and descriptions stay at the reference's 32px at 1440 while fitting the narrower five-column tracks.
- Icons are five original 24-unit line SVGs drawn for these steps (reticle, framed diamond, four-point star, linked nodes, rising trend); none of the reference artwork is reused.
- Responsive: 5 columns → 2 at ≤991 with the reference's `22vw` numerals and `15vw` masks → 1 at ≤600 with `35vw` / `22vw`, single stack like the reference's phone layout.
- RTL: numerals, titles and descriptions mirror by normal flow; the numeral's negative offset is `margin-inline-start`, so Arabic keeps the same bleed on the right edge.

### Verification

`npm run check` 0 diagnostics, build 80 pages, `npm run lint` clean, `npm test` 28/28, browser suite **178 checks** (up from 172; added numeral masking, staged reveal, gradient description, Arabic mirroring, reduced-motion and axe checks). Captures: `source-process-1440.png`, `source-process-390.png`, `sendian-steps-1440.png`, `sendian-steps-390.png`, `sendian-steps-ar-1440.png`.

Deviations: five columns instead of four (owner), `10.5vw` numerals, dashed rule without the multiply overlay, description gradient uses the site's own brand ramp (`#e8a365 → #c5630c`) rather than the reference's gray, section keeps Sendian's own heading instead of the reference's statement + subline (owner). Not verified: Safari/Firefox mask clipping, real-device rendering, and the reference's exact GSAP easing.

## Reuse on `/en/services/`

Owner request: apply the same steps section to the services page. That page already listed the identical five process steps, as a cloned Webfolio accordion inside its "Why choose us?" block, so the accordion was replaced by `<ProcessGrid locale={locale} />` (owner decision) instead of printing the stages twice.

- `src/components/sites/webfolio-nuxtjs/ServicesWhy.astro`: accordion markup and its reveal script removed; the masked Sendian-mark image and "Why choose us? / From first question to final measure." heading stay as the two-column intro, with the steps grid spanning the full container width below a hairline.
- `src/styles/sites/webfolio-services.css`: the 12 accordion rules and the RTL icon rule were removed and replaced by `.wfs .intro-steps` spacing/divider. Nothing else in that stylesheet changed.
- The component is styled by its own scoped CSS, so the copy inherits the page's Plus Jakarta Sans while the numerals keep the site heading font; the numerals' `#20252a` stays readable over the page's `#0f0f0f` panel.

Captures: `sendian-steps-services-1440.png`, `sendian-steps-services-390.png`.

Checks: `npm run check` clean, build 80 pages, lint clean, 28/28 unit, 178/178 browser checks. One browser run failed the pre-existing marquee direction assertion (known velocity-accumulator flake, unrelated to this page) and passed on rerun.
