// Reveals elements once they reach the viewport.
// A scroll check instead of an IntersectionObserver: a jump (anchor, restored scroll,
// programmatic scrollTo) can move a section past the viewport between frames, and an
// observer then never fires, leaving the element invisible for good.
export function revealOnScroll(elements: HTMLElement[], add: (element: HTMLElement) => void): void {
  if (elements.length === 0) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    elements.forEach(add);
    return;
  }

  let frame = 0;
  const paint = () => {
    frame = 0;
    const limit = window.innerHeight * 0.9;
    for (const element of elements) {
      if (element.getBoundingClientRect().top < limit) add(element);
    }
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(paint);
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  schedule();
}
