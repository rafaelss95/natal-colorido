import { requiredElement } from "#scripts/elements.ts";

const lazyImageSelector = 'img[loading="lazy"]';
const scroller = requiredElement<HTMLElement>('[data-part="scroll-root"]');
const book = document.querySelector('[data-part="book"]');
const lazyImageSections = new Set<Element>();
function loadSectionImages(section: Element): void {
  for (const image of section.querySelectorAll<HTMLImageElement>(lazyImageSelector)) {
    if (!image.checkVisibility()) {
      continue;
    }
    image.loading = "eager";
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
  { root: scroller, rootMargin: "0px 0px 25% 0px" },
);

for (const image of document.querySelectorAll(lazyImageSelector)) {
  const section = image.closest("section");
  if (section == null || (book != null && section.contains(book))) {
    continue;
  }
  lazyImageSections.add(section);
}
for (const section of lazyImageSections) {
  imageObserver.observe(section);
}
