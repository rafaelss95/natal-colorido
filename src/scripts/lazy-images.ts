import { requiredElement } from '#scripts/elements';

const LAZY_IMAGE_SELECTOR = 'img[loading="lazy"]';
const scroller = requiredElement('[data-part="scroll-root"]', HTMLElement);
const lazyImageSections = new Set<Element>();
function loadSectionImages(section: Element): void {
  for (const image of section.querySelectorAll<HTMLImageElement>(LAZY_IMAGE_SELECTOR)) {
    if (image.getClientRects().length === 0) {
      continue;
    }
    image.loading = 'eager';
  }
}

const imageObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) {
        continue;
      }
      imageObserver.unobserve(entry.target);
      loadSectionImages(entry.target);
    }
  },
  { root: scroller, rootMargin: '0px 0px 25% 0px' },
);

for (const image of document.querySelectorAll(LAZY_IMAGE_SELECTOR)) {
  const section = image.closest('section');
  if (section == null) {
    continue;
  }
  lazyImageSections.add(section);
}
for (const section of lazyImageSections) {
  imageObserver.observe(section);
}
