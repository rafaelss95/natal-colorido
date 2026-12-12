import { requiredElement } from '#scripts/elements.ts';
import { copy } from '#source/copy.ts';

const PLAYBACK_SPEED_RATIO = 0.65;
const VISIBLE_RATIO = 0.4;
const scroller = requiredElement<HTMLElement>('[data-part="scroll-root"]');
const video = requiredElement<HTMLVideoElement>('[data-part="paint-video"]');
const videoToggle = requiredElement<HTMLButtonElement>('[data-part="paint-video-toggle"]');
const reducedMotionQuery = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
let shouldPlay = !reducedMotionQuery.matches;

function showPlaybackState(): void {
  const isPlaying = !video.paused;
  const label = isPlaying ? copy.text.paintByNumberVideoPause : copy.text.paintByNumberVideoPlay;
  videoToggle.toggleAttribute('data-playing', isPlaying);
  videoToggle.setAttribute('aria-label', label);
  videoToggle.dataset.tooltip = label;
}

function playVideo(): void {
  video.play().catch(() => {
    shouldPlay = false;
    showPlaybackState();
  });
}

function togglePlayback(): void {
  shouldPlay = video.paused;
  if (shouldPlay) {
    playVideo();
    return;
  }
  video.pause();
}

const videoObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) {
        video.pause();
        continue;
      }
      if (shouldPlay) {
        playVideo();
      }
    }
  },
  { root: scroller, threshold: VISIBLE_RATIO },
);

video.defaultPlaybackRate = PLAYBACK_SPEED_RATIO;
video.playbackRate = PLAYBACK_SPEED_RATIO;
video.addEventListener('click', togglePlayback);
video.addEventListener('pause', showPlaybackState);
video.addEventListener('play', showPlaybackState);
videoToggle.addEventListener('click', togglePlayback);
videoObserver.observe(video);
