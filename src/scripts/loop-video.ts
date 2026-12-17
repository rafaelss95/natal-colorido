import { requiredElement } from '#scripts/elements';

const VISIBLE_RATIO = 0.4;
const reducedMotionQuery = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
const scroller = requiredElement<HTMLElement>('[data-part="scroll-root"]');

for (const loopVideo of document.querySelectorAll<HTMLElement>('[data-part="loop-video"]')) {
  const video = loopVideo.querySelector<HTMLVideoElement>('[data-part="loop-video-media"]');
  const toggle = loopVideo.querySelector<HTMLButtonElement>('[data-part="loop-video-toggle"]');
  if (video == null || toggle == null) {
    continue;
  }
  followVideo(video, toggle);
}

function followVideo(video: HTMLVideoElement, toggle: HTMLButtonElement): void {
  const playback: VideoPlayback = { shouldPlay: !reducedMotionQuery.matches, toggle, video };
  const playbackRatio = Number(video.dataset.playbackRatio ?? 1);
  video.defaultPlaybackRate = playbackRatio;
  video.playbackRate = playbackRatio;
  video.addEventListener('click', () => {
    togglePlayback(playback);
  });
  video.addEventListener('pause', () => {
    showPlaybackState(playback);
  });
  video.addEventListener('play', () => {
    showPlaybackState(playback);
  });
  toggle.addEventListener('click', () => {
    togglePlayback(playback);
  });
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) {
          video.pause();
          continue;
        }
        if (playback.shouldPlay) {
          playVideo(playback);
        }
      }
    },
    { root: scroller, threshold: VISIBLE_RATIO },
  );
  observer.observe(video);
}

function isInterruptedByPause(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

function playVideo(playback: VideoPlayback): void {
  playback.video.play().catch((error: unknown) => {
    if (isInterruptedByPause(error)) {
      return;
    }
    playback.shouldPlay = false;
    showPlaybackState(playback);
  });
}

function showPlaybackState({ toggle, video }: VideoPlayback): void {
  const isPlaying = !video.paused;
  const label = isPlaying ? toggle.dataset.pauseLabel : toggle.dataset.playLabel;
  toggle.toggleAttribute('data-toggled', isPlaying);
  if (label == null) {
    return;
  }
  toggle.setAttribute('aria-label', label);
  toggle.dataset.tooltip = label;
}

function togglePlayback(playback: VideoPlayback): void {
  playback.shouldPlay = playback.video.paused;
  if (playback.shouldPlay) {
    playVideo(playback);
    return;
  }
  playback.video.pause();
}

type VideoPlayback = { shouldPlay: boolean; toggle: HTMLButtonElement; video: HTMLVideoElement };
