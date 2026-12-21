import { requiredElement } from '#scripts/elements';

const scroller = requiredElement<HTMLElement>('[data-part="scroll-root"]');
const revealObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) {
        continue;
      }
      entry.target.toggleAttribute('data-visible', true);
      revealObserver.unobserve(entry.target);
    }
  },
  { root: scroller, rootMargin: '-60px' },
);

for (const element of document.querySelectorAll('[data-reveal]')) {
  revealObserver.observe(element);
}
