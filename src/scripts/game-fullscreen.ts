import { requiredElement } from '#scripts/elements';
import { finishes } from '#scripts/promise-outcome';
import { copy } from '#source/copy';

const fullscreenButton = requiredElement('[data-part="game-fullscreen"]', HTMLButtonElement);
const painting = requiredElement('[data-part="game-painting"]', HTMLElement);

function updateFullscreen(): void {
  const isFull = document.fullscreenElement != null;
  const label = isFull ? copy.text.gameFullscreenExit : copy.text.gameFullscreenEnter;
  fullscreenButton.toggleAttribute('data-toggled', isFull);
  fullscreenButton.setAttribute('aria-label', label);
  fullscreenButton.dataset.tooltip = label;
}

fullscreenButton.hidden = !document.fullscreenEnabled;
fullscreenButton.addEventListener('click', () => {
  const request =
    document.fullscreenElement == null ? painting.requestFullscreen() : document.exitFullscreen();
  void finishes(request);
});
document.addEventListener('fullscreenchange', updateFullscreen);
