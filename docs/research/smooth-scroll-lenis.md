# Which reference site uses Lenis?

Date: 2026-12-01. Scope: the sites cloned into this project, plus this repo itself.

## Verdicts

| Site | Lenis? | Evidence |
| --- | --- | --- |
| https://trymeridian.com/ | **Yes**, bundled in their custom script | runtime: `<html class="… lenis">`, `window.lenisVersion === "1.1.20"` |
| https://www.titangatequity.com/ | **Yes**, bundled in `app.js` | runtime: `<html class="… lenis lenis-stopped …">`, `window.lenisVersion === "1.3.11"` |
| https://webfolio-nuxtjs.vercel.app/home-main | No | GSAP **ScrollSmoother** instead: `ScrollSmoother.get()` truthy, `#smooth-wrapper` present, `lenisVersion` undefined |
| This repo (`new.sendianmedia.com`) | No | `grep -ri lenis package.json package-lock.json src` → no matches; scrolling is CSS `html { scroll-behavior: smooth }` |

## How this was established

Two independent checks, because a string match alone is not proof:

1. **Runtime markers** in a real browser at 1440×900 after load: `document.documentElement.className` (Lenis adds `lenis`, `lenis-smooth`, `lenis-stopped`), `window.lenisVersion` (Lenis assigns it when the library initialises), `window.ScrollSmoother.get()`, and `#smooth-wrapper`.
2. **Bundle inspection** of the scripts each page actually loads.

### trymeridian.com

- Page HTML loads jQuery, Webflow `.schunk` bundles and Swiper only; no Lenis script tag.
- The scroll library comes from their Webflow custom-code bundle `https://meridian-custom-code-trymeridian.vercel.app/main.js` (~771 KB, referenced inline).
- Runtime after load: `html.className` contains `lenis`; `window.lenisVersion` is `1.1.20`.

### titangatequity.com

- `<html>` contains a **commented-out** CDN tag for `studio-freight/lenis@v0.2.26` and some commented `new Lenis({ duration: 1.1 … })` sample code. That is dead code and not the source of the behaviour.
- The live library is inside the active bundle `https://titangate-equity.vercel.app/scripts/app.js` (228,267 bytes): `window.lenisVersion="1.3.11"`, `data-lenis-prevent`, `data-lenis-prevent-touch`, `data-lenis-prevent-wheel`, and the `lenis-smooth` class manager.
- Runtime after load: `<html class="w-mod-js w-mod-ix lenis lenis-stopped fonts-loaded">`.

### webfolio-nuxtjs.vercel.app

- Loads `gsap.min.js`, `ScrollTrigger.min.js`, `ScrollSmoother.min.js` and `/assets/js/smoother-script.js`, whose whole body is:
  `gsap.registerPlugin(ScrollTrigger, ScrollSmoother); ScrollSmoother.create({ smooth: 2, effects: true });`
- No `lenis` string in the HTML, in `smoother-script.js`, or as a runtime global.

## Notes for this project

If Sendian ever wants smoothed scrolling, Lenis is MIT-licensed (`darkroom.engineering/lenis`) and would be a single dependency plus a rAF loop, gated behind `prefers-reduced-motion`. The two cloned sites prove the pattern but neither implementation is copyable as-is: Meridian ships it inside a proprietary Webflow custom bundle, and TitanGate's active copy is minified into a 228 KB vendor file.

## Implemented in this repo (2026-12-01)

- Dependency: `lenis@^1.3.30` (MIT), imported dynamically so it only downloads when it actually runs.
- `src/scripts/smooth-scroll.ts`, wired from `src/components/layout/BaseLayout.astro`.
- Configuration mirrors trymeridian.com's bundle (`main.js`):
  `new Lenis({ lerp: 0.1, wheelMultiplier: 1, infinite: false, gestureOrientation: 'vertical', smoothWheel: true, syncTouch: false, anchors: true })` driven by a `requestAnimationFrame` loop.
- The reference starts Lenis only on `(pointer: fine)` and restarts on resize; that is kept. Added on top of it: Lenis stays off under `prefers-reduced-motion`, and turns itself off if the pointer or motion preference changes.
- `html[data-smooth=on] { scroll-behavior: auto }` in `site.css` stops the CSS smooth-scroll from fighting Lenis.
- Lenis owns the scroll target, so a native `window.scrollTo` / `scrollIntoView` jump was being dragged back to the previous position. The script now listens for native scroll deltas and re-syncs Lenis with `scrollTo(y, { immediate: true, force: true })`, keeping programmatic jumps authoritative.
- Bundle cost: a 22 KB `lenis.<hash>.js` chunk, desktop fine-pointer only.

Verified: `npm run check` clean, `npm test` 28/28, `npm run lint` clean, browser suite 168 checks — new assertions that Lenis starts and tags `<html class="lenis">`, that wheel scrolling is eased, that a programmatic jump is not dragged back, and that reduced motion keeps it off. Also re-verified by hand that the marquee, the rotating emblem, the work slider, the emblem's offscreen pause and the skip-link anchors all still work with Lenis running, and that a touch/coarse-pointer context does not start it.
