import { requiredElement } from '#scripts/elements';

const reducedMotionQuery = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
const scroller = requiredElement('[data-part="scroll-root"]', HTMLElement);

class LoopPlayer {
  #shouldPlay = !reducedMotionQuery.matches;
  readonly #toggle: HTMLButtonElement;
  readonly #video: HTMLVideoElement;

  constructor(video: HTMLVideoElement, toggle: HTMLButtonElement) {
    this.#toggle = toggle;
    this.#video = video;
    const playbackRatio = Number(video.dataset.playbackRatio ?? 1);
    this.#video.defaultPlaybackRate = playbackRatio;
    this.#video.playbackRate = playbackRatio;
  }

  follow(): void {
    this.#video.addEventListener('click', () => {
      this.#togglePlayback();
    });
    this.#video.addEventListener('pause', () => {
      this.#showPlaybackState();
    });
    this.#video.addEventListener('play', () => {
      this.#showPlaybackState();
    });
    this.#toggle.addEventListener('click', () => {
      this.#togglePlayback();
    });
    const observer = new IntersectionObserver(
      (entries) => {
        this.#followVisibility(entries);
      },
      { root: scroller, threshold: 0.4 },
    );
    observer.observe(this.#video);
  }

  #followVisibility(entries: ReadonlyArray<IntersectionObserverEntry>): void {
    for (const entry of entries) {
      if (!entry.isIntersecting) {
        this.#video.pause();
        continue;
      }
      if (this.#shouldPlay) {
        void this.#play();
      }
    }
  }

  async #play(): Promise<void> {
    try {
      await this.#video.play();
    } catch (error) {
      if (isInterruptedByPause(error)) {
        return;
      }
      this.#shouldPlay = false;
      this.#showPlaybackState();
    }
  }

  #showPlaybackState(): void {
    const isPlaying = !this.#video.paused;
    const label = isPlaying ? this.#toggle.dataset.pauseLabel : this.#toggle.dataset.playLabel;
    this.#toggle.toggleAttribute('data-toggled', isPlaying);
    if (label == null) {
      return;
    }
    this.#toggle.setAttribute('aria-label', label);
    this.#toggle.dataset.tooltip = label;
  }

  #togglePlayback(): void {
    this.#shouldPlay = this.#video.paused;
    if (this.#shouldPlay) {
      void this.#play();
      return;
    }
    this.#video.pause();
  }
}

for (const loopVideo of document.querySelectorAll<HTMLElement>('[data-part="loop-video"]')) {
  const video = loopVideo.querySelector<HTMLVideoElement>('[data-part="loop-video-media"]');
  const toggle = loopVideo.querySelector<HTMLButtonElement>('[data-part="loop-video-toggle"]');
  if (video == null || toggle == null) {
    continue;
  }
  new LoopPlayer(video, toggle).follow();
}

function isInterruptedByPause(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}
