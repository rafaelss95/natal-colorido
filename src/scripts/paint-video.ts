import { requiredElement } from "#scripts/elements.ts";

const VISIBLE_RATIO = 0.4;
const scroller = requiredElement<HTMLElement>('[data-part="scroll-root"]');
const video = requiredElement<HTMLVideoElement>('[data-part="paint-video"]');
const reducedMotionQuery = globalThis.matchMedia("(prefers-reduced-motion: reduce)");
function enableControls(): void {
  video.controls = true;
}

const videoObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (video.controls) {
        continue;
      }
      if (!entry.isIntersecting) {
        video.pause();
        continue;
      }
      video.play().catch(enableControls);
    }
  },
  { root: scroller, threshold: VISIBLE_RATIO },
);

if (reducedMotionQuery.matches) {
  enableControls();
}
videoObserver.observe(video);
