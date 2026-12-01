# GradientASCII backdrop — Philosophy section

Owner-supplied background for the homepage "02 / Our philosophy" section (`src/components/home/PhilosophySection.astro`).

## Provenance

- Source: the GradientASCII component from React Bits by David Haz (https://reactbits.dev), supplied by the owner as `source-brief.txt`.
- License: MIT + Commons Clause v1.0 (`LICENSE.md`, shipped at `public/licenses/react-bits-LICENSE.txt`). Used inside this website only; the component itself is not resold or redistributed as a component.
- The component is React. This project is Astro with no React integration, so it was ported to plain TypeScript at `src/scripts/gradient-ascii.ts`: the vertex/fragment shaders, atlas builder, framebuffer helpers and render loop are unchanged; the React refs/props became a `mountGradientAscii(container, canvas, options)` function that returns a dispose callback. The port is typed for this repo's strict tsconfig (`noUncheckedIndexedAccess`), which is why uniform lookups go through a small `at()` helper.

## Wiring

- A `[data-ascii]` canvas sits in `.philosophy-glow`, behind a `z-index: 1` copy column.
- The module is imported dynamically only when the section is within 300px of the viewport, so the homepage does not pay for it on first paint (built chunk: 21 kB, homepage only).
- `data-glow="live"` is set once WebGL2 starts; CSS fades the canvas in over 1.2s.
- Fallbacks: without JS, without WebGL2, or after `webglcontextlost`, `data-glow` stays absent and the section keeps its static radial gradient. The component itself pauses when scrolled out of view or when the tab is hidden, and freezes its animation under `prefers-reduced-motion`.
- Canvas is masked (`transparent 12% → opaque 58%`) so the field rises from the lower half and the headline sits on clean ink.

## Settings

Owner-tuned values, matching the React Bits control panel they supplied (light colors + orange):

```ts
colors: ['#ffffff', '#ffffff', '#c5630c'],
shape: 'horizon', characters: ' =+xX0S8#@', cellSize: 18,
density: 0.8, glyphOpacity: 0.5, flicker: 0.42, flow: 0.65,
gradientOpacity: 0.45, glow: 0.2, grain: 0.08,
lightMode: true,
```

Deltas from the owner's control-panel screenshot, owner-approved in two rounds:

- `shape: 'horizon'` as in the panel. In light mode its band lands in the upper half, behind the headline; the first attempt hid it with a mask and the owner asked for the horizon back, so the fix is transparency instead of masking.
- transparency raised well above the panel: `gradientOpacity` 0.97 → 0.45 and `glyphOpacity` 0.85 → 0.5. On paper the panel values read as a printed wall of characters; at 0.45/0.5 it is a warm grey-orange texture the dark copy sits over.
- the third ramp colour is Sendian's `--orange` `#c5630c` rather than the panel's `#f97316`, keeping the glow in the brand palette.
- the mask only softens the top edge (`transparent 0% → opaque 18%`) so the horizon is not cut off by the section boundary.

Tuning knobs: `gradientOpacity`/`glyphOpacity` for overall transparency, `scale` to move the horizon line, `density` for how much of the grid fills in.

## Section palette

The Philosophy section keeps its original light treatment (paper `#e8e0d5`, ink text, `#8f4009` for the em line) and no longer uses the dark variant tried first. `lightMode: true` makes the gradient a warm wash with characters a shade darker, which is why the field reads as printed texture rather than a screen glow.

## Checks

`npm run check` 0 diagnostics, build 80 pages, `npm run lint` clean, 28 Node tests, 150 browser/accessibility checks. New browser assertions: the backdrop reaches `data-glow="live"` with a sized canvas, the copy column stays above the backdrop, the no-JS page keeps the static gradient, and a blocked-WebGL2 context falls back instead of showing an empty canvas.

## Captures

- `philosophy-en-1440.png`, `philosophy-ar-1440.png` (RTL), `philosophy-en-390.png`.

## Not verified

Safari/Firefox WebGL2 behaviour, low-end mobile GPU frame rate, and screen-reader exposure of the decorative canvas (it is `aria-hidden`).
