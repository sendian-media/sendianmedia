/**
 * Smooth scrolling with Lenis, configured like the reference site
 * (trymeridian.com): lerp 0.1, wheelMultiplier 1, vertical gestures,
 * no infinite mode, native touch.
 *
 * Reference behaviour of `main.js`:
 *   new Lenis({ lerp: .1, wheelMultiplier: 1, infinite: false,
 *               gestureOrientation: 'vertical', normalizeWheel: false,
 *               smoothTouch: false }); rAF(raf)
 * It starts on `(pointer: fine)` and stops otherwise; here it also stops
 * under `prefers-reduced-motion`, which the reference does not check.
 */

const root = document.documentElement;
const finePointer = window.matchMedia('(pointer: fine)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

type LenisInstance = {
  raf: (time: number) => void;
  destroy: () => void;
  on: (event: 'scroll', handler: (instance: { scroll: number }) => void) => void;
  scrollTo: (target: number, options?: { immediate?: boolean; force?: boolean }) => void;
};

let lenis: LenisInstance | null = null;
let frame = 0;

async function start(): Promise<void> {
  if (lenis) return;
  const { default: Lenis } = await import('lenis');
  // The pointer or motion preference may have changed while loading.
  if (!finePointer.matches || reducedMotion.matches) return;
  lenis = new Lenis({
    lerp: 0.1,
    wheelMultiplier: 1,
    infinite: false,
    gestureOrientation: 'vertical',
    smoothWheel: true,
    syncTouch: false,
    // Anchor jumps stop clear of the sticky header.
    anchors: { offset: -96 },
  }) as LenisInstance;
  const loop = (time: number) => {
    lenis?.raf(time);
    frame = requestAnimationFrame(loop);
  };
  frame = requestAnimationFrame(loop);

  // Native scrolls (scrollTo, scrollIntoView, restored positions, our own
  // tests) must win over Lenis' internal target, otherwise it drags the page
  // back to where it was. Resync Lenis instead of fighting the jump.
  let driven = window.scrollY;
  lenis.on('scroll', ({ scroll }) => {
    driven = scroll;
  });
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      if (!lenis || Math.abs(y - driven) < 2) return;
      lenis.scrollTo(y, { immediate: true, force: true });
      driven = y;
    },
    { passive: true },
  );

  root.dataset.smooth = 'on';
}

function stop(): void {
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  lenis?.destroy();
  lenis = null;
  delete root.dataset.smooth;
}

function sync(): void {
  if (finePointer.matches && !reducedMotion.matches) void start();
  else stop();
}

sync();
reducedMotion.addEventListener('change', sync);
finePointer.addEventListener('change', sync);

let resizeTimer = 0;
window.addEventListener('resize', () => {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(sync, 200);
});
