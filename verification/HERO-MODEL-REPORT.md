# Hero model replacement — local preview

The English and Arabic homepages now use the supplied `docs/design-references/sendian-media-thumbnail.glb` instead of the procedural particle sphere. The source file is unchanged; Vite emits only the referenced binary as a hashed local asset, not the reference documentation directory.

## Implementation

- `src/components/home/HeroModel.astro`: lazy loading, localized interaction labels, and the existing Sendian mark as the no-JS/WebGL/load-error fallback. Removed circular globe backgrounds.
- `src/scripts/hero-model.ts`: original model geometry and transmissive glass material, normalized framing, locally generated copper studio reflections, pointer drag/inertia, hover lighting, keyboard rotation, Enter/Space pause, reduced-motion handling, offscreen/document visibility suspension, and GPU resource disposal.
- The emblem is not mirrored in Arabic; its layout position follows RTL. Existing hero copy, heading size, actions, and service panel remain.
- Chromatic dispersion is disabled for the copper-only treatment. Rendering is capped at 512 pixels on the longest edge, and the transmission buffer is half resolution to limit GPU cost.
- `scripts/serve.mjs` recognizes `model/gltf-binary`.
- No dependency added, HDR download, remote model request, deployment, or live integration.

## Verified

- `npm run check`: zero errors/warnings.
- `npm run build`: 80 pages; preview integrity scan passes. Vite reports the model runtime chunk exceeds 500 kB.
- `npm test`: 28 passed, including actual GLB parsing, centering, dimensions, unchanged vertex count, retained glass properties, and rejection of empty geometry.
- `npm run lint`: passes.
- `TEST_PORT=4418 uv run --with playwright python tests/browser_check.py`: 143 browser/accessibility checks passed. A separate test port avoided collisions with other local test runs.
- Browser checks compare the served GLB bytes with the supplied file; verify WebGL drawing, pause/resume, keyboard/pointer rotation, responsive EN/AR rendering, context loss, blocked WebGL, failed GLB loading, no-JS fallback, offscreen suspension, reduced motion, and no model download on non-home routes.
- Evidence: `hero-model-desktop.png`, `hero-model-en-mobile.png`, `hero-model-ar-mobile.png`, and `browser-check.json` in this directory.

## Limits

The GLB is 512,896 bytes. The lazy model runtime is approximately 570 kB raw / 143 kB gzip, including Three.js and its GLTF loader. Cold glass shader compilation is heavier than the previous sphere.

A local headless Chromium sample used ANGLE/SwiftShader software rendering, not a hardware GPU. A short animation sample improved from approximately 2.8 to 6.6 frames/second after the render-budget changes; this is not a real-device performance benchmark or a claim of smooth playback. Real-device hardware GPU, Safari, Firefox, assistive-technology, and production-network performance remain unverified. This remains a private development preview, not a production-ready release.
